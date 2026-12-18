# Krosk Partners — design system

Source of truth: the `@theme` block and component layer in `src/app/globals.css`. This page explains the
decisions behind it.

## Direction

An editorial, institutional look: warm paper, deep ink and one bright signal colour. Influenced by the
Valtriix reference (oversized light-weight headlines, small mono tags, dark cinematic hero, sticky
stacked cards, restrained radii), but built around the firm's own subject matter — yield curves, tenors
and settlement — rather than lifestyle photography. Every illustration on the site is a drawing of
something the firm actually does.

## Colour

| Token | Hex | Use |
| --- | --- | --- |
| `ink` | `#07111F` | Primary text, dark sections, primary buttons. Derived from Krosk Navy. |
| `navy` | `#081426` | Brand navy (logo chevron). |
| `navy-3` | `#13284A` | Hover state for ink buttons. |
| `emerald` | `#086430` | Brand emerald (logo wings). Accents on light backgrounds, group band. |
| `emerald-2` | `#0B7D3D` | Focus rings, "up" movements, numerals on light. |
| `signal` | `#B4F34B` | The one bright accent: primary CTA, live data, highlights on dark. Always with ink text. |
| `paper` | `#F3F0E9` | Page background. |
| `paper-2` | `#E9E4D8` | Secondary surface. |
| `card` | `#FBFAF6` | Cards, forms, ticker. |
| `slate` | `#4A5263` | Secondary text on light (7.3:1 on paper). |
| `mist` | `#A9B3C2` | Secondary text on ink (8.6:1). |
| `down` | `#B4361C` | Errors and negative moves. |

Rules: signal is never used as text on light backgrounds (insufficient contrast); emerald is never used
for body text on dark. Gradients are limited to soft radial glows inside artwork.

## Typography

| Role | Family | Notes |
| --- | --- | --- |
| Display & body | **Inter Tight** (variable) | Light-feeling 400 weight with tight tracking for headlines. |
| Accent | **Instrument Serif** italic | One or two words per headline, for voice ("with *discretion.*"). |
| Data & labels | **JetBrains Mono** | Tags, numerals, rates, references; tabular figures. |

All fonts are self-hosted from `public/fonts` (no third-party requests). The Latin-extended files are
subset to the naira sign and core accents to keep them small.

Fluid scale (`clamp`, 320 → 1440px):

| Token | Size | Line height | Tracking |
| --- | --- | --- | --- |
| `text-display` | 3.1 → 9.5rem | 0.92 | −0.047em |
| `text-h1` | 2.7 → 6.25rem | 0.98 | −0.045em |
| `text-h2` | 2.15 → 4.25rem | 1.02 | −0.045em |
| `text-statement` | 1.75 → 3.4rem | 1.12 | −0.04em |
| `text-h3` | 1.45 → 2rem | 1.12 | −0.03em |
| `text-lead` | 1.15 → 1.4rem | 1.5 | −0.015em |
| body | 1.0625rem | 1.6 | −0.011em |
| `.tag` / `.kicker` | 0.6875–0.75rem mono, uppercase, +0.08em | | |

## Layout & spacing

- Container: `.container-x`, max 1440px with a fluid gutter of `clamp(1.25rem, 4vw, 3rem)`.
- Section rhythm: `.section-y` = `clamp(5rem, 11vw, 10rem)` top and bottom; `.section-y-sm` for denser blocks.
- Grids are asymmetric by default (e.g. `0.8fr / 1.2fr`, `14rem / 1fr`) to avoid card-grid monotony.
- Full-bleed sections: hero, ticker, dark governance band, footer.

## Shape, depth, borders

- Radii: `xs 2px` (tags), `sm 4px` (buttons, cards, media), `md 8px` (dialogs), `lg 14px` (mobile sheets).
- Hairlines (`rule`, 12% ink) separate content instead of heavy boxes.
- Two shadows only: `shadow-card` (subtle, stacked cards) and `shadow-pop` (dialogs, dropdowns).

## Components

| Component | File | Notes |
| --- | --- | --- |
| Button / ButtonLink | `components/ui/Button.tsx` | Icon box + label that rolls on hover. Variants: `ink`, `signal`, `light`, `ghost-dark`; sizes `md`, `sm`; optional magnetic pull. Min height 48px (42px small). |
| Tag | `.tag`, `.tag-dark`, `.tag-dot` | Mono label chip; pulsing dot for "live" context. |
| Logo | `components/ui/Logo.tsx` | Official emblem geometry; light/dark tones. |
| Fields | `.field`, `.field-label`, `.field-error`, `components/forms/Field.tsx` | 48px inputs, visible focus ring, `aria-invalid`, described errors. |
| PageHero | `components/site/PageHero.tsx` | Breadcrumb + JSON-LD, tag, title, intro, optional aside. |
| ArticleCard | `components/insights/ArticleCard.tsx` | Cover, meta, title with underline grow, excerpt. |
| Accordion | FAQ & governance | `aria-expanded` buttons, grid-rows height animation. |
| Dialogs | RFQ, team profile | Focus moved in and restored, Esc to close, focus trap, scroll lock. |

States: hover (colour/underline/rotate), `:focus-visible` (2px emerald ring, signal on dark), active
(`aria-current` on nav), disabled (55% opacity), loading ("Sending…"), error (red text + `role="alert"`),
success (signal check + reference).

## Motion

| Pattern | Implementation | Where |
| --- | --- | --- |
| Headline line reveal | CSS keyframes (hero — paints immediately for LCP); GSAP SplitText masked lines elsewhere | Hero, all `data-split` headings |
| Fade-and-rise | `data-reveal`, ScrollTrigger.batch | Blocks across all pages |
| Media mask reveal + settle | `data-mask-reveal` | Large images |
| Parallax drift | `data-parallax` | About image |
| Word-by-word brighten | `data-scrub-words` (scrubbed) | Homepage statement |
| Count-up | `data-counter` | Homepage facts |
| Horizontal pinned rail | GSAP ScrollTrigger + containerAnimation | Homepage desks (≥1024px) |
| Sticky stacked cards | CSS `position: sticky` | "How a trade moves" |
| Cursor-follow preview | quickTo | Services index |
| Custom cursor & magnetic buttons | fine pointers only | Site-wide |
| Marquee | CSS keyframes, pauses on hover | Rates ticker |
| 3D yield surface | three.js, starts on first interaction, paused off-screen | Home hero |
| Page transition / nav progress | `template.tsx` entrance + signal progress bar | Site-wide |

Easing: `expo.out` / `cubic-bezier(.16,1,.3,1)` for entrances, `cubic-bezier(.76,0,.24,1)` for curtains.
`prefers-reduced-motion` disables smooth scroll, GSAP, the 3D scene, the cursor and CSS animations; content
is visible by default and never depends on JavaScript to appear (a safety timeout reveals it if scripts fail).
Heavy motion code (GSAP, Lenis, three.js, the RFQ dialog) loads after the page is interactive.

## Imagery

Original, code-generated artwork (`art/studio.ts`) in the brand palette: the yield-surface hero, one visual
per desk (curve family, bill tenors, liquidity flows, Lagos-centred globe), editorial article covers built
from each article's key figure, and the Open Graph card. Team photography is the firm's own. No stock photos.
