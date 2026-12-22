"use client";

import { useState } from "react";

export function CopyJsonUrl({ path }: { path: string }) {
  const [label, setLabel] = useState("Copy JSON URL");
  return (
    <button
      type="button"
      className="plain"
      aria-live="polite"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(new URL(path, location.href).href);
          setLabel("Copied");
        } catch {
          setLabel("Could not copy");
        }
        setTimeout(() => setLabel("Copy JSON URL"), 2000);
      }}
    >
      {label}
    </button>
  );
}
