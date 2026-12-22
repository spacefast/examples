"use client";
import { useEffect, useState } from "react";

export function StatusCheck() {
  const [message, setMessage] = useState("Checking status...");

  async function check() {
    try {
      const response = await fetch("/api/status", { cache: "no-store" });
      if (!response.ok) throw new Error("HTTP " + response.status);
      const { items, checkedAt } = await response.json();
      const time = new Date(checkedAt).toLocaleTimeString();
      setMessage(`Online. ${items.open} open, ${items.done} done (checked ${time}).`);
    } catch {
      setMessage("Could not reach the list. Check your connection and try again.");
    }
  }

  useEffect(() => {
    void check();
  }, []);

  return (
    <section className="check">
      <p role="status">{message}</p>
      <button type="button" onClick={() => void check()}>Check again</button>
    </section>
  );
}
