"use client";

import { sharedState, useMutation } from "spacepress/react";
import { api } from "../_generated/api";
import type { ReactNode } from "spacepress/app";

type DragTarget =
  | { kind: "card"; taskId: number; enabled: boolean }
  | {
      kind: "column";
      key: string;
      groupBy: string;
      bucketId: number | null;
      priority: string | null;
      complete: boolean;
    };

export const dragState = sharedState({ taskId: 0, column: "", moving: false });

// All targets use the same island store, so the active card and column share drag state.
export function KanbanDragTarget({
  target,
  className,
  children,
}: {
  target: DragTarget;
  className: string;
  children: ReactNode;
}) {
  const move = useMutation(api.moveTaskColumn);
  const problem = move.error?.message;
  const card = target.kind === "card";
  const dragging = target.kind === "card" && dragState.taskId === target.taskId;
  const active = target.kind === "column" && dragState.column === target.key;

  const start = (event: DragEvent) => {
    if (target.kind !== "card") return;
    if (!target.enabled || dragState.moving || !event.dataTransfer) {
      event.preventDefault();
      return;
    }
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", String(target.taskId));
    dragState.taskId = target.taskId;
  };
  const end = () => {
    if (target.kind !== "card") return;
    dragState.taskId = 0;
    dragState.column = "";
  };
  const over = (event: DragEvent) => {
    if (target.kind !== "column" || dragState.taskId === 0 || dragState.moving) return;
    event.preventDefault();
    dragState.column = target.key;
    if (event.dataTransfer) event.dataTransfer.dropEffect = "move";
  };
  const leave = (event: DragEvent) => {
    if (target.kind !== "column" || dragState.column !== target.key) return;
    if (
      event.currentTarget instanceof HTMLElement &&
      event.relatedTarget instanceof Node &&
      event.currentTarget.contains(event.relatedTarget)
    )
      return;
    dragState.column = "";
  };
  const drop = async (event: DragEvent) => {
    const id = dragState.taskId;
    if (target.kind !== "column" || id === 0 || dragState.moving) return;
    event.preventDefault();
    dragState.taskId = 0;
    dragState.column = "";
    if (event.dataTransfer?.getData("text/plain") !== String(id)) return;

    dragState.moving = true;
    try {
      await move.mutate({
        id,
        groupBy: target.groupBy,
        targetBucketId: target.bucketId,
        targetPriority: target.priority,
        complete: target.complete,
      });
      // A move changes the column, sidebar counts and sometimes the open task.
      window.location.reload();
    } catch {
      // The mutation error is rendered in the destination column.
    } finally {
      dragState.moving = false;
    }
  };

  return (
    <div
      className={className}
      role={card ? "article" : undefined}
      draggable={target.kind === "card" && target.enabled ? "true" : undefined}
      data-task-row={card ? "true" : undefined}
      data-kanban-task-id={target.kind === "card" ? String(target.taskId) : undefined}
      data-kanban-col={target.kind === "column" ? target.key : undefined}
      data-dragging={dragging ? "true" : undefined}
      data-drop-active={active ? "true" : undefined}
      onDragStart={start}
      onDragEnd={end}
      onDragOver={over}
      onDragLeave={leave}
      onDrop={drop}
    >
      {/* The fragment keeps the server-rendered card and form markup out of text bindings. */}
      <>{children}</>
      {move.pending && (
        <span className="kanban-status" role="status">
          Moving card…
        </span>
      )}
      {problem && (
        <p className="form-banner form-banner--error" role="alert">
          {problem}
        </p>
      )}
    </div>
  );
}
