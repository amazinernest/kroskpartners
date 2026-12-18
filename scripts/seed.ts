/**
 * Idempotent seed: loads the content that existed on the previous website
 * (articles, team, indicative market levels) into the database.
 * Existing rows (matched by slug / code) are left untouched so admin edits survive.
 */
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { eq } from 'drizzle-orm';
import * as schema from '../src/lib/db/schema';
import { ARTICLES } from './seed-data/articles';
import { TEAM_MEMBERS } from './seed-data/team';
import { MARKET_DATA } from './seed-data/marketData';
import { loadEnv } from './env';

loadEnv();
const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

async function main() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const db = drizzle(pool, { schema });

  let a = 0;
  for (const art of ARTICLES) {
    const exists = await db.query.articles.findFirst({ where: eq(schema.articles.slug, art.slug) });
    if (exists) continue;
    await db.insert(schema.articles).values({
      slug: art.slug,
      title: art.title,
      category: art.category,
      deskTag: art.deskTag,
      authorName: art.author,
      authorRole: art.authorRole,
      excerpt: art.excerpt,
      pullQuote: art.pullQuote,
      body: art.content.join('\n\n'),
      coverImage: art.image,
      coverAlt: `Illustrative chart artwork for “${art.title}”`,
      status: 'PUBLISHED',
      publishedAt: new Date(art.date + ' 09:00 GMT+0100'),
    });
    a++;
  }

  let t = 0;
  for (const [i, m] of TEAM_MEMBERS.entries()) {
    const slug = slugify(m.name);
    const exists = await db.query.teamMembers.findFirst({ where: eq(schema.teamMembers.slug, slug) });
    if (exists) continue;
    await db.insert(schema.teamMembers).values({ slug, name: m.name, role: m.role, group: m.category, bio: m.bio, photo: m.image, sortOrder: i });
    t++;
  }

  let q = 0;
  const existingQuotes = await db.select().from(schema.marketQuotes);
  if (existingQuotes.length === 0) {
    for (const [i, d] of MARKET_DATA.entries()) {
      const bps = parseInt(d.change.replace(/[^0-9-]/g, ''), 10) || 0;
      await db.insert(schema.marketQuotes).values({
        code: d.code,
        category: d.category,
        yieldPct: d.yieldVal.replace('%', ''),
        changeBps: d.dir === 'down' ? -Math.abs(bps) : Math.abs(bps),
        tenor: d.tenor ?? null,
        price: d.indicativePrice ?? null,
        sortOrder: i,
      });
      q++;
    }
  }
  console.log(`Seeded: ${a} articles, ${t} team members, ${q} market levels.`);
  await pool.end();
}
main().catch((e) => { console.error(e); process.exit(1); });
