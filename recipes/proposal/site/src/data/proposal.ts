// ---------------------------------------------------------------------------
// Single source of truth for the proposal. Every section on the page reads from
// here, so swapping in a real client, scope, timeline, and pricing means editing
// this file and sp/tiers.ts.
// ---------------------------------------------------------------------------

// The day the proposal was sent, as 'yyyy-mm-dd', and how long it stays open.
// Leave sentOn empty and it is always dated today, which keeps this example current.
export const sentOn = '';
export const validDays = 30;

export const meta = {
  proposalNo: 'PRO-2026-0488',
  preparedFor: 'Acme Co.',
  preparedForContact: 'Dana Whitfield, VP of Marketing',
  preparedBy: 'Meridian & Co.',
  preparedByTagline: 'Brand & website studio',
  project: 'Brand & Website Refresh',
  contactEmail: 'studio@example.com',
  contactPhone: '+1 (415) 555-0188',
};

// A one-paragraph framing note that opens the proposal, in the studio's voice.
export const intro = {
  greeting: `Dear Dana,`,
  body: `Thank you for inviting Meridian & Co. to refresh the Acme Co. brand and
website. Over the past few weeks we studied your category, competitors, and how
customers move through your site. This proposal sets out the scope, schedule,
and fees for a 14-week engagement.`,
  signoff: `Sincerely,`,
  signature: 'Priya Menon',
  signatureRole: 'Founder & Creative Director, Meridian & Co.',
};

// Scope of work, grouped by workstream, each with concrete deliverables.
export const scope = [
  {
    title: 'Brand identity',
    summary:
      'Identity system for Acme Co. across print and digital.',
    items: [
      'Logo system: primary mark, monogram, and responsive lockups',
      'Color palette, typography scale, and an iconography set',
      'Voice & tone guide with messaging pillars and example copy',
      '40-page brand guidelines PDF',
    ],
  },
  {
    title: 'Website design',
    summary:
      '12-page marketing site designed for desktop and mobile.',
    items: [
      'Sitemap, wireframes, and two homepage design directions',
      'High-fidelity designs for all 12 pages, desktop and mobile',
      'Reusable component & design-token library in Figma',
      'Accessibility pass to WCAG 2.2 AA contrast and focus standards',
    ],
  },
  {
    title: 'Build & launch',
    summary:
      'Static production build with an editable CMS.',
    items: [
      'Production build with a CMS your marketing team can edit',
      'Analytics, SEO metadata, sitemap, and 301 redirect mapping',
      'Performance budget: sub-1.5s loads and 95+ Lighthouse scores',
      'Launch day support and a 30-day post-launch warranty',
    ],
  },
  {
    title: 'Enablement',
    summary:
      'Training and documentation so your team can run the site without us.',
    items: [
      'Two live training sessions for your marketing team (recorded)',
      'Loom library covering every common edit and publish flow',
      '30-day Slack channel for post-launch questions',
    ],
  },
];

// Project timeline. `from` and `to` are week numbers and draw the chart.
export const totalWeeks = 14;
export const timeline = [
  {
    title: 'Discovery & strategy',
    from: 1,
    to: 2,
    blurb:
      'Stakeholder interviews, competitive audit, and a written strategy brief approved before design begins.',
    milestone: 'Strategy brief approved',
  },
  {
    title: 'Brand identity',
    from: 3,
    to: 5,
    blurb:
      'Two identity directions, one round of refinement, and a finished brand system delivered as guidelines and working files.',
    milestone: 'Brand system delivered',
  },
  {
    title: 'Website design',
    from: 5,
    to: 9,
    blurb:
      'Wireframes to high-fidelity designs for all 12 pages, reviewed in weekly working sessions.',
    milestone: 'All pages approved',
  },
  {
    title: 'Build & integrate',
    from: 9,
    to: 13,
    blurb:
      'Production build, CMS setup, content migration, and QA across desktop and mobile devices.',
    milestone: 'Staging site ready for review',
  },
  {
    title: 'Launch & handoff',
    from: 13,
    to: 14,
    blurb:
      'Final QA, go-live, performance check, and two recorded training sessions for your team.',
    milestone: 'Live and handed off',
  },
];

// The page and the server share these, so the price a client signs is the price they saw.
export { tiers } from '../../sp/tiers';

// How the fee is split. The page works out the amounts for the chosen option.
export const payments = [
  { share: 0.4, when: 'on acceptance' },
  { share: 0.3, when: 'at the brand milestone' },
  { share: 0.3, when: 'on launch' },
];

// Terms shown above the signature block.
export const terms = [
  'The fee covers two rounds of revisions per deliverable; further rounds are billed at $180/hr.',
  'Timeline assumes feedback within 3 business days at each review gate.',
  'Acme Co. owns all final deliverables and source files on final payment.',
];

export const faqs = [
  {
    q: 'What do you need from us to start?',
    a: 'A single point of contact for approvals, access to your current analytics and brand assets, and roughly two hours a week of review time at the gates.',
  },
  {
    q: 'What if our timeline slips?',
    a: 'Phases are gated by your approvals, so the schedule flexes with your feedback. We re-baseline the launch date together whenever a gate moves.',
  },
  {
    q: 'Can we change tiers later?',
    a: "Yes. You can upgrade from Essential to Signature mid-project and we credit the difference. Downgrades aren't possible once a phase starts.",
  },
  {
    q: 'Who owns the work?',
    a: 'You do. On final payment, every source file, design token, and line of code is yours, with no lock-in to us or any platform.',
  },
];
