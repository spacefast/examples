// The single source for every number and line of commentary in the report.
//
// All of it is sample data for a fictional survey. Every question is single
// choice and its answers sum to `respondents`. Replace it with your own results.

export const meta = {
  title: 'The state of the indie web',
  year: 2025,
  publisher: 'Off-Main-Thread',
  publisherUrl: 'https://example.com/off-main-thread',
  editor: 'Mara Quinn',
  tagline: 'How 4,812 people who make small websites work, host, spend, and get stuck.',
  fieldStart: 'September 8',
  fieldEnd: 'October 3, 2025',
  fieldDays: 26,
  respondents: 4812,
  countries: 71,
  completionRate: 82,
};

export const methodology = [
  'This report shows sample data. The survey, its respondents, and its results are made up to demonstrate the format.',
  'The survey stayed open for 26 days, from September 8 to October 3, 2025. We received 4,812 complete responses out of 5,869 starts (82% completion). A response counted as complete once all eight questions were answered.',
  'Invitations went out through the Off-Main-Thread newsletter and forums for people who run their own sites. This is a self-selected opt-in group, not a random sample of everyone with a website.',
  'Every question was single choice, about the respondent’s main site. Percentages are rounded to whole numbers. Raw counts for every question appear below.',
];

export interface Count {
  label: string;
  value: number;
}

export const hours: Count[] = [
  { label: 'Under 1', value: 1011 },
  { label: '1 to 3', value: 1684 },
  { label: '4 to 7', value: 1155 },
  { label: '8 to 15', value: 626 },
  { label: '16 or more', value: 336 },
];

export const team: Count[] = [
  { label: 'Just me', value: 2068 },
  { label: '2–10', value: 1395 },
  { label: '11–50', value: 738 },
  { label: '51–200', value: 351 },
  { label: '200+', value: 260 },
];

export const pay: Count[] = [
  { label: 'Nothing', value: 770 },
  { label: 'Under $5', value: 1251 },
  { label: '$5 to $15', value: 1636 },
  { label: '$16 to $40', value: 818 },
  { label: 'Over $40', value: 337 },
];

export const countries: Count[] = [
  { label: 'United States', value: 1540 },
  { label: 'Germany', value: 433 },
  { label: 'United Kingdom', value: 385 },
  { label: 'India', value: 351 },
  { label: 'Canada', value: 264 },
  { label: 'Brazil', value: 207 },
  { label: 'France', value: 192 },
  { label: 'Netherlands', value: 154 },
  { label: 'Australia', value: 144 },
  { label: '62 others', value: 1142 },
];

// again = % of the people who built it this way who would do so again
export const builds: (Count & { again: number })[] = [
  { label: 'Handwritten HTML', value: 722, again: 91 },
  { label: 'Static site generator', value: 818, again: 88 },
  { label: 'AI coding agent', value: 337, again: 79 },
  { label: 'Website builder', value: 1299, again: 64 },
  { label: 'Blog or content system', value: 1155, again: 61 },
  { label: 'App framework', value: 481, again: 57 },
];

// change = percentage points against the 2024 survey; they sum to zero
export const hosting: (Count & { change: number })[] = [
  { label: 'A free tier', value: 1443, change: 4 },
  { label: 'A paid managed host', value: 1251, change: 3 },
  { label: 'Shared hosting', value: 866, change: -6 },
  { label: 'Inside a website builder', value: 770, change: -2 },
  { label: 'My own server', value: 337, change: 2 },
  { label: 'I don’t know', value: 145, change: -1 },
];

export const stuck: Count[] = [
  { label: 'Finding the time', value: 1203 },
  { label: 'Deciding what to put on it', value: 914 },
  { label: 'Making it look right', value: 770 },
  { label: 'Updates that break things', value: 626 },
  { label: 'Domains and DNS', value: 481 },
  { label: 'Getting it to work on phones', value: 337 },
  { label: 'Being found in search', value: 289 },
  { label: 'Paying for it', value: 192 },
];

export const sentimentScale = ['Strongly disagree', 'Disagree', 'Neutral', 'Agree', 'Strongly agree'];

// Percentages in the order of `sentimentScale`; each row sums to 100.
export const sentiment = [
  { statement: 'I would rather own a site than rely on social media', values: [3, 6, 13, 37, 41] },
  { statement: 'Putting a small site online is easy now', values: [5, 11, 16, 41, 27] },
  { statement: 'Keeping up with new tools is exhausting', values: [3, 8, 12, 39, 38] },
  { statement: 'AI tools have changed how I work on my site', values: [7, 12, 18, 35, 28] },
  { statement: 'My site is easier to look after than two years ago', values: [5, 14, 22, 39, 20] },
  { statement: 'I could move my site to another host in a day', values: [17, 30, 26, 19, 8] },
];

export const takeaways = [
  {
    heading: 'Solo makers are the largest group',
    delta: '+6 points',
    body: '43% work on their site alone, up from 37% in 2024. More than half of all respondents give their site three hours a week or less, and finding the time is the most common place to get stuck.',
  },
  {
    heading: 'Simple builds keep people happy',
    delta: '91% would again',
    body: 'Handwritten HTML and static site generators account for a third of sites, and about nine in ten of their makers would do it the same way again. App frameworks sit lowest at 57%.',
  },
  {
    heading: 'Shared hosting is losing people',
    delta: '−6 points',
    body: 'Shared hosting fell from 24% to 18%. Free tiers and paid managed hosts picked up most of the difference, and a few more people now run their own server.',
  },
  {
    heading: 'Easy to publish, tiring to follow',
    delta: '77% are tired',
    body: '68% agree that putting a small site online is easy now, while 77% find keeping up with new tools exhausting. Only 27% think they could move to another host in a day.',
  },
];
