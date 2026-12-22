// One place for the blog's identity — name, voice, author, social links.
// Swap these and the whole site re-skins itself.
export const site = {
  title: 'Margins',
  tagline: 'Frontend notes by Mara Ellison.',
  description:
    'Frontend engineering notes on HTML, CSS, JavaScript, and web performance by Mara Ellison.',
  author: {
    name: 'Mara Ellison',
    role: 'Frontend engineer',
    bio: 'Frontend engineer in Lisbon working on design systems and web performance.',
    location: 'Lisbon, Portugal',
    avatar: 'https://i.pravatar.cc/240?img=47',
  },
  nav: [
    { label: 'Writing', href: '/' },
    { label: 'Tags', href: '/tags/' },
    { label: 'About', href: '/about/' },
    { label: 'RSS', href: '/rss.xml' },
  ],
  social: [
    { label: 'GitHub', href: 'https://github.com' },
    { label: 'Mastodon', href: 'https://mastodon.social' },
    { label: 'Email', href: 'mailto:hello@margins.blog' },
  ],
};

export function formatDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

// A rough reading-time estimate from the raw markdown body. Good enough to
// set expectations; nobody is auditing the math.
export function readingTime(body: string): number {
  const words = body.trim().split(/\s+/).length;
  return Math.max(1, Math.round(words / 200));
}
