export type Transfer = { url: string; expiresAt: string; file: File };

export async function beginTransfer(file: File): Promise<Transfer> {
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", await file.arrayBuffer()));
  const sha256 = Array.from(digest, (byte) => byte.toString(16).padStart(2, "0")).join("");
  // Only SpacePress’s signed-upload endpoint supports retrying a lost receipt.
  const data = document.getElementById("wp-script-module-data-@spacepress/client");
  const { root, api, nonce } = JSON.parse(data?.textContent || "{}");
  if (typeof root !== "string" || typeof api !== "string" || typeof nonce !== "string" || !nonce) {
    throw new Error("Please sign in again to upload a proof.");
  }
  const url = new URL(root, location.origin);
  const path = api + "/files/proofs/upload";
  const route = url.searchParams.get("rest_route");
  if (route !== null) url.searchParams.set("rest_route", route.replace(/\/+$/, "") + path);
  else url.pathname = url.pathname.replace(/\/$/, "") + path;
  const response = await fetch(url, {
    method: "POST", mode: "same-origin", redirect: "error",
    headers: { "Content-Type": "application/json", "X-WP-Nonce": nonce },
    body: JSON.stringify({ filename: file.name, size: file.size, sha256 }),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.detail || result.message || "Unable to start the upload.");
  const grant = result.data;
  if (grant?.method !== "PUT" || typeof grant.url !== "string" || !Number.isFinite(Date.parse(grant.expiresAt))) {
    throw new Error("Missing upload link. Try again.");
  }
  return { url: grant.url, expiresAt: grant.expiresAt, file };
}

// Reusing the same signed PUT returns the original receipt if only the reply was lost.
export async function receiveFile({ url, file, expiresAt }: Transfer) {
  if (Date.parse(expiresAt) <= Date.now()) {
    throw new Error("The upload link expired. Check your uploads before starting a new transfer.");
  }
  const response = await fetch(url, {
    method: "PUT", body: file, credentials: "omit", redirect: "error", referrerPolicy: "no-referrer",
  }).catch(() => {
    throw new Error("Upload not confirmed. Retry here within five minutes before closing the dialog.");
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.detail || result.message || "Upload failed.");
  const id: number = result.data?.id;
  if (!Number.isSafeInteger(id) || id <= 0) throw new Error("Missing file receipt.");
  return id;
}

// Optional bridge between a successful upload and the server recording its draft.
// Keep only an ID, scoped to this editor and project, and work without storage.
const receiptKey = (userId: number, roomId: number) => `proofroom:${userId}:${roomId}`;

export function readReceipt(userId: number, roomId: number) {
  try {
    const id = Number(sessionStorage.getItem(receiptKey(userId, roomId)));
    return Number.isSafeInteger(id) && id > 0 ? id : 0;
  } catch {
    return 0;
  }
}

export function saveReceipt(userId: number, roomId: number, id: number) {
  const key = receiptKey(userId, roomId);
  try {
    if (id) sessionStorage.setItem(key, String(id));
    else sessionStorage.removeItem(key);
  } catch {
    // The open dialog still holds the receipt until the server confirms it.
  }
}
