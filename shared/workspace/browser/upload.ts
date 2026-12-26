export function uploadFile(bucket: string, file: File) {
  const form = new FormData();
  form.set("file", file);
  return request<{ id: number }>("files/" + encodeURIComponent(bucket), form);
}
