// Visual and accessibility QA for the "Trace" redesign.
// Starts `astro preview` on 4330 (unless BASE_URL is set), runs every check, prints PASS/FAIL and stops the preview.
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { buildDiagramText, sentences } from '../src/utils/trace.ts';
import { projects } from '../src/data/projects.ts';
import { profile } from '../src/data/profile.ts';
import { experience } from '../src/data/experience.ts';
import { skills } from '../src/data/skills.ts';
import { leadership } from '../src/data/leadership.ts';
import { education, languages } from '../src/data/education.ts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const shots = join(root, '.review', 'redesign-screenshots');
mkdirSync(shots, { recursive: true });
const PORT = 4330;
const base = process.env.BASE_URL || `http://localhost:${PORT}`;
const SHOTS_ONLY = process.env.SHOTS_ONLY === '1';

const pages = [
  { key: 'home', url: '/' },
  { key: 'lloyds', url: '/projects/lloyds-london-market/' },
  { key: 'networking', url: '/projects/networking-platform/' },
  { key: '404', url: '/does-not-exist/' },
];

let server;
if (!process.env.BASE_URL) {
  server = spawn(process.execPath, [join(root, 'node_modules', 'astro', 'bin', 'astro.mjs'), 'preview', '--port', String(PORT)], {
    cwd: root,
    stdio: 'ignore',
  });
}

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
let passes = 0;
const check = (name, ok, extra = '') => {
  if (ok) passes++;
  else failures++;
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${extra ? ' ' + extra : ''}`);
};

const lum = (rgb) => {
  const [r, g, b] = rgb.map((v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};

function walk(dir) {
  const out = [];
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}

try {
  await waitUp();
  let browser;
  try {
    browser = await chromium.launch();
  } catch (e) {
    console.log('chromium launch failed, trying msedge:', String(e).split('\n')[0]);
    browser = await chromium.launch({ channel: 'msedge' });
  }

  const open = async (url, opts = {}) => {
    const { theme = 'light', w = 1440, h = 900, ...rest } = opts;
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, colorScheme: theme, ...rest });
    await ctx.addInitScript((t) => {
      try {
        localStorage.setItem('theme', t);
      } catch {}
    }, theme);
    const page = await ctx.newPage();
    const errors = [];
    const failed = [];
    page.on('console', (m) => {
      // The 404 page's own document response is expected to be a 404.
      if (m.type() === 'error' && !(url.includes('does-not-exist') && /status of 404/.test(m.text()) && m.location().url.includes('does-not-exist'))) errors.push(m.text());
    });
    page.on('pageerror', (e) => errors.push(String(e)));
    page.on('requestfailed', (r) => failed.push(r.url()));
    page.on('response', (r) => {
      if (r.status() >= 400 && !r.url().includes('does-not-exist')) failed.push(`${r.status()} ${r.url()}`);
    });
    await page.goto(base + url, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    return { ctx, page, errors, failed };
  };

  // ---------- Screenshots ----------
  for (const p of pages) {
    for (const w of [1440, 390]) {
      for (const theme of ['light', 'dark']) {
        const { ctx, page } = await open(p.url, { theme, w, h: w === 1440 ? 900 : 844 });
        await page.evaluate(async () => {
          document.querySelectorAll('.reveal').forEach((e) => e.classList.add('is-visible'));
          for (let y = 0; y < document.body.scrollHeight; y += 600) {
            window.scrollTo(0, y);
            await new Promise((r) => setTimeout(r, 80));
          }
          window.scrollTo(0, 0);
        });
        await page.waitForTimeout(2500);
        await page.screenshot({ path: join(shots, `${p.key}-${w}-${theme}.png`), fullPage: true });
        if (p.key === 'home') await page.screenshot({ path: join(shots, `${p.key}-${w}-${theme}-fold.png`) });
        await ctx.close();
      }
    }
  }
  for (const theme of ['light', 'dark']) {
    const { ctx, page } = await open('/', { theme, w: 390, h: 844 });
    await page.click('[data-menu-btn]');
    await page.waitForTimeout(300);
    await page.screenshot({ path: join(shots, `home-390-menu-open-${theme}.png`) });
    await ctx.close();
  }
  console.log('screenshots written to', shots);

  if (!SHOTS_ONLY) {
    // ---------- Overflow, console, failed requests ----------
    for (const p of pages) {
      for (const w of [320, 390, 768, 1024, 1440]) {
        const { ctx, page, errors, failed } = await open(p.url, { w, h: 800 });
        const m = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
        check(`overflow ${p.url} @${w}`, m.sw <= m.cw, JSON.stringify(m));
        if (w === 1440 || w === 390) {
          check(`console errors ${p.url} @${w}`, errors.length === 0, errors.join(' | '));
          check(`failed requests ${p.url} @${w}`, failed.length === 0, failed.join(' | '));
        }
        await ctx.close();
      }
    }

    // ---------- Links ----------
    {
      const { ctx, page } = await open('/');
      const hrefs = new Set();
      for (const p of pages) {
        await page.goto(base + p.url, { waitUntil: 'load' });
        (await page.$$eval('a[href]', (as) => as.map((a) => a.getAttribute('href')))).forEach((h) => hrefs.add(h));
      }
      const internal = [...hrefs].filter((h) => h.startsWith('/') || h.startsWith('#'));
      let bad = [];
      for (const h of internal) {
        if (h.startsWith('#')) continue;
        const r = await fetch(base + h.split('#')[0]);
        if (r.status !== 200) bad.push(`${h} ${r.status}`);
      }
      check(`internal links resolve (${internal.length})`, bad.length === 0, bad.join(', '));
      const ext = [...hrefs].filter((h) => /^https?:/.test(h));
      check('no github link', ![...hrefs].some((h) => /github\.com/i.test(h)), ext.join(', '));
      const cv = await fetch(base + '/cv/Shaimaa-Adel-CV.pdf');
      check('CV link 200', cv.status === 200, String(cv.status));
      const want = readFileSync(join(root, '.review', 'logs', 'cv-sha256.txt'), 'utf8').trim();
      const got = createHash('sha256').update(readFileSync(join(root, 'dist', 'cv', 'Shaimaa-Adel-CV.pdf'))).digest('hex').toUpperCase();
      check('CV bytes unchanged (sha256)', got === want, got);
      await ctx.close();
    }

    // ---------- Keyboard ----------
    {
      const { ctx, page } = await open('/', { w: 1440 });
      const seq = [];
      let allVisible = true;
      for (let i = 0; i < 25; i++) {
        await page.keyboard.press('Tab');
        const info = await page.evaluate(() => {
          const a = document.activeElement;
          // Stretched project links draw their focus ring on the whole row (:focus-within).
          const ringEl = a.classList.contains('stretch') ? a.closest('article') : a;
          const cs = getComputedStyle(ringEl);
          const visible = (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0) || cs.boxShadow !== 'none';
          return { t: (a.tagName + ' ' + (a.getAttribute('aria-label') || a.textContent || '').trim().slice(0, 26)).replace(/\s+/g, ' '), visible };
        });
        seq.push(info.t);
        if (!info.visible) {
          allVisible = false;
          console.log('  no visible focus on', info.t);
        }
      }
      console.log('tab order:', JSON.stringify(seq));
      check('first Tab is skip link', /skip/i.test(seq[0]), seq[0]);
      check('focus visible on first 25 stops', allVisible);
      const rowStops = await page.$$eval('#projects article', (rows) => rows.map((r) => r.querySelectorAll('a,button,[tabindex]').length));
      check('one tab stop per project row', rowStops.every((n) => n === 1), JSON.stringify(rowStops));
      const spineFocusable = await page.$$eval('[data-spine],[data-spine-node]', (els) => els.some((e) => e.tabIndex >= 0));
      check('spine not focusable', !spineFocusable);
      // pause toggle
      const tog = page.locator('[data-motion-toggle]');
      check('pause toggle visible', await tog.isVisible());
      await tog.click();
      const m1 = await page.evaluate(() => document.documentElement.getAttribute('data-motion'));
      await page.reload({ waitUntil: 'networkidle' });
      const m2 = await page.evaluate(() => document.documentElement.getAttribute('data-motion'));
      check('pause toggle sets data-motion=off and persists', m1 === 'off' && m2 === 'off', `${m1}/${m2}`);
      await ctx.close();
    }
    {
      const { ctx, page } = await open('/', { w: 390, h: 844 });
      const btn = page.locator('[data-menu-btn]');
      await btn.focus();
      await page.keyboard.press('Enter');
      const opened = await btn.getAttribute('aria-expanded');
      const firstFocus = await page.evaluate(() => document.activeElement?.textContent?.trim());
      await page.keyboard.press('Escape');
      const closed = await btn.getAttribute('aria-expanded');
      const back = await page.evaluate(() => document.activeElement?.hasAttribute('data-menu-btn'));
      check('mobile menu opens by keyboard', opened === 'true', firstFocus);
      check('Escape closes menu and returns focus', closed === 'false' && back);
      const strip = await page.$eval('[aria-label="Leadership highlights"]', (e) => e.tabIndex);
      check('leadership strip reachable', strip === 0);
      await ctx.close();
    }

    // ---------- Reduced motion ----------
    {
      const { ctx, page } = await open('/', { w: 1440, reducedMotion: 'reduce' });
      await page.waitForTimeout(500);
      const anims = await page.evaluate(() => document.getAnimations().length);
      const pos = () =>
        page.$$eval('svg[data-animated] .dg-packet', (cs) => cs.filter((c) => c.getBoundingClientRect().width > 0).map((c) => {
          const r = c.getBoundingClientRect();
          return `${r.x.toFixed(1)},${r.y.toFixed(1)}`;
        }));
      const a = await pos();
      await page.waitForTimeout(1000);
      const b = await pos();
      const op = await page.$$eval('.reveal', (els) => els.every((e) => getComputedStyle(e).opacity === '1'));
      const hidden = await page.$eval('[data-motion-toggle]', (e) => e.hidden);
      check('reduced motion: no CSS animations', anims === 0, String(anims));
      check('reduced motion: packets static', a.join() === b.join() && a.length > 0, `${a.length} packets`);
      check('reduced motion: reveals visible', op);
      check('reduced motion: pause button hidden', hidden);
      await ctx.close();
    }

    // ---------- JS disabled / blocked ----------
    {
      const { ctx, page } = await open('/', { w: 1440, javaScriptEnabled: false });
      const op = await page.$$eval('.reveal', (els) => els.every((e) => getComputedStyle(e).opacity === '1'));
      check('JS disabled: content visible', op);
      await page.screenshot({ path: join(shots, 'home-1440-nojs.png') });
      await ctx.close();
      const c2 = await browser.newContext({ viewport: { width: 320, height: 700 } });
      const p2 = await c2.newPage();
      await p2.route('**/*.js', (r) => r.abort());
      await p2.goto(base + '/', { waitUntil: 'load' });
      const res = await p2.evaluate(() => {
        const op = [...document.querySelectorAll('.reveal')].every((e) => getComputedStyle(e).opacity === '1');
        const nav = document.querySelector('#mobile-menu')?.getBoundingClientRect();
        const kick = document.querySelector('.kicker')?.getBoundingClientRect();
        return { op, overlap: nav && kick ? nav.bottom > kick.top && nav.top < kick.bottom : false };
      });
      check('JS blocked: content visible', res.op);
      check('JS blocked @320: nav does not overlap hero kicker', !res.overlap);
      await c2.close();
    }

    // ---------- Diagrams ----------
    {
      const allow = new Set(buildDiagramText(projects.flatMap((p) => p.technologies)));
      for (const p of pages) {
        for (const w of [320, 390, 800, 1440]) {
          const { ctx, page } = await open(p.url, { w, h: 900 });
          const r = await page.evaluate(() => {
            const filters = document.querySelectorAll('svg [filter], svg filter').length;
            const texts = [...document.querySelectorAll('svg text')];
            const vis = texts.filter((t) => t.getBoundingClientRect().width > 0);
            const small = vis
              .map((t) => {
                const fs = parseFloat(getComputedStyle(t).fontSize);
                const m = t.getScreenCTM();
                return { t: t.textContent, px: fs * (m ? m.d : 1) };
              })
              .filter((x) => x.px < 10.95);
            const ids = [...document.querySelectorAll('[id]')].map((e) => e.id);
            const dup = ids.filter((id, i) => ids.indexOf(id) !== i);
            return { filters, words: texts.map((t) => t.textContent.trim()), small, dup };
          });
          if (w === 1440) {
            check(`no SVG filters ${p.url}`, r.filters === 0);
            const bad = r.words.filter((x) => x && !allow.has(x) && !/^\d{4}$/.test(x) && x !== '?');
            check(`diagram text allow-list ${p.url}`, bad.length === 0, bad.join(', '));
            check(`unique ids ${p.url}`, r.dup.length === 0, r.dup.join(', '));
          }
          check(`SVG text >= 11px ${p.url} @${w}`, r.small.length === 0, JSON.stringify(r.small.slice(0, 4)));
          await ctx.close();
        }
      }
    }

    // ---------- Layout ----------
    for (const w of [1024, 1440, 1920]) {
      const { ctx, page } = await open('/', { w, h: 900 });
      await page.waitForTimeout(300);
      const gap = await page.evaluate(() => {
        const s = document.querySelector('[data-spine]').getBoundingClientRect();
        const h = document.querySelector('#about h2').getBoundingClientRect();
        return h.left - s.left;
      });
      check(`spine gap to About heading @${w}`, Math.abs(gap - 32) <= 1.5, gap.toFixed(1));
      if (w === 1440) {
        const hs = await page.$$eval('#experience details[open]', (d) => d.map((x) => Math.round(x.getBoundingClientRect().height)));
        check('default-open DXC groups <= 520px', hs.every((h) => h <= 520), JSON.stringify(hs));
        const lit = [];
        for (const f of [0, 0.25, 0.5, 0.75, 1]) {
          await page.evaluate((f) => window.scrollTo(0, f * (document.body.scrollHeight - innerHeight)), f);
          await page.waitForTimeout(150);
          lit.push(await page.$$eval('[data-spine-node]', (n) => n.filter((x) => x.classList.contains('is-lit')).length));
        }
        check('spine lights nodes progressively', lit.every((v, i) => i === 0 || v >= lit[i - 1]) && lit[4] === 5, JSON.stringify(lit));
        const fold = await page.evaluate(() => {
          window.scrollTo(0, 0);
          const vis = (s) => {
            const r = document.querySelector(s)?.getBoundingClientRect();
            return r && r.bottom <= innerHeight && r.top >= 0;
          };
          return { h1: vis('h1'), chips: vis('.headline'), btns: vis('.hero .actions'), art: vis('.topology svg.desk') };
        });
        check('first viewport has name, chips, buttons, topology', Object.values(fold).every(Boolean), JSON.stringify(fold));
      }
      await ctx.close();
    }

    // ---------- Semantics ----------
    for (const p of pages) {
      const { ctx, page } = await open(p.url);
      const s = await page.evaluate(() => {
        const hs = [...document.querySelectorAll('h1,h2,h3,h4')].map((h) => +h.tagName[1]);
        let skip = false;
        for (let i = 1; i < hs.length; i++) if (hs[i] > hs[i - 1] + 1) skip = true;
        const imgs = [...document.querySelectorAll('img,[role="img"]')].filter((e) => e.getBoundingClientRect().width > 0);
        const unnamed = imgs.filter((e) => !(e.getAttribute('alt') || e.getAttribute('aria-label') || e.getAttribute('aria-labelledby')));
        const svgs = [...document.querySelectorAll('svg')].filter((s) => !s.closest('svg:not(:scope)') && s.getAttribute('role') !== 'img');
        const undecl = svgs.filter((s) => s.getAttribute('aria-hidden') !== 'true' && !s.closest('[aria-hidden="true"]'));
        return {
          h1: document.querySelectorAll('h1').length,
          skip,
          unnamed: unnamed.length,
          undecl: undecl.length,
          main: document.querySelectorAll('main').length,
          skipTarget: !!document.getElementById('main'),
          lang: document.documentElement.lang,
        };
      });
      check(`one h1 ${p.url}`, s.h1 === 1, String(s.h1));
      check(`no skipped heading levels ${p.url}`, !s.skip);
      check(`images named ${p.url}`, s.unnamed === 0, String(s.unnamed));
      check(`decorative SVG aria-hidden ${p.url}`, s.undecl === 0, String(s.undecl));
      check(`landmarks ${p.url}`, s.main === 1 && s.skipTarget && s.lang === 'en');
      await ctx.close();
    }

    // ---------- Contrast ----------
    for (const theme of ['light', 'dark']) {
      const { ctx, page } = await open('/', { theme });
      const pairs = await page.evaluate(() => {
        const parse = (c) => (c.match(/[\d.]+/g) || []).slice(0, 4).map(Number);
        const bgOf = (el) => {
          while (el) {
            const c = parse(getComputedStyle(el).backgroundColor);
            if (c.length && (c[3] === undefined || c[3] > 0.9)) return c.slice(0, 3);
            el = el.parentElement;
          }
          return parse(getComputedStyle(document.body).backgroundColor).slice(0, 3);
        };
        const sel = {
          body: '#about .bg',
          muted: '#about .muted',
          intro: '.hero .intro',
          kicker: '.hero .kicker',
          chip: '.hero .chip:nth-child(3)',
          chipFirst: '.hero .chip:first-child',
          accentLink: '#experience .case',
          primaryBtn: '.hero .btn--primary',
          tag: '#experience .tag',
          bandText: '#leadership .pt p',
          bandHead: '#leadership h2',
          bandNum: '#leadership .num',
          contactLink: '#contact .details a',
          footer: '.site-footer .small',
          navLink: '.primary a',
          span: '#about .span',
          leadVal: '.lead-band .val',
          group: '.group.is-lead li',
        };
        const out = {};
        for (const [k, s] of Object.entries(sel)) {
          const el = document.querySelector(s);
          if (!el) {
            out[k] = null;
            continue;
          }
          out[k] = { fg: parse(getComputedStyle(el).color).slice(0, 3), bg: bgOf(el) };
        }
        return out;
      });
      for (const [k, v] of Object.entries(pairs)) {
        if (!v) {
          check(`contrast ${theme} ${k}`, false, 'element missing');
          continue;
        }
        const r = ratio(v.fg, v.bg);
        check(`contrast ${theme} ${k} >= 4.5`, r >= 4.5, r.toFixed(2));
      }
      await ctx.close();
    }

    // ---------- Performance ----------
    {
      const files = walk(join(root, 'dist'));
      const buckets = {};
      let bigRaster = [];
      let fontTotal = 0;
      for (const f of files) {
        const ext = extname(f).toLowerCase();
        const size = statSync(f).size;
        const b =
          { '.html': 'html', '.css': 'css', '.js': 'js', '.svg': 'svg', '.png': 'images', '.webp': 'images', '.ico': 'images', '.jpg': 'images', '.woff2': 'fonts', '.pdf': 'pdf' }[ext] || 'other';
        buckets[b] = (buckets[b] || 0) + size;
        if (['.png', '.webp', '.jpg'].includes(ext) && size > 250000) bigRaster.push(f);
        if (ext === '.woff2') fontTotal += size;
      }
      console.log('dist size by type (bytes):');
      for (const [k, v] of Object.entries(buckets)) console.log(`  ${k.padEnd(8)} ${String(v).padStart(9)}`);
      console.log(`  total    ${String(Object.values(buckets).reduce((a, b) => a + b, 0)).padStart(9)}`);
      check('no raster over 250,000 B', bigRaster.length === 0, bigRaster.join(', '));
      check('fonts total <= 150,000 B', fontTotal <= 150000, String(fontTotal));

      const { ctx, page } = await open('/', { w: 1440 });
      const cdp = await ctx.newCDPSession(page);
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
      await page.evaluate(() => {
        window.__long = [];
        new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__long.push(e.duration))).observe({ type: 'longtask', buffered: false });
      });
      await page.waitForTimeout(10000);
      const long = await page.evaluate(() => window.__long);
      const busy = long.reduce((a, b) => a + b, 0) / 10000;
      check('4x CPU idle: no long task > 200ms', long.every((d) => d <= 200), JSON.stringify(long.map(Math.round)));
      check('4x CPU idle: main-thread busy < 25%', busy < 0.25, (busy * 100).toFixed(1) + '%');
      await ctx.close();
    }

    // ---------- SEO and content ----------
    {
      const html = Object.fromEntries(
        ['index.html', 'projects/lloyds-london-market/index.html', 'projects/networking-platform/index.html', '404.html'].map((f) => [f, readFileSync(join(root, 'dist', f), 'utf8')]),
      );
      for (const [f, h] of Object.entries(html)) {
        check(`canonical+og:image+JSON-LD ${f}`, /rel="canonical"/.test(h) && /og:image" content="https:\/\//.test(h) && (f === '404.html' || /application\/ld\+json/.test(h)));
      }
      check('404 noindex', /noindex/.test(html['404.html']));
      const sm = readFileSync(join(root, 'dist', 'sitemap-0.xml'), 'utf8');
      check('sitemap has 3 URLs, no 404', (sm.match(/<loc>/g) || []).length === 3 && !/404/.test(sm));
      check('robots references sitemap', /sitemap-index\.xml/.test(readFileSync(join(root, 'dist', 'robots.txt'), 'utf8')));
      const textFiles = [...walk(join(root, 'src')), ...walk(join(root, 'dist')), ...walk(join(root, 'public'))].filter((f) => /\.(astro|ts|css|html|xml|txt|json|webmanifest|mjs|js)$/.test(f));
      const bad = textFiles.filter((f) => /github\.com|DXC\.LM\.SDK|Lorem/i.test(readFileSync(f, 'utf8')));
      check('no github.com / DXC.LM.SDK / Lorem', bad.length === 0, bad.join(', '));

      const decode = (s) =>
        s
          .replace(/<script[\s\S]*?<\/script>/g, ' ')
          .replace(/<style[\s\S]*?<\/style>/g, ' ')
          .replace(/<[^>]+>/g, ' ')
          .replace(/&#39;|&#x27;/g, "'")
          .replace(/&amp;/g, '&')
          .replace(/&rsquo;/g, '\u2019')
          .replace(/&ndash;/g, '\u2013')
          .replace(/&copy;/g, '\u00a9')
          .replace(/&quot;/g, '"')
          .replace(/\s+/g, ' ');
      const home = decode(html['index.html']);
      const need = [
        ...sentences(profile.summary),
        profile.intro,
        profile.background,
        ...profile.strengths,
        ...experience.flatMap((e) => [e.role, e.company, e.start, e.end, ...e.groups.flatMap((g) => [g.title, ...g.points]), ...e.environment]),
        ...skills.flatMap((s) => [s.title, ...s.items]),
        ...leadership.flatMap((l) => [l.title, l.text]),
        ...education.flatMap((e) => [e.title, e.institution, e.detail ?? '', e.period]),
        ...languages.flatMap((l) => [l.name, l.level]),
        'shaimaaakhattab@gmail.com',
        '+20 115 308 7285',
        'LinkedIn',
      ].filter(Boolean);
      const missing = need.filter((s) => !home.includes(s));
      check(`all CV strings present on home (${need.length})`, missing.length === 0, missing.slice(0, 5).join(' || '));
      for (const p of projects) {
        const t = decode(html[`projects/${p.slug}/index.html`]);
        const pn = [p.title, p.role, p.context, p.architectureNote, p.diagramLabel, ...p.scope, ...p.technologies, ...p.contribution, p.confidentialityNote ?? ''].filter(Boolean);
        const miss = pn.filter((s) => !t.includes(s));
        check(`case study strings present ${p.slug}`, miss.length === 0, miss.slice(0, 3).join(' || '));
      }
      check('Lloyd\u2019s confidentiality note visible', decode(html['projects/lloyds-london-market/index.html']).includes(projects[0].confidentialityNote));
      // Digit sequences in visible text must come from data
      const allowSrc = readFileSync(join(root, 'src', 'data', 'profile.ts'), 'utf8') + readFileSync(join(root, 'src', 'data', 'experience.ts'), 'utf8') + readFileSync(join(root, 'src', 'data', 'education.ts'), 'utf8') + readFileSync(join(root, 'src', 'data', 'projects.ts'), 'utf8') + readFileSync(join(root, 'src', 'data', 'skills.ts'), 'utf8') + readFileSync(join(root, 'src', 'data', 'leadership.ts'), 'utf8') + readFileSync(join(root, 'src', 'config', 'site.ts'), 'utf8');
      const year = new Date().getFullYear();
      const okNums = new Set([...(allowSrc.match(/\d+/g) || []), '01', '02', '03', '04', '05', '06', '07', '08', '404', String(year)]);
      for (let y = 2019; y <= year; y++) okNums.add(String(y));
      // "N points" counts are computed from the data.
      experience.forEach((e) => e.groups.forEach((g) => okNums.add(String(g.points.length))));
      const allText = Object.values(html).map(decode).join(' ');
      const strange = [...new Set((allText.match(/\d+/g) || []).filter((n) => !okNums.has(n) && !okNums.has(String(Number(n)))))];
      check('every number in built text comes from data', strange.length === 0, strange.join(', '));
    }
  }
  await browser.close();
} catch (e) {
  failures++;
  console.log('ERROR', e);
} finally {
  server?.kill();
}
console.log(`passed ${passes}, failed ${failures}`);
console.log(failures === 0 ? 'QA ALL PASS' : `QA FAILURES: ${failures}`);
process.exit(failures === 0 ? 0 : 1);
