// Everything the invite says lives here. Swap a value and the whole page updates.

// Set your own date as 'YYYY-MM-DD'. While this is empty, the example uses the next fourth
// Saturday in July that guests still have time to reply to.
const DATE = '';
const ZONE = 'America/New_York'; // the venue's time zone
const REPLY_DAYS = 14; // replies close this many days before
const DAY = 86400000;

// The clock at the venue for a given moment, kept as if it were UTC.
const clock = (time: number) =>
  Date.parse(`${new Date(time).toLocaleString('sv-SE', { timeZone: ZONE }).replace(' ', 'T')}Z`);
// The moment that clock shows a given time, in summer or winter.
const moment = (time: number) => {
  const near = 2 * time - clock(time);
  return near + time - clock(near);
};

function fourthSaturday(year: number) {
  const first = new Date(Date.UTC(year, 6, 1)).getUTCDay();
  return Date.UTC(year, 6, 1 + ((6 - first + 7) % 7) + 21);
}

export function dates(now = new Date()) {
  const today = Math.floor(clock(now.getTime()) / DAY) * DAY;
  const year = new Date(today).getUTCFullYear();
  let night = DATE ? Date.parse(DATE) : fourthSaturday(year);
  if (!DATE && night - REPLY_DAYS * DAY < today) night = fourthSaturday(year + 1);
  const show = (time: number, options: Intl.DateTimeFormatOptions) =>
    new Date(time).toLocaleDateString('en-US', { ...options, timeZone: 'UTC' });
  const replyBy = night - REPLY_DAYS * DAY;
  return {
    over: today > night,
    day: new Date(night).toISOString().slice(0, 10),
    start: moment(night + 19 * 3600000), // doors open at 7:00 PM
    long: show(night, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }),
    full: show(night, { month: 'long', day: 'numeric', year: 'numeric' }),
    short: show(night, { month: 'long', day: 'numeric' }),
    replyBy: show(replyBy, { month: 'long', day: 'numeric' }),
    replyByLong: show(replyBy, { weekday: 'long', month: 'long', day: 'numeric' }),
  };
}

export const party = {
  host: 'Mia',
  hostFull: 'Mia Castellano',
  hashtag: '#Mia30',
  timeRange: '7:00 PM to late',
  venueName: 'The Lantern Rooftop',
  venueFloor: '14th floor, above the Foundry Hotel',
  address: '88 Greenpoint Avenue, Brooklyn, NY 11222',
  city: 'Brooklyn',
  mapUrl: 'https://maps.google.com/?q=88+Greenpoint+Avenue+Brooklyn+NY+11222',
} as const;

// The run of show.
export const schedule = [
  { time: '7:00', title: 'Doors and welcome drinks', detail: 'Grab a drink on the terrace.' },
  { time: '8:00', title: 'Toast', detail: 'Short toast on the rooftop.' },
  { time: '8:30', title: 'Dinner from the grill', detail: 'Wood-fired flatbreads, skewers, and a cheese table.' },
  { time: '9:30', title: 'Cake', detail: 'Three tiers and candles.' },
  { time: '10:00', title: 'Dance floor opens', detail: 'DJ Remy plays until closing.' },
  { time: 'Late', title: 'Last song', detail: 'Closing time on the terrace.' },
];

// What guests ask about.
export const details = [
  {
    title: 'Cocktail glam',
    body: 'Sequins, a sharp suit, or something you rarely get to wear. The terrace has cobbles, so block heels or flats are easier.',
  },
  {
    title: 'Open bar',
    body: 'Signature "Mia at Midnight" cocktail, natural wines, local beer, and mocktails.',
  },
  {
    title: 'Dinner and late snacks',
    body: 'Grilled flatbreads and skewers at 8:30, plus late-night fries. Note allergies in your RSVP.',
  },
  {
    title: 'Covered rooftop',
    body: 'Heated, covered terrace overlooking the skyline. Rain or shine; bring a layer for later.',
  },
  {
    title: 'No gifts',
    body: 'Just show up. Bring a bottle to share or add a song to the playlist if you want.',
  },
];

// How to actually get there.
export const directions = [
  {
    name: 'By subway',
    body: 'Take the G to Greenpoint Avenue, second exit, a 3-minute walk. The L to Bedford and a short cab also works from Manhattan.',
  },
  {
    name: 'By car and rideshare',
    body: 'Drop-off is at the Foundry Hotel entrance on Greenpoint Ave. Street parking opens up after 7:00 PM, and there is a paid lot half a block east on West Street.',
  },
  {
    name: 'Getting upstairs',
    body: 'Walk into the Foundry lobby and tell the host you are with the Castellano party for the express elevator to the 14th-floor rooftop.',
  },
];

// Meal / dietary options for the RSVP.
export const meals = [
  { value: 'everything', label: 'Everything' },
  { value: 'vegetarian', label: 'Vegetarian' },
  { value: 'vegan', label: 'Vegan' },
  { value: 'gluten-free', label: 'Gluten-free' },
  { value: 'pescatarian', label: 'Pescatarian' },
];
