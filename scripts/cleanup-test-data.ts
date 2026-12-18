/** Removes records created by the end-to-end test suite (titles/names marked "E2E"). */
import { Pool } from 'pg';
import { loadEnv } from './env';
loadEnv();
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const q = async (sql: string) => (await pool.query(sql)).rowCount;
(async () => {
  console.log('enquiries', await q(`delete from enquiries where institution like '%E2E%' or institution like '%SPAMTEST%' or internal_notes like '%E2E%'`));
  console.log('articles', await q(`delete from articles where title like 'E2E article%' or title = 'Bad upload test'`));
  console.log('team', await q(`delete from team_members where name like '%E2E%'`));
  console.log('quotes', await q(`delete from market_quotes where code like 'E2E%'`));
  console.log('users', await q(`delete from users where email like 'editor%@example.com'`));
  console.log('media', await q(`delete from media m where not exists (select 1 from articles a where a.cover_image = 'media:' || m.id) and not exists (select 1 from team_members t where t.photo = 'media:' || m.id)`));
  await pool.end();
})();
