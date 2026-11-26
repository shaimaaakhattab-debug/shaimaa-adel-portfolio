# Portfolio visual redesign report: "Trace"

Branch: `feature/portfolio-visual-redesign`. Base: `371aad9` on `feature/shaimaa-portfolio` (unchanged). Redesign commit: `22ba5cc`. Change set: 61 files, 3476 insertions, 1108 deletions. Review verdict: APPROVED, with minor findings listed under Remaining issues.

## Concept and rationale
The earlier site read as a generic template. "Trace" replaces it with a system-trace identity that fits a Senior Backend Engineer and Team Lead. A request travels through services, queues and data stores, and the page is built from that picture.
- Light theme is warm paper. Dark theme is ink. Palette is orange and teal, chosen for contrast (all 36 computed checks are 4.5:1 or higher).
- Type is Bricolage Grotesque for display, Inter for text and JetBrains Mono for labels, all self-hosted variable fonts.
- A scroll-linked spine lights section nodes as you read. A hero topology diagram shows animated request packets. Case studies use bespoke diagrams, not stock photos, so the imagery is exact and confidentiality-safe.
- Motion is tasteful, has a persistent pause toggle and respects `prefers-reduced-motion`. Content shows without JavaScript.
- All CV facts, dates, contact details and achievements are preserved. No metrics, projects or client details were invented. Lloyd's content stays high-level and carries a visible confidentiality note.

## Changes per page
- **Home (`/`)**: hero with two-line name, headline chips, outcome headline, 7+ and 6+ stats, both buttons and the animated topology in the first 1440x900 viewport. About, a career waterfall, an Experience section led by DXC (large "6+ developers led" figure, team glyph row, default-open bullet groups, Smart Link visibly secondary), skills, a Leadership band, education, languages, and Contact. Projects section with two icon-plate cover illustrations. Numbered full-screen mobile menu.
- **Lloyd's London Market case study**: new cover art, generic layered architecture diagram (services, messaging, data), confidentiality note under the diagram and at the end.
- **Professional Networking Platform case study**: hub-and-spoke cover art and a SignalR/REST diagram.
- **404**: two-column layout with art on a surface panel; noindex.
- **Global**: tokens and CSS rewrite, theme toggle for both themes, skip link, focus rings, canonical, og:image, JSON-LD, sitemap and robots.

## Asset list
Custom SVG components in `src/components` (hero topology, architecture diagrams, waterfall, spine, cover art, icon plates). Files in `public/`:
- `og-image.png` 25,465 B; `apple-touch-icon.png`; `icon-192.png`; `icon-512.png`; `favicon.ico`; `favicon.svg`; `site.webmanifest`; `_headers`
- `fonts/bricolage-var.woff2` 41,344 B; `fonts/inter-var.woff2` 48,256 B; `fonts/jetbrains-mono-var.woff2` 40,404 B
- `textures/grain.webp` 18,980 B
- `cv/Shaimaa-Adel-CV.pdf` (unchanged, SHA-256 matches the baseline)

## Verification results
Details in `.review/redesign-verification.md`.
- `npm test`: 6 pass, 0 fail.
- `astro check`: 52 files, 0 errors, 0 warnings, 0 hints.
- `npm run build`: exit 0, 4 pages plus robots.txt and sitemap-index.xml.
- Playwright QA (`scripts/qa.mjs`): 163 passed, 0 failed.
  - No horizontal overflow on 4 pages at 320, 390, 768, 1024 and 1440 px (20 of 20).
  - 0 console errors and 0 failed requests.
  - 20 internal links and the CV link return 200.
  - Keyboard: skip link first, visible focus, menu opens and closes with Enter and Escape.
  - Reduced motion: 0 running animations.
  - No-JS: all content visible.
  - 128 CV strings found in the built HTML.
- Bundle: 524,876 B total, fonts 130,004 B, largest raster 25,544 B. 4x CPU throttle: 0 long tasks.

## Lighthouse 13 (headless Chromium)
| Page / profile | Perf | A11y | BP | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|
| home mobile | 90 | 100 | 100 | 100 | 1.0 s | 0.01 | 410 ms |
| home desktop | 100 | 100 | 100 | 100 | 0.3 s | 0 | 0 ms |
| Lloyd's mobile | 100 | 100 | 100 | 100 | 0.9 s | 0 | 10 ms |
| Lloyd's desktop | 100 | 100 | 100 | 100 | 0.2 s | 0 | 0 ms |

Raw output: `.review/logs/lh.txt` and `.review/logs/lh-*.json`.

## Screenshots
`.review/redesign-screenshots/` (light and dark):
- Full page: `{home,lloyds,networking,404}-{1440,390}-{light,dark}.png`
- Hero fold: `home-{1440,390}-{light,dark}-fold.png`
- Mobile menu: `home-390-menu-open-{light,dark}.png`
- No JavaScript: `home-1440-nojs.png`

## Branch and commits
- `feature/portfolio-visual-redesign`: `22ba5cc` (redesign), plus the commit that adds this report.
- `feature/shaimaa-portfolio`: `371aad9` (unchanged).
- Not merged, pushed, deployed or opened as a PR.

## Remaining issues
1. Some full-page screenshots were captured mid-animation, so a few diagram edges and the DXC waterfall bar are faint in them. The reviewer judged this a capture artifact. Re-capturing after animations settle is advised.
2. At 1440 px the hero topology is small, with empty space above and below.
3. About and Experience lean on soft rounded cards, which is the weakest part against the "avoid repetitive cards" brief.
4. The Smart Link bullets stop at about 60% of the card width.
5. SMIL animation was verified only in Chromium. Firefox and WebKit were not run, and axe-core was not run. Run both before deploy.
6. Home mobile Lighthouse TBT is 410 ms (Perf 90) because of the 6-packet SMIL hero under 4x throttling.
7. The LinkedIn URL in `src/data` comes from the earlier portfolio and still needs the owner's confirmation (existing note in `site.ts`).
