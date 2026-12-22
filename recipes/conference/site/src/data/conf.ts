// Every piece of content for the conference lives here, so changing a speaker,
// a session time, or a ticket price never means hunting through markup.

export const conf = {
  name: 'DevHorizon',
  year: '2026',
  tagline: 'One day on the web platform in Lisbon.',
  theme:
    'Eight single-track talks for front-end and full-stack engineers at Lisbon Congress Centre.',

  // The conference start, written in venue local time (Lisbon, WEST = UTC+1 in October).
  // The hero countdown ticks toward this exact moment.
  dateISO: '2026-10-16T09:15:00+01:00',
  dateLong: 'Friday, October 16, 2026',
  dateShort: '16 OCT 2026',
  doorsTime: '08:30',

  venue: 'Lisbon Congress Centre',
  venueRoom: 'Auditorium I',
  city: 'Lisbon, Portugal',
  address: 'Praça das Indústrias 1, 1300-307 Lisboa, Portugal',
  mapUrl: 'https://maps.google.com/?q=Centro+de+Congressos+de+Lisboa',

  capacity: '480',
  format: 'single track',
  ticketUrl: '#tickets',
  cfpUrl: 'mailto:speakers@devhorizon.example?subject=Speaking%20in%202027',
  newsletterNote: 'Leave your email to hear when 2027 dates and speakers are announced.',
} as const;

export const stats = [
  { value: '8', label: 'speakers' },
  { value: '1', label: 'track' },
  { value: '480', label: 'seats' },
  { value: '7h', label: 'schedule' },
];

export const about = {
  lede:
    'DevHorizon is a one-day, single-track conference for engineers who build for the browser. Eight talks in one room, with long breaks between sessions.',
  points: [
    {
      title: 'Shipped work',
      body:
        'Eight talks grounded in real production work, each focused on techniques you can use the next week.',
    },
    {
      title: 'Single track',
      body:
        'Every attendee sees the same talks, so hallway conversations pick up straight from the room.',
    },
    {
      title: 'The web platform',
      body:
        'CSS layout, JavaScript budgets, native forms, view transitions, local-first sync, color, testing, and accessibility.',
    },
  ],
  who:
    'Built for front-end engineers, full-stack engineers, design engineers, and tech leads shipping to the browser.',
};

export type Speaker = {
  name: string;
  role: string;
  company: string;
  talk: string;
  abstract: string;
  seed: string;
  keynote?: boolean;
};

export const speakers: Speaker[] = [
  {
    name: 'Una Castellano',
    role: 'Principal Engineer',
    company: 'Vercel',
    talk: 'The Layout Engine in Your Head',
    abstract:
      'Container queries, subgrid, and :has() have quietly turned CSS into a real layout language. We will rebuild a stubborn responsive component three ways and watch the JavaScript disappear.',
    seed: 'devhorizon-2026-spk-una',
    keynote: true,
  },
  {
    name: 'Kenji Watanabe',
    role: 'Staff Engineer',
    company: 'Shopify',
    talk: 'Shipping Less JavaScript',
    abstract:
      'Islands, streaming, and edge rendering as a performance budget. A walkthrough of trimming a production storefront from 480 KB of JS to 90 KB without dropping interactions.',
    seed: 'devhorizon-2026-spk-kenji',
  },
  {
    name: 'Amara Okonkwo',
    role: 'Web Platform Lead',
    company: 'Adobe',
    talk: 'Forms Are a Platform',
    abstract:
      'Form-associated custom elements, the Constraint Validation API, and the Popover and Anchor primitives let you build a design-system input that validates natively without a framework.',
    seed: 'devhorizon-2026-spk-amara',
  },
  {
    name: 'Theo Brandt',
    role: 'Developer Advocate',
    company: 'Chrome',
    talk: 'View Transitions Everywhere',
    abstract:
      'Cross-document view transitions ship in browsers today. How to add page transitions to a multi-page site in fifteen lines of CSS, and when to skip them.',
    seed: 'devhorizon-2026-spk-theo',
  },
  {
    name: 'Priya Raman',
    role: 'Co-founder',
    company: 'Driftsync',
    talk: 'Local-First, Finally',
    abstract:
      'A pragmatic walkthrough of sync engines and CRDTs: building an app that works offline and syncs in the background, plus the three places it gets tricky.',
    seed: 'devhorizon-2026-spk-priya',
  },
  {
    name: 'Marco Silva',
    role: 'Design Engineer',
    company: 'Linear',
    talk: 'oklch in Production',
    abstract:
      'Wide-gamut color, perceptual lightness, and relative color syntax in a real product theme. How we migrated our palette to oklch and what improved for contrast.',
    seed: 'devhorizon-2026-spk-marco',
  },
  {
    name: 'Hannah Lindqvist',
    role: 'Engineering Manager',
    company: 'Figma',
    talk: 'Testing the Untestable',
    abstract:
      'Using Playwright, the Trace Viewer, and component testing to write end-to-end tests that catch real regressions without flaking.',
    seed: 'devhorizon-2026-spk-hannah',
  },
  {
    name: 'Diego Fuentes',
    role: 'Accessibility Engineer',
    company: 'GitHub',
    talk: 'The Accessibility Tree Is Your API',
    abstract:
      'Closing keynote. Treating the accessibility tree as a public contract leads to cleaner HTML semantics and simpler UI tests.',
    seed: 'devhorizon-2026-spk-diego',
    keynote: true,
  },
];

export type Slot = {
  time: string;
  title: string;
  kind: 'talk' | 'break' | 'milestone';
  speaker?: string;
  company?: string;
  note?: string;
};

export const schedule: Slot[] = [
  { time: '08:30', title: 'Doors, coffee, and pastéis de nata', kind: 'break', note: 'Badge pickup opens in the foyer.' },
  { time: '09:15', title: 'Welcome and housekeeping', kind: 'milestone', note: 'Opening announcements.' },
  { time: '09:30', title: 'The Layout Engine in Your Head', kind: 'talk', speaker: 'Una Castellano', company: 'Vercel' },
  { time: '10:10', title: 'Shipping Less JavaScript', kind: 'talk', speaker: 'Kenji Watanabe', company: 'Shopify' },
  { time: '10:50', title: 'Coffee break', kind: 'break', note: '30-minute break in the foyer.' },
  { time: '11:20', title: 'Forms Are a Platform', kind: 'talk', speaker: 'Amara Okonkwo', company: 'Adobe' },
  { time: '12:00', title: 'View Transitions Everywhere', kind: 'talk', speaker: 'Theo Brandt', company: 'Chrome' },
  { time: '12:40', title: 'Lunch', kind: 'break', note: 'Hot buffet in the foyer. Vegan, vegetarian, and gluten-free options labelled.' },
  { time: '14:00', title: 'Local-First, Finally', kind: 'talk', speaker: 'Priya Raman', company: 'Driftsync' },
  { time: '14:40', title: 'oklch in Production', kind: 'talk', speaker: 'Marco Silva', company: 'Linear' },
  { time: '15:20', title: 'Coffee break', kind: 'break', note: '30-minute break with coffee and pastries.' },
  { time: '15:50', title: 'Testing the Untestable', kind: 'talk', speaker: 'Hannah Lindqvist', company: 'Figma' },
  { time: '16:30', title: 'The Accessibility Tree Is Your API', kind: 'talk', speaker: 'Diego Fuentes', company: 'GitHub', note: 'Closing keynote.' },
  { time: '17:10', title: 'Closing remarks and raffle', kind: 'milestone' },
  { time: '17:30', title: 'After-party on the river terrace', kind: 'milestone', note: 'Drinks and music overlooking the Tagus until 19:30.' },
];

export type Tier = {
  name: string;
  price: string;
  per: string;
  blurb: string;
  features: string[];
  cta: string;
  featured?: boolean;
  soldOut?: boolean;
};

export const tickets: Tier[] = [
  {
    name: 'Early Bird',
    price: '€219',
    per: 'per person',
    blurb: 'First 150 seats. Sold out.',
    features: [
      'Full day, all eight talks',
      'Lunch, coffee, and pastries',
      'After-party on the terrace',
      'Talk recordings within two weeks',
    ],
    cta: 'Sold out',
    soldOut: true,
  },
  {
    name: 'Standard',
    price: '€319',
    per: 'per person',
    blurb: 'Full-day admission, meals, terrace reception, recordings, and T-shirt.',
    features: [
      'Full day, all eight talks',
      'Lunch, coffee, and pastries',
      'After-party on the terrace',
      'Talk recordings within two weeks',
      'Conference T-shirt and stickers',
    ],
    cta: 'Get a ticket',
    featured: true,
  },
  {
    name: 'Team',
    price: '€279',
    per: 'per seat (4 or more)',
    blurb: 'For teams of four or more on a single invoice, with seats reserved together.',
    features: [
      'Everything in Standard',
      '4+ seats on a single invoice',
      'Reserved block of seats together',
      'Free name swaps up to 48h before',
      'Priority lunch seating',
    ],
    cta: 'Buy team seats',
  },
];

export const venue = {
  intro:
    'Auditorium I at the Lisbon Congress Centre in Alcântara, with a riverfront terrace overlooking the Tagus.',
  getThere: [
    {
      head: 'From the airport',
      body:
        'Humberto Delgado Airport (LIS) is 20 minutes by taxi or 30 minutes by metro and tram. A ride-share runs about €15–€20.',
    },
    {
      head: 'By tram and train',
      body:
        'The 15E tram and Cascais train line stop at Alcântara, a short walk from the venue. 15 minutes from central Lisbon, 10 from Cais do Sodré.',
    },
    {
      head: 'On foot',
      body:
        'From Alcântara or LX Factory, it is a flat 10-minute walk along the riverfront. Signage starts at the tram stop.',
    },
  ],
  hotels: [
    {
      name: 'Pestana Palace Lisboa',
      note: '7-minute drive. Use code DEVHORIZON for 15% off until September 18.',
      tag: 'Upscale',
    },
    {
      name: 'The Vintage House, Alcântara',
      note: '10-minute walk. Mid-range hotel next to LX Factory and the venue.',
      tag: 'Mid-range',
    },
    {
      name: 'HUB Lisbon Hostel & Suites',
      note: '12 minutes by tram. Private rooms and dorms.',
      tag: 'Budget',
    },
  ],
};

export type SponsorTier = {
  tier: string;
  blurb: string;
  sponsors: { name: string; kind: string }[];
};

export const sponsors: SponsorTier[] = [
  {
    tier: 'Platinum',
    blurb: 'Main event underwriters',
    sponsors: [
      { name: 'Vercel', kind: 'Frontend cloud' },
      { name: 'Sentry', kind: 'Error and performance monitoring' },
    ],
  },
  {
    tier: 'Gold',
    blurb: 'Catering and coffee',
    sponsors: [
      { name: 'PlanetScale', kind: 'Serverless MySQL' },
      { name: 'Linear', kind: 'Issue tracking' },
      { name: 'Clerk', kind: 'Authentication' },
      { name: 'Raycast', kind: 'Command launcher' },
    ],
  },
  {
    tier: 'Community',
    blurb: 'Community partners',
    sponsors: [
      { name: 'Resend', kind: 'Email API' },
      { name: 'Turso', kind: 'SQLite at the edge' },
      { name: 'Neon', kind: 'Serverless Postgres' },
      { name: 'Inngest', kind: 'Durable workflows' },
      { name: 'Trigger.dev', kind: 'Background jobs' },
      { name: 'Astro', kind: 'Web framework' },
    ],
  },
];

export const faqs = [
  {
    q: 'Is it a single track?',
    a: 'Yes. One room and one talk at a time all day.',
  },
  {
    q: 'Will the talks be recorded?',
    a: 'Every talk is recorded. Ticket holders receive the videos within two weeks, and they are published on our YouTube channel a month later.',
  },
  {
    q: 'What is included with a ticket?',
    a: 'All eight talks, lunch, all-day coffee and pastries, talk recordings, and entry to the river terrace reception. Standard and Team tickets also include the conference T-shirt and stickers.',
  },
  {
    q: 'Can I get an invoice for my company?',
    a: 'Yes. Every order generates a VAT invoice, and Team orders settle on a single invoice. Email tickets@devhorizon.dev if your finance team needs custom details.',
  },
  {
    q: 'Do you offer diversity or hardship tickets?',
    a: 'Yes. We reserve a block of free and discounted tickets each year. Email tickets@devhorizon.dev to request one.',
  },
  {
    q: 'What is the refund policy?',
    a: 'Full refund up to 30 days before the event, 50% up to 14 days before. After that you can transfer your ticket to someone else for free up to the morning of the conference.',
  },
];

export const coc = {
  summary:
    'DevHorizon is committed to a harassment-free experience for everyone, regardless of gender, identity, orientation, disability, ethnicity, religion, or experience level.',
  points: [
    'Treat attendees, speakers, and staff with respect across all experience levels.',
    'Harassment, slurs, and unwelcome attention are not tolerated on stage, in the venue, or online.',
    'Sponsors and staff follow the same rules as attendees.',
    'Tell any organiser in a teal lanyard or message the on-call number on your badge if you need help.',
  ],
  contact: 'conduct@devhorizon.dev',
};

export const socials = [
  { name: 'Mastodon', url: 'https://fosstodon.org/@devhorizon' },
  { name: 'Bluesky', url: 'https://bsky.app/profile/devhorizon.dev' },
  { name: 'GitHub', url: 'https://github.com/devhorizon' },
  { name: 'YouTube', url: 'https://youtube.com/@devhorizon' },
];
