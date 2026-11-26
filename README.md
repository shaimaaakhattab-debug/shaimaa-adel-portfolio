# Shaimaa Adel Portfolio

Static portfolio built with Astro and TypeScript. Design direction: "Trace" (the site drawn as a distributed trace: animated SVG topology, trace spine, experience waterfall; Bricolage Grotesque / Inter / JetBrains Mono self-hosted; light "Paper" and dark "Night Ops" themes). Checks: `npm test`, `npm run build`, `npm run qa` (Playwright QA on port 4330, screenshots in `.review/redesign-screenshots/`).

## Run locally

```powershell
cd D:\proj\ShaimaaPortfolioNew
npm install
npm run dev        # development server
npm run build      # astro check + production build into dist/
npm run preview    # serve dist/ locally
```

Requires Node 20 or newer.

## Where to change things

- Production domain: `SITE_URL` in `src/config/site.ts` (the only place). Canonical URLs, sitemap, Open Graph, JSON-LD and `robots.txt` all derive from it. The current value is a temporary Cloudflare Pages URL.
- Contact details, LinkedIn and optional GitHub: `socials` in `src/config/site.ts`. An empty value hides that link everywhere. `github` is empty on purpose: add the profile URL once confirmed.
- Content: `src/data/*.ts`, taken from the 2026 CV. Only CV-supported facts are used.
- CV file: `public/cv/Shaimaa-Adel-CV.pdf` (original, unmodified).

## Asset scripts

- `npm run fonts` copies the Latin variable woff2 files from the `@fontsource-variable/*` packages into `public/fonts/`.
- `npm run assets` regenerates favicon, icons, `og-image.png`, manifest and `_headers`, and copies the CV.
- `npm run qa` starts `astro preview`, writes screenshots to `.review/screenshots/`, runs overflow and keyboard checks, then stops the server. Run `npx playwright install chromium` once first.

## Deploy to Cloudflare Pages (not deployed yet)

- Build command: `npm run build`
- Output directory: `dist`
- Node version: 20 or newer (set `NODE_VERSION`)
- `public/_headers` sets security headers and long cache lifetimes for fonts and hashed assets.

## Notes

- The LinkedIn URL was taken from the earlier portfolio, since the CV only shows the word "LinkedIn". Confirm it.
- The Lloyd's London Market case study is intentionally high-level and uses only CV-level information.
