import { defineConfig } from "spacefast/config";

export default defineConfig({
  name: "Todo",
  app: {
    name: "todo",
    meta: { title: "Todo", description: "Tasks, checklists and boards" },
    seed: true,
    retention: { deleted: "forever", revisions: "forever" },
    xmlrpc: false,
    pings: false,
  },
});
