"use client";
import { App } from "../../browser/App";

export const islandRuntime = "react";

export function Workspace({ user, loginUrl }: {
  user: { id: number; role: string; name: string } | null;
  loginUrl: string;
}) {
  return <App user={user} loginUrl={loginUrl} />;
}
