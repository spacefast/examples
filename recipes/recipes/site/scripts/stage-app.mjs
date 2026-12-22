// Put the server code beside the built pages, so publishing dist/ publishes both.
import { cp } from "node:fs/promises";

for (const entry of ["sp", "spacefast.config.ts"]) {
  await cp(entry, `dist/${entry}`, { recursive: true });
}
