"use client";

import { useActionState } from "react";

type Props = { action: () => Promise<void>; label: string };

// The button is disabled while the Server Action runs. Without JavaScript the form still posts.
export function ReaderForm({ action, label }: Props) {
  const [, submit, pending] = useActionState(action, undefined);
  return (
    <form action={submit}>
      <button type="submit" disabled={pending}>
        {label}
      </button>
    </form>
  );
}
