// Put the server code beside the built pages, so publishing dist/ publishes both.
import { cp, rm } from "node:fs/promises";

for (const entry of ["sp", "spacefast.config.ts"]) {
  await rm(`dist/${entry}`, { recursive: true, force: true });
  await cp(entry, `dist/${entry}`, { recursive: true });
}
