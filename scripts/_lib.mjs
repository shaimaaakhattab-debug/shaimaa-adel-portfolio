// Shared helpers for the polish-round scripts (shots, a11y, xbrowser, lh).
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = join(dirname(fileURLToPath(import.meta.url)), '..');
export const PORT = Number(process.env.PORT) || 4340;
export const base = process.env.BASE_URL || `http://localhost:${PORT}`;
export const outDir = (...p) => {
  const d = join(root, '.review', ...p);
  mkdirSync(d, { recursive: true });
  return d;
};

// Evidence output (screenshots, logs) lives outside the worktree, in the main checkout's git-ignored .review/.
// Override with REVIEW_DIR. From the worktree (<main>/.worktrees/bilingual) that is <main>/.review/bilingual.
export const reviewDir = (...p) => {
  const d = join(process.env.REVIEW_DIR || join(root, '..', '..', '.review', 'bilingual'), ...p);
  mkdirSync(d, { recursive: true });
  return d;
};

// Every page of the site in both languages. `slug` links the two languages of the same case study.
export const pages = [
  { key: 'home', url: '/', lang: 'en', kind: 'home' },
  { key: 'lloyds', url: '/projects/lloyds-london-market/', lang: 'en', kind: 'case', slug: 'lloyds-london-market' },
  { key: 'networking', url: '/projects/networking-platform/', lang: 'en', kind: 'case', slug: 'networking-platform' },
  { key: 'core-audit', url: '/projects/core-audit/', lang: 'en', kind: 'case', slug: 'core-audit' },
  { key: '404', url: '/does-not-exist/', lang: 'en', kind: '404' },
  { key: 'home-ar', url: '/ar/', lang: 'ar', kind: 'home' },
  { key: 'lloyds-ar', url: '/ar/projects/lloyds-london-market/', lang: 'ar', kind: 'case', slug: 'lloyds-london-market' },
  { key: 'networking-ar', url: '/ar/projects/networking-platform/', lang: 'ar', kind: 'case', slug: 'networking-platform' },
  { key: 'core-audit-ar', url: '/ar/projects/core-audit/', lang: 'ar', kind: 'case', slug: 'core-audit' },
  // The preview (and Cloudflare Pages) answers an unknown /ar/... path with the root English 404.html, so the
  // Arabic 404 document is addressed directly. It is served with status 200 and is noindex.
  { key: '404-ar', url: '/ar/404.html', lang: 'ar', kind: '404' },
];

export const viewports = [320, 360, 390, 414, 768, 1100, 1440];
export const is404 = (url) => url.includes('does-not-exist');

// The preview this process started. waitUp() only returns once *this* server answers, so a previous step's
// server that is still shutting down on the same port can never be mistaken for ours.
let ownPreview = null;
const spawnPreview = () =>
  spawn(process.execPath, [join(root, 'node_modules', 'astro', 'bin', 'astro.mjs'), 'preview', '--port', String(PORT)], { cwd: root, stdio: 'ignore' });

export function startPreview() {
  if (process.env.BASE_URL) return null;
  ownPreview = spawnPreview();
  // Callers hold this object and call kill() in their finally block; it always targets the live child.
  return { kill: () => ownPreview?.kill() };
}

export async function waitUp() {
  for (let i = 0; i < 120; i++) {
    // Port still held by an older server: our child exits at once. Respawn once the port frees up.
    if (ownPreview && ownPreview.exitCode !== null) {
      await new Promise((r) => setTimeout(r, 500));
      ownPreview = spawnPreview();
      continue;
    }
    try {
      const r = await fetch(base + '/');
      if (r.ok && (!ownPreview || ownPreview.exitCode === null)) {
        // Give a port-clash exit a moment to surface before trusting the answer.
        await new Promise((r) => setTimeout(r, 1500));
        if (!ownPreview || ownPreview.exitCode === null) return;
        continue;
      }
    } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error('preview did not start');
}

export async function launchChromium(chromium) {
  try {
    return await chromium.launch();
  } catch (e) {
    console.log('chromium launch failed, trying msedge:', String(e).split('\n')[0]);
    return await chromium.launch({ channel: 'msedge' });
  }
}

// Open a page in a fresh context. Same pattern as scripts/qa.mjs.
export async function open(browser, url, opts = {}) {
  const { theme = 'light', w = 1440, h = 900, ...rest } = opts;
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, colorScheme: theme, ...rest });
  await ctx.addInitScript((t) => {
    try {
      localStorage.setItem('theme', t);
    } catch {}
  }, theme);
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (m) => {
    // The 404 page's own document response is expected to be a 404.
    // Covers both /does-not-exist/ and /ar/does-not-exist/.
    if (m.type() === 'error' && !(is404(url) && /404/.test(m.text()))) errors.push(m.text());
  });
  page.on('pageerror', (e) => errors.push(String(e)));
  const failed = [];
  const fonts = [];
  page.on('requestfailed', (r) => failed.push(r.url()));
  page.on('response', async (r) => {
    if (r.status() >= 400 && !is404(r.url())) failed.push(`${r.status()} ${r.url()}`);
    if (/\.woff2(\?|$)/.test(r.url())) {
      try {
        fonts.push({ url: r.url(), bytes: (await r.body()).length });
      } catch {}
    }
  });
  await page.goto(base + url, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  return { ctx, page, errors, failed, fonts };
}

// Bring the page to a stable, representative frame: fonts ready, every .reveal shown,
// finite animations finished, infinite ones (and SMIL) paused at a fixed time.
export async function settle(page) {
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(async () => {
    const step = Math.max(300, Math.floor(innerHeight * 0.6));
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      window.scrollTo(0, y);
      document.querySelectorAll('.reveal').forEach((e) => e.classList.add('is-visible'));
      await new Promise((r) => setTimeout(r, 120));
    }
    document.querySelectorAll('.reveal').forEach((e) => e.classList.add('is-visible'));
    await new Promise((r) => setTimeout(r, 400));
  });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(400);
  await pin(page);
}

// Finish finite animations and pause infinite ones at a fixed representative time.
// Infinite animations are pinned through inline CSS (negative delay + paused at time 0), so the
// frame survives anything that resets them, such as the style recalc during a fullPage capture.
export async function pin(page) {
  await page.evaluate(async () => {
    const finish = () => {
      for (const a of document.getAnimations()) {
        const t = a.effect?.getComputedTiming?.();
        const finite = t && Number.isFinite(t.endTime);
        if (finite) {
          try {
            a.finish();
          } catch {}
        }
        // CSS transitions are not restarted by a recalc; finishing them is enough.
        if (!a.animationName || a.effect?.pseudoElement) continue;
        const el = a.effect?.target;
        if (el && el.style && !el.dataset.pinned) {
          // Finite: final frame. Infinite: representative frame (accent packet mid-route, span bars
          // and store pulse already played).
          const n = a.animationName;
          const T = finite ? t.endTime : n === 'pk-hero-acc' || n === 'pk-hero-macc' ? 3300 : 7000;
          const d = Number(t?.delay) || 0;
          el.dataset.pinned = '1';
          el.style.setProperty('animation-delay', `${(d - T) / 1000}s`, 'important');
          el.style.setProperty('animation-play-state', 'paused', 'important');
        }
      }
      void document.body.offsetHeight;
      for (const a of document.getAnimations()) {
        const t = a.effect?.getComputedTiming?.();
        if (t && a.animationName && a.effect?.target?.dataset?.pinned) {
          a.pause();
          a.currentTime = 0;
        }
      }
    };
    finish();
    document.querySelectorAll('svg').forEach((s) => {
      if (typeof s.pauseAnimations === 'function') {
        s.pauseAnimations();
        try {
          s.setCurrentTime(2);
        } catch {}
      }
    });
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    finish();
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  });
  await page.waitForTimeout(200);
}
