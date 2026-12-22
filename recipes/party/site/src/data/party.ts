// Everything the invite says lives here, so changing one detail never means
// hunting through markup. Swap a value and the whole page updates.

export const party = {
  host: 'Mia',
  hostFull: 'Mia Castellano',
  occasion: 'is turning 30',
  hashtag: '#Mia30',

  // The party start time as an ISO string in the venue's timezone (US Eastern,
  // UTC-4 in July). The countdown ticks toward this exact moment.
  dateISO: '2026-07-25T19:00:00-04:00',
  dateLong: 'Saturday, July 25, 2026',
  dateShort: '07.25.26',
  timeRange: '7:00 PM – late',
  doorsNote: 'Doors at 7:00, toast at 8:00, cake at 9:30.',

  venueName: 'The Lantern Rooftop',
  venueFloor: '14th floor, above the Foundry Hotel',
  address: '88 Greenpoint Avenue, Brooklyn, NY 11222',
  city: 'Brooklyn, New York',
  // Plain map link + an embeddable query.
  mapQuery: 'Foundry+Hotel+88+Greenpoint+Ave+Brooklyn+NY',
  mapUrl: 'https://maps.google.com/?q=88+Greenpoint+Avenue+Brooklyn+NY+11222',

  dressCode: 'Cocktail glam',
  dressCodeNote:
    'Sequins, a sharp suit, or something you rarely get to wear. The terrace has cobbles, so block heels or flats are easier.',

  // The RSVP deadline.
  rsvpBy: 'July 11',
  rsvpByLong: 'Saturday, July 11, 2026',
} as const;

// The run of show — what's happening when, shown as a vertical timeline.
export const schedule = [
  { time: '7:00', title: 'Doors and welcome drinks', detail: 'Grab a drink on the terrace.' },
  { time: '8:00', title: 'Toast', detail: 'Short toast on the rooftop.' },
  { time: '8:30', title: 'Dinner from the grill', detail: 'Wood-fired flatbreads, skewers, and a cheese table.' },
  { time: '9:30', title: 'Cake', detail: 'Three tiers and candles.' },
  { time: '10:00', title: 'Dance floor opens', detail: 'DJ Remy plays until closing.' },
  { time: 'Late', title: 'Last song', detail: 'Closing time on the terrace.' },
];

// Practical details rendered as a tidy card grid.
export const details = [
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

// A handful of photos that set the mood.
export const gallery = [
  { seed: 'mia30-balloons', alt: 'A cluster of gold and blush balloons against a dark wall' },
  { seed: 'mia30-rooftop', alt: 'A rooftop terrace strung with warm fairy lights at dusk' },
  { seed: 'mia30-cheers', alt: 'Friends clinking champagne glasses in a toast' },
  { seed: 'mia30-confetti', alt: 'Confetti raining down over a crowd on a dance floor' },
];
