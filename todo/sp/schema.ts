import { type AccessCtx, type AnyCollection, collection, f, taxonomy } from "spacepress";
import { HttpError } from "spacepress/server";
import { TODO_BUCKET_KINDS, TODO_PRIORITIES, TODO_STATUS_SLUGS, TODO_VISIBILITIES } from "./lib/todo";

export const buckets = taxonomy(
  {
    kind: f.select(TODO_BUCKET_KINDS).default("project"),
    color: f
      .text()
      .pattern(/^#[0-9a-fA-F]{6}$/)
      .optional()
      .ui({ label: "Accent color" }),
    sortOrder: f.integer().default(0).ui({ label: "Sort order" }),
  },
  {
    label: "Buckets",
    hierarchical: true,
    sync: "content/buckets/*.md",
    access: {
      read: "authenticated",
      create: "authenticated",
      update: "authenticated",
      delete: "editor",
    },
  },
);

// Signed-in members see and edit their own, assigned and team tasks; admins see everything.
function memberScope(ctx: AccessCtx) {
  if (!ctx.user) return { ownerId: -1 };
  if (ctx.user.role === "admin") return true;
  return { OR: [{ ownerId: ctx.user.id }, { assigneeId: ctx.user.id }, { visibility: "team" as const }] };
}

export const tasks: AnyCollection = collection(
  {
    title: f.text().min(1).max(240).ui({ label: "Task" }),
    notes: f.text({ multiline: true }).max(600).optional().ui({ label: "Short notes" }),
    details: f.richText().optional().ui({ label: "Details" }),
    url: f.url().optional().ui({ label: "Action URL" }),
    priority: f.select(TODO_PRIORITIES).default("none").ui({ label: "Priority" }),
    visibility: f.select(TODO_VISIBILITIES).default("private").ui({ label: "Visibility" }),
    assigneeId: f.integer().optional().ui({ label: "Assignee" }),
    checklist: f
      .repeater({
        label: f.text().min(1).max(200),
        done: f.boolean().default(false),
      })
      .optional()
      .ui({ label: "Checklist" }),
    bucketIds: f.terms(buckets).reverse("tasks").ui({ label: "Buckets & tags" }),
    ownerId: f
      .integer()
      .default(0)
      .access({ create: false, update: false })
      .ui({ label: "Owner", help: "Assigned automatically from your WordPress account." }),
    completedAt: f.timestamp().optional().ui({ label: "Completed at" }),
    scheduledAt: f.timestamp().optional().ui({ label: "Scheduled for" }),
    pendingBucket: f.select(TODO_STATUS_SLUGS).optional().ui({ label: "Promote to" }),
    blockedBy: f
      .ref((): AnyCollection => tasks)
      .optional()
      .onDelete("setNull")
      .reverse("blocking")
      .ui({ label: "Blocked by" }),
    recurringDays: f.integer().min(0).max(3650).default(0).ui({ label: "Repeat every (days)" }),
    createdAt: f.timestamp().defaultNow(),
    updatedAt: f
      .timestamp()
      .defaultNow()
      .onUpdate(() => new Date()),
  },
  {
    label: "Tasks",
    title: "title",
    content: "details",
    comments: { guests: false, moderation: "none", threaded: false },
    // A revision keeps the whole row. After a task is shared, its old private notes would stay readable.
    revisions: false,
    softDelete: true,
    access: {
      read: memberScope,
      create: "authenticated",
      update: memberScope,
      delete: (ctx) => {
        if (!ctx.user) return { ownerId: -1 };
        return ctx.user.role === "admin" ? true : { ownerId: ctx.user.id };
      },
    },
  },
).on({
  beforeCreate({ data, user }) {
    if (typeof data.title === "string") {
      const cleanTitle = data.title.trim();
      if (typeof cleanTitle === "string") {
        data.title = cleanTitle;
        if (cleanTitle === "") {
          throw new HttpError(422, "invalid_input", "Enter a task title.", "/title");
        }
      }
    }
    // Only a system write can supply an owner, for example when copying a recurring task.
    if (!data.ownerId) {
      if (!user) throw new HttpError(403, "forbidden", "Sign in to create a task.");
      data.ownerId = user.id;
    }
    if (typeof data.notes === "string") {
      const trimmed = data.notes.trim();
      if (typeof trimmed === "string") {
        data.notes = trimmed === "" ? null : trimmed;
      }
    }
  },
  beforeUpdate({ patch, existing }) {
    if (typeof patch.title === "string") {
      const cleanTitle = patch.title.trim();
      if (typeof cleanTitle === "string") {
        patch.title = cleanTitle;
        if (cleanTitle === "") {
          throw new HttpError(422, "invalid_input", "Task title cannot be empty.", "/title");
        }
      }
    }
    if (typeof patch.notes === "string") {
      const trimmed = patch.notes.trim();
      if (typeof trimmed === "string") {
        patch.notes = trimmed === "" ? null : trimmed;
      }
    }
    if (patch.blockedBy !== undefined && patch.blockedBy !== null && patch.blockedBy === existing.id) {
      throw new HttpError(422, "invalid_input", "A task cannot block itself.", "/blockedBy");
    }
  },
});
