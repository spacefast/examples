export const site = {
  name: "Tideline",
  tagline: "Issue tracking for product and engineering teams",
  sub: "Manage issues, weekly cycles, and project roadmaps from the keyboard.",
  domain: "tideline.app",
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
    mock: "issues",
    align: "left",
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
    mock: "cycle",
    align: "right",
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
    mock: "roadmap",
    align: "left",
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
    mock: "flow",
    align: "right",
  },
];

export const pricing = [
  {
    name: "Free",
    price: "$0",
    cadence: "forever",
    blurb: "For small teams setting up their first workflow.",
    cta: "Request early access",
    ctaStyle: "ghost",
    featured: false,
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
    ctaStyle: "grad",
    featured: true,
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
    ctaStyle: "ghost",
    featured: false,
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
    a: "Tideline is SOC 2 Type II certified, encrypts data in transit and at rest, and includes SAML SSO, SCIM, audit logs, and optional EU data residency on Enterprise.",
  },
];

export const footer = {
  columns: [
    {
      title: "Product",
      links: [
        { label: "Features", href: "#features" },
        { label: "Pricing", href: "#pricing" },
      ],
    },
    {
      title: "Help",
      links: [
        { label: "FAQ", href: "#faq" },
        { label: "Request early access", href: "#cta" },
        { label: "Email us", href: "mailto:hello@tideline.example" },
      ],
    },
  ],
};
