export type Source = { provider: string; url: string; path?: string; ref?: string };

export function forkSource(url: string, path: string, ref: string): Source {
  const source: Source = { provider: "spacefast_fork", url };
  if (path) source.path = path;
  if (ref) source.ref = ref;
  return source;
}

export function dashboard(source: Source) {
  // The dashboard parses JSON query values. Quote strings like a numeric tag.
  let url = "https://my.spacefast.com/new?git=" + encodeURIComponent(source.url);
  if (source.path) url += "&path=" + encodeURIComponent(JSON.stringify(source.path));
  if (source.ref) url += "&ref=" + encodeURIComponent(JSON.stringify(source.ref));
  return url;
}

function safePart(part: string) {
  return /^[a-zA-Z0-9._-]+$/.test(part) && part !== "." && part !== "..";
}

// Only describe a source here. The dashboard checks access and resolves refs
// and nested GitLab namespaces when someone deliberately starts the copy.
export function resolveSource(input: string, ref: string): Source | null {
  let name = input.trim();
  if (!name || name.length > 4096 || ref.length > 255) return null;
  if (ref && !ref.split("/").every(safePart)) return null;
  const absolute = name.startsWith("https://");
  if (absolute) name = name.slice(8);
  if (name.endsWith("/")) name = name.slice(0, -1);
  const parts = name.split("/");
  if (!parts.slice(parts[0] === "~" ? 1 : 0).every(safePart)) return null;
  const host = parts[0];
  const gitlab = host === "gitlab.com";
  const space = host === "git.spacefast.com" || (!absolute && host === "~");
  const github = host === "github.com";
  if (absolute && !github && !gitlab && !space) return null;
  const path = github || space || gitlab ? parts.slice(1) : parts;
  const owner = path[0] ?? "";
  const repo = path[1] ?? "";
  if (!owner || !repo || !repo.replace(/\.git$/, "")) return null;
  if (gitlab) {
    const marker = path.indexOf("-");
    if (marker >= 0 && (marker < 2 || path[marker + 1] !== "tree" || !path[marker + 2] || ref))
      return null;
    return forkSource("https://gitlab.com/" + path.join("/"), "", ref);
  }
  if (space) {
    if (ref && ref !== "main") return null;
    if (!/^[a-z0-9-]+$/.test(owner) || !/^[a-z0-9-]+$/.test(repo)) return null;
  } else {
    if (!/^[A-Za-z0-9][A-Za-z0-9-]{0,38}$/.test(owner) || repo.length > 100) return null;
    if (path[2] === "tree") {
      if (!path[3] || ref) return null;
      return forkSource("https://github.com/" + path.join("/"), "", ref);
    }
  }
  if (absolute && path.length > 2) return null;
  const directory = path.slice(2).join("/");
  if (directory.length > 1024) return null;
  const origin = space ? "https://git.spacefast.com/" : "https://github.com/";
  return forkSource(origin + owner + "/" + repo, directory, ref);
}
