import "../../todo.css";
export const template = "blank";

import { commentCountFor } from "../../../lib/comments";
import { get_userdata } from "spacepress/server/wp";
import type { PageProps } from "./$types";
import { Comments, Content, Link, notFound } from "spacepress/app";
import { ChecklistEditor } from "../../../components/ChecklistEditor";
import { TaskCheckButton } from "../../../components/TaskCheckButton";
import { decodeWpText, userInitials } from "../../../lib/todo";
import { completeAndStopRecurring, snoozeTask } from "../../../server";

export const metadata = async ({ params, db }: PageProps) => {
  const item = await db.tasks.get(Number(params.id));
  return {
    title: item ? item.title : "Task",
  };
};

export default async function TaskDetailPage({ params, db }: PageProps) {
  const item = await db.tasks.get(Number(params.id));
  if (!item) notFound();

  const assignedBuckets =
    item.bucketIds.length > 0
      ? await db.system.buckets.list({
          where: { id: { in: item.bucketIds } },
          orderBy: { sortOrder: "asc" },
          limit: 200,
        })
      : [];
  const blocker = item.blockedBy ? await db.tasks.get(item.blockedBy) : null;
  const blocking = await db.tasks.list({
    where: { blockedBy: item.id, completedAt: { isNull: true } },
    limit: 50,
  });
  const assignee = item.assigneeId ? get_userdata(item.assigneeId) : false;
  const commentCount = commentCountFor(item.id);
  const checklistItems = (item.checklist ?? []).map((entry, index) => ({
    index,
    label: entry.label,
    done: entry.done,
  }));

  return (
    <main className="task-detail-page">
      <div>
        <Link href={`/?task=${item.id}`} className="sp-topbar__link">
          Back to workspace
        </Link>
      </div>

      <article className="task-detail-card">
        <div className="task-row__top">
          <TaskCheckButton
            taskId={item.id}
            completed={item.completedAt !== null}
            label={item.completedAt ? `Reopen ${item.title}` : `Complete ${item.title}`}
          />

          <h1 className="todo-header__title">{decodeWpText(item.title)}</h1>
        </div>

        {item.notes && <p className="todo-header__subtitle">{item.notes}</p>}

        <div className="task-row__meta">
          {item.priority !== "none" && (
            <span className={`chip chip--priority-${item.priority}`}>{item.priority}</span>
          )}
          {item.visibility === "team" && <span className="chip chip--team">◈ Team</span>}
          {assignee !== false && (
            <span className="chip">
              <span className="avatar-badge avatar-badge--xs">{userInitials(assignee.display_name)}</span>
              {assignee.display_name}
            </span>
          )}
          {assignedBuckets.map((bucket) => (
            <Link
              key={bucket.id}
              href={`/?bucket=${encodeURIComponent(bucket.slug)}${item.completedAt ? "&view=done" : ""}`}
              className="chip"
            >
              {decodeWpText(bucket.name)}
            </Link>
          ))}
          {item.scheduledAt && <span className="chip chip--schedule">◫ {item.scheduledAt.slice(0, 10)}</span>}
          {item.recurringDays > 0 && <span className="chip">↻ Every {item.recurringDays} days</span>}
          {commentCount > 0 && (
            <span className="chip">
              {commentCount} {commentCount === 1 ? "comment" : "comments"}
            </span>
          )}
          {item.url && (
            <a href={item.url} target="_blank" rel="noreferrer" className="chip chip--link">
              Open link
            </a>
          )}
        </div>

        {blocker && (
          <p className="form-banner form-banner--error">
            Blocked by <Link href={`/tasks/${blocker.id}`}>{decodeWpText(blocker.title)}</Link>
          </p>
        )}

        {blocking.length > 0 && (
          <div>
            <span className="inspector__label">Unblocks when completed</span>
            <ul>
              {blocking.map((dep) => (
                <li key={dep.id}>
                  <Link href={`/tasks/${dep.id}`}>{decodeWpText(dep.title)}</Link>
                </li>
              ))}
            </ul>
          </div>
        )}

        {item.details && (
          <div>
            <Content value={item.details} />
          </div>
        )}

        <div className="inspector__quickbar">
          <Link href={`/?task=${item.id}`} className="btn btn--subtle btn--xs">
            {"Edit in inspector"}
          </Link>
          {item.completedAt === null && item.recurringDays > 0 && (
            <form action={completeAndStopRecurring} className="inline-form">
              <input type="hidden" name="id" value={item.id} />
              <button className="btn btn--subtle btn--xs">Complete &amp; stop recurring</button>
            </form>
          )}
          {item.completedAt === null && (
            <form action={snoozeTask} className="inline-form">
              <input type="hidden" name="id" value={item.id} />
              <input type="hidden" name="days" value={1} />
              <button className="btn btn--subtle btn--xs">Snooze +1d</button>
            </form>
          )}
        </div>
      </article>

      <ChecklistEditor taskId={item.id} initialItems={checklistItems} />

      <section className="inspector__comments" aria-label="Task notes and history">
        <h2>Discussion</h2>
        <Comments for={item} />
      </section>
    </main>
  );
}
