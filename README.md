# Krosk Partners

Website and administration platform for a Lagos inter dealer broker, with a Treasury Bill yield calculator, trading desk pages and a private dashboard. Designed and developed by [E65web Studio](https://www.e65web.com.ng/).

**[Visit the live site](https://www.kroskpartners.com/)** | **[Read the case study](https://www.e65web.com.ng/work/krosk-partners/)**

[![Krosk Partners](https://raw.githubusercontent.com/amazinernest/e65web-studio/main/assets/work/krosk-1.webp)](https://www.kroskpartners.com/)

Website for **Krosk Partners Limited**, FMDQ Associate Member Inter-Dealer Broker (Lagos), rebuilt as a
Next.js application with a PostgreSQL-backed content and enquiry system.

- Public site: home, about, team, four trading-desk pages, yield calculator, insights (search, filters,
  pagination, articles), FAQ, contact & onboarding, privacy, terms, custom 404/error pages.
- Working forms: request-for-quote (modal, available site-wide) and contact/onboarding, both validated on the
  client and server, stored in PostgreSQL, and optionally emailed to the desk.
- Admin (`/admin`): enquiries & RFQs (status, notes, search, CSV export), insights CMS with image upload,
  indicative market levels (homepage ticker), team profiles, user management with roles, password change.

See also: [`docs/DESIGN-SYSTEM.md`](docs/DESIGN-SYSTEM.md), [`docs/TEST-REPORT.md`](docs/TEST-REPORT.md),
[`docs/IMPROVEMENTS.md`](docs/IMPROVEMENTS.md), and screenshots in [`docs/screenshots/`](docs/screenshots).

---

## Stack

| Concern | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack), React 19, TypeScript |
| Styling | Tailwind CSS 4 with a custom design-token layer (`src/app/globals.css`) |
| Motion | GSAP 3.15 + ScrollTrigger + SplitText, Lenis smooth scroll, Motion (dialogs, team grid) |
| 3D | three.js, live "yield surface" in the homepage hero (desktop, hardware GPU only) |
| Database | PostgreSQL via **Drizzle ORM** (`drizzle-orm`, `drizzle-kit`, `pg`) |
| Auth | Database sessions, bcrypt password hashes, httpOnly cookies, ADMIN / EDITOR roles |
| Validation | Zod (shared by client forms and API) |
| Email | Nodemailer (any SMTP provider) |
| Images | `next/image` (AVIF/WebP), uploads re-encoded to WebP with sharp |
| Icons | lucide-react |
| Testing | Playwright end-to-end, Lighthouse |

**Why Drizzle instead of Prisma:** the brief listed Prisma as preferred. Prisma's CLI downloads native engine
binaries during install/generate, which the build environment could not reach, so the data layer uses Drizzle
on the same PostgreSQL database. Drizzle is pure TypeScript (no engine binaries), produces plain SQL
migrations in `drizzle/`, and deploys cleanly to serverless hosts. Switching to Prisma later only touches
`src/lib/db/*`, the query helpers and the admin actions.

**Why the framework changed:** the previous site was a static Astro build whose RFQ and contact forms only
displayed a success message (one used `alert()`), nothing was ever sent or stored. Real form handling, an
admin dashboard and editable content need a server, so the site moved to Next.js as the brief preferred.

---

## Project structure

```
src/
  app/
    (site)/              public pages (shared header, footer, motion & RFQ providers)
      page.tsx           homepage
      about/ team/ services/[slug]/ calculator/ insights/[slug]/ faq/ contact/ privacy/ terms/
      not-found.tsx error.tsx template.tsx
    admin/
      login/             sign-in
      (panel)/           authenticated dashboard: enquiries, articles, market, team, users, account
      actions.ts         all admin server actions (auth checked in every action)
    api/
      contact/ rfq/      public form endpoints
      media/[id]/        serves uploaded images from the database
    sitemap.ts robots.ts opengraph-image.tsx layout.tsx globals.css
  components/
    home/ services/ team/ insights/ calculator/ faq/ forms/ site/ ui/ motion/ admin/
  lib/
    content/             desk specifications, FAQ, contact details (versioned in code)
    db/                  Drizzle schema + client
    auth.ts email.ts enquiries.ts queries.ts validation.ts finance.ts rate-limit.ts …
    three/yieldSurface.ts
drizzle/                 SQL migrations
scripts/                 migrate, seed, create-admin, local Postgres, test-data cleanup
art/                     generator for the site's original artwork (see "Artwork")
tests/                   Playwright suites
public/                  fonts, icons, generated artwork, team photography
```

### What is managed where

| Content | Where it is edited |
| --- | --- |
| Insights / articles | Admin → Insights (DB) |
| Indicative market levels (ticker) | Admin → Market levels (DB) |
| Team profiles & photos | Admin → Team (DB) |
| Enquiries & RFQs | Admin → Enquiries (DB) |
| Desk specifications, FAQ, address/phone/hours, legal pages | Code: `src/lib/content/*`, `src/app/(site)/privacy|terms` |

Desk specs, FAQ and legal text change rarely and are tied to the firm's registration, so they live in code
under review; everything that changes week to week is in the admin.

---

## Running locally

Requirements: Node.js 20.9+ (tested on 22), and either a PostgreSQL database or the bundled local one.

```bash
npm install
cp .env.example .env          # then edit values

# Option A, no Postgres installed: start a throwaway local server (leave it running)
npm run db:local              # postgres://krosk:krosk@localhost:5433/krosk

# Option B, use any Postgres: set DATABASE_URL in .env

npm run db:migrate            # create tables
npm run db:seed               # load articles, team and market levels from the previous site (idempotent)
npm run admin:create          # first admin from ADMIN_EMAIL / ADMIN_NAME / ADMIN_PASSWORD (min 12 chars)
                              # or: npm run admin:create -- you@firm.com "Your Name" "a-long-password"
npm run dev                   # http://localhost:3000   admin: http://localhost:3000/admin
```

Production build locally: `npm run build && npm start`.

### Scripts

| Script | Purpose |
| --- | --- |
| `dev` / `build` / `start` | Next.js |
| `typecheck` | `tsc --noEmit` |
| `db:generate` | Create a new SQL migration after editing `src/lib/db/schema.ts` |
| `db:migrate` | Apply migrations in `drizzle/` |
| `db:seed` | Seed content (skips anything that already exists) |
| `db:local` | Start embedded Postgres in `./.pgdata` for development |
| `admin:create` | Create an admin, or reset an existing admin's password |
| `test:e2e` | Playwright suite (see Testing) |

---

## Environment variables

All variables are documented in [`.env.example`](.env.example).

| Variable | Required | Notes |
| --- | --- | --- |
| `DATABASE_URL` | yes | PostgreSQL URL. Add `?sslmode=require` for managed providers. |
| `SITE_URL` | yes | Public origin, e.g. `https://kroskpartners.com` (canonical URLs, sitemap, OG, email links). |
| `AUTH_SECRET` | yes | Long random string (`openssl rand -base64 48`); used to hash IP addresses for abuse control. |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM` | recommended | Email alerts for new enquiries. Without them, enquiries are still saved and the dashboard shows a warning. |
| `ENQUIRY_NOTIFY_TO` | recommended | Comma-separated inbox list for alerts. |
| `ADMIN_EMAIL`, `ADMIN_NAME`, `ADMIN_PASSWORD` | once | Only read by `npm run admin:create`. Remove the password afterwards. |
| `DATABASE_POOL_MAX` | no | Connection pool size (default 5). |

---

## Deployment

### Option 1, Vercel + managed Postgres (recommended)

1. Create a Postgres database (Neon, Supabase, Vercel Postgres, Railway or RDS). Copy its connection string.
2. From your machine, with `DATABASE_URL` pointing at it: `npm run db:migrate && npm run db:seed && npm run admin:create`.
3. Import the repository in Vercel. Framework preset: Next.js. Set the environment variables above.
4. Deploy, then point `kroskpartners.com` at Vercel and set `SITE_URL` to the final domain.
5. Run future schema changes with `npm run db:migrate` before (or as part of) each deploy.

Pages are statically generated and refreshed every 5 minutes (ISR); admin changes refresh the affected pages
immediately.

### Option 2, VPS / Docker

```bash
npm ci && npm run build
npm run db:migrate
PORT=3000 npm start          # behind Nginx/Caddy with HTTPS; run under PM2 or systemd
```

A minimal `Dockerfile` is included. Build with `docker build -t krosk .` and run with your env vars and
`-p 3000:3000`.

### After go-live checklist

- [ ] Configure SMTP and send a test enquiry; confirm the alert arrives.
- [ ] Sign in to `/admin`, change the seeded admin password under **Account**, create named users for staff.
- [ ] Review and re-confirm the indicative levels (Admin → Market levels).
- [ ] Have the privacy notice and terms reviewed by the firm's legal/compliance team.
- [ ] Submit `https://kroskpartners.com/sitemap.xml` in Google Search Console.

---

## Security notes

- Passwords hashed with bcrypt (cost 12); sessions are random 256-bit tokens stored hashed in the database,
  sent as `httpOnly`, `SameSite=Lax`, `Secure` (in production) cookies, 7-day expiry.
- Every admin page and server action re-checks the session; user management requires the ADMIN role.
- Failed sign-ins are throttled (5 per email/IP per 15 minutes) and written to an audit log, as are all admin changes.
- Public forms: same-origin check, 20 KB body limit, rate limit (6 per 10 minutes per IP), Zod validation,
  honeypot and timing checks (suspected spam is stored as SPAM without alerting the desk).
- Uploads are checked by file signature, limited to 8 MB, and re-encoded to WebP (strips metadata and any
  embedded payload). CSV export neutralises spreadsheet formula injection.
- Security headers: HSTS, X-Frame-Options DENY, nosniff, Referrer-Policy, Permissions-Policy.
- The rate limiter is in memory (per server instance). For multi-instance deployments back it with Redis.

---

## Testing

```bash
npm run build && PORT=3100 npm start            # in one terminal, against a seeded database
E2E_ADMIN_EMAIL=admin@example.com E2E_ADMIN_PASSWORD='…' \
  CHROME_PATH=/path/to/chrome npm run test:e2e  # or omit CHROME_PATH after `npx playwright install chromium`
```

47 tests cover every public page, broken links, 404s, redirects, the dropdown and mobile menu, calculator
maths, search/filters, team dialog, FAQ, reduced motion, SEO endpoints, both forms end to end (UI → API →
database → admin), API hardening, admin auth/roles/throttling, CMS publishing with image upload, market
levels, team edits and sign-out. Test data is removed automatically afterwards
(`scripts/cleanup-test-data.ts`). Results: [`docs/TEST-REPORT.md`](docs/TEST-REPORT.md).

---

## Artwork

All imagery other than the team portraits is original and generated from code in `art/studio.ts`
(yield-curve surfaces, desk visuals, article covers, Open Graph image). To regenerate:

```bash
npx esbuild art/studio.ts --bundle --outfile=art/dist/studio.js --loader:.json=json
python3 -m http.server 8765 &      # from the project root
python3 art/render.py              # needs Python Playwright + Pillow
```

The globe on the Eurobonds desk uses Natural Earth land data via the `world-atlas` package (public domain).

---

## Outstanding items for the client

These need input or credentials from Krosk Partners; nothing below is simulated on the site.

1. **SMTP credentials** for enquiry alerts (until then enquiries are stored and visible in the admin only).
2. **Production database** and hosting account.
3. **Social media links**, the previous site had LinkedIn/X/Instagram icon files but no profile URLs, so no
   social links are shown. Send the URLs to add them to the footer.
4. **Legal review** of the privacy notice and terms (written from what the site actually collects).
5. **Statistics to confirm**, the old site claimed “60+ dealing counterparties”, “100% pre-trade anonymity
   guaranteed”, “zero settlement failures” and a 5-minute response time. These were not verifiable and were
   removed. Provide confirmed figures if you would like them back.
6. **Named issuers / institutions**, the old copy named specific corporates and banks (e.g. as CP issuers or
   form placeholders) in a way that could read as client relationships. They were removed; confirm any you
   are permitted to name.
7. **Photography**, team portraits are the firm's own. A professional shoot of the Lekki dealing floor would
   add warmth to the About and Contact pages.
8. **Indicative levels** are the figures from the old site and must be updated by the desk before launch.
