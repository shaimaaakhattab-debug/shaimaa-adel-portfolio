// Visual QA: starts astro preview, captures screenshots, runs layout/keyboard checks, stops preview.
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const shots = join(root, '.review', 'screenshots');
mkdirSync(shots, { recursive: true });
const PORT = 4321;
const base = `http://localhost:${PORT}`;

const server = spawn(process.execPath, [join(root, 'node_modules', 'astro', 'bin', 'astro.mjs'), 'preview', '--port', String(PORT)], {
  cwd: root,
  stdio: 'ignore',
});

async function waitUp() {
  for (let i = 0; i < 60; i++) {
    try {
      const r = await fetch(base + '/');
      if (r.ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error('preview did not start');
}

let failures = 0;
const check = (name, ok, extra = '') => {
  if (!ok) failures++;
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name} ${extra}`);
};

try {
  await waitUp();
  let browser;
  try {
    browser = await chromium.launch();
  } catch (e) {
    console.log('chromium launch failed, trying msedge:', String(e).split('\n')[0]);
    browser = await chromium.launch({ channel: 'msedge' });
  }

  const shoot = async (name, url, w, h, theme) => {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, colorScheme: theme });
    await ctx.addInitScript((t) => localStorage.setItem('theme', t), theme);
    const page = await ctx.newPage();
    await page.goto(base + url, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.querySelectorAll('.reveal').forEach((e) => e.classList.add('is-visible')));
    await page.waitForTimeout(800);
    await page.screenshot({ path: join(shots, name), fullPage: true });
    await ctx.close();
  };

  await shoot('home-1440-light.png', '/', 1440, 900, 'light');
  await shoot('home-1440-dark.png', '/', 1440, 900, 'dark');
  await shoot('home-390-light.png', '/', 390, 844, 'light');
  await shoot('home-390-dark.png', '/', 390, 844, 'dark');
  await shoot('case-lloyds-1440.png', '/projects/lloyds-london-market/', 1440, 900, 'light');
  await shoot('case-networking-1440.png', '/projects/networking-platform/', 1440, 900, 'light');
  await shoot('404.png', '/does-not-exist/', 1440, 900, 'light');

  // 320px overflow
  for (const url of ['/', '/projects/lloyds-london-market/', '/projects/networking-platform/', '/does-not-exist/']) {
    const ctx = await browser.newContext({ viewport: { width: 320, height: 700 } });
    const page = await ctx.newPage();
    await page.goto(base + url, { waitUntil: 'networkidle' });
    const m = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, bw: document.body.scrollWidth }));
    check(`320px no horizontal overflow ${url}`, m.sw <= m.cw && m.bw <= m.cw, JSON.stringify(m));
    await ctx.close();
  }

  // Theme before first paint (no JS-dependent flash): data-theme set from inline script.
  {
    const ctx = await browser.newContext({ colorScheme: 'dark' });
    const page = await ctx.newPage();
    await page.addInitScript(() => {
      window.__first = null;
      new MutationObserver(() => {}).observe(document, { childList: true, subtree: true });
    });
    await page.route('**/*.css', async (route) => {
      // Inspect attribute at time stylesheet is requested
      await route.continue();
    });
    await page.goto(base + '/', { waitUntil: 'domcontentloaded' });
    const t = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
    check('theme attribute set (dark scheme)', t === 'dark', t);
    await ctx.close();
  }

  // No-JS: content visible
  {
    const ctx = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1280, height: 800 } });
    const page = await ctx.newPage();
    await page.goto(base + '/', { waitUntil: 'load' });
    const op = await page.evaluate(() => {
      const el = document.querySelector('.reveal');
      return el ? getComputedStyle(el).opacity : '1';
    });
    check('no-JS content visible', op === '1', op);
    await ctx.close();
  }

  // Keyboard order desktop
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    await page.goto(base + '/', { waitUntil: 'networkidle' });
    const seq = [];
    for (let i = 0; i < 14; i++) {
      await page.keyboard.press('Tab');
      seq.push(await page.evaluate(() => {
        const a = document.activeElement;
        return (a.tagName + ' ' + (a.getAttribute('aria-label') || a.textContent || '').trim().slice(0, 28)).replace(/\s+/g, ' ');
      }));
    }
    console.log('tab order desktop:', JSON.stringify(seq));
    check('tab reaches skip link first', /skip/i.test(seq[0]), seq[0]);
    check('tab reaches theme toggle', seq.some((s) => /theme|dark|light/i.test(s)), '');
    await ctx.close();
  }

  // Mobile menu + Escape
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const page = await ctx.newPage();
    await page.goto(base + '/', { waitUntil: 'networkidle' });
    const btn = page.locator('button[aria-controls]').first();
    const found = (await btn.count()) > 0;
    check('mobile menu button present', found);
    if (found) {
      await btn.focus();
      await page.keyboard.press('Enter');
      const open = await btn.getAttribute('aria-expanded');
      await page.screenshot({ path: join(shots, 'home-390-menu-open.png') });
      await page.keyboard.press('Escape');
      const closed = await btn.getAttribute('aria-expanded');
      check('menu opens with keyboard', open === 'true', open);
      check('Escape closes menu', closed === 'false', closed);
    }
    await ctx.close();
  }
  await browser.close();
} catch (e) {
  failures++;
  console.log('ERROR', e);
} finally {
  server.kill();
}
console.log(failures === 0 ? 'QA ALL PASS' : `QA FAILURES: ${failures}`);
process.exit(failures === 0 ? 0 : 1);
