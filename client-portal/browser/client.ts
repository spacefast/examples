export type AppProps = {
  user: { id: number; role: string; name: string } | null;
  loginUrl: string;
};

// The SpacePress router supplies the current session on the server-rendered page.
// Anonymous pages have no nonce. Never retry a write after losing its response.
function sessionNonce() {
  if (!document.querySelector('[data-signed-in="yes"]')) return "";
  const data = document.getElementById("wp-script-module-data-@spacepress/client");
  const nonce = data?.textContent && JSON.parse(data.textContent).nonce;
  if (typeof nonce !== "string" || !nonce) throw new Error("Please reload the page to sign in again.");
  return nonce;
}

async function request<T>(path: string, body?: FormData | string): Promise<T> {
  const headers = new Headers({ Accept: "application/json" });
  const nonce = sessionNonce();
  if (nonce) headers.set("X-WP-Nonce", nonce);
  if (typeof body === "string") headers.set("Content-Type", "application/json");
  const response = await fetch("/wp-json/spacepress/v1/" + path, {
    method: body === undefined ? "GET" : "POST", cache: "no-store", headers, body,
  });
  if (!response.headers.get("content-type")?.includes("json")) {
    throw new Error("Unexpected response. Refresh to check what was saved.");
  }
  const result = await response.json();
  if (!response.ok) {
    if (result.code === "rest_cookie_invalid_nonce") throw new Error("Your session expired. Reload to sign in again.");
    throw new Error(result.detail || result.message || "The request failed. Please try again.");
  }
  return result.data;
}

export function query<T>(action: string, input: Record<string, string | number | boolean> = {}) {
  const params = new URLSearchParams({ input: JSON.stringify(input) });
  return request<T>("actions/" + encodeURIComponent(action) + "?" + params);
}

export function mutate<T>(action: string, input: object = {}) {
  return request<T>("actions/" + encodeURIComponent(action), JSON.stringify(input));
}

export function uploadFile(bucket: string, file: File) {
  const form = new FormData();
  form.set("file", file);
  return request<{ id: number }>("files/" + encodeURIComponent(bucket), form);
}
