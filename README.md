# Shaimaa Adel Portfolio

Static portfolio built with Astro and TypeScript. Design direction: "Trace" (the site drawn as a distributed trace: animated SVG topology, trace spine, experience waterfall; Bricolage Grotesque / Inter / JetBrains Mono self-hosted; light "Paper" and dark "Night Ops" themes). The site is bilingual (English and Arabic, see [Languages](#languages)). Checks: `npm test`, `npm run build`, `npm run qa` (Playwright QA on port 4340, both languages), `npm run a11y` (axe), `npm run seo`.

## Run locally

```powershell
cd D:\proj\ShaimaaPortfolioNew
npm install
npm run dev        # development server
npm run build      # astro check + production build into dist/
npm run preview    # serve dist/ locally
```

Requires Node 22.23.4 or newer (Astro 7's minimum). `.node-version` pins 22.23.4, the version Cloudflare uses.

## Languages

English is the default language and keeps its original URLs. Arabic (right-to-left) lives under `/ar/`.

| English | Arabic |
| --- | --- |
| `/` | `/ar/` |
| `/projects/<slug>/` | `/ar/projects/<slug>/` |
| `/404.html` | `/ar/404.html` |

Slugs are the same in both languages (`lloyds-london-market`, `networking-platform`, `core-audit`). Pages are built from shared components in `src/components/pages/` and receive a `lang` prop.

- **UI strings** (navigation, buttons, labels, headings, meta text, aria labels): `src/i18n/ui.ts`. `export const ar: typeof en` means TypeScript fails the build if an Arabic key is missing. Helpers (`useTranslations`, `localePath`, `alternatePath`) are in `src/i18n/utils.ts`; language metadata in `src/i18n/config.ts`.
- **Content** (profile, experience, projects, skills, leadership, education): English in `src/data/*.ts`, Arabic in `src/data/ar/*.ts`. Components read it through `getContent(lang)` in `src/data/content.ts`. The two sets must keep the same shape and the same facts; `tests/i18n.test.ts` checks parity (same keys, ids, counts and slugs, no tatweel, Western digits only, SEO description lengths).
- **Add or edit a translation:** change the string in `src/data/ar/*.ts` or `src/i18n/ui.ts`, then run `npm test`, `npm run build` and `node scripts/export-arabic-copy.mjs` (writes the full Arabic copy for review to `.review/bilingual/arabic-copy.md`). Use feminine forms for Shaimaa, keep technology names (.NET, AWS, SQL Server, DynamoDB) in Latin, and follow the glossary at the top of `src/data/ar/index.ts`. Do not add experience, results, skills or certifications that are not in the CV.
- **Dates:** data keeps machine-readable English dates (`Dec 2021`, `Present`); `src/i18n/format.ts` renders them for each language. Arabic uses Western digits (0-9).
- **Bidirectional text:** Latin names, numbers, emails and phone numbers inside Arabic text are wrapped in `<bdi dir="ltr">` by `isolateLatin` (`src/i18n/bidi.ts`), which the `Txt` component applies to data text. The conjunction prefix stays outside (`و<bdi dir="ltr">AWS</bdi>`). Use the `.ltr` class (`src/styles/rtl.css`) for static Latin runs. Diagrams, the waterfall and code-like content keep `dir="ltr"` inside the RTL page. Use logical CSS properties (`margin-inline`, `inset-inline-start`, ...), not left/right.
- **Arabic font:** Cairo, self-hosted as `public/fonts/cairo-arabic-var.woff2` (`npm run fonts`). It is preloaded and requested only on `/ar/` pages. English pages never download it. Arabic text never uses the monospace face.
- **Social cards and manifests:** one per language. `npm run og` writes `public/og-image.png` and `public/og-image-ar.png`. `node scripts/generate-assets.mjs manifests` writes `public/site.webmanifest` and `public/ar/site.webmanifest` (it does not touch icons). `hreflang` (`en`, `ar`, `x-default`), `og:locale` (`en_US`, `ar_AR`) and the sitemap alternates are produced by `BaseLayout.astro` and `@astrojs/sitemap`; `npm run seo` validates them.
- **Language switcher:** a plain link to the same page in the other language (works without JavaScript). `src/scripts/lang.ts` keeps the current section hash and stores an explicit choice in `localStorage` (`lang`). There is no automatic redirect and no language suggestion notice. It is in the desktop header (from 1100px) and in the mobile menu, next to Hire me.
- **CV:** only the English PDF exists. Arabic pages link to it and label it as English.
- **Profile photo slot:** the hero accepts an optional `photo` prop and renders nothing without it. Do not add a photo until a real one is supplied and its placement is approved.
- **Unknown Arabic URLs:** the build publishes the Arabic 404 as `/ar/404.html` (copied from `ar/404/index.html` by `astro.config.mjs`). Cloudflare Pages serves the nearest `404.html` up the directory tree, so an unknown `/ar/...` path shows the Arabic 404 there (docs: https://developers.cloudflare.com/pages/configuration/serving-pages/). A host that only supports one root `404.html` would show the English 404 for those paths. Confirm on the real deployment before launch.
- **Motion (WCAG 2.2.2):** there is no pause/play control. Every auto-playing animation is finite: packets, span bars and the store pulse play once and finish within 5 seconds of the diagram coming into view (offscreen diagrams stay paused until visible), and reveals, spine and edge draws are one-shot. `prefers-reduced-motion: reduce` turns all of it off. Pointer parallax only reacts to the pointer.

### Language commands

```powershell
npm run build                                    # astro check + build (both languages)
npm test                                         # unit tests including tests/i18n.test.ts
npm run qa                                       # Playwright QA for / and /ar/ (port 4340)
npm run a11y                                     # axe on all pages, light/dark, desktop/mobile, menu open
npm run seo                                      # hreflang, canonical, OG, sitemap, JSON-LD checks
node scripts/layout-check.mjs                    # header and layout at 320, 390, 768, 1100, 1440
node scripts/ar-isolation-check.mjs              # Latin text outside bidi isolation in built Arabic pages
node scripts/en-regression.mjs                   # English visible text vs the saved baseline
npm run og                                       # per-language social cards
node scripts/generate-assets.mjs manifests       # per-language manifests
node scripts/export-arabic-copy.mjs              # full Arabic copy for review
```

## Where to change things

- Production domain: `SITE_URL` in `src/config/site.ts` (the only place). Canonical URLs, sitemap, Open Graph, JSON-LD and `robots.txt` all derive from it. The current value is the production URL, `https://shaimaa-adel-portfolio.pages.dev`.
- Contact details, LinkedIn and optional GitHub: `socials` in `src/config/site.ts`. An empty value hides that link everywhere. `github` is empty on purpose: add the profile URL once confirmed.
- Content: `src/data/*.ts`, taken from the 2026 CV. Only CV-supported facts are used.
- CV file: `public/cv/Shaimaa-Adel-CV.pdf` (original, unmodified).

## Asset scripts

- `npm run fonts` copies the Latin variable woff2 files from the `@fontsource-variable/*` packages into `public/fonts/`.
- `npm run assets` regenerates favicon, icons, `og-image.png`, manifest and `_headers`, and copies the CV.
- `npm run qa` starts `astro preview` on port 4340 (run `npm run build` first), checks both languages (overflow at 320 to 1440, keyboard, language switching, bidi isolation, per-page font budget, SEO, content), and stops the server. `npm run shots` writes screenshots of both languages to the review folder next to the main checkout (`.review/bilingual/screenshots/`). Run `npx playwright install chromium` once first.

## Deployment (Cloudflare Pages)

The site is deployed on Cloudflare Pages.

- Production URL: https://shaimaa-adel-portfolio.pages.dev
- Cloudflare Pages project: `shaimaa-adel-portfolio`, connected to this GitHub repository. Each push to `feature/abp-framework-portfolio` triggers a build and deployment.
- Build command: `npm run build`
- Output directory: `dist`
- Node.js: `22.23.4`, pinned in `.node-version`. Do not set a conflicting `NODE_VERSION` in the Cloudflare dashboard.
- npm registry: `.npmrc` sets `https://registry.npmjs.org/`, so `npm ci` doesn't use a machine-level private registry.
- `public/_headers` sets security headers and long cache lifetimes for fonts and hashed assets.

## Notes

- The LinkedIn URL was taken from the earlier portfolio, since the CV only shows the word "LinkedIn". Confirm it.
- The Lloyd's London Market case study is intentionally high-level and uses only CV-level information.
