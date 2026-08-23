# Portfolio Design Variants — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a purely additive `/preview` system that renders the existing portfolio in five structurally distinct design directions — Linear, Vercel, VoltAgent, Resend, Raycast — in both English and Arabic, so one can be chosen as the site's primary design.

**Architecture:** A registry of five self-contained "variant" folders, each exporting its own Header, Footer, and five section components plus a token-only `theme.css`. Two dynamic Astro routes fan the registry out into ten pages. A shared `PreviewLayout.astro` owns everything non-visual — `<head>`, `noindex`, dark-mode bootstrap, scroll-reveal observer, and *all* header behaviour JS — so the five forks differ only in markup and CSS.

**Tech Stack:** Astro 7 (static), Tailwind CSS v4 via `@tailwindcss/vite`, TypeScript, `@fontsource` (Inter, Geist Sans, IBM Plex Mono, IBM Plex Sans Arabic), `@tsparticles/slim` (already installed, used by one variant only).

**Spec:** `docs/superpowers/specs/2026-08-23-portfolio-design-variants-design.md` — read it before Task 1. Section 4 of the spec is the art direction and is normative; this plan does not restate every visual detail.

---

## Global Constraints

Every task's requirements implicitly include all of the following.

- **Purely additive.** `/` and `/ar` must render byte-identically before and after this work. Do not modify `src/components/*`, `src/layouts/Layout.astro`, `src/pages/index.astro`, `src/pages/ar.astro`, `src/content/*`, or `src/styles/global.css`. The only two pre-existing files edited by this plan are `astro.config.mjs` and `public/robots.txt`, both additively, both in Task 1.
- **No new dependencies.** Do not run `npm install`. The four installed font families cover all five directions: Linear→Inter, Vercel→Geist Sans, VoltAgent→Geist Sans + IBM Plex Mono, Resend→Inter + IBM Plex Mono, Raycast→Inter. Every `theme.css` contains **tokens only**, zero `@import` of fonts.
- **No content changes.** All five forks consume the same `SiteContent` object from `src/content/en.ts` / `src/content/ar.ts`. If a design wants a field that does not exist, it renders without it. Never add fields to `src/content/types.ts`.
- **Logical CSS properties only** inside `src/variants/`. Use `ms-*`/`me-*`, `ps-*`/`pe-*`, `start-*`/`end-*`, `text-start`/`text-end`, `border-s`/`border-e`, `inset-inline-*`. The strings `ml-`, `mr-`, `pl-`, `pr-`, `text-left`, `text-right`, `left-`, `right-` must not appear. This is grep-verified in Task 13.
- **Forks never read `content.path` or `content.altPath`.** Those point at the live site (`/` and `/ar`) and would eject the visitor out of the preview. Header receives an explicit `altHref` prop; the logo link uses `previewHref` (see Task 1 interfaces).
- **Forks ship no `<script>` tags.** All behaviour lives in `PreviewLayout.astro` and binds to `data-*` hooks.
- **Anchor IDs are fixed** across all variants and both locales: `work`, `skills`, `about`, `contact`. Each section renders as `<section id="...">` inside `<main>`; the scrollspy and switcher depend on this.
- **Exactly one `<h1>` per page** (in Hero); section headings are `<h2>`; anything nested is `<h3>`.
- **All motion behind `prefers-reduced-motion: reduce`.**
- **Both themes.** Every variant defines light tokens on `[data-design='<slug>']` and dark tokens on `.dark[data-design='<slug>']`. Both must be legible; body text ≥ 4.5:1.
- **Verification is build-based, not unit-test-based.** This repo has no test runner and none is being added. The red/green cycle for every task is: run the check, watch it fail, implement, watch it pass. The two commands used throughout are `npx astro check` and `npm run build`.

### Running the dev server

Per `CLAUDE.md`, use background mode. Do not run a foreground `astro dev`.

```bash
npx astro dev --background     # start
npx astro dev status           # check
npx astro dev logs             # tail output
npx astro dev stop             # stop
```

---

## File Structure

**Created by this plan:**

| Path | Responsibility |
|---|---|
| `src/variants/_types.ts` | `VariantSlug`, prop interfaces, `VariantDefinition`. The contract every fork implements. |
| `src/variants/registry.ts` | `VARIANTS` array. The single place a variant is added or removed. |
| `src/layouts/PreviewLayout.astro` | Non-visual shell: `<head>`, `noindex`, theme bootstrap, reveal observer, all header behaviour JS, skip link, `<main>`. |
| `src/components/preview/VariantSwitcher.astro` | Fixed bottom bar; preserves locale and scroll position across variants. |
| `src/pages/preview/index.astro` | `/preview` — the compare hub. |
| `src/pages/preview/[variant]/index.astro` | `/preview/{slug}` — five English pages. |
| `src/pages/preview/[variant]/ar.astro` | `/preview/{slug}/ar` — five Arabic pages. |
| `src/variants/<slug>/theme.css` | Token overrides scoped to `[data-design='<slug>']`. Tokens only. |
| `src/variants/<slug>/index.ts` | Imports `theme.css`, exports that fork's `VariantDefinition`. |
| `src/variants/<slug>/Header.astro` | Fork's header. Emits `data-*` hooks, no script. |
| `src/variants/<slug>/Footer.astro` | Fork's footer. |
| `src/variants/<slug>/{Hero,Work,Skills,About,Contact}.astro` | The five sections. |

`<slug>` ∈ `linear`, `vercel`, `volt`, `resend`, `raycast` — 5 × 8 = 40 variant files.

**Modified by this plan (Task 1 only):** `astro.config.mjs`, `public/robots.txt`.

---

## Task Ordering

Task 1 and 2 build the scaffolding and prove it with one real page. Tasks 3–4 build **Linear** in full — it is the reference implementation, and Tasks 5–12 follow its structure. Task 13 is the audit gate.

| Task | Deliverable |
|---|---|
| 1 | Types, registry, layout, routes, SEO containment — proven with a stub variant |
| 2 | Variant switcher + compare hub |
| 3 | Linear: theme, Header, Footer, Hero |
| 4 | Linear: Work, Skills, About, Contact |
| 5–6 | Vercel: shell, then sections |
| 7–8 | VoltAgent: shell, then sections |
| 9–10 | Resend: shell, then sections |
| 11–12 | Raycast: shell, then sections |
| 13 | Quality-floor audit + live-site-unchanged proof |

---

## Task 1: Scaffolding — types, registry, layout, routes, SEO containment

**Files:**
- Create: `src/variants/_types.ts`
- Create: `src/variants/registry.ts`
- Create: `src/layouts/PreviewLayout.astro`
- Create: `src/pages/preview/[variant]/index.astro`
- Create: `src/pages/preview/[variant]/ar.astro`
- Create: `src/variants/linear/index.ts` (stub — real components land in Task 3)
- Create: `src/variants/linear/theme.css` (stub — real tokens land in Task 3)
- Create: `src/variants/linear/Header.astro`, `Footer.astro`, `Hero.astro`, `Work.astro`, `Skills.astro`, `About.astro`, `Contact.astro` (all stubs)
- Modify: `astro.config.mjs`
- Modify: `public/robots.txt`

**Interfaces:**
- Consumes: `SiteContent` from `src/content/types.ts`; `en` from `src/content/en.ts`; `ar` from `src/content/ar.ts`.
- Produces: `VariantSlug`, `VariantSectionProps`, `VariantHeaderProps`, `VariantFooterProps`, `VariantDefinition`, `VARIANTS`. **Tasks 3–12 depend on these exact names.**

- [ ] **Step 1: Tag the baseline, then write the failing check**

Task 13 has to prove the live site never changed, so mark the pre-work tree first. Run this **before writing any code**:

```bash
git tag pre-variants
git tag -l pre-variants          # confirm it exists
```

There is no test runner. The check is that the ten preview routes build. Confirm the route does not yet exist:

```bash
npm run build
ls dist/preview 2>/dev/null || echo "EXPECTED FAIL: no /preview output"
```

Expected: `EXPECTED FAIL: no /preview output`.

- [ ] **Step 2: Create the variant contract**

`src/variants/_types.ts`:

```ts
import type { SiteContent } from '../content/types';

export type VariantSlug = 'linear' | 'vercel' | 'volt' | 'resend' | 'raycast';

/** Every section component (Hero, Work, Skills, About, Contact) receives this. */
export interface VariantSectionProps {
  content: SiteContent;
}

export interface VariantHeaderProps extends VariantSectionProps {
  /** Absolute path to the other locale of THIS variant, e.g. "/preview/linear/ar". */
  altHref: string;
  /** Absolute path to this variant's own page in the current locale — use for the logo link. */
  previewHref: string;
}

export interface VariantFooterProps extends VariantSectionProps {
  previewHref: string;
}

/**
 * Astro components have no useful public type to import here, so they are typed
 * loosely. The route files render them directly, which type-checks fine.
 */
export type VariantComponent = unknown;

export interface VariantDefinition {
  slug: VariantSlug;
  /** Display name on the compare hub and switcher, e.g. "Linear". */
  label: string;
  /** One sentence describing the direction, shown on /preview. */
  blurb: string;
  /** The source the direction came from, e.g. "https://linear.app". */
  reference: string;
  Header: VariantComponent;
  Footer: VariantComponent;
  /** Ordered: Hero, Work, Skills, About, Contact. */
  sections: VariantComponent[];
}
```

- [ ] **Step 3: Create the stub Linear variant**

These are placeholders that prove the wiring. Task 3 replaces them.

`src/variants/linear/theme.css`:

```css
[data-design='linear'] {
  --v-container: 64rem;
}
```

Each of `Header.astro`, `Footer.astro`, `Hero.astro`, `Work.astro`, `Skills.astro`, `About.astro`, `Contact.astro` in `src/variants/linear/` — minimal but structurally correct. `Hero.astro`:

```astro
---
import type { VariantSectionProps } from '../_types';
const { content } = Astro.props as VariantSectionProps;
---

<section class="mx-auto max-w-[var(--v-container)] px-5 py-16">
  <h1 class="text-4xl font-bold">{content.identity.name}</h1>
</section>
```

`Work.astro`, `Skills.astro`, `About.astro`, `Contact.astro` follow the same shape but with `<section id="work">` / `id="skills"` / `id="about"` / `id="contact"` and an `<h2>` reading `content.work.heading`, `content.skills.heading`, `content.about.heading`, `content.contactSection.heading` respectively.

`Header.astro`:

```astro
---
import type { VariantHeaderProps } from '../_types';
const { content, altHref, previewHref } = Astro.props as VariantHeaderProps;
---

<header class="border-line dark:border-line-dark sticky top-0 z-40 border-b">
  <div class="mx-auto flex max-w-[var(--v-container)] items-center justify-between px-5 py-4">
    <a href={previewHref} class="font-semibold">{content.identity.name}</a>
    <a href={altHref} hreflang={content.htmlLangAlt} data-lang-toggle>
      {content.nav.languageToggleLabel}
    </a>
  </div>
</header>
```

`Footer.astro`:

```astro
---
import type { VariantFooterProps } from '../_types';
const { content } = Astro.props as VariantFooterProps;
---

<footer class="border-line dark:border-line-dark border-t px-5 py-8 text-sm">
  <div class="mx-auto max-w-[var(--v-container)]">{content.identity.name}</div>
</footer>
```

`src/variants/linear/index.ts`:

```ts
import './theme.css';
import type { VariantDefinition } from '../_types';
import Header from './Header.astro';
import Footer from './Footer.astro';
import Hero from './Hero.astro';
import Work from './Work.astro';
import Skills from './Skills.astro';
import About from './About.astro';
import Contact from './Contact.astro';

export const linear: VariantDefinition = {
  slug: 'linear',
  label: 'Linear',
  blurb: 'Ultra-minimal precision. Hairline rows, mono labels, violet accent, dark-first.',
  reference: 'https://linear.app',
  Header,
  Footer,
  sections: [Hero, Work, Skills, About, Contact],
};

export default linear;
```

- [ ] **Step 4: Create the registry**

`src/variants/registry.ts`. Only `linear` is registered now; Tasks 5, 7, 9 and 11 each add one line.

```ts
import type { VariantDefinition, VariantSlug } from './_types';
import { linear } from './linear';

export const VARIANTS: VariantDefinition[] = [linear];

export function previewPath(slug: VariantSlug, locale: 'en' | 'ar'): string {
  return locale === 'ar' ? `/preview/${slug}/ar` : `/preview/${slug}`;
}
```

- [ ] **Step 5: Create the shared layout**

`src/layouts/PreviewLayout.astro`. This is the largest file in the plan and the one Tasks 3–12 all depend on. The theme-bootstrap and reveal scripts are copied from `src/layouts/Layout.astro`; the header behaviour block is adapted from `src/components/Header.astro` to bind to `data-*` attributes instead of IDs.

```astro
---
import '../styles/global.css';
import VariantSwitcher from '../components/preview/VariantSwitcher.astro';
import type { VariantDefinition } from '../variants/_types';
import type { SiteContent } from '../content/types';

interface Props {
  variant: VariantDefinition;
  content: SiteContent;
  altHref: string;
  previewHref: string;
}

const { variant, content, altHref, previewHref } = Astro.props;
const { Header, Footer, sections } = variant;
const [Hero, Work, Skills, About, Contact] = sections as any[];
const HeaderComponent = Header as any;
const FooterComponent = Footer as any;
---

<!doctype html>
<html
  lang={content.locale}
  dir={content.dir}
  data-design={variant.slug}
  class="scroll-smooth"
>
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <link rel="icon" href="/favicon.ico" sizes="any" />

    <title>{`[Preview: ${variant.label}] ${content.meta.title}`}</title>
    <meta name="robots" content="noindex,nofollow" />

    <script is:inline>
      (function () {
        var stored = localStorage.getItem('theme');
        var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        var isDark = stored ? stored === 'dark' : prefersDark;
        document.documentElement.classList.toggle('dark', isDark);
      })();
    </script>

    <noscript>
      <style>
        .motion-safe-fade,
        .reveal {
          opacity: 1 !important;
          transform: none !important;
        }
      </style>
    </noscript>
  </head>

  <body class="font-sans antialiased pb-16">
    <a
      href="#content"
      class="focus:bg-paper dark:focus:bg-paper-dark focus:text-ink dark:focus:text-ink-dark sr-only z-50 rounded-md px-4 py-2 focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:outline-2 focus:outline-offset-2 focus:outline-accent"
    >
      {content.nav.skipToContent}
    </a>

    <HeaderComponent content={content} altHref={altHref} previewHref={previewHref} />

    <main id="content">
      <Hero content={content} />
      <Work content={content} />
      <Skills content={content} />
      <About content={content} />
      <Contact content={content} />
    </main>

    <FooterComponent content={content} previewHref={previewHref} />

    <VariantSwitcher currentSlug={variant.slug} locale={content.locale} />

    <script>
      const root = document.documentElement;

      // --- scroll reveal -------------------------------------------------
      const fadeEls = document.querySelectorAll<HTMLElement>('.motion-safe-fade, .reveal');
      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (prefersReducedMotion) {
        fadeEls.forEach((el) => el.classList.add('is-visible'));
      } else {
        const revealObserver = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                revealObserver.unobserve(entry.target);
              }
            });
          },
          { threshold: 0.15 }
        );
        fadeEls.forEach((el) => revealObserver.observe(el));
      }

      // --- theme toggle ---------------------------------------------------
      const themeToggle = document.querySelector<HTMLElement>('[data-theme-toggle]');

      const syncThemeLabel = () => {
        if (!themeToggle) return;
        const dark = root.classList.contains('dark');
        themeToggle.setAttribute(
          'aria-label',
          dark ? themeToggle.dataset.lightLabel || '' : themeToggle.dataset.darkLabel || ''
        );
      };

      syncThemeLabel();

      themeToggle?.addEventListener('click', () => {
        const isDark = root.classList.toggle('dark');
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
        syncThemeLabel();
      });

      // --- mobile menu ----------------------------------------------------
      const mobileToggle = document.querySelector<HTMLElement>('[data-mobile-toggle]');
      const mobileMenu = document.querySelector<HTMLElement>('[data-mobile-menu]');

      const closeMenu = () => {
        mobileMenu?.setAttribute('hidden', '');
        mobileToggle?.setAttribute('aria-expanded', 'false');
      };

      mobileToggle?.addEventListener('click', () => {
        const isOpen = mobileMenu?.hasAttribute('hidden');
        if (isOpen) {
          mobileMenu?.removeAttribute('hidden');
          mobileToggle.setAttribute('aria-expanded', 'true');
          mobileMenu?.querySelector<HTMLElement>('a, button')?.focus();
        } else {
          closeMenu();
          mobileToggle.focus();
        }
      });

      mobileMenu?.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', closeMenu);
      });

      document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && !mobileMenu?.hasAttribute('hidden')) {
          closeMenu();
          mobileToggle?.focus();
        }
      });

      // --- language toggle: keep the reader's place ------------------------
      const langToggle = document.querySelector<HTMLAnchorElement>('[data-lang-toggle]');

      langToggle?.addEventListener('click', (event) => {
        event.preventDefault();
        const sectionEls = document.querySelectorAll<HTMLElement>('main section[id]');
        let currentId = '';
        let minDistance = Infinity;
        sectionEls.forEach((section) => {
          const rect = section.getBoundingClientRect();
          if (rect.top <= 140 && Math.abs(rect.top) < minDistance) {
            minDistance = Math.abs(rect.top);
            currentId = section.id;
          }
        });
        const base = langToggle.getAttribute('href') || '/';
        window.location.href = currentId ? `${base}#${currentId}` : base;
      });

      // --- scrollspy -------------------------------------------------------
      const navLinks = document.querySelectorAll<HTMLAnchorElement>('a[data-nav-link]');
      const sectionEls = Array.from(document.querySelectorAll<HTMLElement>('main section[id]'));

      if (sectionEls.length && navLinks.length) {
        const spy = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              const link = Array.from(navLinks).find((l) => l.dataset.navLink === entry.target.id);
              if (!link) return;
              if (entry.isIntersecting) {
                navLinks.forEach((l) =>
                  l.setAttribute('aria-current', l === link ? 'true' : 'false')
                );
              } else if (link.getAttribute('aria-current') === 'true') {
                link.setAttribute('aria-current', 'false');
              }
            });
          },
          { rootMargin: '-45% 0px -50% 0px', threshold: 0 }
        );

        sectionEls.forEach((section) => spy.observe(section));
      }

      // --- header scrolled state (forks may or may not style it) -----------
      const header = document.querySelector<HTMLElement>('[data-site-header]');

      if (header) {
        let ticking = false;
        const update = () => {
          ticking = false;
          header.classList.toggle('is-scrolled', window.scrollY > 8);
        };
        window.addEventListener(
          'scroll',
          () => {
            if (ticking) return;
            ticking = true;
            requestAnimationFrame(update);
          },
          { passive: true }
        );
        update();
      }
    </script>
  </body>
</html>
```

Note the mobile menu uses the `hidden` attribute rather than class toggling, so a fork can style it however it likes without the layout knowing its classes. Fork headers must render the menu with `hidden` set initially.

- [ ] **Step 6: Create the two dynamic routes**

`src/pages/preview/[variant]/index.astro`:

```astro
---
import PreviewLayout from '../../../layouts/PreviewLayout.astro';
import { VARIANTS, previewPath } from '../../../variants/registry';
import { en } from '../../../content/en';

export function getStaticPaths() {
  return VARIANTS.map((variant) => ({
    params: { variant: variant.slug },
    props: { variant },
  }));
}

const { variant } = Astro.props;
---

<PreviewLayout
  variant={variant}
  content={en}
  altHref={previewPath(variant.slug, 'ar')}
  previewHref={previewPath(variant.slug, 'en')}
/>
```

`src/pages/preview/[variant]/ar.astro` — identical but importing `ar` and swapping the two paths:

```astro
---
import PreviewLayout from '../../../layouts/PreviewLayout.astro';
import { VARIANTS, previewPath } from '../../../variants/registry';
import { ar } from '../../../content/ar';

export function getStaticPaths() {
  return VARIANTS.map((variant) => ({
    params: { variant: variant.slug },
    props: { variant },
  }));
}

const { variant } = Astro.props;
---

<PreviewLayout
  variant={variant}
  content={ar}
  altHref={previewPath(variant.slug, 'en')}
  previewHref={previewPath(variant.slug, 'ar')}
/>
```

Confirm the export name in `src/content/ar.ts` is `ar` before relying on it:

```bash
grep -n "^export const" src/content/ar.ts src/content/en.ts
```

- [ ] **Step 7: Contain the preview pages from search engines**

`astro.config.mjs` — change only the `integrations` line:

```js
integrations: [sitemap({ filter: (page) => !page.includes('/preview') })],
```

`public/robots.txt` — add the disallow above the sitemap line:

```
User-agent: *
Allow: /
Disallow: /preview/

Sitemap: https://mhmd-musabeh.vercel.app/sitemap-index.xml
```

- [ ] **Step 8: Run the checks and verify they now pass**

`VariantSwitcher.astro` does not exist yet, so create a temporary no-op to keep the build green — Task 2 fills it in:

```astro
---
interface Props { currentSlug: string; locale: 'en' | 'ar' }
const { currentSlug } = Astro.props;
---
<div data-variant-switcher data-current={currentSlug}></div>
```

Then:

```bash
npx astro check
npm run build
ls dist/preview/linear/index.html dist/preview/linear/ar/index.html
grep -c "preview" dist/sitemap-0.xml || echo "GOOD: no preview URLs in sitemap"
```

Expected: `astro check` clean, build succeeds, both HTML files exist, and the sitemap grep reports no preview URLs.

- [ ] **Step 9: Commit**

```bash
git add src/variants src/layouts/PreviewLayout.astro src/components/preview src/pages/preview astro.config.mjs public/robots.txt
git commit -m "feat(preview): add variant registry, preview layout and routes"
```

---

## Task 2: Variant switcher and compare hub

**Files:**
- Modify: `src/components/preview/VariantSwitcher.astro` (replace the Task 1 no-op)
- Create: `src/pages/preview/index.astro`

**Interfaces:**
- Consumes: `VARIANTS`, `previewPath` from `src/variants/registry.ts`; `VariantSlug` from `src/variants/_types.ts`.
- Produces: nothing other tasks import. The switcher is rendered by `PreviewLayout` with props `currentSlug: VariantSlug` and `locale: 'en' | 'ar'`.

- [ ] **Step 1: Verify the current failing state**

```bash
npm run build && grep -c "variant-switcher-link" dist/preview/linear/index.html || echo "EXPECTED FAIL: switcher renders nothing"
```

Expected: `EXPECTED FAIL: switcher renders nothing`.

- [ ] **Step 2: Implement the switcher**

`src/components/preview/VariantSwitcher.astro`. It is deliberately styled with hard-coded neutral values rather than variant tokens, so it looks identical on all five pages and does not bias the comparison.

```astro
---
import { VARIANTS, previewPath } from '../../variants/registry';
import type { VariantSlug } from '../../variants/_types';

interface Props {
  currentSlug: VariantSlug;
  locale: 'en' | 'ar';
}

const { currentSlug, locale } = Astro.props;
---

<nav
  aria-label="Design variant switcher"
  dir="ltr"
  class="fixed inset-inline-0 bottom-0 z-[100] flex items-center justify-center gap-1 border-t border-neutral-700 bg-neutral-900/95 px-3 py-2 backdrop-blur"
  style="font-family: ui-sans-serif, system-ui, sans-serif;"
>
  {
    VARIANTS.map((variant) => (
      <a
        href={previewPath(variant.slug, locale)}
        data-variant-switcher-link
        aria-current={variant.slug === currentSlug ? 'page' : 'false'}
        class="rounded-md px-3 py-1.5 text-xs font-medium text-neutral-400 transition-colors hover:text-white aria-[current=page]:bg-white aria-[current=page]:text-neutral-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        {variant.label}
      </a>
    ))
  }

  <span class="mx-1 h-4 w-px bg-neutral-700" aria-hidden="true"></span>

  <a
    href="/preview"
    class="rounded-md px-3 py-1.5 text-xs font-medium text-neutral-400 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
  >
    All
  </a>
</nav>

<script>
  const KEY = 'preview:scroll';

  document.querySelectorAll<HTMLAnchorElement>('[data-variant-switcher-link]').forEach((link) => {
    link.addEventListener('click', () => {
      sessionStorage.setItem(KEY, String(window.scrollY));
    });
  });

  const stored = sessionStorage.getItem(KEY);

  if (stored !== null) {
    sessionStorage.removeItem(KEY);
    const y = Number(stored);
    if (Number.isFinite(y) && y > 0) {
      // Defer past Astro's own scroll restoration and any late layout shift.
      requestAnimationFrame(() => {
        requestAnimationFrame(() => window.scrollTo({ top: y, behavior: 'auto' }));
      });
    }
  }
</script>
```

`dir="ltr"` is set explicitly so the button order stays stable on Arabic pages — the switcher is chrome, not content.

- [ ] **Step 3: Implement the compare hub**

`src/pages/preview/index.astro`. Plain, unstyled by any variant, so it does not bias the comparison.

```astro
---
import '../../styles/global.css';
import { VARIANTS, previewPath } from '../../variants/registry';
---

<!doctype html>
<html lang="en" dir="ltr">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="robots" content="noindex,nofollow" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <title>Design variant previews</title>
  </head>
  <body class="font-sans antialiased">
    <main class="mx-auto max-w-[48rem] px-5 py-16">
      <h1 class="text-3xl font-bold tracking-tight">Design variant previews</h1>
      <p class="text-ink-soft dark:text-ink-dark-soft mt-3 max-w-[60ch]">
        Five directions rendered with the real portfolio content. Open any of them and use
        the bar at the bottom of the page to switch between designs at the same scroll
        position.
      </p>

      <ul class="mt-10 space-y-6">
        {
          VARIANTS.map((variant) => (
            <li class="border-line dark:border-line-dark border-t pt-6">
              <h2 class="text-lg font-semibold">{variant.label}</h2>
              <p class="text-ink-soft dark:text-ink-dark-soft mt-1 max-w-[60ch] text-sm">
                {variant.blurb}
              </p>
              <p class="mt-3 flex flex-wrap items-center gap-4 text-sm">
                <a class="text-accent dark:text-accent-dark underline" href={previewPath(variant.slug, 'en')}>
                  English
                </a>
                <a class="text-accent dark:text-accent-dark underline" href={previewPath(variant.slug, 'ar')}>
                  العربية
                </a>
                <a
                  class="text-ink-soft dark:text-ink-dark-soft underline"
                  href={variant.reference}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Reference ↗
                </a>
              </p>
            </li>
          ))
        }
      </ul>
    </main>
  </body>
</html>
```

- [ ] **Step 4: Run the checks and verify they pass**

```bash
npx astro check
npm run build
grep -c "variant-switcher-link" dist/preview/linear/index.html
ls dist/preview/index.html
```

Expected: `astro check` clean, the grep returns `1` or more, `/preview/index.html` exists.

- [ ] **Step 5: Verify scroll and locale preservation by hand**

```bash
npx astro dev --background
npx astro dev status
```

Open `/preview/linear/ar`, scroll to the About section, click a switcher button. The destination must be the **Arabic** page of the other variant, at roughly the same scroll offset. (With only one variant registered, verify the "All" link and the `aria-current` marking instead; re-check this properly at Task 5.)

- [ ] **Step 6: Commit**

```bash
git add src/components/preview/VariantSwitcher.astro src/pages/preview/index.astro
git commit -m "feat(preview): add variant switcher and compare hub"
```

---

## Task 3: Linear — theme, Header, Footer, Hero

Linear is the reference implementation. Tasks 5–12 mirror its file shape exactly; only the markup and tokens change. Read spec §4.1 before starting.

**Files:**
- Modify: `src/variants/linear/theme.css`
- Modify: `src/variants/linear/Header.astro`
- Modify: `src/variants/linear/Footer.astro`
- Modify: `src/variants/linear/Hero.astro`

**Interfaces:**
- Consumes: `VariantHeaderProps`, `VariantFooterProps`, `VariantSectionProps` from `src/variants/_types.ts`. `Icon` from `src/components/Icon.astro` (existing, reusable — check its available `name` values with `grep -n "name ===\|case '" src/components/Icon.astro` before use).
- Produces: the `data-*` hook contract that `PreviewLayout`'s script binds to. Every fork's Header must emit **all** of: `data-site-header`, `data-nav-link="{work|skills|about|contact}"`, `data-lang-toggle`, `data-theme-toggle` (with `data-light-label` / `data-dark-label`), `data-mobile-toggle` (with `aria-expanded` / `aria-controls`), and `data-mobile-menu` (with the `hidden` attribute set initially).

- [ ] **Step 1: Write the token block**

`src/variants/linear/theme.css` — replace the stub entirely:

```css
[data-design='linear'] {
  --color-paper: #fcfcfd;
  --color-paper-raised: #ffffff;
  --color-ink: #08090a;
  --color-ink-soft: #6b6f76;
  --color-line: #e6e6e8;
  --color-accent: #5e6ad2;

  --v-container: 64rem;
  --v-radius: 8px;
  --v-step: 6rem;
  --v-ease: cubic-bezier(0.25, 0.46, 0.45, 0.94);
  --v-dur: 150ms;
}

.dark[data-design='linear'] {
  --color-paper: #08090a;
  --color-paper-raised: #101113;
  --color-ink: #f7f8f8;
  --color-ink-soft: #8a8f98;
  --color-line: #1c1d20;
  --color-accent: #7c86e8;
}

[data-design='linear'] body {
  font-family: var(--font-sans);
  letter-spacing: -0.02em;
  font-size: 15px;
}

[data-design='linear'][dir='rtl'] body {
  font-family: var(--font-arabic);
  letter-spacing: normal;
  line-height: 1.85;
}

/* Small uppercase mono section labels are this variant's signature. */
[data-design='linear'] .v-eyebrow {
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--color-ink-soft);
}

[data-design='linear'][dir='rtl'] .v-eyebrow {
  text-transform: none;
  letter-spacing: normal;
}
```

Note the RTL guard on `.v-eyebrow`: `text-transform: uppercase` is meaningless for Arabic and the tracking damages letterforms.

- [ ] **Step 2: Verify the tokens are scoped and did not leak**

```bash
npm run build
grep -c "data-design='linear'\|data-design=\"linear\"" dist/preview/linear/index.html
```

Expected: at least `1`. Then confirm the live page is unaffected:

```bash
grep -c "5e6ad2" dist/index.html || echo "GOOD: linear tokens absent from the live page"
```

- [ ] **Step 3: Implement Header**

`src/variants/linear/Header.astro`. Per spec §4.1: slim, uppercase mono links, border appears only once scrolled. The `data-*` hooks are mandatory; the markup around them is the design.

```astro
---
import Icon from '../../components/Icon.astro';
import type { VariantHeaderProps } from '../_types';

const { content, altHref, previewHref } = Astro.props as VariantHeaderProps;
const { nav, identity } = content;

const navItems = [
  { id: 'work', label: nav.work },
  { id: 'skills', label: nav.skills },
  { id: 'about', label: nav.about },
  { id: 'contact', label: nav.contact },
];
---

<header
  data-site-header
  class="bg-paper/80 dark:bg-paper-dark/80 sticky top-0 z-40 border-b border-transparent backdrop-blur transition-colors duration-150 [&.is-scrolled]:border-[var(--color-line)]"
>
  <div
    class="mx-auto flex max-w-[var(--v-container)] items-center justify-between gap-4 px-5 py-3"
  >
    <a href={previewHref} class="text-[13px] font-medium tracking-tight">{identity.name}</a>

    <nav class="hidden items-center gap-7 md:flex" aria-label={nav.menuLabel}>
      {
        navItems.map((item) => (
          <a
            href={`#${item.id}`}
            data-nav-link={item.id}
            class="v-eyebrow hover:text-ink dark:hover:text-ink-dark transition-colors duration-150 aria-[current=true]:text-[var(--color-accent)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-accent)]"
          >
            {item.label}
          </a>
        ))
      }
    </nav>

    <div class="flex items-center gap-1">
      <a
        href={altHref}
        hreflang={content.htmlLangAlt}
        data-lang-toggle
        class="v-eyebrow hover:text-ink dark:hover:text-ink-dark rounded-[var(--v-radius)] px-2 py-1.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
      >
        {nav.languageToggleLabel}
      </a>

      <button
        type="button"
        data-theme-toggle
        data-light-label={nav.themeToggleLightLabel}
        data-dark-label={nav.themeToggleDarkLabel}
        aria-label={nav.themeToggleDarkLabel}
        class="text-ink-soft dark:text-ink-dark-soft hover:text-ink dark:hover:text-ink-dark inline-flex h-8 w-8 items-center justify-center rounded-[var(--v-radius)] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
      >
        <Icon name="sun" class="hidden h-4 w-4 dark:block" />
        <Icon name="moon" class="block h-4 w-4 dark:hidden" />
      </button>

      <button
        type="button"
        data-mobile-toggle
        aria-label={nav.menuLabel}
        aria-expanded="false"
        aria-controls="variant-mobile-menu"
        class="text-ink-soft dark:text-ink-dark-soft inline-flex h-8 w-8 items-center justify-center rounded-[var(--v-radius)] md:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
      >
        <Icon name="menu" class="h-4 w-4" />
      </button>
    </div>
  </div>

  <nav
    id="variant-mobile-menu"
    data-mobile-menu
    hidden
    class="border-line dark:border-line-dark flex flex-col gap-1 border-t px-5 py-3 md:hidden"
    aria-label={nav.menuLabel}
  >
    {
      navItems.map((item) => (
        <a href={`#${item.id}`} data-nav-link={item.id} class="v-eyebrow px-1 py-2">
          {item.label}
        </a>
      ))
    }
  </nav>
</header>
```

- [ ] **Step 4: Implement Hero**

`src/variants/linear/Hero.astro`. Per spec §4.1: 48px `h1`, mono eyebrow, restrained. Do **not** copy the live site's `rounded-full` pill buttons — Linear uses 8px radius. The CV path is `/cv/Mohammed_Ayman_Musabeh_Senior_Full_Stack_Developer_CV.pdf` (confirm with `ls public/cv/`).

Required structure:
- `<section class="mx-auto max-w-[var(--v-container)] px-5 pt-24 pb-[var(--v-step)]">`
- `<p class="v-eyebrow">{identity.subtitle}</p>`
- `<h1>` — `{identity.name}`, ~48px, `font-semibold`, `tracking-tight`. The **only** `<h1>` on the page.
- `{identity.title}` in accent colour, one step down.
- `{hero.positioning}` at `max-w-[58ch]`, `text-ink-soft`.
- `{identity.location} · {identity.availability}` as a `.v-eyebrow` line.
- Two actions: a download link (`href` = CV path, `download` attribute, filled `bg-ink text-paper`, `rounded-[var(--v-radius)]`) labelled `{hero.downloadCvLabel}`, and a bordered `mailto:{contact.email}` labelled `{hero.getInTouchLabel}`.
- A row of four links — `contact.github`, `contact.linkedin`, `mailto:`, `tel:` — as `.v-eyebrow` text with `Icon`. External links need `target="_blank" rel="noopener noreferrer"` and an `aria-label` ending "— opens in new tab".
- Wrap each block in `class="reveal"` with `style="--fade-delay: Nms"` (0/80/140/200/260) — the layout's observer handles the rest.
- Every interactive element needs `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]`.

- [ ] **Step 5: Implement Footer**

`src/variants/linear/Footer.astro`: a `border-t` hairline, `max-w-[var(--v-container)]`, one `.v-eyebrow` row with `{identity.name}` and the current year. Keep it to a few lines — Linear's footer is nearly nothing.

- [ ] **Step 6: Run the checks**

```bash
npx astro check
npm run build
```

Expected: both clean. Then view `/preview/linear` and `/preview/linear/ar` in light and dark. The Arabic page must have no clipped or reversed layout and no negative letter-spacing.

- [ ] **Step 7: Commit**

```bash
git add src/variants/linear
git commit -m "feat(preview): implement Linear variant shell"
```

---

## Task 4: Linear — Work, Skills, About, Contact

Read spec §4.1 for the art direction. The Work layout is the signature and should be built first.

**Files:**
- Modify: `src/variants/linear/Work.astro`
- Modify: `src/variants/linear/Skills.astro`
- Modify: `src/variants/linear/About.astro`
- Modify: `src/variants/linear/Contact.astro`

**Interfaces:**
- Consumes: `VariantSectionProps`. Content shapes from `src/content/types.ts` — `WorkSectionContent` (`heading`, `websiteLabel`, `linkedinLabel`, `entries[]`), `WorkEntry` (`slug`, `flagship?`, `name`, `role`, `subLabel?`, `dates`, `metricBadge?`, `website?`, `linkedin?`, `description`, `highlights[]`, `techTags[]`, `accentColor`, `websiteLinkLabel?`, `linkedinLinkLabel?`), `SkillsSectionContent` (`heading`, `groups[{label, items[]}]`), `AboutSectionContent` (`heading`, `summary`, `educationHeading`, `education`, `languagesHeading`, `languages`), `ContactSectionContent` (`heading`, `cvNote?`, `downloadCvLabel`, `emailLabel`, `phoneLabel`, `githubLabel`, `linkedinLabel`, `locationLabel`).
- Produces: nothing other tasks import.

- [ ] **Step 1: Implement Work — hairline list rows**

`<section id="work">`, `max-w-[var(--v-container)]`, `py-[var(--v-step)]`.

- `<h2>` renders `{work.heading}`, preceded by a `.v-eyebrow` label.
- `work.entries.map(...)` renders **rows, not cards**: each is a `<article class="reveal group border-t border-[var(--color-line)] py-6">`.
- Row head: `{entry.name}` as `<h3>` (`text-base font-medium`) with `{entry.role}` after it in `text-ink-soft`; `{entry.dates}` pushed to the row end via `justify-between` and rendered `.v-eyebrow` with `dir="ltr"` (dates are Latin even in Arabic).
- `{entry.description}` below at `max-w-[62ch] text-ink-soft`.
- `{entry.highlights}` as a plain `<ul>` — no bullets glyph, use a `border-s` indent — visible only from `md:` up to keep mobile rows short.
- `{entry.techTags}` joined as small `.v-eyebrow` text separated by `·`, **not** pills.
- `{entry.website}` / `{entry.linkedin}` render only when present, as accent-coloured links using `entry.websiteLinkLabel ?? work.websiteLabel` and `entry.linkedinLinkLabel ?? work.linkedinLabel`, each with `target="_blank" rel="noopener noreferrer"` and a trailing `→` marked `aria-hidden="true"`.
- `{entry.metricBadge}` when present renders as a `.v-eyebrow` accent-coloured span.
- Linear ignores `entry.accentColor` except for a 2px `border-s` on the flagship row. Do **not** tint cards — that is Raycast's move.
- Hover changes only `border-color` and the `→` offset. No lift, no shadow.

- [ ] **Step 2: Implement Skills — dense inline pills**

`<section id="skills">`. For each of `skills.groups`: a `.v-eyebrow` label, then `group.items` as small pills — `rounded-[var(--v-radius)] border border-[var(--color-line)] px-2 py-1 text-[13px]` — wrapped in a tight `flex flex-wrap gap-1.5`. Tight leading; this section should read as dense, not airy. Ignore `SHOW_SKILL_ICONS` and `TechIcon` — the forks do not use them.

- [ ] **Step 3: Implement About**

`<section id="about">`. `<h2>{about.heading}</h2>`, then `{about.summary}` at `max-w-[62ch]`. Below, a two-column `md:grid-cols-2` block: `{about.educationHeading}` / `{about.education}` and `{about.languagesHeading}` / `{about.languages}`, each heading a `.v-eyebrow` and each `<h3>` semantically. Separated from Work by a hairline only.

- [ ] **Step 4: Implement Contact**

`<section id="contact">`. `<h2>{contactSection.heading}</h2>`, optional `{contactSection.cvNote}`, then a definition-style list of email / phone / GitHub / LinkedIn / location using the matching `*Label` fields as the term and the values from `content.contact` and `content.identity.location`. Phone and email values carry `dir="ltr"`. A final download link labelled `{contactSection.downloadCvLabel}` styled like the Hero's primary action.

- [ ] **Step 5: Run the checks**

```bash
npx astro check
npm run build
grep -o 'id="work"\|id="skills"\|id="about"\|id="contact"' dist/preview/linear/index.html | sort -u
```

Expected: `astro check` clean, build clean, and all four anchor IDs present exactly once each.

- [ ] **Step 6: Verify visually in both locales and both themes**

Open `/preview/linear` and `/preview/linear/ar`, toggle the theme on each, and resize to 320px. Nothing may scroll horizontally. Confirm the header scrollspy highlights the right nav item as you scroll.

- [ ] **Step 7: Commit**

```bash
git add src/variants/linear
git commit -m "feat(preview): implement Linear variant sections"
```

---

## Task 5: Vercel — theme, Header, Footer, Hero

Read spec §4.2. Structure mirrors Task 3 exactly; only tokens and markup differ.

**Files:**
- Create: `src/variants/vercel/theme.css`, `index.ts`, `Header.astro`, `Footer.astro`, `Hero.astro`, and empty-but-valid `Work.astro`, `Skills.astro`, `About.astro`, `Contact.astro` (filled in Task 6, each rendering just its `<section id>` and `<h2>` for now)
- Modify: `src/variants/registry.ts`

**Interfaces:**
- Consumes: same as Task 3.
- Produces: `vercel: VariantDefinition` exported from `src/variants/vercel/index.ts`.

- [ ] **Step 1: Write the token block**

`src/variants/vercel/theme.css`:

```css
[data-design='vercel'] {
  --color-paper: #ffffff;
  --color-paper-raised: #ffffff;
  --color-ink: #000000;
  --color-ink-soft: #666666;
  --color-line: #eaeaea;
  --color-accent: #000000;

  --v-container: 75rem;
  --v-radius: 6px;
  --v-step: 7rem;
  --v-dur: 100ms;
}

.dark[data-design='vercel'] {
  --color-paper: #000000;
  --color-paper-raised: #0a0a0a;
  --color-ink: #ffffff;
  --color-ink-soft: #888888;
  --color-line: #333333;
  --color-accent: #ffffff;
}

[data-design='vercel'] body {
  font-family: var(--font-display); /* Geist Sans */
  letter-spacing: -0.02em;
}

[data-design='vercel'][dir='rtl'] body {
  font-family: var(--font-arabic);
  letter-spacing: normal;
  line-height: 1.85;
}

/* Faint geometric grid backdrop — this variant's only decoration. */
[data-design='vercel'] body::before {
  content: '';
  position: fixed;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  background-image:
    linear-gradient(to right, var(--color-line) 1px, transparent 1px),
    linear-gradient(to bottom, var(--color-line) 1px, transparent 1px);
  background-size: 64px 64px;
  opacity: 0.4;
  -webkit-mask-image: linear-gradient(to bottom, #000 0%, transparent 70%);
  mask-image: linear-gradient(to bottom, #000 0%, transparent 70%);
}
```

`--color-accent` is intentionally set to the foreground colour: this variant has **no** accent hue. Emphasis comes from weight, size and border only. Do not introduce a colour anywhere in this fork, and ignore `entry.accentColor` completely.

- [ ] **Step 2: Register the variant**

In `src/variants/registry.ts`, add the import and array entry:

```ts
import { vercel } from './vercel';
// ...
export const VARIANTS: VariantDefinition[] = [linear, vercel];
```

`src/variants/vercel/index.ts` mirrors `linear/index.ts` exactly, with:

```ts
export const vercel: VariantDefinition = {
  slug: 'vercel',
  label: 'Vercel',
  blurb: 'Black-and-white precision. Geist, huge display type, bordered bento tiles, no accent colour.',
  reference: 'https://vercel.com',
  Header,
  Footer,
  sections: [Hero, Work, Skills, About, Contact],
};
```

- [ ] **Step 3: Implement Header, Hero, Footer**

Same `data-*` hook contract as Task 3, Step 3 — all of `data-site-header`, `data-nav-link`, `data-lang-toggle`, `data-theme-toggle` (+ label datasets), `data-mobile-toggle`, `data-mobile-menu[hidden]`. No `<script>`.

Design deltas from Linear:
- Header nav is grid-aligned, plain sans (not mono), `text-sm`, with a persistent 1px bottom border.
- Hero `h1` is very large — `text-5xl md:text-7xl`, `font-semibold`, `tracking-[-0.04em]`. This is the loudest hero of the five.
- Actions are `rounded-[var(--v-radius)]` with a hard black fill / white text (inverted in dark) — Vercel's deploy-button look. No pills.
- Footer expands into a multi-column sitemap: three columns linking the section anchors and the external profiles, with a `.text-ink-soft` copyright row beneath.
- Motion: colour transitions at `var(--v-dur)` only. No transforms anywhere.

- [ ] **Step 4: Run the checks**

```bash
npx astro check
npm run build
ls dist/preview/vercel/index.html dist/preview/vercel/ar/index.html
```

Expected: clean, and both files exist.

- [ ] **Step 5: Verify the switcher now really works**

With two variants registered, open `/preview/linear/ar`, scroll to About, click "Vercel". You must land on `/preview/vercel/ar` at roughly the same offset. This is the first real test of Task 2's scroll and locale preservation — fix it here if it fails.

- [ ] **Step 6: Commit**

```bash
git add src/variants/vercel src/variants/registry.ts
git commit -m "feat(preview): implement Vercel variant shell"
```

---

## Task 6: Vercel — Work, Skills, About, Contact

Read spec §4.2. Same content interfaces as Task 4.

**Files:**
- Modify: `src/variants/vercel/Work.astro`, `Skills.astro`, `About.astro`, `Contact.astro`

- [ ] **Step 1: Implement Work — bordered bento tiles**

`<section id="work">` at `max-w-[var(--v-container)]`.

- A `grid gap-px bg-[var(--color-line)] md:grid-cols-3` where each tile is `bg-[var(--color-paper)] p-6` — the 1px gap *is* the border grid. This is the cheapest way to get Vercel's ruled-box look.
- The entry with `flagship: true` spans `md:col-span-2`; the rest span one. Four entries therefore fill two rows.
- Each tile: `<h3>{entry.name}</h3>`, `{entry.role}` in `text-ink-soft`, `{entry.dates}` as small `font-mono` with `dir="ltr"`, `{entry.description}`, `{entry.highlights}` as a compact list, `{entry.techTags}` as bordered `rounded-[var(--v-radius)]` chips in **no colour**.
- `{entry.metricBadge}` when present renders as a bordered stat block: large number-ish text with a hairline box around it.
- Links use `entry.websiteLinkLabel ?? work.websiteLabel` and `entry.linkedinLinkLabel ?? work.linkedinLabel`, `target="_blank" rel="noopener noreferrer"`.
- No shadows, no fills, no hue. Hover inverts the tile's background to `--color-ink` with `--color-paper` text, or lightens the border — pick one and apply it consistently.
- `entry.accentColor` is deliberately unused. Add a one-line comment saying so, so a later reader does not "fix" it.

- [ ] **Step 2: Implement Skills — monospaced grid table**

A ruled two-column layout: `group.label` in the start column, `group.items` joined in the end column, each row separated by `border-t border-[var(--color-line)]`. Items in `font-mono text-[13px]`. Use `grid-cols-[minmax(8rem,12rem)_1fr]` so the label column is fixed and the items wrap — and because it is a grid, it mirrors correctly under RTL without any extra work.

- [ ] **Step 3: Implement About**

Same content as Task 4, Step 3, but laid out on the wide 75rem grid: summary spanning two columns, education and languages as bordered cells in the third. Headings `<h3>`, `<h2>` for `{about.heading}`.

- [ ] **Step 4: Implement Contact**

A single full-width bordered panel containing the heading, `{contactSection.cvNote}`, the labelled contact rows, and a high-contrast filled CV download button. Values that are Latin (`contact.email`, `contact.phone`) carry `dir="ltr"`.

- [ ] **Step 5: Run the checks**

```bash
npx astro check
npm run build
grep -o 'id="work"\|id="skills"\|id="about"\|id="contact"' dist/preview/vercel/index.html | sort -u
```

Expected: clean, all four IDs present.

- [ ] **Step 6: Commit**

```bash
git add src/variants/vercel
git commit -m "feat(preview): implement Vercel variant sections"
```

---

## Task 7: VoltAgent — theme, Header, Footer, Hero

Read spec §4.3. This is the one fork that reuses the existing particle backdrop.

**Files:**
- Create: `src/variants/volt/theme.css`, `index.ts`, `Header.astro`, `Footer.astro`, `Hero.astro`, plus stub `Work.astro`, `Skills.astro`, `About.astro`, `Contact.astro`
- Modify: `src/variants/registry.ts`

- [ ] **Step 1: Write the token block**

`src/variants/volt/theme.css`:

```css
[data-design='volt'] {
  --color-paper: #fafafa;
  --color-paper-raised: #ffffff;
  --color-ink: #0a0a0a;
  --color-ink-soft: #5c5c5c;
  --color-line: #e4e4e7;
  --color-accent: #059669;

  --v-container: 68rem;
  --v-radius: 12px;
  --v-step: 6.5rem;
  --v-glow: 0 0 0 1px rgb(5 150 105 / 0.2), 0 8px 32px -12px rgb(5 150 105 / 0.25);
}

.dark[data-design='volt'] {
  --color-paper: #000000;
  --color-paper-raised: #050505;
  --color-ink: #ededed;
  --color-ink-soft: #8b8b8b;
  --color-line: #1a1a1a;
  --color-accent: #10b981;
  --v-glow: 0 0 0 1px rgb(16 185 129 / 0.25), 0 8px 40px -12px rgb(16 185 129 / 0.35);
}

[data-design='volt'] body {
  font-family: var(--font-display);
  letter-spacing: -0.015em;
}

[data-design='volt'][dir='rtl'] body {
  font-family: var(--font-arabic);
  letter-spacing: normal;
  line-height: 1.85;
}

[data-design='volt'] .v-mono {
  font-family: var(--font-mono);
  font-size: 12px;
  letter-spacing: 0.04em;
}

[data-design='volt'][dir='rtl'] .v-mono {
  letter-spacing: normal;
}

[data-design='volt'] .v-card {
  border-radius: var(--v-radius);
  border: 1px solid var(--color-line);
  background: var(--color-paper-raised);
  transition: box-shadow 400ms ease, border-color 400ms ease;
}

[data-design='volt'] .v-card:hover {
  box-shadow: var(--v-glow);
  border-color: color-mix(in srgb, var(--color-accent) 40%, transparent);
}

@media (prefers-reduced-motion: reduce) {
  [data-design='volt'] .v-card,
  [data-design='volt'] .v-card:hover {
    transition: none;
  }
}
```

- [ ] **Step 2: Reuse the particle backdrop**

`src/components/NetworkBackground.astro` already exists and is used by the live site. **Do not modify it.** Read it first:

```bash
cat src/components/NetworkBackground.astro
```

It renders a `.network-bg` element whose colour comes from `color: var(--color-accent)`, but every one of its CSS rules in `global.css` is scoped to `[data-design='v2']` — which will **not** match on a `data-design='volt'` page. So this fork must restate those rules in its own `theme.css`, adapted:

```css
[data-design='volt'] .network-bg {
  position: fixed;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  color: var(--color-accent);
  opacity: 0.5;
  -webkit-mask-image: linear-gradient(to bottom, #000 0%, #000 40%, transparent 88%);
  mask-image: linear-gradient(to bottom, #000 0%, #000 40%, transparent 88%);
}

[data-design='volt'] .network-bg canvas {
  pointer-events: none;
}

.dark[data-design='volt'] .network-bg {
  opacity: 0.35;
}
```

Check whether `NetworkBackground.astro` itself gates on `DESIGN_V2` from `src/config/design.ts`. If it does, **do not change that file** — instead render the particle markup inline in this fork's Hero, copying the component's script verbatim. Confirm the reduced-motion guard survives whichever route you take; if the component has none, wrap the canvas mount so it is skipped under `prefers-reduced-motion: reduce`.

- [ ] **Step 3: Register the variant**

Add to `registry.ts` as in Task 5, Step 2. `index.ts`:

```ts
export const volt: VariantDefinition = {
  slug: 'volt',
  label: 'VoltAgent',
  blurb: 'Void-black canvas, emerald glow, animated node graph and terminal-styled panels.',
  reference: 'https://voltagent.dev',
  Header,
  Footer,
  sections: [Hero, Work, Skills, About, Contact],
};
```

- [ ] **Step 4: Implement Header, Hero, Footer**

Same `data-*` contract as Task 3, Step 3. Deltas:
- Nav items sit in a glowing pill container; the active item gets an emerald underglow.
- Hero is **centre-aligned** — the only centred hero of the five — with the particle backdrop behind it and an emerald radial glow beneath the `h1`.
- All labels, dates, tech tags and stats use `.v-mono`.
- Actions: filled emerald primary with a soft glow, bordered secondary.
- Footer: a thin emerald hairline above a `.v-mono` row.

- [ ] **Step 5: Run the checks**

```bash
npx astro check
npm run build
ls dist/preview/volt/index.html dist/preview/volt/ar/index.html
```

Then confirm in the browser that the canvas actually renders on `/preview/volt` and that enabling "reduce motion" in the OS stops it.

- [ ] **Step 6: Commit**

```bash
git add src/variants/volt src/variants/registry.ts
git commit -m "feat(preview): implement VoltAgent variant shell"
```

---

## Task 8: VoltAgent — Work, Skills, About, Contact

Read spec §4.3.

**Files:**
- Modify: `src/variants/volt/Work.astro`, `Skills.astro`, `About.astro`, `Contact.astro`

- [ ] **Step 1: Implement Work — glowing cards**

`<section id="work">`, `grid gap-5 md:grid-cols-2`, each entry a `.v-card p-6 reveal`.

- `<h3>{entry.name}</h3>` with `{entry.role}` beneath; `{entry.dates}` as `.v-mono` with `dir="ltr"`.
- `{entry.description}`, then `{entry.highlights}` as a list where each marker is a small emerald node dot (a `::before` circle, not a `•` glyph).
- `{entry.techTags}` as terminal-style chips: `.v-mono`, `rounded-md border border-[var(--color-line)] bg-[var(--color-paper)] px-2 py-0.5`.
- `{entry.metricBadge}` when present becomes an emerald-tinted stat pill.
- Flagship entry spans `md:col-span-2`.
- Hover fires the `.v-card` glow defined in the token block. `entry.accentColor` is used at most as a faint corner tint — emerald stays the dominant hue.

- [ ] **Step 2: Implement Skills — terminal panels**

Each `skills.group` renders as a `.v-card` styled like a terminal: a header strip with three small dots and the `group.label` in `.v-mono`, then the items as `.v-mono` lines inside, one per line, each prefixed with a dim emerald `$` marked `aria-hidden="true"`. Under RTL the `$` prefix must sit at the start edge — use `ps-*`, never `pl-*`.

- [ ] **Step 3: Implement About**

`{about.summary}` in a wide `.v-card`; education and languages as two smaller `.v-card`s below in a `md:grid-cols-2`. Headings `<h3>`, labels `.v-mono`.

- [ ] **Step 4: Implement Contact**

A single `.v-card` with the heading, `{contactSection.cvNote}`, the four contact rows with `Icon` glyphs in emerald, and the CV download as a filled emerald button. Latin values carry `dir="ltr"`.

- [ ] **Step 5: Run the checks**

```bash
npx astro check
npm run build
grep -o 'id="work"\|id="skills"\|id="about"\|id="contact"' dist/preview/volt/index.html | sort -u
```

- [ ] **Step 6: Commit**

```bash
git add src/variants/volt
git commit -m "feat(preview): implement VoltAgent variant sections"
```

---

## Task 9: Resend — theme, Header, Footer, Hero

Read spec §4.4. This is the narrowest and quietest fork, and the most demanding for Arabic.

**Files:**
- Create: `src/variants/resend/theme.css`, `index.ts`, `Header.astro`, `Footer.astro`, `Hero.astro`, plus stub `Work.astro`, `Skills.astro`, `About.astro`, `Contact.astro`
- Modify: `src/variants/registry.ts`

- [ ] **Step 1: Write the token block**

`src/variants/resend/theme.css`:

```css
[data-design='resend'] {
  --color-paper: #ffffff;
  --color-paper-raised: #fafafa;
  --color-ink: #1a1a1a;
  --color-ink-soft: #737373;
  --color-line: #ededed;
  --color-accent: #5b7083;

  --v-container: 46rem;
  --v-radius: 4px;
  --v-step: 5rem;
}

.dark[data-design='resend'] {
  --color-paper: #0c0c0c;
  --color-paper-raised: #121212;
  --color-ink: #e8e8e8;
  --color-ink-soft: #7a7a7a;
  --color-line: #202020;
  --color-accent: #8ba3b8;
}

[data-design='resend'] body {
  font-family: var(--font-sans); /* Inter for prose */
  letter-spacing: -0.01em;
}

/* The prose/mono split IS this variant's typographic system. */
[data-design='resend'] .v-meta {
  font-family: var(--font-mono);
  font-size: 12.5px;
  letter-spacing: 0;
  color: var(--color-ink-soft);
}

/*
  A 46rem measure is tight for Arabic. Looser leading is required or the
  page becomes unreadable — this is the fork most likely to fail RTL review.
*/
[data-design='resend'][dir='rtl'] body {
  font-family: var(--font-arabic);
  letter-spacing: normal;
  line-height: 1.9;
}

/*
  IBM Plex Mono has no Arabic coverage. Latin-only data (dates, emails, URLs,
  tech tags) may stay mono and must be marked dir="ltr" in the markup. Arabic
  prose never uses .v-meta.
*/
[data-design='resend'][dir='rtl'] .v-meta {
  font-family: var(--font-arabic);
}

[data-design='resend'][dir='rtl'] .v-meta[dir='ltr'] {
  font-family: var(--font-mono);
}
```

- [ ] **Step 2: Register the variant**

As in Task 5, Step 2. Blurb: `'Narrow, quiet, mono-forward. A chronological column that reads like well-typeset documentation.'`, reference `https://resend.com`.

- [ ] **Step 3: Implement Header, Hero, Footer**

Same `data-*` contract. Deltas:
- Header is text-only: no border, no background, no blur. Just the name and the nav in small type, nearly invisible until you look for it.
- Hero is a single narrow column at 46rem. Modest `h1` — `text-3xl md:text-4xl`, not display-scale. `{identity.subtitle}` and the location/availability line use `.v-meta`.
- Actions are plain text links with an underline, plus at most one small bordered button at `--v-radius: 4px`. No filled pills.
- Motion: opacity only. No `translateY` on reveals — override with `[data-design='resend'] .reveal { transform: none; }`.
- Footer: a single `.v-meta` line, nothing else.

- [ ] **Step 4: Run the checks**

```bash
npx astro check
npm run build
ls dist/preview/resend/index.html dist/preview/resend/ar/index.html
```

- [ ] **Step 5: Review the Arabic page specifically**

Open `/preview/resend/ar`. At 46rem, check that lines are not cramped, that no mono font is applied to Arabic prose, and that the date gutter has not collapsed. This fork is the RTL canary — if anything is wrong, it shows here first.

- [ ] **Step 6: Commit**

```bash
git add src/variants/resend src/variants/registry.ts
git commit -m "feat(preview): implement Resend variant shell"
```

---

## Task 10: Resend — Work, Skills, About, Contact

Read spec §4.4.

**Files:**
- Modify: `src/variants/resend/Work.astro`, `Skills.astro`, `About.astro`, `Contact.astro`

- [ ] **Step 1: Implement Work — chronological column**

This is the signature. `<section id="work">` at 46rem.

- Each entry is a `grid gap-x-6 md:grid-cols-[7rem_1fr]`. The **start** column holds `{entry.dates}` in `.v-meta` with `dir="ltr"`; the end column holds everything else. Because it is a grid with logical column order, RTL mirrors it for free — do not add any direction-specific CSS.
- Below `md`, collapse to one column with the date above the title.
- End column: `<h3>{entry.name}</h3>`, `{entry.role}` (and `{entry.subLabel}` when present) in `text-ink-soft`, `{entry.description}`, then `{entry.highlights}` as a genuinely plain `<ul>` with simple markers.
- `{entry.techTags}` as a single `.v-meta` line, comma-separated, `dir="ltr"`.
- Links are plain underlined text using the `*LinkLabel` fields, `target="_blank" rel="noopener noreferrer"`.
- **No cards, no borders, no shadows, no hover lift.** Entries are separated by whitespace and at most a hairline `border-t`. `entry.accentColor` and `entry.metricBadge` may be rendered as plain text or omitted — this fork does not do badges.

- [ ] **Step 2: Implement Skills — labelled prose**

For each group: a `.v-meta` label, then `group.items` joined with `, ` as ordinary prose in a single wrapped paragraph. **No pills, no chips, no borders.** The restraint is the point.

- [ ] **Step 3: Implement About**

`{about.summary}` as body prose at full 46rem measure. Education and languages as two stacked labelled blocks — `.v-meta` label, prose value — not a grid.

- [ ] **Step 4: Implement Contact**

A `.v-meta`-labelled list: each row is the label and the value, values `dir="ltr"` where Latin. The CV link is plain underlined text carrying `{contactSection.downloadCvLabel}`, with the `download` attribute.

- [ ] **Step 5: Run the checks**

```bash
npx astro check
npm run build
grep -o 'id="work"\|id="skills"\|id="about"\|id="contact"' dist/preview/resend/index.html | sort -u
```

- [ ] **Step 6: Commit**

```bash
git add src/variants/resend
git commit -m "feat(preview): implement Resend variant sections"
```

---

## Task 11: Raycast — theme, Header, Footer, Hero

Read spec §4.5. This fork uses `entry.accentColor` harder than any other.

**Files:**
- Create: `src/variants/raycast/theme.css`, `index.ts`, `Header.astro`, `Footer.astro`, `Hero.astro`, plus stub `Work.astro`, `Skills.astro`, `About.astro`, `Contact.astro`
- Modify: `src/variants/registry.ts`

- [ ] **Step 1: Write the token block**

`src/variants/raycast/theme.css`:

```css
[data-design='raycast'] {
  --color-paper: #f7f7f8;
  --color-paper-raised: #ffffff;
  --color-ink: #16161a;
  --color-ink-soft: #6e6e78;
  --color-line: #e4e4e9;
  --color-accent: #ff6363;

  --v-container: 70rem;
  --v-radius: 16px;
  --v-step: 6rem;
  --v-spring: cubic-bezier(0.16, 1, 0.3, 1);
  --v-surface: rgb(255 255 255 / 0.7);
}

.dark[data-design='raycast'] {
  --color-paper: #0d0d10;
  --color-paper-raised: #17171c;
  --color-ink: #f2f2f5;
  --color-ink-soft: #9a9aa6;
  --color-line: #26262e;
  --color-accent: #ff6363;
  --v-surface: rgb(255 255 255 / 0.04);
}

[data-design='raycast'] body {
  font-family: var(--font-sans);
  letter-spacing: -0.012em;
}

[data-design='raycast'][dir='rtl'] body {
  font-family: var(--font-arabic);
  letter-spacing: normal;
  line-height: 1.85;
}

/* Soft aurora backdrop. */
[data-design='raycast'] body::before {
  content: '';
  position: fixed;
  inset-block-start: 0;
  inset-inline: 0;
  height: 40rem;
  z-index: -1;
  pointer-events: none;
  background:
    radial-gradient(ellipse 50% 60% at 20% 0%, rgb(255 99 99 / 0.14), transparent 70%),
    radial-gradient(ellipse 50% 60% at 80% 10%, rgb(99 132 255 / 0.12), transparent 70%);
}

/* Glass card: translucent surface + gradient hairline + inner top highlight. */
[data-design='raycast'] .v-glass {
  position: relative;
  border-radius: var(--v-radius);
  border: 1px solid var(--color-line);
  background: var(--v-surface);
  backdrop-filter: blur(12px);
  transition:
    transform 250ms var(--v-spring),
    box-shadow 250ms var(--v-spring),
    border-color 250ms var(--v-spring);
}

[data-design='raycast'] .v-glass::after {
  content: '';
  position: absolute;
  inset-block-start: 0;
  inset-inline: 1rem;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgb(255 255 255 / 0.35), transparent);
  pointer-events: none;
}

[data-design='raycast'] .v-glass:hover {
  transform: translateY(-3px);
  box-shadow: 0 18px 48px -20px var(--v-tint, rgb(0 0 0 / 0.35));
  border-color: color-mix(in srgb, var(--v-tint, var(--color-accent)) 45%, var(--color-line));
}

@media (prefers-reduced-motion: reduce) {
  [data-design='raycast'] .v-glass,
  [data-design='raycast'] .v-glass:hover {
    transform: none;
    transition: none;
  }
}
```

`--v-tint` is set per-card inline from `entry.accentColor` in Task 12.

- [ ] **Step 2: Register the variant**

As in Task 5, Step 2. Blurb: `'Polished dark chrome. Glass cards tinted per project, gradient hairlines, spring hover, ⌘K nav.'`, reference `https://raycast.com`.

- [ ] **Step 3: Implement Header, Hero, Footer**

Same `data-*` contract. Deltas:
- The header centrepiece is a fake `⌘K` command bar. It must be a real `<button type="button">` with an accessible label (e.g. `aria-label={nav.menuLabel}`) — **not** an `<input>`, and not an unlabelled `<div>`. It does not need to open anything; if it does nothing on click, give it `aria-disabled="true"`. Under RTL keep the `⌘K` chip on the end edge using `me-*`/`ms-*`.
- Hero sits on the aurora backdrop with comfortable medium-weight type — warmer than Linear, calmer than Vercel.
- Actions are `rounded-[var(--v-radius)]` with a soft accent glow on the primary.
- Footer is a `.v-glass` panel with the contact links and a copyright row.

- [ ] **Step 4: Run the checks**

```bash
npx astro check
npm run build
ls dist/preview/raycast/index.html dist/preview/raycast/ar/index.html
```

- [ ] **Step 5: Commit**

```bash
git add src/variants/raycast src/variants/registry.ts
git commit -m "feat(preview): implement Raycast variant shell"
```

---

## Task 12: Raycast — Work, Skills, About, Contact

Read spec §4.5.

**Files:**
- Modify: `src/variants/raycast/Work.astro`, `Skills.astro`, `About.astro`, `Contact.astro`

- [ ] **Step 1: Implement Work — per-project tinted glass cards**

`<section id="work">`, `grid gap-5 md:grid-cols-2`. Each entry is a `.v-glass reveal p-6` whose tint comes from its own accent colour:

```astro
<article
  class="v-glass reveal p-6"
  style={`--v-tint: ${entry.accentColor};`}
>
```

- A small colour swatch or top-edge bar rendered from `var(--v-tint)` identifies each project at a glance.
- `<h3>{entry.name}</h3>`, `{entry.role}`, `{entry.dates}` (`dir="ltr"`), `{entry.description}`, `{entry.highlights}`.
- `{entry.techTags}` as `⌘`-style chips: `rounded-md border border-[var(--color-line)] bg-[var(--v-surface)] px-2 py-0.5 text-xs`.
- `{entry.metricBadge}` when present renders as a bright pill tinted with `var(--v-tint)`.
- Flagship spans `md:col-span-2`.
- **Contrast guard:** `entry.accentColor` values are mid-saturation hex (`#0d9488`, `#1d4ed8`, `#b45309`, `#4338ca`). Use them for borders, glows, swatches and backgrounds **only** — never as text colour on the card surface, and never as a background behind body text. Task 13 checks this.

- [ ] **Step 2: Implement Skills — grouped cards with key chips**

Each group is a `.v-glass p-5`; `group.label` is the `<h3>`, and each item renders as a keyboard-style chip with a subtle inner shadow. Chips wrap in a `flex flex-wrap gap-2`.

- [ ] **Step 3: Implement About**

`{about.summary}` in a wide `.v-glass`; education and languages as two smaller `.v-glass` panels in a `md:grid-cols-2` below.

- [ ] **Step 4: Implement Contact**

A `.v-glass` panel with the heading, `{contactSection.cvNote}`, the four contact rows with `Icon` glyphs, and a glowing accent CV download button. Latin values `dir="ltr"`.

- [ ] **Step 5: Run the checks**

```bash
npx astro check
npm run build
grep -o 'id="work"\|id="skills"\|id="about"\|id="contact"' dist/preview/raycast/index.html | sort -u
```

- [ ] **Step 6: Commit**

```bash
git add src/variants/raycast
git commit -m "feat(preview): implement Raycast variant sections"
```

---

## Task 13: Quality-floor audit and live-site-unchanged proof

This is the gate. A variant that fails any check here is not a candidate, and the comparison is invalid until all five pass. Read spec §8 and §10.

**Files:**
- Modify: whichever variant files fail a check (fixes only — no new features)

- [ ] **Step 1: Prove the live site is untouched**

This is the single most important check in the plan. Use the **Bash** tool for these commands, not PowerShell. Working tree must be clean first (`git status --porcelain` returns nothing).

Build the current state, then build the `pre-variants` tag from Task 1 in a throwaway worktree and diff the two outputs:

```bash
npm run build
cp -r dist ../portfolio-dist-after

git worktree add ../portfolio-baseline pre-variants
cd ../portfolio-baseline && npm ci --silent && npm run build && cd -
cp -r ../portfolio-baseline/dist ../portfolio-dist-before

diff ../portfolio-dist-before/index.html ../portfolio-dist-after/index.html \
  && echo "PASS: / unchanged"
diff ../portfolio-dist-before/ar/index.html ../portfolio-dist-after/ar/index.html \
  && echo "PASS: /ar unchanged"
```

Clean up afterwards:

```bash
git worktree remove ../portfolio-baseline --force
rm -rf ../portfolio-dist-before ../portfolio-dist-after
```

If either diff is non-empty, something leaked from a variant into global scope — most likely an unscoped rule in a `theme.css` or an edit to `global.css`. Find it before continuing; that is a release-blocking bug, not a preview bug.

Note: the built CSS filename hashes will differ between the two builds because the preview pages add new rules to the bundle. Only `/index.html` and `/ar/index.html` **content** matters here — if the sole diff is a hashed asset filename, inspect the two stylesheets to confirm no rule that applies to the live page changed, then treat it as a pass.

- [ ] **Step 2: Grep for physical CSS properties**

```bash
grep -rnE "\b(ml|mr|pl|pr)-[0-9]|text-(left|right)|[^-]\bleft-|[^-]\bright-" src/variants/ && echo "FAIL: physical properties found" || echo "PASS: logical properties only"
```

Expected: `PASS`. Fix every hit — each one is an RTL bug.

- [ ] **Step 3: Confirm no fork ships its own script**

```bash
grep -rn "<script" src/variants/ && echo "FAIL: a fork has inline script" || echo "PASS: no fork scripts"
```

Expected: `PASS`. Behaviour belongs in `PreviewLayout.astro`.

- [ ] **Step 4: Confirm no fork reads the live-site paths**

```bash
grep -rn "content.altPath\|content\.path" src/variants/ && echo "FAIL: fork escapes the preview" || echo "PASS"
```

Expected: `PASS`.

- [ ] **Step 5: Confirm SEO containment**

```bash
npm run build
grep -rl "noindex" dist/preview/ | wc -l          # expect 11 (10 variant pages + hub)
grep -c "preview" dist/sitemap-0.xml || echo "PASS: no preview URLs in sitemap"
grep -n "Disallow: /preview/" public/robots.txt
```

- [ ] **Step 6: Confirm heading structure on all ten pages**

```bash
for f in dist/preview/*/index.html dist/preview/*/ar/index.html; do
  echo "$f: h1=$(grep -o '<h1' "$f" | wc -l)"
done
```

Expected: every page reports `h1=1`.

- [ ] **Step 7: Manual pass — the part no grep can do**

For each of the ten pages, in **both** light and dark:

- Tab through the whole page. Every interactive element shows a visible focus ring. Nothing is reachable but invisible.
- Resize to 320px. No horizontal scroll in either direction.
- Open the mobile menu, close it with `Escape`, confirm focus returns to the toggle.
- Check body-text contrast with browser devtools; ≥ 4.5:1. Pay particular attention to `--color-ink-soft` on `--color-paper` in **light** mode for Vercel (`#666` on `#fff` = 5.7:1, passes) and Raycast (`#6e6e78` on `#f7f7f8`, verify).
- Enable OS "reduce motion". Confirm the VoltAgent particle canvas stops, Raycast cards stop lifting, and all reveals render immediately.
- Click through every switcher button and confirm locale and scroll position survive.

Record any failure as a fix in this task; do not defer them.

- [ ] **Step 8: Final build and commit**

```bash
npx astro check
npm run build
git add -A
git commit -m "fix(preview): satisfy accessibility and RTL quality floor across all variants"
```

- [ ] **Step 9: Hand back for selection**

Report to the user: all ten URLs, the five labels, and any trade-off noticed while building (e.g. "Resend's 46rem measure fights the Arabic copy length"; "Vercel's no-accent rule makes `metricBadge` hard to surface"). Then **stop**. Promoting the winner and deleting the losers is deliberately out of scope — see spec §1 non-goals.

---

## Notes for whoever executes this

- **Read the spec first.** Section 4 is the art direction and is normative; this plan intentionally does not restate every visual detail, because the whole point of the exercise is five *visually distinguishable* results.
- **The forks must not converge.** The single strongest signal of failure is five pages that differ only in colour. If two Work sections start looking alike, re-read spec §4 — the Work layout is deliberately different in every fork (rows / bento / glow cards / date column / tinted glass).
- **Do not "improve" the live site while you are in there.** Any change to `src/components/`, `src/layouts/Layout.astro`, or `src/styles/global.css` fails Task 13 Step 1.
- **`src/config/design.ts` is not touched by this plan.** `DESIGN_V2` and `SHOW_SKILL_ICONS` continue to govern the live site only.
