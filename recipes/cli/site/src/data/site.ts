// Single source of truth for the Drift landing page.

export const project = {
  name: 'Drift',
  bin: 'drift',
  tagline: 'Schema-to-SQL database migrations',
  blurb:
    'Drift compares your TypeScript schema to a live database and writes a numbered SQL migration file you review before running.',
  install: 'npm i -D @example/drift-cli',
  ecosystem: 'Node and TypeScript',
  version: 'v2.4.0',
  license: 'MIT',
  // Drift is fictional, so its outside links go to example.com. Put your own here.
  repo: 'https://example.com/#drift-github',
  discord: 'https://example.com/#drift-discord',
  contributing: 'https://example.com/#drift-contributing',
  releases: 'https://example.com/#drift-releases',
  npm: 'https://example.com/#drift-npm',
};

export const databases = ['PostgreSQL', 'MySQL', 'SQLite', 'PlanetScale', 'Neon', 'Turso'];

export const quickStart = [
  {
    cmd: 'drift init',
    note: 'Reads DATABASE_URL, detects the dialect, and writes drift.config.ts with an empty migrations folder.',
  },
  {
    cmd: 'drift generate add_orders_table',
    note: 'Compares your schema to the live database and writes a numbered SQL migration with up and down steps.',
  },
  { cmd: 'drift status', note: 'Lists the migrations that have not run yet.' },
  {
    cmd: 'drift push',
    note: 'Runs pending migrations in CI, locally, or in production and records each applied file.',
  },
];

// The replay in the hero. `kind` says when a line appears and how it is marked:
//   same = already in the database (step 1), add = new in schema.ts (step 2),
//   sql  = written to the migration (step 3), down = what a rollback removes (step 3).
export type LineKind = 'same' | 'add' | 'sql' | 'down';
export interface DiffFile {
  file: string;
  title: string;
  lang: 'typescript' | 'sql';
  lines: [LineKind, string][];
}

export const schemaDiff: DiffFile = {
  file: 'schema.ts',
  title: 'Define the schema in TypeScript',
  lang: 'typescript',
  lines: [
    ['same', "export const customers = table('customers', {"],
    ['same', "  id:        uuid('id').primaryKey(),"],
    ['same', "  email:     text('email').notNull(),"],
    ['same', '});'],
    ['same', ''],
    ['add', "export const orders = table('orders', {"],
    ['add', "  id:        uuid('id').primaryKey().default('gen_random_uuid()'),"],
    ['add', "  email:     text('email').notNull(),"],
    ['add', "  total:     int('total_cents').notNull(),"],
    ['add', "  status:    text('status').notNull().default('pending'),"],
    ['add', "  createdAt: timestamp('created_at').notNull().default('now()'),"],
    ['add', '});'],
  ],
};

export const migrationDiff: DiffFile = {
  file: '0007_add_orders_table.sql',
  title: 'Review the generated SQL',
  lang: 'sql',
  lines: [
    ['sql', '-- up'],
    ['sql', 'CREATE TABLE "orders" ('],
    ['sql', '  "id"          uuid PRIMARY KEY DEFAULT gen_random_uuid(),'],
    ['sql', '  "email"       text NOT NULL,'],
    ['sql', '  "total_cents" integer NOT NULL,'],
    ['sql', '  "status"      text NOT NULL DEFAULT \'pending\','],
    ['sql', '  "created_at"  timestamptz NOT NULL DEFAULT now()'],
    ['sql', ');'],
    ['sql', ''],
    ['down', '-- down'],
    ['down', 'DROP TABLE "orders";'],
  ],
};

export const replaySteps = [
  'Step 1 of 3: Introspect database',
  'Step 2 of 3: Diff schema.ts',
  'Step 3 of 3: Write 0007_add_orders_table.sql',
];
export const replayDone = {
  summary: '1 table added, 0 columns dropped',
  next: 'Ready to apply with drift push',
};

export const features = [
  {
    title: 'Single-pass diff',
    body: 'A Rust diff engine reads your schema and introspects the live database in one pass.',
  },
  {
    title: 'TypeScript schema',
    body: 'Column names, types, and relations are checked at compile time. Rename a column and every query that references it fails typechecking.',
  },
  {
    title: 'Auto-detected config',
    body: 'drift init reads DATABASE_URL, detects the dialect, and writes drift.config.ts.',
  },
  {
    title: 'Works alongside any query layer',
    body: 'Drift only manages migrations. Keep Prisma, Drizzle, Kysely, or raw SQL for queries across Postgres, MySQL, and SQLite.',
  },
  {
    title: 'Plain SQL files',
    body: 'Every migration is a numbered .sql file in git. Read it, edit it, and review it in a pull request.',
  },
  {
    title: 'Down migrations and dry runs',
    body: 'Each file includes a down step and blocks destructive changes by default. Run drift push --dry-run to print the plan or drift rollback to revert the last batch.',
  },
];

export const community = [
  {
    title: 'GitHub',
    body: 'Browse source code, file bugs, and track releases.',
    href: project.repo,
  },
  {
    title: 'Discord',
    body: 'Ask dialect questions and share migration setups.',
    href: project.discord,
  },
  {
    title: 'Contributing',
    body: 'Add dialect adapters, fix edge cases, or improve error output.',
    href: project.contributing,
  },
];

export const docCards = [
  {
    title: 'Quickstart',
    body: 'Install Drift and apply a first migration.',
    href: 'https://example.com/#drift-quickstart',
  },
  {
    title: 'Schema reference',
    body: 'Column types, constraints, and relation helpers with examples.',
    href: 'https://example.com/#drift-schema',
  },
  {
    title: 'CI recipes',
    body: 'GitHub Actions workflows that fail builds on unreviewed schema drift.',
    href: 'https://example.com/#drift-ci',
  },
  {
    title: 'Adopt in an existing repo',
    body: 'Add Drift to a Prisma, Drizzle, or Rails database.',
    href: 'https://example.com/#drift-adopt',
  },
];
