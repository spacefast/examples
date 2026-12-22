// Single source of truth for the docs site: product metadata, the sidebar
// navigation tree, the version switcher, and the client-side search index.

export const site = {
  name: 'Ledger',
  tagline: 'Type-safe reactive store for TypeScript',
  blurb:
    'Define typed collections, subscribe to reactive queries, and persist to IndexedDB in 4 kB with zero dependencies.',
  // Ledger is fictional, so its outside links go to example.com. Put your own here.
  repo: 'https://example.com/#ledger-github',
  npm: 'https://example.com/#ledger-npm',
  currentVersion: 'v2.4',
};

export const versions = [
  { label: 'v2.4', current: true },
  { label: 'v2.3' },
  { label: 'v1.x' },
];

export type NavLink = { title: string; href: string };
export type NavGroup = { title: string; items: NavLink[] };

export const nav: NavGroup[] = [
  {
    title: 'Introduction',
    items: [
      { title: 'Overview', href: '/' },
      { title: 'Getting started', href: '/getting-started/' },
    ],
  },
  {
    title: 'Guides',
    items: [
      { title: 'Reactive queries', href: '/guides/reactive-queries/' },
      { title: 'Persistence', href: '/guides/persistence/' },
      { title: 'Schema migrations', href: '/guides/migrations/' },
    ],
  },
  {
    title: 'Reference',
    items: [
      { title: 'API reference', href: '/api/' },
      { title: 'Changelog', href: '/changelog/' },
    ],
  },
];

// Flat index the ⌘K search filters over. Kept hand-written so the example has
// no build-time indexing step — in a real project you'd generate this.
export type SearchDoc = {
  title: string;
  section: string;
  href: string;
  text: string;
};

export const searchIndex: SearchDoc[] = [
  {
    title: 'Overview',
    section: 'Introduction',
    href: '/',
    text: 'What Ledger is, why local-first, feature highlights, install, quick example.',
  },
  {
    title: 'Getting started',
    section: 'Introduction',
    href: '/getting-started/',
    text: 'Install ledger, create a store, define typed collections, insert and query, wire up React.',
  },
  {
    title: 'Reactive queries',
    section: 'Guides',
    href: '/guides/reactive-queries/',
    text: 'live() subscriptions, where filters, sort and limit, derived queries, fine-grained updates.',
  },
  {
    title: 'Persistence',
    section: 'Guides',
    href: '/guides/persistence/',
    text: 'IndexedDB adapter, localStorage adapter, sync flush, offline-first, storage quotas.',
  },
  {
    title: 'Schema migrations',
    section: 'Guides',
    href: '/guides/migrations/',
    text: 'Versioned schemas, migration steps, renaming fields, backfilling data, safe upgrades.',
  },
  {
    title: 'createLedger()',
    section: 'API',
    href: '/api/#createledger',
    text: 'Create a store from a map of collections with options for persistence and schema version.',
  },
  {
    title: 'collection()',
    section: 'API',
    href: '/api/#collection',
    text: 'Declare a typed collection with an id key and optional indexes.',
  },
  {
    title: 'Collection.where()',
    section: 'API',
    href: '/api/#where',
    text: 'Filter records with a predicate and chain sort, limit, and live.',
  },
  {
    title: 'Query.live()',
    section: 'API',
    href: '/api/#live',
    text: 'Turn a query into a reactive subscription that re-emits on change.',
  },
  {
    title: 'Changelog',
    section: 'Reference',
    href: '/changelog/',
    text: 'Release notes for Ledger v2.4, v2.3, v2.0, and v1.x.',
  },
];

// Records and starting query for the live query on the overview page.
export const tasks = [
  { id: 't1', title: 'Write the quickstart', project: 'docs', priority: 2, done: true },
  { id: 't2', title: 'Document offset()', project: 'docs', priority: 1, done: false },
  { id: 't3', title: 'Fix hydration order', project: 'core', priority: 1, done: false },
  { id: 't4', title: 'Add Svelte example', project: 'docs', priority: 3, done: false },
  { id: 't5', title: 'Drop the v1 shim', project: 'core', priority: 3, done: true },
  { id: 't6', title: 'Test Safari quota errors', project: 'core', priority: 2, done: false },
];
export const sampleTask = { title: 'Proofread the API page', project: 'docs', priority: 1, done: false };
export const liveQuery = `db.tasks
  .where((t) => !t.done)
  .sort('priority')
  .limit(5)
  .live()`;
