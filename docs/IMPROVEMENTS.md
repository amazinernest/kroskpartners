# Audit findings & summary of improvements

## What the audit of the previous site found

| Area | Finding |
| --- | --- |
| Architecture | Astro static site, plus a second, older set of hand-written HTML pages (`index.html`, `about.html`, …) and three copies of the assets folder (`/assets`, `/public/assets`, `/dist/assets`). No backend, database or admin. |
| Forms | **Neither form worked.** The RFQ modal faked a delay and showed a generated "ticket"; the contact form called `alert()` and reset. No enquiry was ever sent or stored. |
| Content | Strong, specific desk information and genuine market commentary by the CEO. Several unverifiable claims (60+ counterparties, 100% anonymity "guaranteed", zero settlement failures, 5-minute response time) and copy that named specific banks/corporates in ways that could imply relationships. |
| Data presentation | A ticker labelled "real-time" showing fixed numbers with no date. |
| Imagery | Webflow template stock photos (generic, not Nigerian, not finance-specific) in the source, AI-styled dashboard SVGs for articles with overflowing text, emoji used as icons. |
| Calculator | Used a 360-day discount convention while the desk specification states Actual/365. |
| Design | White Apple-style theme with gradient text, glass cards and four identical card grids; navigation duplicated in markup; no visible focus styles on several controls. |
| SEO | Single JSON-LD block; no sitemap/robots; no per-article URLs (articles opened in-page). |

## What changed

**Platform**
- Rebuilt on Next.js 16 / React 19 / TypeScript / Tailwind 4 with PostgreSQL (Drizzle ORM).
- Working RFQ and contact forms with validation, spam protection, rate limiting, database storage, reference
  numbers and email alerts.
- Admin dashboard: enquiries pipeline with CSV export, insights CMS with image uploads and scheduling,
  indicative market levels, team profiles, user roles, password change, audit log.
- Content seeded from the old site so nothing was lost: all four articles, ten team members, fifteen levels.

**Design & experience**
- New design system (warm paper, Krosk ink and emerald, one signal accent, Inter Tight + Instrument Serif + JetBrains Mono).
- Cinematic homepage hero with a live 3D yield-curve surface, CSS-animated headline, indicative-levels ticker.
- Distinct compositions per section: scroll-linked statement, pinned horizontal desk rail, sticky "how a trade
  moves" sequence with diagrams, interactive governance diagram, inline T-bill calculator, CEO quote with team
  strip, editorial insights layout, group band.
- New pages: four dedicated desk pages, team page with filters and profile dialogs, FAQ, privacy, terms,
  styled 404 and error pages.
- Original artwork for every desk, every article and the social share card — no stock photography.
- Mobile-specific layouts: full-screen animated menu, snap-scrolling desk rail, bottom-sheet dialogs.

**Content**
- Rewritten headlines and supporting copy in a plainer, more confident voice; business facts unchanged.
- Unverifiable claims and implied client names removed (listed in README → Outstanding items).
- Ticker now states the last update date and "not an offer to deal"; FAQ explains it.
- Calculator corrected to Actual/365 and extended with bond price, duration and DV01.

**Quality**
- Accessibility: semantic landmarks, one `h1` per page, skip link, visible focus, keyboard-operable menus,
  accordions and dialogs with focus management, form errors announced, reduced-motion support. Lighthouse
  accessibility 100 on every page.
- SEO: unique titles/descriptions, canonical URLs, Open Graph/Twitter cards, generated OG image, XML sitemap,
  robots.txt, JSON-LD (FinancialService, BreadcrumbList, Article, FAQPage, Person), permanent (308) redirects from
  the old `.html` URLs. Lighthouse SEO 100.
- Performance: static generation with revalidation, AVIF/WebP images with responsive sizes, self-hosted
  subset fonts, deferred motion and 3D code, zero layout shift.
- Security: hashed sessions, bcrypt, role checks in every action, throttled sign-in, upload sanitisation,
  CSV-injection guard, security headers.
