import { Live } from "spacepress/app";
import { db } from "spacepress/server";
import { home_url, wp_login_url } from "spacepress/server/wp";

import { Board } from "../components/Board";
import type { PageProps } from "./$types";

import "./board.css";

export const template = "blank";
export const metadata = { title: "Task board" };

export default async function Home({ user }: PageProps) {
  const editable = user?.role === "admin" || user?.role === "editor";
  const tasks = await db.tasks.list({ orderBy: { id: "desc" } });
  const done = tasks.filter((task) => task.stage === "done").length;
  const columns = [
    { stage: "todo", title: "To do", empty: "Add a task to get started" },
    { stage: "doing", title: "Doing", empty: "Move a task here to start" },
    { stage: "done", title: "Done", empty: "Finished tasks appear here" },
  ];

  return (
    <main className="board">
      <header>
        <h1>
          <i className="mark" aria-hidden="true" />
          Task board
        </h1>
        {!editable && <span className="viewer">View only</span>}
        {!user && (
          <a className="login" href={wp_login_url(home_url("/"))}>
            Sign in to edit
          </a>
        )}
      </header>
      <Board editable={editable} />
      <Live id="tasks">
        <div className="summary" role="status">
          <span>
            {done} of {tasks.length} done
          </span>
          <progress aria-label="Tasks done" value={done} max={tasks.length || 1} />
        </div>
        <div className="columns">
          {columns.map((column) => {
            const cards = tasks.filter((task) => task.stage === column.stage);
            return (
              <section key={column.stage} data-stage={column.stage} aria-label={column.title}>
                <h2>
                  {column.title} <small>{cards.length}</small>
                </h2>
                {cards.length === 0 && (
                  <p className="empty">{editable ? column.empty : "No tasks"}</p>
                )}
                <ul>
                  {cards.map((task) => (
                    <li
                      key={task.id}
                      id={"task-" + task.id}
                      data-task={task.id}
                      draggable={editable ? "true" : "false"}
                    >
                      {editable ? (
                        <button
                          className="toggle"
                          type="button"
                          aria-label={
                            (task.stage === "done" ? "Reopen " : "Complete ") + task.title
                          }
                        />
                      ) : null}
                      {editable ? (
                        <button
                          type="button"
                          className="title"
                          aria-label={"Rename " + task.title}
                          title="Rename task"
                        >
                          {task.title}
                        </button>
                      ) : (
                        <span className="title">{task.title}</span>
                      )}
                      {editable && (
                        <label className="move" title="Move task">
                          <select aria-label={"Move " + task.title}>
                            <option value="todo" selected={task.stage === "todo"}>
                              To do
                            </option>
                            <option value="doing" selected={task.stage === "doing"}>
                              Doing
                            </option>
                            <option value="done" selected={task.stage === "done"}>
                              Done
                            </option>
                          </select>
                        </label>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      </Live>
    </main>
  );
}
