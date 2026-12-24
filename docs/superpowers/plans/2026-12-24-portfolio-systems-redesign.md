# Portfolio Systems Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the card-based portfolio with three operable project scenes, an articles section and a three-route contact section, in Arabic and English.

**Architecture:** Static Astro pages render typed `SiteContent` (`en`, `ar`). Pure scene and enquiry logic lives in `src/lib` and is unit-tested; each scene component owns its markup, CSS and a small script. Articles are a Markdown collection behind rest-parameter routes, so no route exists when nothing is published.

**Tech Stack:** Astro 7, Tailwind 4 (base and tokens), TypeScript, vanilla scripts, `node --test`.

**Spec:** `docs/superpowers/specs/2026-12-24-portfolio-systems-redesign-design.md`

## Global Constraints

- Static output, no UI framework, Node >= 22.12.0.
- All interface copy in `src/content/{en,ar}.ts`. Every claim traceable to the CV or existing content. No invented numbers.
- Every simulation is labelled "Simplified simulation" / "محاكاة مبسّطة".
- No cards, pills, glow, grain, uppercase tracked labels, scroll-reveal. Motion only inside scenes, caused by the visitor.
- WCAG AA, visible focus, no horizontal scroll at 375px, reduced motion honoured, usable without JavaScript.
- Keep `/`, `/ar`, `#work`, `#skills`, `#about`, `#contact`, SEO metadata and the CV path.
- No commits unless Mohammed asks for them.

## Review Focus

1. Buttons clicked rapidly during a Darent exchange: one exchange runs, no stuck state. (Task 3, browser check)
2. Many CapTab sales: counts stay right and the layout does not grow without limit. (Task 1 test, `visibleMarks`)
3. Article published in one language only: the other language shows no section, link or dead language switch. (Task 1 and 4 tests)
4. Clipboard blocked: the address is selected instead and the visitor is told. (Task 5, browser check)
5. Arabic text and line breaks in a prepared email: decode back exactly. (Task 1 test)

---

### Task 1: Logic

**Files:** Create `src/lib/scenes.ts`, `src/lib/enquiry.ts`, `src/lib/articles.ts`; Test `tests/lib.test.ts`; Modify `package.json` (`"test": "node --experimental-strip-types --test tests/*.test.ts"`).

**Produces:**
- `type Load = 'low' | 'medium' | 'high'`; `lanes(load: Load): { cache: number; database: number; queue: number }`
- `interface Pharmacy { online: boolean; pharmacy: number; server: number }`; `sell(s): Pharmacy`; `toggleLink(s): Pharmacy`; `MAX_MARKS = 24`; `visibleMarks(n: number): number`
- `buildMailto(email: string, subject: string, body: string): string`
- `splitId(id: string): { locale: Locale; slug: string }`; `articlePath(locale: Locale, slug?: string): string`; `publishedIn<T extends { id: string; data: { date: Date; draft: boolean } }>(all: T[], locale: Locale): T[]` (newest first)

- [ ] Write tests: cache grows faster than database from low to high; an offline sale changes only the pharmacy; reconnecting makes both equal; `visibleMarks(500) === 24`; mailto decodes to the original Arabic with CRLF line breaks; drafts and the other locale are excluded; `articlePath('ar','x') === '/ar/articles/x/'`.
- [ ] Run `npm test`, expect failure; implement; run again, expect pass.

### Task 2: Content, tokens, layout

**Files:** Modify `src/content/{types,en,ar}.ts`, `src/styles/global.css`, `src/layouts/Layout.astro`, `src/components/{Header,Footer,Hero,Icon}.astro`, `src/pages/{index,ar}.astro`.

**Produces:** `Layout` props `{ content: SiteContent; page?: { title: string; description: string; path: string; altPath?: string }; hasArticles: boolean }`. Field classes `.field-istoria`, `.field-captab`, `.field-darent`, each defining `--field`, `--on`, `--on-soft`, `--mark`.

- [ ] Rewrite content; the hero statement links each of its three phrases to a scene.
- [ ] Alexandria for display, IBM Plex Sans Arabic for text; neutrals plus the three fields, light and dark.
- [ ] `npx astro check`, expect 0 errors.

### Task 3: Scenes

**Files:** Create `src/components/scenes/{Istoria,Captab,Darent}.astro`, `src/components/ProjectIntro.astro`.

- [ ] iStoria: radio group, three horizontal lanes. CapTab: two sides, link and sale buttons. Darent: two exchanges.
- [ ] Each has an `aria-live="polite"` status and a meaningful server-rendered state.
- [ ] Browser check: keyboard and pointer change state in both languages; rapid clicks do not wedge Darent.

### Task 4: Articles

**Files:** Create `src/content.config.ts`, `src/articles/{en,ar}/.gitkeep`, `src/components/{ArticleList,ArticlePage}.astro`, `src/pages/articles/[...slug].astro`, `src/pages/ar/articles/[...slug].astro`.

- [ ] Locale comes from the folder; the same filename in both folders is a translation pair. Frontmatter: `title`, `description`, `date`, `draft`.
- [ ] `getStaticPaths` returns `[]` with nothing published, otherwise the index plus one page each.
- [ ] Build with none, then with a temporary article in one language, then in both; check pages, nav and language switch; remove them.

### Task 5: Experience, about and skills, contact

**Files:** Create `src/components/Experience.astro`; Modify `src/components/{About,Contact}.astro`; Delete `src/components/{Skills,Work}.astro`.

- [ ] Contact panels switch by CSS from radio state, so they work without JavaScript. Hero "hire me" selects "job".

### Task 6: Clean up and verify

- [ ] Delete `src/config/design.ts`, `NetworkBackground`, `TechIcon`, `LogoMark`; uninstall `@tsparticles/*`, Inter, Geist; update `scripts/generate-og.mjs`, regenerate OG images; update README.
- [ ] `npm test`, `npx astro check`, `npm run build`.
- [ ] Screenshots at 375, 768, 1280, light and dark, both languages. Run the `unslop-anything` detector and check each finding.
- [ ] One fresh reviewer reads the whole change.
