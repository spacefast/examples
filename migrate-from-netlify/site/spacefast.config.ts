import { defineConfig } from "spacefast/config";

export default defineConfig({
  name: "Morrow Dispatch",
  crons: [{ path: "/weekly-digest", schedule: "0 9 * * 1" }],
});
