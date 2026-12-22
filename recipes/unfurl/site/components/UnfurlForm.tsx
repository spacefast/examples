"use client";

import { useEffect, useState } from "react";

/** The address in words, for the waiting message. */
function domainOf(value: string) {
  try {
    return new URL(/^[a-z][a-z0-9+.-]*:/i.test(value) ? value : `https://${value}`).hostname.replace(/^www\./, "");
  } catch {
    return value;
  }
}

/**
 * A plain GET form that works without JavaScript. With it, the button waits and
 * the page says which site is being fetched until the result page arrives.
 */
export function UnfurlForm({ value = "", examples = [] }: { value?: string; examples?: string[] }) {
  const [pending, setPending] = useState<string | null>(null);

  // Coming back with the browser's Back button restores the page as it was left.
  useEffect(() => {
    const reset = () => setPending(null);
    addEventListener("pageshow", reset);
    return () => removeEventListener("pageshow", reset);
  }, []);

  return (
    <div className="ask">
      <form
        action="/u"
        method="get"
        aria-busy={pending !== null}
        onSubmit={(event) => setPending(domainOf(String(new FormData(event.currentTarget).get("url")).trim()))}
      >
        <label className="sr-only" htmlFor="url">
          URL to unfurl
        </label>
        <input
          id="url"
          name="url"
          type="text"
          inputMode="url"
          autoComplete="url"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="https://example.com/article"
          defaultValue={value}
          required
        />
        <button type="submit">Unfurl link</button>
      </form>
      <p className="under" role="status">
        {pending ? `Fetching metadata for ${pending}...` : null}
      </p>
      {examples.length > 0 && !pending ? (
        <p className="under examples">
          Try{" "}
          {examples.map((example) => (
            <a key={example} href={`/u?url=${encodeURIComponent(example)}`} onClick={() => setPending(domainOf(example))}>
              {domainOf(example)}
            </a>
          ))}
        </p>
      ) : null}
    </div>
  );
}
