export const site = {
  name: "Tideline",
  tagline: "Issue tracking for product and engineering teams",
  sub: "Manage issues, weekly cycles, and project roadmaps from the keyboard.",
};

export const nav = [
  { label: "Product", href: "#features" },
  { label: "Pricing", href: "#pricing" },
  { label: "FAQ", href: "#faq" },
];

export const features = [
  {
    id: "issues",
    title: "Keyboard-first issue triage",
    body: "Create issues in two keystrokes, triage a backlog without the mouse, and sync updates across open tabs.",
    points: [
      "Local-first updates across large backlogs",
      "Command bar to assign, label, move, and link issues",
      "Priority sorting for incoming triage",
    ],
  },
  {
    id: "cycles",
    title: "Weekly cycles with automatic rollover",
    body: "Group work into fixed cycles. Unfinished issues carry over, scope changes stay visible, and the burndown updates as issues close.",
    points: [
      "Automatic rollover for unfinished issues",
      "Live burndown and scope-change tracking",
      "Weekly, biweekly, or custom cadence per team",
    ],
  },
  {
    id: "roadmap",
    title: "Roadmaps rolled up from real issues",
    body: "Project progress comes from the status of its underlying issues. Share a read-only link with stakeholders instead of rewriting status slides.",
    points: [
      "Completion calculated directly from closed issues",
      "Quarter and initiative grouping",
      "Read-only share links for leadership and partners",
    ],
  },
  {
    id: "flow",
    title: "Shortcuts for every action",
    body: "Every view has a keyboard shortcut, and the command menu surfaces the rest.",
    points: [
      "Command menu via ⌘K from any screen",
      "Keyboard navigation and bulk edits",
      "Offline-capable desktop app for Mac, Windows, and Linux",
    ],
  },
];

export const pricing = [
  {
    name: "Free",
    price: "$0",
    cadence: "forever",
    blurb: "For small teams setting up their first workflow.",
    cta: "Request early access",
    features: [
      "Up to 10 members",
      "Unlimited issues and 2 teams",
      "Cycles and basic roadmap",
      "Command menu and shortcuts",
      "GitHub and Slack integrations",
    ],
  },
  {
    name: "Team",
    price: "$9",
    cadence: "per user / month",
    blurb: "For growing product teams working across multiple streams.",
    cta: "Request early access",
    features: [
      "Everything in Free, plus:",
      "Unlimited teams and members",
      "Roadmaps, initiatives, and share links",
      "Triage rules and automations",
      "SLAs, custom views, and reporting",
      "Priority support",
    ],
  },
  {
    name: "Enterprise",
    price: "Custom",
    cadence: "annual billing",
    blurb: "For organizations with security and compliance requirements.",
    cta: "Request Enterprise access",
    features: [
      "Everything in Team, plus:",
      "SAML SSO and SCIM provisioning",
      "Audit log and EU data residency",
      "Dedicated support contact",
      "Custom contract and invoicing",
      "99.99% uptime SLA",
    ],
  },
];

export const faqs = [
  {
    q: "How is Tideline different from other issue trackers?",
    a: "Tideline stays narrow: issues, cycles, and roadmaps, all driven from the keyboard without custom workflow builders.",
  },
  {
    q: "Can we import existing issues?",
    a: "Yes. Tideline imports from Jira, GitHub Issues, Linear, Asana, and CSV. The importer maps statuses, labels, and assignees, and shows a preview before committing.",
  },
  {
    q: "Does it work offline?",
    a: "The desktop apps for Mac, Windows, and Linux work offline. Create and edit issues without a connection; changes sync when you reconnect.",
  },
  {
    q: "What integrations are supported?",
    a: "GitHub, GitLab, Slack, Figma, Sentry, and Zapier are built in, plus a REST and webhook API on paid plans. Pull requests link to issues and update status automatically.",
  },
  {
    q: "How does pricing work for contractors or guests?",
    a: "You are billed only for active members each month. Guests with read-only access, such as stakeholders following a roadmap, are free.",
  },
  {
    q: "How is data secured?",
    a: "Tideline encrypts data in transit and at rest, and includes SAML SSO, SCIM, audit logs, and optional EU data residency on Enterprise.",
  },
];

// The issue list in the hero. People can move these around, but nothing is saved.
export const statuses = [
  { id: "progress", name: "In progress" },
  { id: "todo", name: "Todo" },
  { id: "done", name: "Done" },
];
export const priorities = ["Low", "Medium", "High", "Urgent"];
export const issues = [
  { id: "NOR-412", title: "Stream large file uploads to object storage", label: "infra", who: "Priya", status: "progress", priority: 2 },
  { id: "NOR-418", title: "Debounce the search index on bulk edits", label: "perf", who: "Marcus", status: "progress", priority: 1 },
  { id: "NOR-431", title: "Add keyboard shortcut to merge duplicate issues", label: "ux", who: "Hana", status: "todo", priority: 2 },
  { id: "NOR-433", title: "Roadmap share links should respect SSO", label: "security", who: "Priya", status: "todo", priority: 3 },
  { id: "NOR-440", title: "Empty-state illustration for new cycles", label: "design", who: "Marcus", status: "todo", priority: 0 },
  { id: "NOR-402", title: "Keep the scroll position when an issue closes", label: "ux", who: "Hana", status: "done", priority: 1 },
  { id: "NOR-397", title: "Import labels from CSV", label: "import", who: "Marcus", status: "done", priority: 1 },
];

// One week. `left` is the number of open issues at the end of each day.
export const cycle = {
  name: "Cycle 24",
  state: "25 of 36 issues closed, 2 days left",
  days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
  start: 34,
  left: [30, 25, 23, 17, 11],
  added: { day: 2, count: 2 },
};

// Start and end are positions in the quarter, from 0 to 3 months.
export const roadmap = {
  months: ["July", "August", "September"],
  projects: [
    { name: "Realtime sync v2", start: 0.1, end: 1.7, closed: 36, total: 50 },
    { name: "Public roadmap sharing", start: 0.8, end: 2, closed: 12, total: 30 },
    { name: "Insights and reporting", start: 0.4, end: 2.3, closed: 8, total: 32 },
    { name: "Mobile app", start: 1.4, end: 2.9, closed: 3, total: 38 },
  ],
};
