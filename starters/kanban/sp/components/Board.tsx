"use client";

import { useMount, useMutation } from "spacepress/react";

import { api } from "../_generated/api";

type Task = { id: number; title: string; stage: "todo" | "doing" | "done" };
type Field =
  | { type: "integer"; minimum: number }
  | { type: "string"; minLength: number; maxLength: number }
  | { type: "string"; enum: readonly string[] };
type ToolInput<Fields extends Record<string, Field>> = {
  [K in keyof Fields]: Fields[K] extends { type: "integer" }
    ? number
    : Fields[K] extends { enum: readonly string[] }
      ? Fields[K]["enum"][number]
      : string;
};
type ModelContext = {
  registerTool(
    tool: {
      name: string;
      description: string;
      inputSchema: {
        type: string;
        properties: Record<string, Field>;
        required: string[];
        additionalProperties: boolean;
      };
      annotations: { readOnlyHint: boolean; consequentialHint: boolean; destructiveHint: boolean };
      execute: (input: never) => Promise<Task | Task[]>;
    },
    options: { signal: AbortSignal },
  ): void | Promise<void>;
};

declare global {
  interface Document {
    modelContext?: ModelContext;
  }
  interface Navigator {
    modelContext?: ModelContext;
  }
}

export function Board({ editable }: { editable: boolean }) {
  const add = useMutation(api.addTask);
  const rename = useMutation(api.renameTask);
  const move = useMutation(api.moveTask);
  const list = useMutation(api.listTasks);

  useMount(() => {
    const tools = document.modelContext ?? window.navigator.modelContext;
    if (!tools) return;
    const controller = new window.AbortController();
    // Each action opts in. The server still checks access on every call.
    const register = async <Fields extends Record<string, Field>>(
      name: string,
      description: string,
      access: "read" | "write",
      properties: Fields,
      execute: (input: ToolInput<Fields>) => Promise<Task | Task[]>,
    ) => {
      try {
        await tools.registerTool(
          {
            name,
            description,
            execute,
            inputSchema: {
              type: "object",
              properties,
              required: Object.keys(properties),
              additionalProperties: false,
            },
            annotations: {
              readOnlyHint: access === "read",
              consequentialHint: access === "write",
              destructiveHint: false,
            },
          },
          { signal: controller.signal },
        );
      } catch {
        // Browser tool availability must not block editing.
      }
    };
    void register("listTasks", "List task IDs, titles and stages on this board.", "read", {}, () =>
      list.mutate(),
    );
    if (editable) {
      const id = { type: "integer", minimum: 1 } as const;
      const title = { type: "string", minLength: 1, maxLength: 140 } as const;
      const stage = { type: "string", enum: ["todo", "doing", "done"] } as const;
      void register("addTask", "Add a task to To do.", "write", { title }, (input) =>
        add.mutate(input),
      );
      void register("renameTask", "Rename a task by ID.", "write", { id, title }, (input) =>
        rename.mutate(input),
      );
      void register(
        "moveTask",
        "Move a task by ID to todo, doing or done.",
        "write",
        { id, stage },
        (input) => move.mutate(input),
      );
    }
    return () => controller.abort();
  });

  useMount(() => {
    if (!editable) return;
    const controller = new window.AbortController();
    const options = { signal: controller.signal };
    // The form stays outside the live region, so other people's changes preserve the draft.
    const board = document.querySelector<HTMLElement>(".board");
    const form = document.querySelector<HTMLFormElement>(".composer");
    if (!board || !form) return;
    const input = form.querySelector<HTMLInputElement>("input");
    const save = form.querySelector<HTMLButtonElement>("[type=submit]");
    const cancel = form.querySelector<HTMLButtonElement>("[type=button]");
    const alert = board.querySelector<HTMLElement>("[role=alert]");
    if (!input || !save || !cancel || !alert) return;
    let editing = 0;
    let draft = "";
    let dragging = 0;
    const reset = () => {
      input.value = editing ? draft : "";
      editing = 0;
      alert.textContent = "";
      cancel.hidden = true;
      save.textContent = "Add task";
      input.focus();
    };
    const persist = async <T,>(write: () => Promise<T>) => {
      if (board.inert) return false;
      board.inert = true;
      board.setAttribute("aria-busy", "true");
      alert.textContent = "";
      try {
        await write();
        return true;
      } catch {
        alert.textContent = "Couldn’t save. Check your connection and edit access, then try again.";
        return false;
      } finally {
        board.inert = false;
        board.removeAttribute("aria-busy");
      }
    };
    // Making the board inert blurs the control. Live can replace it before or after the write.
    let pendingFocus: { selector: string; stage: string } | null = null;
    const restoreFocus = () => {
      if (!pendingFocus || board.inert) return;
      const control = board.querySelector<HTMLElement>(pendingFocus.selector);
      if (
        !control ||
        control.closest<HTMLElement>("[data-stage]")?.dataset.stage === pendingFocus.stage
      ) {
        pendingFocus = null;
      }
      if (document.activeElement === document.body) control?.focus();
    };
    const observer = new window.MutationObserver(restoreFocus);
    observer.observe(board, { childList: true, subtree: true });
    document.addEventListener(
      "focusin",
      (event) => {
        if (pendingFocus && event.target !== board.querySelector(pendingFocus.selector)) {
          pendingFocus = null;
        }
      },
      options,
    );
    const changeStage = async (id: number, stage: string | undefined, control?: HTMLElement) => {
      if (board.inert || (stage !== "todo" && stage !== "doing" && stage !== "done")) return;
      if (control && document.activeElement === control) {
        const kind = control.matches(".toggle") ? ".toggle" : "select";
        pendingFocus = { selector: `#task-${id} ${kind}`, stage };
      }
      const saved = await persist(() => move.mutate({ id, stage }));
      restoreFocus();
      if (!saved) pendingFocus = null;
    };

    cancel.addEventListener("click", reset, options);
    input.addEventListener(
      "keydown",
      (event) => {
        if (event.key === "Escape" && editing) reset();
      },
      options,
    );
    form.addEventListener(
      "submit",
      async (event) => {
        event.preventDefault();
        const title = input.value.trim();
        if (!title) {
          alert.textContent = "Enter a task title.";
          input.focus();
          return;
        }
        const ok = await persist(() =>
          editing ? rename.mutate({ id: editing, title }) : add.mutate({ title }),
        );
        if (ok) reset();
        else input.focus();
      },
      options,
    );

    // Listen on the stable parent so newly rendered cards work immediately.
    board.addEventListener(
      "click",
      (event) => {
        const target = event.target;
        if (!(target instanceof window.Element)) return;
        const card = target.closest<HTMLElement>("[data-task]");
        if (!card) return;
        const id = Number(card.dataset.task);
        const toggle = target.closest<HTMLElement>(".toggle");
        if (toggle) {
          void changeStage(id, card.closest('[data-stage="done"]') ? "todo" : "done", toggle);
        }
        if (target.closest(".title")) {
          if (editing) {
            input.focus();
            return;
          }
          draft = input.value;
          editing = id;
          input.value = target.textContent ?? "";
          save.textContent = "Save";
          cancel.hidden = false;
          input.focus();
          input.select();
        }
      },
      options,
    );
    board.addEventListener(
      "change",
      (event) => {
        const select = event.target;
        if (!(select instanceof window.HTMLSelectElement)) return;
        const card = select.closest<HTMLElement>("[data-task]");
        if (!card) return;
        const stage = select.value;
        select.value = card.closest<HTMLElement>("[data-stage]")?.dataset.stage ?? "";
        void changeStage(Number(card.dataset.task), stage, select);
      },
      options,
    );
    const highlight = (column: Element | null) => {
      const current = board.querySelector(".over");
      if (current === column) return;
      current?.classList.remove("over");
      column?.classList.add("over");
    };
    board.addEventListener(
      "dragstart",
      (event) => {
        if (!(event.target instanceof window.Element)) return;
        const card = event.target.closest<HTMLElement>("[data-task]");
        if (!card || !event.dataTransfer) return;
        dragging = Number(card.dataset.task);
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", String(dragging));
      },
      options,
    );
    board.addEventListener(
      "dragover",
      (event) => {
        if (!(event.target instanceof window.Element)) return;
        const column = event.target.closest("[data-stage]");
        if (!dragging || !column) return;
        event.preventDefault();
        highlight(column);
      },
      options,
    );
    board.addEventListener(
      "drop",
      (event) => {
        if (!(event.target instanceof window.Element)) return;
        const column = event.target.closest<HTMLElement>("[data-stage]");
        if (!dragging || !column) return;
        event.preventDefault();
        void changeStage(dragging, column.dataset.stage);
        highlight(null);
        dragging = 0;
      },
      options,
    );
    board.addEventListener(
      "dragend",
      () => {
        highlight(null);
        dragging = 0;
      },
      options,
    );
    return () => {
      pendingFocus = null;
      observer.disconnect();
      controller.abort();
    };
  });

  return (
    <div>
      {editable && (
        <form className="composer">
          <input required maxLength={140} aria-label="Task title" placeholder="What needs doing?" />
          <button type="button" hidden>
            Cancel
          </button>
          <button type="submit">Add task</button>
        </form>
      )}
      <p role="alert" />
    </div>
  );
}
