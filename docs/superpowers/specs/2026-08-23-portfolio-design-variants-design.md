# Design Spec — Five Forked Design Directions for the Portfolio

**Date:** 2026-08-23
**Status:** Approved, ready for implementation planning
**Repo:** `D:\Apps\portfolio` (Astro 7 + Tailwind v4, bilingual EN/AR)

---

## 1. Purpose

Mohammed's portfolio currently ships one design (`v2`: Geist type, animated
network backdrop, spotlight cards, scroll reveals). Before committing to a
long-term visual direction, we want to *see* five credible alternatives
rendered with real content, then pick one.

The five directions are drawn from the
[VoltAgent `awesome-design-md` collection](https://github.com/VoltAgent/awesome-design-md/):
**Linear**, **Vercel**, **VoltAgent**, **Resend**, and **Raycast** — the entries
whose product design translates most directly to a developer portfolio.

This spec covers **building and comparing** those five. It deliberately stops at
the moment of selection.

### Success criteria

1. Ten URLs (`/preview/{slug}` and `/preview/{slug}/ar` for five slugs) each
   render the complete portfolio in a visually distinct direction.
2. All five use the **real** content from `src/content/en.ts` / `ar.ts` — no
   placeholder text, no invented projects.
3. Every fork clears the same accessibility and performance floor (§8), so the
   comparison is about taste, not about one variant being broken.
4. The live site (`/` and `/ar`) is **byte-identical** before and after. This
   work is purely additive.
5. Switching between variants at the same scroll position takes one click.

### Non-goals

Explicitly **out of scope** — these become a separate task after selection:

- Promoting the winning fork into `src/components/`
- Deleting the losing forks or the `/preview` machinery
- Collapsing the `DESIGN_V2` / `data-design` flag in `src/config/design.ts`
- Regenerating OG images
- Any new or edited content
- Any change to `/`, `/ar`, `src/components/*`, or `src/layouts/Layout.astro`

---

## 2. Decisions taken (and why)

| Decision | Choice | Rationale |
|---|---|---|
| Variant depth | **Full forks** — 5 separate component sets | Token-only skins would make Linear and Vercel look like the same site in two palettes. The differences that matter (list vs bento vs column) are structural. |
| Demo scope | **Full page, EN + AR** | Chosen deliberately over EN-only. Nothing needs retrofitting after selection, and RTL problems surface while the direction is still changeable. Accepted cost: 4/5 of the RTL work is discarded. |
| After selection | **Plan stops** | Promotion is a separate decision made with the designs in front of us. |
| Wiring | **Variant registry + dynamic routes** | Two route files instead of ten; removing a variant is a one-line change, which is exactly what happens at the end. |

---

## 3. Architecture

### 3.1 File layout

```
src/variants/
  _types.ts                 VariantDefinition interface
  registry.ts               VARIANTS: VariantDefinition[]
  linear/
    Header.astro  Footer.astro
    Hero.astro  Work.astro  Skills.astro  About.astro  Contact.astro
    theme.css               tokens + fonts, scoped to [data-design='linear']
    index.ts                exports the VariantDefinition
  vercel/   … same shape
  volt/     … same shape
  resend/   … same shape
  raycast/  … same shape

src/layouts/
  PreviewLayout.astro       shared, non-visual shell

src/components/preview/
  VariantSwitcher.astro     fixed bottom bar, all preview pages

src/pages/preview/
  index.astro               compare hub          → /preview
  [variant]/index.astro     English pages        → /preview/{slug}
  [variant]/ar.astro        Arabic pages         → /preview/{slug}/ar
```

Nothing outside `src/variants/`, `src/pages/preview/`,
`src/components/preview/`, and `src/layouts/PreviewLayout.astro` is created.
Two existing files are edited, both additively: `astro.config.mjs` (sitemap
filter) and `public/robots.txt` (disallow rule).

### 3.2 The variant contract

`src/variants/_types.ts`:

```ts
import type { SiteContent } from '../content/types';

export type VariantSlug = 'linear' | 'vercel' | 'volt' | 'resend' | 'raycast';

/** Every section component receives exactly this. */
export interface VariantSectionProps {
  content: SiteContent;
}

/** Header additionally needs a preview-aware language toggle target. */
export interface VariantHeaderProps extends VariantSectionProps {
  /** Absolute path to the other locale of THIS variant. */
  altHref: string;
}

export interface VariantDefinition {
  slug: VariantSlug;
  label: string;      // "Linear"
  blurb: string;      // one sentence, shown on /preview
  reference: string;  // source URL the direction came from
  Header: unknown;    // Astro component
  Footer: unknown;    // Astro component
  /** Ordered: Hero, Work, Skills, About, Contact. */
  sections: unknown[];
}
```

Every fork consumes the same `SiteContent` object. No fork may add fields to
`src/content/*` — if a design wants data that doesn't exist, it renders without
it. This keeps the five comparable and keeps content out of the experiment.

### 3.3 Routing

Both dynamic routes derive their paths from the registry:

```astro
export function getStaticPaths() {
  return VARIANTS.map((v) => ({ params: { variant: v.slug }, props: { variant: v } }));
}
```

`[variant]/index.astro` passes `en` and `altHref={/preview/${slug}/ar}`.
`[variant]/ar.astro` passes `ar` and `altHref={/preview/${slug}}`.

### 3.4 `PreviewLayout.astro` — the design / non-design boundary

The forks own only what is visual. Everything else lives once, in the layout.

**PreviewLayout owns:**
- `<html lang={locale} dir={dir} data-design={slug}>`
- `<head>`: charset, viewport, favicon, `<title>` prefixed `[Preview: {label}]`
- `<meta name="robots" content="noindex,nofollow">`
- The inline dark-mode bootstrap script (copied verbatim from `Layout.astro`)
- The `IntersectionObserver` reveal script + the `<noscript>` fallback
- Skip-to-content link, `<main id="content">`
- `<VariantSwitcher>`
- **All header behaviour JS**, driven by `data-*` hooks rather than IDs:
  theme toggle, mobile menu open/close, scrollspy `aria-current`, and the
  anchor-preserving language toggle. `src/components/Header.astro` currently
  carries ~100 lines of this; copying it into five forks would guarantee drift
  and make the comparison partly about which fork's JS is buggier. Instead the
  layout binds once to `[data-theme-toggle]`, `[data-mobile-toggle]`,
  `[data-mobile-menu]`, `[data-nav-link]`, and `[data-lang-toggle]`. Each fork's
  Header emits those attributes on whatever markup its design calls for and
  ships **no `<script>` of its own**.

**PreviewLayout deliberately does NOT carry:** canonical URL, hreflang, OG tags,
Twitter tags, or JSON-LD. Preview pages are `noindex`; duplicating the live
site's SEO surface across ten near-identical pages is actively harmful.

**Each fork owns:** its `Header`, `Footer`, five sections, and `theme.css`.

### 3.5 Token strategy under Tailwind v4

`global.css` and its `@theme` block are **not modified**. Tailwind v4 emits theme
colours as `var(--color-*)` references, so a variant overrides the entire palette
with plain custom properties scoped to its own attribute selector:

```css
/* src/variants/linear/theme.css — tokens only, no font imports needed */
[data-design='linear'] {
  --color-paper: #fcfcfd;
  --color-paper-raised: #ffffff;
  --color-ink: #08090a;
  --color-ink-soft: #6b6f76;
  --color-line: #e6e6e8;
  --color-accent: #5e6ad2;

  /* geometry Tailwind doesn't tokenise */
  --v-container: 64rem;
  --v-radius: 8px;
  --v-step: 6rem;        /* vertical rhythm between sections */
}

.dark[data-design='linear'] {
  --color-paper: #08090a;
  --color-paper-raised: #101113;
  --color-ink: #f7f8f8;
  --color-ink-soft: #8a8f98;
  --color-line: #1c1d20;
  --color-accent: #7c86e8;
}
```

Rules:

- A fork may keep using Tailwind utilities (`text-ink`, `border-line`) — they
  resolve to the overridden values automatically.
- Geometry that Tailwind can't express per-variant uses `var(--v-*)` directly.
- **No new font dependencies are required.** The four families already installed
  and imported by `global.css` — Inter, Geist Sans, IBM Plex Mono, and IBM Plex
  Sans Arabic — cover all five directions (Linear→Inter, Vercel→Geist,
  Volt→Geist+Mono, Resend→Inter+Mono, Raycast→Inter). Each `theme.css` therefore
  contains **tokens only**. Do not add `@fontsource` packages.
- If a fork later wants a family not already imported, that `@import` goes in
  its own `theme.css`, never in `global.css` — five extra families in the global
  sheet would make the live site pay for fonts it never renders.
- Each `theme.css` is imported by that variant's `index.ts` (or its Header) so
  it only loads on that variant's routes.

### 3.6 SEO containment

Ten duplicate copies of a personal portfolio are an SEO liability. Three layers:

1. `<meta name="robots" content="noindex,nofollow">` in `PreviewLayout`.
2. `astro.config.mjs` → `sitemap({ filter: (page) => !page.includes('/preview') })`.
3. `public/robots.txt` → `Disallow: /preview/`.

---

## 4. The five design directions

Each fork must differ **structurally**, not merely chromatically — that is the
entire justification for full forks. The clearest expression of each direction is
how it lays out `work.entries` (four projects, each carrying `role`, `dates`,
`description`, 3–5 `highlights`, `techTags`, `accentColor`, and optional
`website` / `linkedin` / `metricBadge` / `flagship`).

### 4.1 Linear — `/preview/linear`

> Reference: <https://linear.app> · *Ultra-minimal precision, dark-first.*

- **Container** 64rem · **radius** 8px · **rhythm** 6rem
- **Type** Inter, `-0.02em` tracking, 15px body, 48px `h1`. Section headings are
  small uppercase mono labels, not large display type.
- **Palette** near-black `#08090A`, violet accent `#5E6AD2`, hairline borders.
- **Backdrop** none. A single faint gradient wash at the top of the hero.
- **Cards** flat, 1px border, no shadow. Hover lightens the border only.
- **Work** — *hairline list rows.* Each project is a full-width row separated by
  a 1px divider: name + role on the left, `dates` right-aligned, one-line
  description below, `techTags` as small muted mono text, trailing `→`.
  Highlights collapse into the row on hover/expand rather than stacking.
- **Skills** dense inline pills, tight leading, grouped under mono labels.
- **Nav** slim, uppercase mono links, no border until scrolled.
- **Motion** 150ms ease-out, small distances. Restraint is the point.

### 4.2 Vercel — `/preview/vercel`

> Reference: <https://vercel.com> · *Black-and-white precision, Geist.*

- **Container** 75rem · **radius** 6px · **rhythm** 7rem
- **Type** Geist. Very large `h1` (72px+), tight tracking, high contrast between
  display and body sizes.
- **Palette** pure `#000` / `#FFF`. **No accent colour at all** — `accentColor`
  on each `WorkEntry` is deliberately ignored. Emphasis comes from weight and
  border, never hue.
- **Backdrop** faint geometric grid lines, 1px, very low opacity.
- **Work** — *bordered bento tiles.* A grid of bordered boxes with uneven spans;
  the `flagship` entry takes a double-width tile. `metricBadge` renders as a
  bordered stat block. No shadows, no fills — structure is drawn entirely with
  1px lines.
- **Skills** monospaced grid table, label column + items column, ruled rows.
- **Nav** grid-aligned; footer expands into a multi-column sitemap.
- **Motion** near-none. Instant states, 100ms colour transitions only.

### 4.3 VoltAgent — `/preview/volt`

> Reference: <https://voltagent.dev> · *Void-black canvas, emerald accents.*

- **Container** 68rem · **radius** 12px · **rhythm** 6.5rem
- **Type** Geist for prose, IBM Plex Mono for every label, badge, and stat.
- **Palette** void black `#000`–`#050505`, emerald `#10B981`.
- **Backdrop** reuses the existing `NetworkBackground.astro` component (already
  built, `@tsparticles/slim`), recoloured emerald. This is the one fork that
  keeps the current site's signature element.
- **Work** — *glowing cards.* Emerald border wash, glow intensifying on hover,
  a small node/graph motif per card. `techTags` render as terminal-style chips.
- **Skills** terminal code-block treatment: a bordered mono panel per group with
  a fake prompt line.
- **Nav** glowing pill, emerald underglow on the active item.
- **Motion** slow pulse on the glow, `prefers-reduced-motion` disables both the
  pulse and the particle canvas.

### 4.4 Resend — `/preview/resend`

> Reference: <https://resend.com> · *Narrow, quiet, mono-forward.*

- **Container** 46rem, single column · **radius** 4px · **rhythm** 5rem
- **Type** Inter for prose; **IBM Plex Mono for all metadata** — dates, tech
  tags, location, email, phone, section labels. The mono/prose split is the
  entire typographic system.
- **Palette** charcoal and blue-grey, near-monochrome. Accent is a desaturated
  slate-blue used almost nowhere.
- **Backdrop** none. Whitespace does the work.
- **Work** — *chronological column.* A left gutter holds `dates` in mono,
  aligned; the right column holds name, role, description, and highlights as a
  plain bulleted list. Reads like well-typeset documentation. No cards, no
  borders, no shadows — only spacing and a hairline between entries.
- **Skills** plain labelled prose lists, comma-separated, no pills.
- **Nav** text-only, nearly invisible, no background.
- **Motion** opacity fades only. No transforms.
- **Note** at 46rem this is the most demanding fork for the Arabic build — long
  Arabic lines in a narrow measure need `line-height: 1.9`.

### 4.5 Raycast — `/preview/raycast`

> Reference: <https://raycast.com> · *Polished dark chrome, gradient accents.*

- **Container** 70rem · **radius** 16px · **rhythm** 6rem
- **Type** Inter, medium weights, comfortable sizes. Less contrast than Vercel,
  more warmth than Linear.
- **Palette** dark chrome surfaces with a multi-hue gradient accent; each
  `WorkEntry.accentColor` is used **hard** as that card's tint.
- **Backdrop** soft aurora glow, low opacity, fixed.
- **Cards** glassmorphic: translucent surface, 1px gradient border, subtle inner
  top highlight, coloured outer glow on hover.
- **Work** — *glass cards*, each tinted by its own `accentColor`, with a
  spring-y lift on hover. `metricBadge` becomes a bright pill.
- **Skills** grouped cards with `⌘`-style keyboard chips for each item.
- **Nav** a fake `⌘K` command bar as the header centrepiece — visual only, it
  does not need to open anything, but it must be either a real `<button>` with
  an accessible label or `aria-hidden` decoration. Not a fake input.
- **Motion** spring hover, ~250ms, `cubic-bezier(0.16, 1, 0.3, 1)`.

### 4.6 Why `accentColor` matters here

Raycast leans on `WorkEntry.accentColor` completely; Vercel ignores it
completely; Linear and Resend use it for at most a single hairline. Seeing the
same four projects under both extremes is one of the most informative
comparisons this exercise produces.

---

## 5. Bilingual / RTL contract

Every fork ships English and Arabic. Three rules, because these are precisely
what breaks:

1. **Logical properties only.** Use `ms-*` / `me-*` / `ps-*` / `pe-*`,
   `inset-inline-*`, `text-start` / `text-end`, `border-s` / `border-e`.
   No `ml-`, `pl-`, `left-`, `right-`, or `text-left` may appear anywhere in
   `src/variants/`.
2. **The language toggle must stay inside the preview.** `content.altPath` is
   `/ar` — using it directly ejects the visitor to the live site. Each fork's
   `Header` therefore takes an explicit `altHref` prop, computed by
   `PreviewLayout` / the route as `/preview/{slug}/ar` ↔ `/preview/{slug}`.
   Forks must never read `content.altPath` or `content.path`.
3. **Arabic typography.** No negative `letter-spacing` under `[dir='rtl']`.
   Geist and IBM Plex Mono have no Arabic coverage, so every fork's Arabic font
   stack falls back to `IBM Plex Sans Arabic` first. Mono-heavy forks (Resend,
   Vercel) must decide per element: Latin-only data (dates, emails, URLs, tech
   tags) may stay mono with `dir="ltr"`; Arabic prose never does.

Anchor IDs (`#work`, `#skills`, `#about`, `#contact`) stay identical across
locales and variants so the switcher and in-page nav behave consistently.

---

## 6. Compare hub

`/preview` is a plain, unstyled-by-any-variant index. For each of the five: label,
blurb, reference link, and two links (EN / AR). It uses the site's existing
`global.css` defaults so it does not bias the comparison.

## 7. Variant switcher

`src/components/preview/VariantSwitcher.astro` — a bar fixed to the bottom of
every preview page:

- Five buttons, one per variant; the current one is visually marked and
  `aria-current="page"`.
- Navigating **preserves the current locale** — from `/preview/linear/ar` the
  Vercel button goes to `/preview/vercel/ar`.
- Navigating **preserves scroll position**: write `window.scrollY` to
  `sessionStorage` on click, restore it on load, then clear the key.
- The bar is `position: fixed` and outside every variant's styling scope, so it
  looks the same on all five. It must not obscure the footer — the layout adds
  bottom padding equal to the bar height.

Flipping between Linear and Raycast at the same point in the page is the primary
evaluation mechanism; it is worth getting right.

---

## 8. Quality floor

Identical for all five. A fork that fails any of these is not a candidate — the
comparison must be about taste, not about one variant being subtly broken.

- Body text contrast ≥ 4.5:1, large text ≥ 3:1, in **both** light and dark.
- Every interactive element has a visible `:focus-visible` indicator.
- All motion is disabled under `prefers-reduced-motion: reduce`, including the
  particle canvas in the VoltAgent fork.
- Header nav and mobile menu are fully keyboard-operable; the mobile menu traps
  focus and closes on `Escape`.
- No horizontal scroll at a 320px viewport, in either direction.
- Exactly one `<h1>` per page; heading levels descend without gaps.
- External links carry `rel="noopener noreferrer"` and an accessible
  "opens in new tab" affordance.
- `npm run build` and `npx astro check` both pass clean.

---

## 9. Risks

| Risk | Mitigation |
|---|---|
| Five forks drift into looking similar | §4 fixes a distinct **Work layout** per fork up front; that is the section reviewed first. |
| Global CSS bloat leaks into the live site | Tokens live in per-variant `theme.css`, imported only by that variant; no new fonts are added. Verify with a build-size check on `/` before and after. |
| Preview pages get indexed | Three independent layers: meta robots, sitemap filter, robots.txt. |
| Arabic build silently degrades | RTL is built alongside each fork, not retrofitted; §5 rule 1 is grep-checkable. |
| Scope creep into promotion | §1 non-goals are explicit; the plan ends at selection. |

---

## 10. Verification

The work is done when:

1. `npm run build` and `npx astro check` pass.
2. All ten preview URLs render with real content in light and dark.
3. `grep -rE "\b(ml|mr|pl|pr)-[0-9]|text-(left|right)|\bleft-|\bright-" src/variants/`
   returns nothing.
4. `dist/` contains no `/preview` entries in `sitemap-*.xml`.
5. Diffing `dist/index.html` and `dist/ar/index.html` against a pre-change build
   shows no changes.
6. The switcher moves between all five variants preserving locale and scroll.
