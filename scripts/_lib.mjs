// Shared helpers for the polish-round scripts (shots, a11y, xbrowser, lh).
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = join(dirname(fileURLToPath(import.meta.url)), '..');
export const PORT = 4330;
export const base = process.env.BASE_URL || `http://localhost:${PORT}`;
export const outDir = (...p) => {
  const d = join(root, '.review', ...p);
  mkdirSync(d, { recursive: true });
  return d;
};

export const pages = [
  { key: 'home', url: '/' },
  { key: 'lloyds', url: '/projects/lloyds-london-market/' },
  { key: 'networking', url: '/projects/networking-platform/' },
  { key: 'core-audit', url: '/projects/core-audit/' },
  { key: '404', url: '/does-not-exist/' },
];

export function startPreview() {
  if (process.env.BASE_URL) return null;
  return spawn(process.execPath, [join(root, 'node_modules', 'astro', 'bin', 'astro.mjs'), 'preview', '--port', String(PORT)], { cwd: root, stdio: 'ignore' });
}

export async function waitUp() {
  for (let i = 0; i < 60; i++) {
    try {
      const r = await fetch(base + '/');
      if (r.ok) return;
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
    if (m.type() === 'error' && !(url.includes('does-not-exist') && /404/.test(m.text()))) errors.push(m.text());
  });
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(base + url, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  return { ctx, page, errors };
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
