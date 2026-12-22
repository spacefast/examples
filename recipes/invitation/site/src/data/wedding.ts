// All the content for the site lives here so it's easy to change one detail
// without touching markup. Swap any of these and the whole site updates.

export const wedding = {
  partnerA: 'Maya',
  partnerB: 'Daniel',
  partnerAFull: 'Maya Okafor',
  partnerBFull: 'Daniel Reyes',
  hashtag: '#OkaforMeetsReyes',

  // The ceremony date/time, written as an ISO string in the venue's timezone
  // (Pacific, UTC-7 in September). The countdown ticks toward this exact moment.
  dateISO: '2026-09-19T16:30:00-07:00',
  dateLong: 'Saturday, September 19, 2026',
  dateShort: '09.19.26',

  venue: 'Bellecourt Vineyard Estate',
  city: 'Sonoma, California',
  address: '4120 Arnold Drive, Sonoma, CA 95476',
  mapUrl: 'https://maps.google.com/?q=Bellecourt+Vineyard+Estate+Sonoma+CA',

  ceremony: {
    time: '4:30 PM',
    detail: 'Vineyard terrace, beneath the old oak. Doors open at 4:00.',
  },
  reception: {
    time: '6:00 PM – 11:00 PM',
    detail: 'Dinner, dancing, and a late-night taco cart in the barrel room.',
  },
  dressCode: 'Garden formal',
  dressCodeNote:
    'Summer cocktail attire: linen suits, midi or floor-length dresses. Block heels or flats are easier on the lawn.',
} as const;

export const story = [
  {
    year: '2019',
    title: 'A spilled flat white',
    body:
      'Maya was reading at Sightglass in Oakland when Daniel knocked her coffee off the counter. He bought her another and they stayed until closing.',
  },
  {
    year: '2021',
    title: 'Point Reyes',
    body:
      'A rained-out camping trip in Point Reyes turned into two days of Scrabble and diner pie.',
  },
  {
    year: '2022',
    title: 'Temescal and Biscuit',
    body:
      'They moved into a small apartment in Temescal and adopted Biscuit, a 12-pound mutt. He is sitting the wedding out.',
  },
  {
    year: 'Dec 2025',
    title: 'The proposal',
    body:
      'Back on the same bluff in Point Reyes, Daniel proposed with the ring tucked into a thermos of cocoa.',
  },
];

export const travel = [
  {
    name: 'Fly in',
    body:
      'San Francisco (SFO) and Oakland (OAK) are about 75 minutes away. Charles M. Schulz–Sonoma County (STS) is 25 minutes away. A rental car is useful in wine country.',
  },
  {
    name: 'Where to stay',
    body:
      'We have a room block at The Lodge at Sonoma, 15 minutes from the estate. Use code MAYADANIEL when booking by August 19 for the group rate. Sonoma Plaza also has walkable inns.',
  },
  {
    name: 'Getting there',
    body:
      'The estate is at 4120 Arnold Drive, with free on-site parking. A shuttle runs from The Lodge starting at 3:45 PM and returns after the reception.',
  },
];

export const gallery = [
  { seed: 'maya-and-daniel-vineyard', alt: 'Maya and Daniel at golden hour among the vineyard rows' },
  { seed: 'maya-and-daniel-arch', alt: 'An outdoor ceremony arch wrapped in greenery and string lights' },
  { seed: 'maya-and-daniel-table', alt: 'A long reception table set with florals and flickering candles' },
  { seed: 'maya-and-daniel-walk', alt: 'The couple holding hands on a path through the countryside' },
  { seed: 'maya-and-daniel-toast', alt: 'A champagne toast at sunset' },
  { seed: 'maya-and-daniel-dance', alt: 'First dance under warm bistro lighting' },
];

export const registries = [
  {
    name: 'Zola',
    note: 'Kitchen pieces, knives, and a tent.',
    url: 'https://www.zola.com/registry/mayaanddaniel2026',
  },
  {
    name: 'Crate & Barrel',
    note: 'Everyday dishes and a stand mixer.',
    url: 'https://www.crateandbarrel.com/gift-registry/maya-and-daniel',
  },
  {
    name: 'Honeymoon fund',
    note: 'Contributions toward two weeks in Portugal.',
    url: 'https://www.zola.com/registry/mayaanddaniel2026/honeymoon',
  },
];

export const meals = [
  { value: 'chicken', label: 'Herb-roasted chicken with charred lemon' },
  { value: 'salmon', label: 'Pan-seared salmon, summer corn succotash' },
  { value: 'risotto', label: 'Wild mushroom risotto (vegan)' },
  { value: 'kids', label: "Kids' plate: buttered pasta and fruit" },
];

export const faqs = [
  {
    q: 'Can I bring a plus-one?',
    a: 'Your invitation names everyone invited. If it says "and guest," bring someone. Ask us if you are unsure.',
  },
  {
    q: 'Are kids welcome?',
    a: "Yes. We have a kids' plate on the menu and a quiet room with a sitter from 7:00 PM.",
  },
  {
    q: 'What about parking?',
    a: 'Free on-site parking, and cars can stay overnight until the next morning. A shuttle also runs both ways from The Lodge at Sonoma.',
  },
  {
    q: 'What if it rains?',
    a: 'The estate has a covered barrel room on standby. Dress for a warm afternoon and a cool evening.',
  },
  {
    q: 'When should I RSVP by?',
    a: 'Please reply by August 19, 2026 using the form above.',
  },
  {
    q: 'Are phones allowed?',
    a: 'Please keep phones away during the ceremony. Our photographer will cover it and we will share the photos afterward.',
  },
];
