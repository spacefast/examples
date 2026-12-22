// All the content for the site lives here. Change a detail once and every page part follows.

// Set your own date as 'YYYY-MM-DD'. While this is empty, the example uses the next third
// Saturday in September that guests still have time to reply to.
const DATE = '';
const ZONE = 'America/Los_Angeles'; // the venue's time zone
const REPLY_DAYS = 31; // replies close this many days before
const DAY = 86400000;

function thirdSaturday(year: number) {
  const first = new Date(Date.UTC(year, 8, 1)).getUTCDay();
  return Date.UTC(year, 8, 1 + ((6 - first + 7) % 7) + 14);
}

export function dates(now = new Date()) {
  // Today at the venue, wherever the guest is.
  const today = Date.parse(now.toLocaleDateString('sv-SE', { timeZone: ZONE }));
  const year = new Date(today).getUTCFullYear();
  let wedding = DATE ? Date.parse(DATE) : thirdSaturday(year);
  if (!DATE && wedding - REPLY_DAYS * DAY < today) wedding = thirdSaturday(year + 1);
  const show = (time: number, options: Intl.DateTimeFormatOptions) =>
    new Date(time).toLocaleDateString('en-US', { ...options, timeZone: 'UTC' });
  const replyBy = wedding - REPLY_DAYS * DAY;
  const days = Math.max(0, Math.round((wedding - today) / DAY));
  return {
    over: today > wedding,
    day: new Date(wedding).toISOString().slice(0, 10),
    countdown: days === 0 ? 'Today' : days === 1 ? '1 day to go' : `${days} days to go`,
    long: show(wedding, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }),
    full: show(wedding, { month: 'long', day: 'numeric', year: 'numeric' }),
    short: show(wedding, { month: 'long', day: 'numeric' }),
    replyBy: show(replyBy, { month: 'long', day: 'numeric' }),
    replyByFull: show(replyBy, { month: 'long', day: 'numeric', year: 'numeric' }),
  };
}

export const wedding = {
  partnerA: 'Maya',
  partnerB: 'Daniel',
  partnerAFull: 'Maya Okafor',
  partnerBFull: 'Daniel Reyes',
  hashtag: '#OkaforMeetsReyes',
  venue: 'Bellecourt Vineyard Estate',
  city: 'Sonoma, California',
  address: '4120 Arnold Drive, Sonoma, CA 95476',
  mapUrl: 'https://maps.google.com/?q=4120+Arnold+Drive+Sonoma+CA+95476',
  time: '4:30 PM',
};

export const day = [
  { time: '4:00 PM', what: 'Doors open' },
  { time: '4:30 PM', what: 'Ceremony on the vineyard terrace, beneath the old oak' },
  { time: '6:00 PM', what: 'Dinner and dancing in the barrel room, with a late-night taco cart' },
  { time: '11:00 PM', what: 'Last shuttle' },
];

export const dress =
  'Garden formal: linen suits, midi or floor-length dresses. Block heels or flats are easier on the lawn. Sonoma is warm during the day and cool after sunset.';

export const story = [
  { year: '2019', body: 'Daniel knocked Maya’s coffee off the counter of an Oakland café. He bought her another and they stayed until closing.' },
  { year: '2021', body: 'A rained-out camping trip in Point Reyes turned into two days of Scrabble and diner pie.' },
  { year: '2022', body: 'They moved to Temescal and adopted Biscuit, a 12-pound mutt. He is sitting the wedding out.' },
  { year: '2025', body: 'Back on the same bluff in Point Reyes, Daniel proposed with the ring tucked into a thermos of cocoa.' },
];

export const gifts =
  'No gifts expected. If you would like to send something, we are saving for two weeks in Portugal. There will be a box for cards by the barrel room door.';

export const meals = [
  { value: 'chicken', label: 'Herb-roasted chicken with charred lemon' },
  { value: 'salmon', label: 'Pan-seared salmon, summer corn succotash' },
  { value: 'risotto', label: 'Wild mushroom risotto (vegan)' },
  { value: 'kids', label: "Kids' plate: buttered pasta and fruit" },
];

export const faqs = [
  { q: 'Can I bring a plus-one?', a: 'Your invitation names everyone invited. If it says "and guest," bring someone. Ask us if you are unsure.' },
  { q: 'Are kids welcome?', a: "Yes. We have a kids' plate on the menu and a quiet room with a sitter from 7:00 PM." },
  { q: 'What if it rains?', a: 'The estate has a covered barrel room on standby. Dress for a warm afternoon and a cool evening.' },
  { q: 'Are phones allowed?', a: 'Please keep phones away during the ceremony. Our photographer will cover it and we will share the photos afterward.' },
];
