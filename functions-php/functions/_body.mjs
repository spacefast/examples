export async function readBody(request) {
  const type = request.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  if (type === "application/x-www-form-urlencoded" || type === "multipart/form-data") {
    const form = await request.formData().catch(() => null);
    return form && Object.fromEntries(form);
  }
  return request.json().catch(() => null);
}
