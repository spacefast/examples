import { request } from "./client";

type UploadLink = { url: string; expiresAt: string };
export type Transfer = UploadLink & { file: File };

export async function beginTransfer(file: File): Promise<Transfer> {
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", await file.arrayBuffer()));
  const sha256 = Array.from(digest, (byte) => byte.toString(16).padStart(2, "0")).join("");
  const grant = await request<UploadLink>("files/proofs/upload", JSON.stringify({
    filename: file.name, size: file.size, sha256,
  }));
  return { ...grant, file };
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
  const id: number = result.data.id;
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
