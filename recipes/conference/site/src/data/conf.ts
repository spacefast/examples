// Every piece of content for the conference lives here, so changing a speaker,
// a session time or a ticket price never means hunting through markup.
// All people, companies, hotels and the venue are made up.

// Set your own date as 'YYYY-MM-DD'. While this is empty, the example uses the next third
// Friday in October.
const DATE = '';
const ZONE = 'Europe/Lisbon'; // the venue's time zone
const DAY = 86400000;

// The clock at the venue for a given moment, kept as if it were UTC.
const clock = (time: number) =>
  Date.parse(`${new Date(time).toLocaleString('sv-SE', { timeZone: ZONE }).replace(' ', 'T')}Z`);
// The moment that clock shows a given time, in summer or winter.
const moment = (time: number) => {
  const near = 2 * time - clock(time);
  return near + time - clock(near);
};

function thirdFriday(year: number) {
  const first = new Date(Date.UTC(year, 9, 1)).getUTCDay();
  return Date.UTC(year, 9, 1 + ((5 - first + 7) % 7) + 14);
}

export function dates(now = new Date()) {
  const lisbon = new Date(clock(now.getTime()));
  const today = Math.floor(lisbon.getTime() / DAY) * DAY;
  let day = DATE ? Date.parse(DATE) : thirdFriday(lisbon.getUTCFullYear());
  if (!DATE && day < today) day = thirdFriday(lisbon.getUTCFullYear() + 1);
  const show = (time: number, options: Intl.DateTimeFormatOptions) =>
    new Date(time).toLocaleDateString('en-US', { ...options, timeZone: 'UTC' });
  const year = new Date(day).getUTCFullYear();
  return {
    over: today > day,
    today: today === day,
    minute: lisbon.getUTCHours() * 60 + lisbon.getUTCMinutes(),
    firstTalk: moment(day + (9 * 60 + 30) * 60000), // 09:30
    year,
    next: year + 1,
    long: show(day, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }),
    hotelCode: show(day - 28 * DAY, { month: 'long', day: 'numeric' }),
  };
}

export const conf = {
  name: 'DevHorizon',
  theme: 'Eight single-track talks for front-end and full-stack engineers in one hall by the river.',
  about:
    'DevHorizon is a one-day, single-track conference for engineers who build for the browser. Eight talks in one room, with long breaks between sessions. 480 seats, in English, live captioned.',
  venue: 'Doca Nove Hall',
  city: 'Lisbon',
  address: 'Doca Nove, Alcântara, Lisbon',
  mapUrl: 'https://maps.google.com/?q=Doca+de+Alc%C3%A2ntara+Lisboa',
  tickets: 'tickets@devhorizon.example',
  speak: 'speakers@devhorizon.example',
  sponsor: 'sponsors@devhorizon.example',
  conduct: 'conduct@devhorizon.example',
} as const;

export type Slot = {
  time: string;
  title: string;
  part: 'Morning' | 'Afternoon' | 'Terrace';
  note?: string;
  talk?: { speaker: string; role: string; tile: number };
};

export const schedule: Slot[] = [
  { time: '08:30', part: 'Morning', title: 'Doors, coffee, and pastéis de nata', note: 'Badge pickup opens in the foyer.' },
  { time: '09:15', part: 'Morning', title: 'Welcome and housekeeping' },
  {
    time: '09:30', part: 'Morning', title: 'The Layout Engine in Your Head',
    talk: { speaker: 'Una Castellano', role: 'Principal Engineer, Thimblewhack', tile: 0 },
    note: 'Container queries, subgrid, and :has() have quietly turned CSS into a real layout language. We will rebuild a stubborn responsive component three ways and watch the JavaScript disappear.',
  },
  {
    time: '10:10', part: 'Morning', title: 'Shipping Less JavaScript',
    talk: { speaker: 'Kenji Morisaki', role: 'Staff Engineer, Coral & Pine Goods', tile: 1 },
    note: 'Islands, streaming, and edge rendering as a performance budget. A walkthrough of trimming a production storefront from 480 KB of JS to 90 KB without dropping interactions.',
  },
  { time: '10:50', part: 'Morning', title: 'Coffee break' },
  {
    time: '11:20', part: 'Morning', title: 'Forms Are a Platform',
    talk: { speaker: 'Amara Okonkwo', role: 'Web Platform Lead, Formsnail Works', tile: 2 },
    note: 'Form-associated custom elements, the Constraint Validation API, and the Popover and Anchor primitives let you build a design-system input that validates natively without a framework.',
  },
  {
    time: '12:00', part: 'Morning', title: 'View Transitions Everywhere',
    talk: { speaker: 'Theo Brandt', role: 'Developer Advocate, Moth & Lantern', tile: 3 },
    note: 'Cross-document view transitions ship in browsers today. How to add page transitions to a multi-page site in fifteen lines of CSS, and when to skip them.',
  },
  { time: '12:40', part: 'Afternoon', title: 'Lunch', note: 'Hot buffet in the foyer. Vegan, vegetarian, and gluten-free options labelled.' },
  {
    time: '14:00', part: 'Afternoon', title: 'Local-First, Finally',
    talk: { speaker: 'Priya Raman', role: 'Co-founder, Tidepoolery', tile: 4 },
    note: 'A pragmatic walkthrough of sync engines and CRDTs: building an app that works offline and syncs in the background, plus the three places it gets tricky.',
  },
  {
    time: '14:40', part: 'Afternoon', title: 'oklch in Production',
    talk: { speaker: 'Marco Salvaterra', role: 'Design Engineer, Wobblestone', tile: 5 },
    note: 'Wide-gamut color, perceptual lightness, and relative color syntax in a real product theme. How we migrated our palette to oklch and what improved for contrast.',
  },
  { time: '15:20', part: 'Afternoon', title: 'Coffee break' },
  {
    time: '15:50', part: 'Afternoon', title: 'Testing the Untestable',
    talk: { speaker: 'Hannah Lindqvist', role: 'Engineering Manager, Gristlepip', tile: 6 },
    note: 'Using Playwright, the Trace Viewer, and component testing to write end-to-end tests that catch real regressions without flaking.',
  },
  {
    time: '16:30', part: 'Afternoon', title: 'The Accessibility Tree Is Your API',
    talk: { speaker: 'Diego Fuentes', role: 'Accessibility Engineer, Umbra & Oak', tile: 7 },
    note: 'Treating the accessibility tree as a public contract leads to cleaner HTML semantics and simpler UI tests.',
  },
  { time: '17:10', part: 'Afternoon', title: 'Closing remarks and raffle' },
  { time: '17:30', part: 'Terrace', title: 'After-party on the river terrace', note: 'Drinks and music overlooking the Tagus until 19:30. The sun sets at 18:55.' },
];

export const tickets = [
  { name: 'Early Bird', price: '€219', per: '', includes: 'All eight talks, lunch, coffee and pastries, the terrace party, and recordings within two weeks.', cta: '' },
  { name: 'Standard', price: '€319', per: '', includes: 'Everything in Early Bird, plus the conference T-shirt and stickers.', cta: 'Get a ticket' },
  { name: 'Team', price: '€279', per: 'a seat, 4 or more', includes: 'Everything in Standard, on a single invoice, with seats reserved together and free name swaps up to 48 hours before.', cta: 'Buy team seats' },
];

export const travel = [
  { head: 'From the airport', body: 'Humberto Delgado Airport (LIS) is 20 minutes by taxi or 30 minutes by metro and tram.' },
  { head: 'By tram and train', body: 'The 15E tram and Cascais train line stop at Alcântara, a short walk from the hall. 15 minutes from central Lisbon, 10 from Cais do Sodré.' },
  { head: 'On foot', body: 'A flat 10-minute walk along the riverfront from Alcântara. Signage starts at the tram stop.' },
];

export const hotels = [
  { name: 'Palácio das Gaivotas', body: '7-minute drive. Use code DEVHORIZON for 15% off until' },
  { name: 'Casa do Eléctrico', body: '10-minute walk. Mid-range.' },
  { name: 'Cais Nove Hostel', body: '12 minutes by tram. Private rooms and dorms.' },
];

export const faqs = [
  { q: 'Will the talks be recorded?', a: 'Every talk is recorded. Ticket holders receive the videos within two weeks, and they are public a month later.' },
  { q: 'Can I get an invoice for my company?', a: 'Yes. Every order comes with a VAT invoice, and Team orders settle on a single invoice. Email us if your finance team needs custom details.' },
  { q: 'Do you offer diversity or hardship tickets?', a: 'Yes. We reserve a block of free and discounted tickets each year. Email us to request one.' },
  { q: 'What is the refund policy?', a: 'Full refund up to 30 days before the event, 50% up to 14 days before. After that you can transfer your ticket to someone else for free up to the morning of the conference.' },
];

export const conduct = [
  'DevHorizon is committed to a harassment-free experience for everyone, regardless of gender, identity, orientation, disability, ethnicity, religion, or experience level.',
  'Harassment, slurs, and unwelcome attention are not tolerated on stage, in the venue, or online. Sponsors and staff follow the same rules as attendees.',
  'Tell any organiser in a yellow lanyard or message the on-call number on your badge if you need help.',
];
