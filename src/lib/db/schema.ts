import {
  pgTable,
  pgEnum,
  uuid,
  text,
  integer,
  boolean,
  timestamp,
  customType,
  index,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

const bytea = customType<{ data: Buffer; driverData: Buffer }>({
  dataType: () => 'bytea',
});

export const roleEnum = pgEnum('role', ['ADMIN', 'EDITOR']);
export const enquiryKindEnum = pgEnum('enquiry_kind', ['CONTACT', 'RFQ']);
export const enquiryStatusEnum = pgEnum('enquiry_status', ['NEW', 'IN_PROGRESS', 'CLOSED', 'SPAM']);
export const articleStatusEnum = pgEnum('article_status', ['DRAFT', 'PUBLISHED']);
export const teamGroupEnum = pgEnum('team_group', ['Executive', 'Brokers', 'Governance']);
export const quoteCategoryEnum = pgEnum('quote_category', ['Bonds', 'T-Bills', 'Eurobonds', 'Money Market', 'Macro']);

const timestamps = {
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
};

export const users = pgTable(
  'users',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    email: text('email').notNull(),
    name: text('name').notNull(),
    passwordHash: text('password_hash').notNull(),
    role: roleEnum('role').notNull().default('EDITOR'),
    active: boolean('active').notNull().default(true),
    lastLoginAt: timestamp('last_login_at', { withTimezone: true }),
    ...timestamps,
  },
  (t) => [uniqueIndex('users_email_idx').on(t.email)],
);

export const sessions = pgTable(
  'sessions',
  {
    /** SHA-256 hash of the session token; the raw token only lives in the cookie. */
    id: text('id').primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    userAgent: text('user_agent'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('sessions_user_idx').on(t.userId)],
);

export const enquiries = pgTable(
  'enquiries',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    reference: text('reference').notNull(),
    kind: enquiryKindEnum('kind').notNull(),
    status: enquiryStatusEnum('status').notNull().default('NEW'),
    institution: text('institution').notNull(),
    name: text('name').notNull(),
    email: text('email'),
    phone: text('phone').notNull(),
    category: text('category').notNull(),
    desk: text('desk').notNull(),
    mandate: text('mandate'),
    notional: text('notional'),
    message: text('message'),
    sourcePath: text('source_path'),
    ipHash: text('ip_hash'),
    internalNotes: text('internal_notes'),
    emailNotified: boolean('email_notified').notNull().default(false),
    ...timestamps,
  },
  (t) => [
    uniqueIndex('enquiries_reference_idx').on(t.reference),
    index('enquiries_status_idx').on(t.status, t.createdAt),
  ],
);

export const media = pgTable('media', {
  id: uuid('id').primaryKey().defaultRandom(),
  filename: text('filename').notNull(),
  mime: text('mime').notNull(),
  size: integer('size').notNull(),
  width: integer('width'),
  height: integer('height'),
  data: bytea('data').notNull(),
  uploadedBy: uuid('uploaded_by').references(() => users.id, { onDelete: 'set null' }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const articles = pgTable(
  'articles',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    slug: text('slug').notNull(),
    title: text('title').notNull(),
    category: text('category').notNull(),
    deskTag: text('desk_tag'),
    authorName: text('author_name').notNull(),
    authorRole: text('author_role'),
    excerpt: text('excerpt').notNull(),
    pullQuote: text('pull_quote'),
    /** Plain text. Blank line = new paragraph, "## " = subheading, "> " = quote. */
    body: text('body').notNull(),
    coverImage: text('cover_image'),
    coverAlt: text('cover_alt'),
    status: articleStatusEnum('status').notNull().default('DRAFT'),
    publishedAt: timestamp('published_at', { withTimezone: true }),
    ...timestamps,
  },
  (t) => [uniqueIndex('articles_slug_idx').on(t.slug), index('articles_pub_idx').on(t.status, t.publishedAt)],
);

export const marketQuotes = pgTable('market_quotes', {
  id: uuid('id').primaryKey().defaultRandom(),
  code: text('code').notNull(),
  category: quoteCategoryEnum('category').notNull(),
  yieldPct: text('yield_pct').notNull(),
  changeBps: integer('change_bps').notNull().default(0),
  tenor: text('tenor'),
  price: text('price'),
  sortOrder: integer('sort_order').notNull().default(0),
  visible: boolean('visible').notNull().default(true),
  ...timestamps,
});

export const teamMembers = pgTable(
  'team_members',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    slug: text('slug').notNull(),
    name: text('name').notNull(),
    role: text('role').notNull(),
    group: teamGroupEnum('group').notNull(),
    bio: text('bio').notNull(),
    photo: text('photo'),
    sortOrder: integer('sort_order').notNull().default(0),
    visible: boolean('visible').notNull().default(true),
    ...timestamps,
  },
  (t) => [uniqueIndex('team_slug_idx').on(t.slug)],
);

export const auditLog = pgTable('audit_log', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'set null' }),
  action: text('action').notNull(),
  entity: text('entity').notNull(),
  entityId: text('entity_id'),
  detail: text('detail'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export type User = typeof users.$inferSelect;
export type Enquiry = typeof enquiries.$inferSelect;
export type Article = typeof articles.$inferSelect;
export type MarketQuote = typeof marketQuotes.$inferSelect;
export type TeamMember = typeof teamMembers.$inferSelect;
