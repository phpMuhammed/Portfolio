# Portfolio redesign: three systems you can break

Status: approved. Amended after delivery: Mohammed asked for Twilio and OTP to be left out of the Darent project only (Twilio Verify stays in the skills list), so its scene shows the HyperPay payment only. Size: a project.

## Intent

Mohammed is looking for a good job (remote, GCC and international). The current site reads as AI-generated,
and he rejected five restyles of it because none expressed him. Restyling is therefore not the answer. The site should show
what he does: keep systems working under difficult conditions.

He also asked for an articles section, and a way for people to reach him for freelance work or technical consulting.

**Audience, in order:** hiring managers and technical leads; then freelance and consulting clients; then article readers.

## Goals

- A hiring manager understands within one screen who he is and what he has shipped, and can get the CV.
- iStoria, CapTab and Darent are the centre of the page, each told through a small interactive scene.
- Articles can be published by adding a Markdown file.
- Job, freelance and consulting enquiries each have an obvious route.
- Arabic and English are equally finished. Light and dark both work.

## Non-goals

CMS, comments, newsletter, analytics, a backend, real API calls, a booking calendar, per-project case-study pages.

## Anti-goals

- Another skin on the same card layout.
- Any scene that implies something he did not build, or shows an invented performance number.
- Scenes that get between a hurried recruiter and the facts.

## Approaches

1. **Interactive systems (picked).** Each project is a scene the visitor operates. Most distinctive, and it demonstrates the skill;
   costs the most to build. Originally CapTab only, widened to all three projects because he wants all three prominent.
2. **Engineer's notebook.** Editorial and typographic. Suits articles, but looks empty without regular writing.
3. **Arabic-first typography.** Strongest visually, but shows taste more than engineering.

## Page order (`/` and `/ar`)

1. Header: name, links to sections, language switch, theme switch. Keep the existing mobile menu and skip link.
2. Hero
3. iStoria, CapTab, Darent
4. Experience
5. Articles (absent until the first article is published)
6. About and skills
7. Contact
8. Footer

### Hero

- Name, role, and the line: "I build systems that carry the load, keep working offline, and handle payments."
  Arabic: "أبني أنظمة تتحمّل الضغط، وتعمل دون اتصال، وتدير المدفوعات."
- Location and remote availability.
- Primary action: hire me (goes to Contact with "job" selected). Secondary: download CV.
- The three project names with their facts (5,000,000+ learners; 70+ pharmacies; Saudi market), each linking to its scene.
- No glow, particles, eyebrow label or decorative background.

### Project scenes

Each scene has: project name, one-sentence problem, the interactive simulation, what he did (three points at most),
role and dates, links, and a short plain-text technology line. All facts come from the CV and `src/content`.
Every simulation carries the visible label "Simplified simulation" / "محاكاة مبسّطة".

| | iStoria | CapTab | Darent |
|---|---|---|---|
| Idea | Load | Continuity | Integration |
| Visitor does | Moves a load control through low, medium, high | Cuts the connection, makes sales, reconnects | Tries two separate integrations: verify a phone by OTP; pay for a stay |
| Visitor sees | Repeat reads answered from cache, slow work moving to a queue, few requests reaching the database | Sales continuing on the pharmacy side while the server is unreachable, then both sides matching again on reconnect | The verification request going to Twilio Verify and back, and the payment request going to HyperPay and back |
| Layout | Full-width horizontal flow | Two sides: pharmacy and server | Two service exchanges, one under the other |

- No fabricated latency, throughput or hit-rate figures. Quantity is shown by moving marks, not numbers.
- Darent shows OTP and payment because both are documented in the CV. It must not claim double-booking prevention, failure
  handling, retries, or that OTP is a step of booking.
- CapTab must not describe how sync works internally (ordering, pending states, conflict rules); the sources say only that
  pharmacies keep trading offline and reconcile once back online.
- If Mohammed confirms more detail, that confirmation counts as a source and the scenes may show it.
- The OTP input is pre-filled with a sample code and accepts no personal data. No card fields appear at all.
- Each scene is useful before any interaction, and its explanation is real text, so nothing depends on JavaScript.
- Controls are real buttons or inputs, work by keyboard, and announce state changes to screen readers.
- With reduced motion, states change without movement.

### Experience

A compact dated list: One Studio, iStoria, CapTab. Darent is named under One Studio as part of that work.
The English role "Full Stack Software Engineer (Vibe Coder Engineer)" becomes "Full Stack Software Engineer", matching the Arabic.
The CV PDF is not changed.

### Articles

- An Astro content collection of Markdown files, one language per file: title, description, date, language, draft flag.
- English at `/articles/` and `/articles/<slug>/`; Arabic at `/ar/articles/` and `/ar/articles/<slug>/`.
- Home shows the latest three in the page's language. With none published in that language, the section,
  its nav link and its index page do not exist.
- No sample or placeholder articles are published. The README explains how to add one.
- If a translation exists, the language switch goes to it; otherwise it goes to the other language's home page.
- Article pages use the site layout with readable prose styling, code blocks that stay left-to-right, and their own metadata.

### About and skills

A short version of the current summary, education and languages. The 68 skill pills become four or five plain-text lines
grouped by what he does (backend, data and performance, architecture, testing, integrations), selected from the existing list.

### Contact

Three choices: a job, a freelance project, a technical consultation. Job comes first and is the default. Selecting one changes a short
prompt (what to include) and the email button, which opens the visitor's mail app with a prepared subject and body in the
page's language. The address is also shown as text with a copy button, for visitors without a mail app.
Phone, LinkedIn, GitHub and CV stay. No prices, response times or availability promises are stated.

## Visual direction

- **Signature:** the three scenes. Everything around them is quiet.
- **Colour:** near-white and near-black neutrals. Each scene is a full-width field in a colour derived from that product's own
  logo: iStoria blue, CapTab green, Darent amber. Outside the scenes there is no accent colour beyond ink. Dark mode uses deep versions.
- **Type:** Alexandria for display (one family covering Arabic and Latin, so both languages have the same voice), IBM Plex Sans
  Arabic with its Latin companion for text. Monospace only for code in articles, never for Arabic.
- **Shape:** no white rounded cards, pills, icon-beside-every-label, uppercase tracked labels, grain, glow or cursor spotlight.
- **Motion:** only inside scenes, caused by the visitor. No scroll-reveal.

## Constraints

- Astro 7, Tailwind 4, TypeScript, static output, no UI framework. Scenes use small vanilla scripts.
- All interface copy lives in typed `en` and `ar` content. Arabic dates are written in Arabic.
- WCAG AA contrast, visible focus, works at 375px wide without horizontal scrolling.
- Keep URLs `/` and `/ar`, anchors `#work`, `#skills`, `#about`, `#contact`, SEO metadata, hreflang, sitemap, OG images and the CV path.
- Regenerate the OG images to match.
- Remove what becomes unused: the v1/v2 switch, particle background and its packages, unused fonts and icons.

## Tooling

Use `unslop-anything` (MIT, github.com/erkamyaman/unslop-anything) as a reviewer: its detector and its RTL and web guides, run on
the finished pages. Installed for this project only, without its automatic hook. Its findings are checked, not obeyed blindly.

## Done when

- `astro check` and the build pass, with and without a published article (tested with a temporary one that is then removed).
- Each scene works by mouse, keyboard and touch, in both languages and themes, and with reduced motion.
- Both pages have been viewed at 375, 768 and 1280 wide in light and dark.
- Every claim on the page can be found in the CV, the existing content, or Mohammed's direct confirmation.

## Left to the builder

Exact colours, spacing, type scale, scene drawing, component structure, and final wording that stays within the facts above.
