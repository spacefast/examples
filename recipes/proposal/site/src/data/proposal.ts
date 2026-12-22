// ---------------------------------------------------------------------------
// Single source of truth for the proposal. Every section on the page reads from
// here, so swapping in a real client, scope, timeline, and pricing is a matter
// of editing this one file — nothing in the markup is hard-coded.
// ---------------------------------------------------------------------------

export const meta = {
  proposalNo: 'PRO-2026-0488',
  preparedFor: 'Acme Co.',
  preparedForContact: 'Dana Whitfield, VP of Marketing',
  preparedBy: 'Meridian & Co.',
  preparedByTagline: 'Brand & website studio',
  project: 'Brand & Website Refresh',
  date: 'June 30, 2026',
  validUntil: 'July 31, 2026',
  // Hero / cover imagery
  heroImage:
    'https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1400&q=80',
  heroImageAlt:
    'Two people shaking hands across a meeting table',
  contactEmail: 'studio@meridianand.co',
  contactPhone: '+1 (415) 555-0188',
  website: 'meridianand.co',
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

// Three headline outcomes shown on the cover.
export const outcomes = [
  {
    stat: '14 weeks',
    label: 'Kickoff to live site',
  },
  {
    stat: '1 system',
    label: 'Brand guidelines and component library your team owns',
  },
  {
    stat: '5 gates',
    label: 'Approval checkpoints before each phase begins',
  },
];

// Scope of work — grouped by workstream, each with concrete deliverables.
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

// Project timeline — five phases. `week` is the start week; `span` is duration.
export const timeline = [
  {
    phase: 'Phase 1',
    title: 'Discovery & strategy',
    weeks: 'Weeks 1–2',
    blurb:
      'Stakeholder interviews, competitive audit, and a written strategy brief approved before design begins.',
    milestone: 'Strategy brief approved',
  },
  {
    phase: 'Phase 2',
    title: 'Brand identity',
    weeks: 'Weeks 3–5',
    blurb:
      'Two identity directions, one round of refinement, and a finished brand system delivered as guidelines and working files.',
    milestone: 'Brand system delivered',
  },
  {
    phase: 'Phase 3',
    title: 'Website design',
    weeks: 'Weeks 5–9',
    blurb:
      'Wireframes to high-fidelity designs for all 12 pages, reviewed in weekly working sessions.',
    milestone: 'All pages approved',
  },
  {
    phase: 'Phase 4',
    title: 'Build & integrate',
    weeks: 'Weeks 9–13',
    blurb:
      'Production build, CMS setup, content migration, and QA across desktop and mobile devices.',
    milestone: 'Staging site ready for review',
  },
  {
    phase: 'Phase 5',
    title: 'Launch & handoff',
    weeks: 'Weeks 13–14',
    blurb:
      'Final QA, go-live, performance check, and two recorded training sessions for your team.',
    milestone: 'Live and handed off',
  },
];

// The page and the server share these, so the price a client signs is the price they saw.
export { tiers } from '../../sp/tiers';

// Terms shown above the signature block.
export const terms = [
  'A 40% deposit is due on acceptance; 30% at the brand milestone; 30% on launch.',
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
