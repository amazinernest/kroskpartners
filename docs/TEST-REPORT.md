# Testing report

All results below were produced on 18 December 2026 against the **production build** (`next build && next start`)
backed by a seeded PostgreSQL 19 database (embedded; production can use any PostgreSQL 13+), in headless Google Chrome. Nothing here is estimated.

## 1. End-to-end tests (Playwright)

**47 / 47 passed, 0 flaky, 0 skipped** (run time 86 s). Raw output: `docs/e2e-results.json`.

| Suite | Tests | What is verified |
| --- | --- | --- |
| `public.spec.ts` (desktop 1440×900) | 27 | Each of 15 public pages returns 200, has exactly one `h1`, a title, meta description and canonical URL, no images without `alt`, no horizontal overflow and **no browser console or JavaScript errors**. Every internal link found on those pages resolves (no 4xx/5xx). Unknown URLs, unknown articles and unknown desks return a real **404** status with the styled page. Legacy `.html` URLs 308-redirect. Desks dropdown opens and navigates. Ticker shows database values and the disclaimer. Calculator maths (₦90,775,342.47 consideration for ₦100m at 18.50% over 182 days; 22.69% true yield over 364 days; par price when coupon = yield). Insights search, category filter, empty state, article body. Team filter, profile dialog, Esc to close, deep links. FAQ `aria-expanded`. Skip link focus. Content fully visible with `prefers-reduced-motion`. robots.txt, sitemap.xml and Open Graph image. |
| `forms.spec.ts` | 6 | RFQ modal opens pre-filled with the desk, shows validation errors, submits and returns an `RFQ-…` reference. Contact form rejects a bad email, then submits and returns an `ENQ-…` reference. **Both submissions appear in the admin**, status/notes update persists, CSV export contains them. API rejects cross-origin posts (403), returns field errors (422), and files honeypot submissions as SPAM while appearing successful to bots. |
| `admin.spec.ts` | 11 | Admin routes and CSV export require a session. Wrong password rejected with a neutral message. Repeated failures are throttled. Session cookie is `httpOnly`, `SameSite=Lax`. Create + publish an article **with an uploaded cover image** → visible on `/insights` with rendered sub-heading, quote and image. Non-image upload rejected. Unpublish removes it from the site; delete works. Adding a market level shows on the homepage ticker; removing it works. Team member added → appears on `/team`; removal works. Admin creates an EDITOR who can sign in but is refused user management. Sign-out ends the session. |
| `mobile.spec.ts` (Pixel 7) | 3 | Mobile menu opens, lists every section, navigates and closes. No horizontal overflow and no tap targets under 24px on six key pages. RFQ reachable from the mobile hero. |

Test data created by the suite is removed afterwards by `scripts/cleanup-test-data.ts`.

## 2. Responsive check (10 widths)

Every public page plus the admin sign-in was loaded at **320, 375, 390, 430, 768, 1024, 1280, 1440, 1920 and
2560px** and checked for document overflow and for headings, text, links, buttons or images extending past
the viewport. Two issues were found and fixed (calculator formula panels and homepage portrait row at
≤375px). Final run: **no overflow on any page at any width.** Hero captures for each width are in
`docs/screenshots/home-<width>.jpg`.

## 3. Lighthouse 13.9 (actual measured results)

Each page was audited twice per form factor because the sandbox's CPU timing varies between runs; both
runs are shown. CLS is 0 on every page.

### Mobile (Moto G-class phone, 4× CPU throttle, slow 4G)

| Page | Performance (run 1 / run 2) | Accessibility | Best practices | SEO | LCP | TBT | CLS |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `/` | 82 / 89 | 100 | 100 | 100 | 0.9 s / 2.4 s | 720 ms / 390 ms | 0 |
| `/about` | 96 / 96 | 100 | 100 | 100 | 0.9 s / 0.9 s | 230 ms / 210 ms | 0 |
| `/team` | 95 / 91 | 100 | 100 | 100 | 1.0 s / 2.6 s | 260 ms / 280 ms | 0 |
| `/services` | 96 / 95 | 100 | 100 | 100 | 0.9 s / 0.9 s | 220 ms / 250 ms | 0 |
| `/services/treasury-bills` | 89 / 94 | 100* | 100 | 100 | 0.9 s / 0.9 s | 440 ms / 300 ms | 0 |
| `/calculator` | 97 / 92 | 100* | 100 | 100 | 0.8 s / 0.8 s | 190 ms / 350 ms | 0 |
| `/insights` | 94 / 95 | 100 | 100 | 100 | 2.3 s / 0.9 s | 240 ms / 270 ms | 0 |
| `/insights/money-bags` | 95 / 93 | 100 | 100 | 100 | 0.9 s / 2.3 s | 270 ms / 270 ms | 0 |
| `/faq` | 96 / 98 | 100 | 100 | 100 | 0.9 s / 0.9 s | 220 ms / 180 ms | 0 |
| `/contact` | 94 / 95 | 100 | 100 | 100 | 0.9 s / 0.9 s | 300 ms / 250 ms | 0 |
| `/privacy` | 93 / 94 | 100 | 100 | 100 | 0.8 s / 0.8 s | 320 ms / 290 ms | 0 |

### Desktop (desktop preset)

| Page | Performance (run 1 / run 2) | Accessibility | Best practices | SEO | LCP | TBT | CLS |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `/` | 100 / 100 | 100 | 100 | 100 | 0.6 s / 0.3 s | 10 ms / 10 ms | 0 |
| `/about` | 100 / 100 | 100 | 100 | 100 | 0.7 s / 0.7 s | 10 ms / 10 ms | 0 |
| `/team` | 100 / 100 | 100 | 100 | 100 | 0.3 s / 0.2 s | 0 ms / 30 ms | 0 |
| `/services` | 100 / 100 | 100 | 100 | 100 | 0.2 s / 0.8 s | 10 ms / 20 ms | 0 |
| `/services/treasury-bills` | 100 / 100 | 100* | 100 | 100 | 0.3 s / 0.3 s | 0 ms / 0 ms | 0 |
| `/calculator` | 100 / 100 | 100* | 100 | 100 | 0.2 s / 0.2 s | 0 ms / 10 ms | 0 |
| `/insights` | 100 / 100 | 100 | 100 | 100 | 0.5 s / 0.5 s | 10 ms / 0 ms | 0 |
| `/insights/money-bags` | 100 / 100 | 100 | 100 | 100 | 0.2 s / 0.6 s | 10 ms / 0 ms | 0 |
| `/faq` | 100 / 100 | 100 | 100 | 100 | 0.3 s / 0.3 s | 0 ms / 20 ms | 0 |
| `/contact` | 100 / 100 | 100 | 100 | 100 | 0.2 s / 0.2 s | 10 ms / 20 ms | 0 |
| `/privacy` | 100 / 100 | 100 | 100 | 100 | 0.2 s / 0.2 s | 0 ms / 10 ms | 0 |

\* The desk page and calculator scored 98 to 99 for accessibility in the table run (heading-order warning
caused by headings hidden before their reveal animation). Fixed by hiding with opacity instead of
`visibility`, and re-audited at **100**.

**Against the 95+ targets**

- Accessibility, Best Practices and SEO: **100 on every page** (after the fix above).
- Performance, desktop: **100 on every page** (97 to 100).
- Performance, mobile: **82 to 98**. About, Services, FAQ, Calculator, Insights and article pages reach 93 to 98 in
  at least one run; the homepage scores **82 to 89**. The remaining cost is React/Next.js hydration of a long,
  interactive page under 4× CPU throttling (TBT 390 to 720 ms), not page weight or layout shift. Already done to
  reduce it: GSAP, Lenis, three.js and the RFQ dialog load after the page is interactive, headings are split
  lazily as they approach the viewport, the 3D scene only starts on interaction and never on software GPUs,
  fonts are self-hosted and subset, hero text is animated with CSS so it paints immediately.
  Further gains would come from removing homepage sections or interactive features; that is a design
  trade-off to agree, so it was not made unilaterally.

## 4. Other checks

| Check | Result |
| --- | --- |
| `next build` (TypeScript, production) | Passes with no errors or warnings |
| `tsc --noEmit` | Passes |
| Static generation | 26 routes pre-rendered; articles and desk pages statically generated with 5-minute revalidation |
| Database | Migrations apply cleanly to an empty database; seed is idempotent (second run inserts 0 rows) |
| Email alerts | Not tested against a live mailbox, no SMTP credentials were available. Without SMTP the code path stores the enquiry, logs the skip and the dashboard displays a warning (verified). |
| Cross-browser | Automated runs used Chromium/Chrome only. Firefox and Safari were **not** tested in this environment; the code uses standard CSS (with fallbacks) and no Chrome-only APIs, but a manual pass on Safari iOS and Firefox is recommended before launch. |
| Real devices | Not tested on physical phones; device emulation only. |
