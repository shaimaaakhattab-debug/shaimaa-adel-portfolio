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

Requires Node 22.23.4 or newer (Astro 7's minimum). `.node-version` pins 22.23.4, the version Cloudflare uses.

## Where to change things

- Production domain: `SITE_URL` in `src/config/site.ts` (the only place). Canonical URLs, sitemap, Open Graph, JSON-LD and `robots.txt` all derive from it. The current value is the production URL, `https://shaimaa-adel-portfolio.pages.dev`.
- Contact details, LinkedIn and optional GitHub: `socials` in `src/config/site.ts`. An empty value hides that link everywhere. `github` is empty on purpose: add the profile URL once confirmed.
- Content: `src/data/*.ts`, taken from the 2026 CV. Only CV-supported facts are used.
- CV file: `public/cv/Shaimaa-Adel-CV.pdf` (original, unmodified).

## Asset scripts

- `npm run fonts` copies the Latin variable woff2 files from the `@fontsource-variable/*` packages into `public/fonts/`.
- `npm run assets` regenerates favicon, icons, `og-image.png`, manifest and `_headers`, and copies the CV.
- `npm run qa` starts `astro preview`, writes screenshots to `.review/screenshots/`, runs overflow and keyboard checks, then stops the server. Run `npx playwright install chromium` once first.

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
