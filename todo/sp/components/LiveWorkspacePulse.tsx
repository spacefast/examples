"use client";

import { useState } from "react";
import { useLive, useMount } from "spacepress/react";
import { api } from "../_generated/api";

export function LiveWorkspacePulse({ initialOpen }: { initialOpen: number }) {
  const [connected, setConnected] = useState(false);
  const live = useLive(api.tasks.count({ where: { completedAt: { isNull: true } } }));
  const count = live.data ?? initialOpen;
  useMount(() => {
    setConnected(true);
  });

  return (
    <span className="todo-pulse" title="Open tasks">
      <span
        className={connected ? "todo-pulse__dot todo-pulse__dot--live" : "todo-pulse__dot"}
        aria-hidden="true"
      />
      <span>{count} open</span>
    </span>
  );
}
