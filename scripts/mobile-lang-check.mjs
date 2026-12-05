// Mobile header language-switcher check.
// Usage: node scripts/mobile-lang-check.mjs                  full mobile check on this worktree's build (needs `npm run build`)
//        node scripts/mobile-lang-check.mjs desktop <label> [dir]   record desktop header metrics + screenshots of a build in <dir>
//        node scripts/mobile-lang-check.mjs compare <labelA> <labelB>  compare two desktop records
// Evidence goes to REVIEW_DIR (default <main>/.review/mobile-lang). Preview runs on 4340. Exits 1 on any failure.
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launchChromium, open, settle } from './_lib.mjs';

const here = join(dirname(fileURLToPath(import.meta.url)), '..');
const evid = process.env.REVIEW_DIR || join(here, '..', '..', '.review', 'mobile-lang');
const logs = join(evid, 'logs');
const shots = join(evid, 'screenshots');
mkdirSync(logs, { recursive: true });
mkdirSync(shots, { recursive: true });
const PORT = 4340;
const mode = process.argv[2] || 'full';
let failures = 0;
const lines = [];
const out = (s) => {
  lines.push(s);
  console.log(s);
};
const fail = (m) => {
  failures++;
  out('  FAIL ' + m);
};

const pagesAll = [
  { url: '/', lang: 'en' },
  { url: '/projects/lloyds-london-market/', lang: 'en' },
  { url: '/projects/networking-platform/', lang: 'en' },
  { url: '/projects/core-audit/', lang: 'en' },
  { url: '/ar/', lang: 'ar' },
  { url: '/ar/projects/lloyds-london-market/', lang: 'ar' },
  { url: '/ar/projects/networking-platform/', lang: 'ar' },
  { url: '/ar/projects/core-audit/', lang: 'ar' },
];
const otherUrl = (p) => (p.lang === 'en' ? (p.url === '/' ? '/ar/' : '/ar' + p.url) : p.url === '/ar/' ? '/' : p.url.replace(/^\/ar/, ''));

async function startServer(dir) {
  const run = () => spawn(process.execPath, [join(here, 'node_modules', 'astro', 'bin', 'astro.mjs'), 'preview', '--port', String(PORT)], { cwd: dir, stdio: 'ignore' });
  let child = run();
  for (let i = 0; i < 120; i++) {
    // Port still held by an older server: our child exits at once, so respawn rather than trust the old one.
    if (child.exitCode !== null) {
      await new Promise((r) => setTimeout(r, 500));
      child = run();
      continue;
    }
    try {
      const r = await fetch(`http://localhost:${PORT}/`);
      if (r.ok) {
        await new Promise((r) => setTimeout(r, 1500));
        if (child.exitCode === null) return child;
        continue;
      }
    } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }
  child.kill();
  throw new Error('preview did not start');
}

const measure = () => {
  const q = (s) => document.querySelector(s);
  const vis = (e) => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';
  const r = (e) => {
    if (!vis(e)) return null;
    const b = e.getBoundingClientRect();
    return { x: +b.x.toFixed(2), y: +b.y.toFixed(2), w: +b.width.toFixed(2), h: +b.height.toFixed(2), cx: +(b.x + b.width / 2).toFixed(2), cy: +(b.y + b.height / 2).toFixed(2), right: +b.right.toFixed(2), bottom: +b.bottom.toFixed(2) };
  };
  const de = document.documentElement;
  const m = q('.bar-lang-m a');
  const d = q('.bar-lang a');
  const name = q('.brand-name');
  const nameCs = name && getComputedStyle(name);
  const lh = nameCs ? parseFloat(nameCs.lineHeight) || parseFloat(nameCs.fontSize) * 1.5 : 0;
  const cs = (e, props) => (e ? Object.fromEntries(props.map((p) => [p, getComputedStyle(e)[p]])) : null);
  return {
    vw: de.clientWidth,
    scrollWidth: de.scrollWidth,
    headerH: r(q('[data-site-header]'))?.h,
    brand: r(q('.brand')),
    name: r(name),
    nameText: name?.textContent?.trim(),
    nameWraps: name ? name.getBoundingClientRect().height > lh * 1.4 : null,
    nameClipped: name ? name.scrollWidth > name.clientWidth + 1 : null,
    mlang: r(m),
    dlang: r(d),
    hire: r(q('.site-header .hire')),
    theme: r(q('.theme-toggle')),
    menu: r(q('.menu-btn')),
    m: m && { href: new URL(m.href).pathname, hreflang: m.hreflang, aria: m.getAttribute('aria-label'), text: m.textContent.trim(), spanLang: m.querySelector('span')?.lang, dataLang: m.dataset.langSwitch, dir: getComputedStyle(m.querySelector('span')).direction },
    ids: [...document.querySelectorAll('[id]')].map((e) => e.id).filter((id, i, a) => a.indexOf(id) !== i),
    mCs: cs(m, ['fontSize', 'fontWeight', 'borderTopWidth', 'borderRadius', 'color', 'fontFamily']),
    menuCs: cs(q('.menu-btn'), ['borderTopWidth', 'borderRadius', 'color']),
    dCs: cs(d, ['display', 'fontSize', 'fontWeight', 'fontFamily', 'minWidth', 'minHeight', 'paddingLeft', 'paddingRight', 'borderTopWidth', 'borderRadius', 'color', 'backgroundColor', 'lineHeight']),
    brandCs: cs(q('.brand'), ['fontSize', 'fontWeight', 'gap']),
    actionsCs: cs(q('.actions'), ['gap', 'display']),
    dom: [...document.querySelectorAll('[data-lang-switch]')].map((e) => e.closest('[class]')?.className),
  };
};

// Close the browser (bounded: a hung close must not keep the process alive) and always stop our preview.
async function closeAll(browser, server) {
  await Promise.race([browser.close().catch(() => {}), new Promise((r) => setTimeout(r, 15000))]);
  server.kill();
}

const hit = (a, b) => a && b && a.x < b.right - 0.01 && b.x < a.right - 0.01 && a.y < b.bottom - 0.01 && b.y < a.bottom - 0.01;

async function fullMode() {
  const server = await startServer(here);
  const browser = await launchChromium(chromium);
  const widths = [320, 375, 390, 430, 1100, 1440];
  const rows = [];
  try {
    for (const p of pagesAll) {
      for (const w of widths) {
        const { ctx, page, errors } = await open(browser, p.url, { w, h: 844 });
        const x = await page.evaluate(measure);
        const tag = `${p.url} @${w}`;
        const mobile = w < 1100;
        rows.push({ url: p.url, w, ...x });
        if (x.scrollWidth > x.vw) fail(`${tag} horizontal overflow ${x.scrollWidth}>${x.vw}`);
        if (errors.length) fail(`${tag} console errors ${errors.join('|')}`);
        if (x.ids.length) fail(`${tag} duplicate ids ${x.ids}`);
        if (!x.nameText || x.nameWraps || x.nameClipped) fail(`${tag} brand name hidden/wrapped/clipped`);
        if (mobile) {
          if (!x.mlang) fail(`${tag} mobile lang button not visible`);
          if (x.dlang) fail(`${tag} desktop switcher visible below 1100`);
          if (x.hire) fail(`${tag} hire visible below 1100`);
          const parts = { brand: x.brand, lang: x.mlang, theme: x.theme, menu: x.menu };
          const ks = Object.keys(parts);
          for (let i = 0; i < ks.length; i++) {
            if (!parts[ks[i]]) fail(`${tag} ${ks[i]} missing`);
            for (let j = i + 1; j < ks.length; j++) if (hit(parts[ks[i]], parts[ks[j]])) fail(`${tag} ${ks[i]} overlaps ${ks[j]}`);
          }
          if (x.mlang && x.menu) {
            if (Math.abs(x.mlang.cy - x.menu.cy) > 1) fail(`${tag} lang/menu centreY differ ${x.mlang.cy} ${x.menu.cy}`);
            if (Math.abs(x.mlang.h - x.menu.h) > 0.5) fail(`${tag} lang/menu height differ ${x.mlang.h} ${x.menu.h}`);
            if (x.mlang.w < 44 || x.mlang.h < 44) fail(`${tag} lang tap target ${x.mlang.w}x${x.mlang.h}`);
            if (x.menu.w < 44 || x.menu.h < 44) fail(`${tag} menu tap target`);
          }
          for (const k of ['brand', 'mlang', 'theme', 'menu']) {
            const b = x[k];
            if (b && (b.x < -0.5 || b.right > x.vw + 0.5)) fail(`${tag} ${k} outside viewport`);
          }
          const cys = [x.brand, x.mlang, x.theme, x.menu].filter(Boolean).map((b) => b.cy);
          if (Math.max(...cys) - Math.min(...cys) > 1) fail(`${tag} header not on one line`);
          if (x.headerH > 73) fail(`${tag} header height ${x.headerH}`);
        } else {
          if (x.mlang) fail(`${tag} mobile lang button visible at >=1100`);
          if (!x.dlang) fail(`${tag} desktop switcher missing at >=1100`);
        }
        const t = p.lang === 'en' ? { text: 'AR', hl: 'ar', aria: 'Switch to Arabic', dl: 'ar' } : { text: 'EN', hl: 'en', dl: 'en' };
        if (!x.m) fail(`${tag} no mobile link in DOM`);
        else {
          if (x.m.href !== otherUrl(p)) fail(`${tag} href ${x.m.href} != ${otherUrl(p)}`);
          if (x.m.text !== t.text) fail(`${tag} text ${x.m.text}`);
          if (x.m.hreflang !== t.hl || x.m.spanLang !== t.hl || x.m.dataLang !== t.dl) fail(`${tag} hreflang/lang ${JSON.stringify(x.m)}`);
          if (t.aria && x.m.aria !== t.aria) fail(`${tag} aria ${x.m.aria}`);
          if (!x.m.aria) fail(`${tag} aria missing`);
          if (p.lang === 'ar' && x.m.dir !== 'ltr') fail(`${tag} EN not LTR (${x.m.dir})`);
        }
        await ctx.close();
      }
    }

    // Click-through at 390: lands on the equivalent page, stores the choice.
    for (const p of pagesAll) {
      const { ctx, page } = await open(browser, p.url, { w: 390, h: 844 });
      await Promise.all([page.waitForURL((u) => new URL(u).pathname === otherUrl(p), { timeout: 8000 }).catch(() => {}), page.locator('.bar-lang-m a').click()]);
      const path = new URL(page.url()).pathname;
      const stored = await page.evaluate(() => localStorage.getItem('lang'));
      const want = p.lang === 'en' ? 'ar' : 'en';
      if (path !== otherUrl(p)) fail(`click ${p.url} landed on ${path}, wanted ${otherUrl(p)}`);
      if (stored !== want) fail(`click ${p.url} stored lang ${stored}`);
      out(`click ${p.url} -> ${path} lang=${stored}`);
      await ctx.close();
    }

    // Keyboard test at 320 and 390, EN + AR home: Tab order, focus ring.
    for (const w of [320, 390]) {
      for (const url of ['/', '/ar/']) {
        const { ctx, page } = await open(browser, url, { w, h: 844 });
        const seq = [];
        for (let i = 0; i < 6; i++) {
          await page.keyboard.press('Tab');
          const d = await page.evaluate(() => {
            const e = document.activeElement;
            const cs = getComputedStyle(e);
            return {
              what: e.matches('.skip-link') ? 'skip' : e.closest('.brand') ? 'brand' : e.closest('.bar-lang-m') ? 'LANG-mobile' : e.closest('.bar-lang') ? 'lang-desktop' : e.matches('.theme-toggle') ? 'theme' : e.matches('.menu-btn') ? 'menu' : (e.tagName + '.' + e.className).slice(0, 30),
              outline: cs.outlineStyle + ' ' + cs.outlineWidth,
              fv: e.matches(':focus-visible'),
            };
          });
          seq.push(d);
        }
        const order = seq.map((s) => s.what).join(' > ');
        out(`tab order ${url} @${w}: ${order}`);
        const exp = ['skip', 'brand', 'LANG-mobile', 'theme', 'menu'];
        const got = seq.slice(0, 5).map((s) => s.what);
        if (got.join() !== exp.join()) fail(`tab order ${url} @${w}: ${order}`);
        const lg = seq.find((s) => s.what === 'LANG-mobile');
        if (!lg || !lg.fv || /none/.test(lg.outline) || /^\S+ 0px/.test(lg.outline)) fail(`focus ring ${url} @${w}: ${JSON.stringify(lg)}`);
        if (w === 390) {
          await page.keyboard.press('Shift+Tab');
          await page.keyboard.press('Shift+Tab');
          await page.keyboard.press('Shift+Tab');
          await page.keyboard.press('Shift+Tab');
          await page.keyboard.press('Tab');
          await page.keyboard.press('Tab');
          await settle(page).catch(() => {});
          await page.locator('.bar-lang-m a').focus();
          await page.keyboard.press('Shift+Tab');
          await page.keyboard.press('Tab');
          await page.screenshot({ path: join(shots, `focus-lang-${url === '/' ? 'en' : 'ar'}-390.png`), clip: { x: 0, y: 0, width: 390, height: 80 } });
        }
        // Menu panel keeps its own switcher + Hire me; Enter on the mobile lang link navigates.
        await ctx.close();
      }
    }
    // Menu panel unchanged at 390.
    {
      const { ctx, page } = await open(browser, '/', { w: 390, h: 844 });
      await page.locator('.menu-btn').click();
      const ok = await page.evaluate(() => ({ sw: !!document.querySelector('.panel-lang [data-lang-switch]')?.getClientRects().length, hire: !!document.querySelector('.panel-hire a')?.getClientRects().length }));
      out('menu panel ' + JSON.stringify(ok));
      if (!ok.sw || !ok.hire) fail('menu panel switcher/hire missing');
      await ctx.close();
    }

    // Screenshots.
    for (const theme of ['light', 'dark']) {
      for (const w of [320, 375, 390, 430]) {
        for (const [url, k] of [['/', 'en'], ['/ar/', 'ar']]) {
          const { ctx, page } = await open(browser, url, { w, h: 844, theme });
          await settle(page);
          await page.screenshot({ path: join(shots, `header-${k}-${w}-${theme}.png`), clip: { x: 0, y: 0, width: w, height: 90 } });
          await ctx.close();
        }
      }
    }
    for (const [url, k] of [['/projects/core-audit/', 'en'], ['/ar/projects/core-audit/', 'ar']]) {
      const { ctx, page } = await open(browser, url, { w: 390, h: 844 });
      await settle(page);
      await page.screenshot({ path: join(shots, `case-${k}-390.png`) });
      await ctx.close();
    }
  } finally {
    await closeAll(browser, server);
  }
  // Measured layout table.
  out('\nMEASURED LAYOUT (px): brand = brand link (monogram+name), name = text only, lang/theme/menu = WxH, cy = centre Y, headerH');
  for (const r of rows.filter((r) => r.w < 1100)) {
    const f = (b) => (b ? `${b.w}x${b.h}@x${b.x}` : '-');
    out(`${r.url} w=${r.w}: brand ${f(r.brand)} name ${r.name?.w} lang ${f(r.mlang)} theme ${f(r.theme)} menu ${f(r.menu)} cy(lang/theme/menu/brand)=${r.mlang?.cy}/${r.theme?.cy}/${r.menu?.cy}/${r.brand?.cy} headerH=${r.headerH} gap(brand->first action)=${(Math.min(r.mlang?.x ?? 9999, r.menu?.x ?? 9999, r.theme?.x ?? 9999) - r.brand?.right).toFixed(1)}`);
  }
  writeFileSync(join(logs, 'mobile-lang-rows.json'), JSON.stringify(rows, null, 1));
}

async function desktopMode() {
  const label = process.argv[3];
  const dir = process.argv[4] || here;
  const server = await startServer(dir);
  const browser = await launchChromium(chromium);
  const rec = {};
  try {
    for (const [url, k] of [['/', 'en'], ['/ar/', 'ar']]) {
      for (const w of [1100, 1440]) {
        const { ctx, page } = await open(browser, url, { w, h: 900 });
        const x = await page.evaluate(measure);
        rec[`${k}@${w}`] = { dlang: x.dlang, brand: x.brand, hire: x.hire, theme: x.theme, headerH: x.headerH, dCs: x.dCs, brandCs: x.brandCs, mlangVisible: !!x.mlang, menuVisible: !!x.menu };
        if (w === 1440) {
          await settle(page);
          await page.screenshot({ path: join(shots, `desktop-${k}-1440-${label}.png`), clip: { x: 0, y: 0, width: 1440, height: 90 } });
        }
        await ctx.close();
      }
    }
  } finally {
    await closeAll(browser, server);
  }
  writeFileSync(join(logs, `desktop-${label}.json`), JSON.stringify(rec, null, 1));
  out(`desktop record ${label} written`);
}

function compareMode() {
  const a = JSON.parse(readFileSync(join(logs, `desktop-${process.argv[3]}.json`), 'utf8'));
  const b = JSON.parse(readFileSync(join(logs, `desktop-${process.argv[4]}.json`), 'utf8'));
  for (const k of Object.keys(a)) {
    const sa = JSON.stringify(a[k]);
    const sb = JSON.stringify(b[k]);
    if (sa !== sb) fail(`desktop ${k} differs\n A ${sa}\n B ${sb}`);
    else out(`desktop ${k} identical (switcher bbox ${JSON.stringify(a[k].dlang)})`);
  }
}

try {
  if (mode === 'desktop') await desktopMode();
  else if (mode === 'compare') compareMode();
  else await fullMode();
} catch (e) {
  failures++;
  out('ERROR ' + (e.stack || e));
}
out(`\n${mode}: ${failures ? failures + ' FAILURES' : 'ALL PASS'}`);
writeFileSync(join(logs, `mobile-lang-${mode}.log`), lines.join('\n'));
process.exit(failures ? 1 : 0);
