import 'server-only';
import { and, asc, desc, eq, ilike, or, sql, lte, ne } from 'drizzle-orm';
import { db, schema } from './db';

/** Public pages degrade to empty content (instead of failing) if the database is unreachable. */
async function safe<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    const e = err as Error & { cause?: Error };
    console.error('[queries] database unavailable:', e.cause?.message ?? e.message);
    return fallback;
  }
}

const published = () => and(eq(schema.articles.status, 'PUBLISHED'), lte(schema.articles.publishedAt, new Date()));

export const PAGE_SIZE = 6;

export async function getArticles(opts: { q?: string; category?: string; page?: number } = {}) {
  return safe(() => getArticlesRaw(opts), { items: [] as (typeof schema.articles.$inferSelect)[], total: 0, page: 1, pages: 1 });
}

async function getArticlesRaw(opts: { q?: string; category?: string; page?: number }) {
  const page = Math.max(1, opts.page ?? 1);
  const filters = [published()];
  if (opts.category) filters.push(eq(schema.articles.category, opts.category));
  if (opts.q) {
    const like = `%${opts.q.replace(/[%_]/g, '')}%`;
    filters.push(or(ilike(schema.articles.title, like), ilike(schema.articles.excerpt, like), ilike(schema.articles.body, like))!);
  }
  const where = and(...filters);
  const [items, [{ count }]] = await Promise.all([
    db.select().from(schema.articles).where(where).orderBy(desc(schema.articles.publishedAt), asc(schema.articles.title)).limit(PAGE_SIZE).offset((page - 1) * PAGE_SIZE),
    db.select({ count: sql<number>`count(*)::int` }).from(schema.articles).where(where),
  ]);
  return { items, total: count, page, pages: Math.max(1, Math.ceil(count / PAGE_SIZE)) };
}

export async function getLatestArticles(limit = 3) {
  return safe(async () => {
    return db.select().from(schema.articles).where(published()).orderBy(desc(schema.articles.publishedAt), asc(schema.articles.title)).limit(limit);
  }, []);
}

export async function getArticleCategories() {
  return safe(async () => {
    const rows = await db.selectDistinct({ category: schema.articles.category }).from(schema.articles).where(published()).orderBy(asc(schema.articles.category));
    return rows.map((r) => r.category);
  }, [] as string[]);
}

export async function getArticle(slug: string) {
  return safe(async () => {
    const a = await db.query.articles.findFirst({ where: and(eq(schema.articles.slug, slug), published()) });
    return a ?? null;
  }, null);
}

export async function getRelatedArticles(slug: string, category: string, limit = 2) {
  return safe(async () => {
    const rows = await db.select().from(schema.articles).where(and(published(), ne(schema.articles.slug, slug))).orderBy(desc(schema.articles.publishedAt)).limit(20);
    return rows.sort((a, b) => Number(b.category === category) - Number(a.category === category)).slice(0, limit);
  }, []);
}

export async function getArticlesByTags(tags: string[], limit = 3) {
  return safe(async () => {
    const rows = await db.select().from(schema.articles).where(published()).orderBy(desc(schema.articles.publishedAt));
    const hits = rows.filter((r) => tags.includes(r.deskTag ?? '') || tags.includes(r.category));
    return (hits.length ? hits : rows).slice(0, limit);
  }, []);
}

export async function getPublishedSlugs() {
  return db.select({ slug: schema.articles.slug, updatedAt: schema.articles.updatedAt }).from(schema.articles).where(published());
}

export async function getQuotes() {
  return safe(async () => {
    const rows = await db.select().from(schema.marketQuotes).where(eq(schema.marketQuotes.visible, true)).orderBy(asc(schema.marketQuotes.sortOrder));
    const asOf = rows.reduce<Date | null>((m, r) => (!m || r.updatedAt > m ? r.updatedAt : m), null);
    return { rows, asOf };
  }, { rows: [], asOf: null });
}

export async function getTeam() {
  return safe(async () => {
    return db.select().from(schema.teamMembers).where(eq(schema.teamMembers.visible, true)).orderBy(asc(schema.teamMembers.sortOrder), asc(schema.teamMembers.name));
  }, []);
}
