// Pricing tiers. `recommended` highlights the middle option; the Accept section
// and the server in replies.ts
// read `id`, `name`, and `price` to build the agreement.
export const tiers = [
  {
    id: 'essential',
    name: 'Essential',
    price: 18000,
    cadence: 'fixed project fee',
    tagline: 'A focused refresh to get you looking sharp, fast.',
    features: [
      'Brand identity refresh',
      '6-page website',
      'CMS for blog & landing pages',
      '1 training session',
      '30-day warranty',
    ],
    excludes: ['Full brand guidelines book', 'Ongoing retainer'],
    recommended: false,
  },
  {
    id: 'signature',
    name: 'Signature',
    price: 32000,
    cadence: 'fixed project fee',
    tagline: 'The complete rebrand and site, built to scale.',
    features: [
      'Full brand identity system',
      '40-page brand guidelines book',
      '12-page website + design system',
      'Editable CMS for the whole site',
      '2 training sessions + Loom library',
    ],
    excludes: [],
    recommended: true,
  },
  {
    id: 'partner',
    name: 'Partner',
    price: 54000,
    cadence: 'project + 3-month retainer',
    tagline: 'Everything, plus a team in your corner after launch.',
    features: [
      'Everything in Signature',
      '3-month post-launch retainer',
      'Monthly design & growth sessions',
      'Priority Slack support',
      'Quarterly performance reporting',
    ],
    excludes: [],
    recommended: false,
  },
];
