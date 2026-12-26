import { catalog } from "./catalog.generated";
import { dashboard, forkSource } from "./source";

export function findRemix(space: string) {
  const item = catalog.find((entry) => entry.space === space);
  if (!item) return null;
  const url = "https://github.com/spacefast/examples";
  const source = forkSource(url, item.directory, "master");
  const prompt = [
    "Remix " + item.title + " into a new Space of my own. Only change my copy.",
    "If I have several teams, ask which to use. Call createSpace with source " +
      JSON.stringify(source) +
      ".",
    "Without that tool, run this in a new empty folder, adding --team if needed:",
    "sf spaces create --json --git " + url + " --path " + item.directory + " --ref master",
    "Relay any claim message verbatim and wait for me to claim the Space. Keep access links private.",
    "Wait for the build, check the copy and send me its address. Ask what I want to change before editing or publishing again.",
  ].join("\n");
  return {
    ...item,
    source,
    prompt,
    remixUrl: dashboard(source),
    repoUrl: url + "/tree/master/" + item.directory,
  };
}
