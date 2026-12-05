// Visual and accessibility QA for the "Trace" redesign.
// Starts `astro preview` on 4340 (unless BASE_URL is set), runs every check, prints PASS/FAIL and stops the preview.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';
import { chromium } from 'playwright';
import { buildDiagramText } from '../src/utils/trace.ts';
import { formatMonth, formatEnd } from '../src/i18n/format.ts';
import { projects } from '../src/data/projects.ts';
import { profile } from '../src/data/profile.ts';
import { experience } from '../src/data/experience.ts';
import { skills } from '../src/data/skills.ts';
import { leadership } from '../src/data/leadership.ts';
import { education, languages } from '../src/data/education.ts';
import { profile as arProfile } from '../src/data/ar/profile.ts';
import { experience as arExperience } from '../src/data/ar/experience.ts';
import { projects as arProjects } from '../src/data/ar/projects.ts';
import { skills as arSkills } from '../src/data/ar/skills.ts';
import { leadership as arLeadership } from '../src/data/ar/leadership.ts';
import { education as arEducation, languages as arLanguages } from '../src/data/ar/education.ts';
import { pages, viewports, root, base, startPreview, waitUp, open as libOpen, launchChromium, reviewDir } from './_lib.mjs';

const shots = reviewDir('screenshots');
const content = {
  en: { profile, experience, projects, skills, leadership, education, languages },
  ar: { profile: arProfile, experience: arExperience, projects: arProjects, skills: arSkills, leadership: arLeadership, education: arEducation, languages: arLanguages },
};
const homes = pages.filter((p) => p.kind === 'home');
const cases = pages.filter((p) => p.kind === 'case');
const htmlFile = (p) => (p.kind === '404' ? (p.lang === 'ar' ? 'ar/404.html' : '404.html') : join(p.lang === 'ar' ? 'ar' : '', p.url.replace(/^\/(ar\/)?/, ''), 'index.html'));

// Wait until the page stops scrolling (hash jumps can be smooth-scrolled), then give the scrollspy a moment.
async function settleScroll(page) {
  let last = -1;
  for (let i = 0; i < 30; i++) {
    const y = await page.evaluate(() => Math.round(window.scrollY));
    if (y === last) break;
    last = y;
    await page.waitForTimeout(300);
  }
  await page.waitForTimeout(600);
}

const server = startPreview();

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
  const browser = await launchChromium(chromium);
  const open = (url, opts = {}) => libOpen(browser, url, opts);

  {
    // ---------- Overflow, console, failed requests ----------
    for (const p of pages) {
      for (const w of [...new Set([...viewports, 1024])].sort((a, b) => a - b)) {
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
      check('no whatsapp / wa.me link or phone-as-WhatsApp', ![...hrefs].some((h) => /whatsapp|wa\.me/i.test(h)));
      const cv = await fetch(base + '/cv/Shaimaa-Adel-CV.pdf');
      check('CV link 200', cv.status === 200, String(cv.status));
      // The stored hash lives in the main checkout's git-ignored .review/logs, which a worktree does not have.
      // Resolve it from CV_SHA_FILE, the checkout next to this worktree, or fall back to the committed PDF in HEAD.
      const shaCandidates = [process.env.CV_SHA_FILE, join(root, '.review', 'logs', 'cv-sha256.txt'), join(root, '..', '..', '.review', 'logs', 'cv-sha256.txt')].filter(Boolean);
      const shaFile = shaCandidates.find((f) => existsSync(f));
      let want;
      if (shaFile) want = readFileSync(shaFile, 'utf8').trim().toUpperCase();
      else {
        const r = spawnSync('git', ['-C', root, 'show', 'HEAD:public/cv/Shaimaa-Adel-CV.pdf'], { maxBuffer: 64 * 1024 * 1024 });
        want = r.status === 0 ? createHash('sha256').update(r.stdout).digest('hex').toUpperCase() : 'unavailable';
      }
      const got = createHash('sha256').update(readFileSync(join(root, 'dist', 'cv', 'Shaimaa-Adel-CV.pdf'))).digest('hex').toUpperCase();
      check(`CV bytes unchanged (sha256, reference: ${shaFile ? 'file' : 'git HEAD'})`, got === want, got);
      await ctx.close();
    }

    // ---------- Keyboard ----------
    for (const hp of homes) {
      const L = hp.lang;
      const { ctx, page } = await open(hp.url, { w: 1440 });
      const seq = [];
      const kinds = [];
      let allVisible = true;
      let switchRing = false;
      for (let i = 0; i < 25; i++) {
        await page.keyboard.press('Tab');
        const info = await page.evaluate(() => {
          const a = document.activeElement;
          // Stretched project links draw their focus ring on the whole row (:focus-within).
          const ringEl = a.classList.contains('stretch') ? a.closest('article') : a;
          const cs = getComputedStyle(ringEl);
          const visible = (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0) || cs.boxShadow !== 'none';
          const kind = a.matches('.skip-link') ? 'skip' : a.matches('.header .hire, .site-header .hire') ? 'hire' : a.matches('[data-lang-switch]') ? 'switcher' : a.matches('.brand') ? 'brand' : a.matches('.primary a') ? 'nav' : 'other';
          return { kind, t: (a.tagName + ' ' + (a.getAttribute('aria-label') || a.textContent || '').trim().slice(0, 26)).replace(/\s+/g, ' '), visible };
        });
        seq.push(info.t);
        kinds.push(info.kind);
        if (info.kind === 'switcher') switchRing = info.visible;
        if (!info.visible) {
          allVisible = false;
          console.log('  no visible focus on', info.t);
        }
      }
      console.log(`tab order [${L}]:`, JSON.stringify(seq));
      check(`[${L}] first Tab is skip link`, kinds[0] === 'skip', seq[0]);
      check(`[${L}] focus visible on first 25 stops`, allVisible);
      check(`[${L}] desktop Tab order: Hire me, then the language switcher`, kinds.includes('hire') && kinds.includes('switcher') && kinds.indexOf('hire') < kinds.indexOf('switcher'), kinds.join(','));
      check(`[${L}] language switcher shows a focus ring`, switchRing);
      const rowStops = await page.$$eval('#projects article', (rows) => rows.map((r) => r.querySelectorAll('a,button,[tabindex]').length));
      check(`[${L}] one tab stop per project row`, rowStops.every((n) => n === 1), JSON.stringify(rowStops));
      const spineFocusable = await page.$$eval('[data-spine],[data-spine-node]', (els) => els.some((e) => e.tabIndex >= 0));
      check(`[${L}] spine not focusable`, !spineFocusable);
      await ctx.close();
    }
    for (const hp of homes) {
      const L = hp.lang;
      const { ctx, page } = await open(hp.url, { w: 390, h: 844 });
      // Mobile header bar: skip link, brand, compact AR/EN switcher, theme, menu; the switcher shows a focus ring.
      const mob = [];
      let mobRing = false;
      for (let i = 0; i < 5; i++) {
        await page.keyboard.press('Tab');
        const s = await page.evaluate(() => {
          const a = document.activeElement;
          const cs = getComputedStyle(a);
          const kind = a.matches('.skip-link') ? 'skip' : a.matches('.brand') ? 'brand' : a.closest('.bar-lang-m') ? 'switcher' : a.matches('[data-theme-toggle]') ? 'theme' : a.matches('[data-menu-btn]') ? 'menu' : 'other';
          return { kind, ring: cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0 };
        });
        mob.push(s.kind);
        if (s.kind === 'switcher') mobRing = s.ring;
      }
      check(`[${L}] mobile Tab order: skip, brand, AR/EN switcher, theme, menu`, mob.join() === 'skip,brand,switcher,theme,menu', mob.join(','));
      check(`[${L}] mobile AR/EN switcher shows a focus ring`, mobRing);
      await page.evaluate(() => document.activeElement?.blur?.());
      const btn = page.locator('[data-menu-btn]');
      await btn.focus();
      await page.keyboard.press('Enter');
      const opened = await btn.getAttribute('aria-expanded');
      const firstFocus = await page.evaluate(() => document.activeElement?.textContent?.trim());
      const menu = await page.evaluate(() => {
        const panel = document.querySelector('[data-menu-panel]');
        const vis = (e) => !!e && e.getClientRects().length > 0;
        return { hire: vis(panel.querySelector('.panel-hire a')), sw: vis(panel.querySelector('.panel-lang [data-lang-switch]')) };
      });
      await page.keyboard.press('Escape');
      const closed = await btn.getAttribute('aria-expanded');
      const back = await page.evaluate(() => document.activeElement?.hasAttribute('data-menu-btn'));
      check(`[${L}] mobile menu opens by keyboard`, opened === 'true', firstFocus);
      check(`[${L}] mobile menu contains Hire me and the language switcher`, menu.hire && menu.sw, JSON.stringify(menu));
      check(`[${L}] Escape closes menu and returns focus`, closed === 'false' && back);
      const strip = await page.$eval('#leadership .scroller', (e) => e.tabIndex);
      check(`[${L}] leadership strip reachable`, strip === 0);
      await ctx.close();
    }

    // ---------- Reduced motion ----------
    const packetPos = (page) =>
      page.$$eval('svg[data-animated] .dg-packet', (cs) => cs.filter((c) => c.getBoundingClientRect().width > 0).map((c) => {
        const r = c.getBoundingClientRect();
        return `${r.x.toFixed(1)},${r.y.toFixed(1)}`;
      }));
    for (const hp of homes) {
      const L = hp.lang;
      const { ctx, page } = await open(hp.url, { w: 1440, reducedMotion: 'reduce' });
      await page.waitForTimeout(500);
      const anims = await page.evaluate(() => document.getAnimations().length);
      const a = await packetPos(page);
      await page.waitForTimeout(1000);
      const b = await packetPos(page);
      const op = await page.$$eval('.reveal', (els) => els.every((e) => getComputedStyle(e).opacity === '1'));
      check(`[${L}] reduced motion: no CSS animations`, anims === 0, String(anims));
      check(`[${L}] reduced motion: packets static`, a.join() === b.join() && a.length > 0, `${a.length} packets`);
      check(`[${L}] reduced motion: reveals visible`, op);
      await ctx.close();
      // Normal motion: the animations still run now that the pause/play control is gone.
      const n = await open(hp.url, { w: 1440 });
      await n.page.waitForTimeout(800);
      const a2 = await packetPos(n.page);
      await n.page.waitForTimeout(1000);
      const b2 = await packetPos(n.page);
      check(`[${L}] normal motion: hero packets move over 1s`, a2.length > 0 && a2.join() !== b2.join(), `${a2.length} packets`);
      // WCAG 2.2.2: nothing loops. Every CSS animation is finite and ends within 5 s of its start.
      const timing = await n.page.evaluate(() => document.getAnimations().filter((a) => a.animationName).map((a) => {
        const t = a.effect.getComputedTiming();
        return { n: a.animationName, end: t.endTime };
      }));
      const bad = timing.filter((x) => !Number.isFinite(x.end) || x.end > 5000);
      check(`[${L}] no looping animation, every animation ends within 5 s`, timing.length > 0 && bad.length === 0, bad.map((x) => `${x.n}:${x.end}`).join(' ') || `${timing.length} animations`);
      await n.page.waitForTimeout(6000);
      const still = await n.page.evaluate(() => document.getAnimations().filter((a) => a.animationName && a.playState === 'running' && !a.effect.target.closest('svg.is-paused')).length);
      check(`[${L}] diagram motion has settled after 6 s`, still === 0, String(still));
      await n.ctx.close();
    }

    // ---------- JS disabled / blocked ----------
    for (const hp of homes) {
      const L = hp.lang;
      const { ctx, page } = await open(hp.url, { w: 1440, javaScriptEnabled: false });
      const op = await page.$$eval('.reveal', (els) => els.every((e) => getComputedStyle(e).opacity === '1'));
      check(`[${L}] JS disabled: content visible`, op);
      await page.screenshot({ path: join(shots, `${hp.key}-1440-nojs.png`) });
      await ctx.close();
      const c2 = await browser.newContext({ viewport: { width: 320, height: 700 } });
      const p2 = await c2.newPage();
      await p2.route('**/*.js', (r) => r.abort());
      await p2.goto(base + hp.url, { waitUntil: 'load' });
      const res = await p2.evaluate(() => {
        const op = [...document.querySelectorAll('.reveal')].every((e) => getComputedStyle(e).opacity === '1');
        const nav = document.querySelector('#mobile-menu')?.getBoundingClientRect();
        const kick = document.querySelector('.kicker')?.getBoundingClientRect();
        return { op, overlap: nav && kick ? nav.bottom > kick.top && nav.top < kick.bottom : false };
      });
      check(`[${L}] JS blocked: content visible`, res.op);
      check(`[${L}] JS blocked @320: nav does not overlap hero kicker`, !res.overlap);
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
            // Arabic captions and labels are authored text in src/i18n/ui.ts and src/data/ar; only the Latin tokens are allow-listed.
            const bad = r.words.filter((x) => x && !allow.has(x) && !/^\d{4}$/.test(x) && x !== '?' && !(p.lang === 'ar' && /[\u0600-\u06FF]/.test(x)));
            check(`diagram text allow-list ${p.url}`, bad.length === 0, bad.join(', '));
            check(`unique ids ${p.url}`, r.dup.length === 0, r.dup.join(', '));
          }
          check(`SVG text >= 11px ${p.url} @${w}`, r.small.length === 0, JSON.stringify(r.small.slice(0, 4)));
          await ctx.close();
        }
      }
    }

    // ---------- Layout ----------
    for (const hp of homes) {
     const L = hp.lang;
     const rtl = L === 'ar';
     for (const w of [1024, 1440, 1920]) {
      const { ctx, page } = await open(hp.url, { w, h: 900 });
      await page.waitForTimeout(300);
      // Direction aware: the spine sits at the inline-start edge, so measure from the right edge in RTL.
      const gap = await page.evaluate((rtl) => {
        const s = document.querySelector('[data-spine]').getBoundingClientRect();
        const h = document.querySelector('#about h2').getBoundingClientRect();
        return rtl ? s.right - h.right : h.left - s.left;
      }, rtl);
      check(`[${L}] spine gap to About heading @${w}`, Math.abs(gap - 32) <= 1.5, gap.toFixed(1));
      if (w === 1440) {
        const hs = await page.$$eval('#experience details[open]', (d) => d.map((x) => Math.round(x.getBoundingClientRect().height)));
        check(`[${L}] default-open DXC groups <= 520px`, hs.every((h) => h <= 520), JSON.stringify(hs));
        const lit = [];
        for (const f of [0, 0.25, 0.5, 0.75, 1]) {
          await page.evaluate((f) => window.scrollTo(0, f * (document.body.scrollHeight - innerHeight)), f);
          await page.waitForTimeout(150);
          lit.push(await page.$$eval('[data-spine-node]', (n) => n.filter((x) => x.classList.contains('is-lit')).length));
        }
        check(`[${L}] spine lights nodes progressively`, lit.every((v, i) => i === 0 || v >= lit[i - 1]) && lit[4] === 5, JSON.stringify(lit));
        const fold = await page.evaluate(() => {
          window.scrollTo(0, 0);
          const vis = (s) => {
            const r = document.querySelector(s)?.getBoundingClientRect();
            return r && r.bottom <= innerHeight && r.top >= 0;
          };
          return { h1: vis('h1'), chips: vis('.headline'), btns: vis('.hero .actions'), art: vis('.topology svg.desk') };
        });
        check(`[${L}] first viewport has name, chips, buttons, topology`, Object.values(fold).every(Boolean), JSON.stringify(fold));
        // The hero frame bleeds to the inline-end edge: right in English, left in Arabic.
        const edge = await page.evaluate(() => {
          const f = document.querySelector('.hero .frame').getBoundingClientRect();
          return { left: f.left, right: f.right, vw: document.documentElement.clientWidth };
        });
        check(`[${L}] hero frame bleeds to the ${rtl ? 'left' : 'right'} edge`, rtl ? edge.left <= 1 : edge.right >= edge.vw - 1, JSON.stringify(edge));
      }
      await ctx.close();
     }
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
          dir: document.documentElement.dir,
          toggles: document.querySelectorAll('[data-motion-toggle], .motion-toggle').length,
        };
      });
      check(`one h1 ${p.url}`, s.h1 === 1, String(s.h1));
      check(`no skipped heading levels ${p.url}`, !s.skip);
      check(`images named ${p.url}`, s.unnamed === 0, String(s.unnamed));
      check(`decorative SVG aria-hidden ${p.url}`, s.undecl === 0, String(s.undecl));
      check(`landmarks ${p.url}`, s.main === 1 && s.skipTarget);
      check(`html lang/dir match the page language ${p.url}`, s.lang === p.lang && s.dir === (p.lang === 'ar' ? 'rtl' : 'ltr'), `${s.lang}/${s.dir}`);
      check(`no motion toggle ${p.url}`, s.toggles === 0);
      await ctx.close();
    }

    // ---------- Contrast ----------
    for (const [hp, theme] of homes.flatMap((h) => ['light', 'dark'].map((t) => [h, t]))) {
      const { ctx, page } = await open(hp.url, { theme });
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
          check(`contrast [${hp.lang}] ${theme} ${k}`, false, 'element missing');
          continue;
        }
        const r = ratio(v.fg, v.bg);
        check(`contrast [${hp.lang}] ${theme} ${k} >= 4.5`, r >= 4.5, r.toFixed(2));
      }
      await ctx.close();
    }

    // ---------- Language-specific browser checks ----------
    const arPages = pages.filter((p) => p.lang === 'ar');
    for (const p of arPages) {
      for (const w of [320, 390, 1440]) {
        const { ctx, page } = await open(p.url, { w, h: 844 });
        const r = await page.evaluate(() => {
          const SKIP = 'svg, script, style, bdi, .ltr, [dir="ltr"], [lang="en"], noscript';
          const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
          const latin = [];
          const arabicMono = [];
          for (let n = walker.nextNode(); n; n = walker.nextNode()) {
            const el = n.parentElement;
            if (!el || !n.nodeValue.trim()) continue;
            if (/[\u0600-\u06FF]/.test(n.nodeValue) && /^\s*"?JetBrains Mono/i.test(getComputedStyle(el).fontFamily)) arabicMono.push(n.nodeValue.trim().slice(0, 30));
            if (el.closest(SKIP)) continue;
            // Visually hidden text is still read by screen readers, so it is scanned too.
            const m = n.nodeValue.match(/[A-Za-z][A-Za-z0-9#+./@:-]*/g);
            if (m) latin.push(...m);
          }
          const bodyText = document.body.innerText + ' ' + document.title;
          return { latin: [...new Set(latin)], arabicMono, indic: /[\u0660-\u0669\u06F0-\u06F9]/.test(bodyText), toggles: document.querySelectorAll('[data-motion-toggle]').length };
        });
        check(`[ar] Latin text isolated (bdi / .ltr / dir=ltr / lang=en) ${p.url} @${w}`, r.latin.length === 0, r.latin.slice(0, 8).join(' '));
        check(`[ar] no Arabic text in JetBrains Mono ${p.url} @${w}`, r.arabicMono.length === 0, r.arabicMono.slice(0, 4).join(' | '));
        check(`[ar] Western digits only ${p.url} @${w}`, !r.indic);
        await ctx.close();
      }
    }
    {
      const info = {};
      for (const hp of homes) {
        const { ctx, page } = await open(hp.url, { w: 1440 });
        info[hp.lang] = await page.evaluate(() => {
          const cv = [...document.querySelectorAll('a[href$="Shaimaa-Adel-CV.pdf"]')].map((a) => ({ href: a.getAttribute('href'), hreflang: a.getAttribute('hreflang'), text: a.textContent.replace(/\s+/g, ' ').trim() }));
          const mail = document.querySelector('#contact a[href^="mailto:"][href*="subject"]')?.getAttribute('href') ?? '';
          return {
            cv,
            mail,
            tel: document.querySelector('#contact a[href^="tel:"]')?.getAttribute('href'),
            linkedin: [...document.querySelectorAll('#contact a[href*="linkedin.com"]')].map((a) => a.getAttribute('href'))[0],
            address: document.querySelector('#contact a[href^="mailto:"]')?.getAttribute('href').split('?')[0],
          };
        });
        await ctx.close();
      }
      const ar = info.ar;
      check('[ar] CV links point to the English PDF, hreflang=en, labelled as English', ar.cv.length >= 2 && ar.cv.every((c) => c.href === '/cv/Shaimaa-Adel-CV.pdf' && c.hreflang === 'en' && /بالإنجليزية|الإنجليزية/.test(c.text)), JSON.stringify(ar.cv));
      check('[en] CV links point to the PDF', info.en.cv.length >= 2 && info.en.cv.every((c) => c.href === '/cv/Shaimaa-Adel-CV.pdf'));
      const subj = (m) => /[?&]subject=([^&]*)/.exec(m)?.[1] ?? '';
      check('mailto subject differs per language and is percent-encoded', subj(info.en.mail) !== '' && subj(ar.mail) !== '' && subj(info.en.mail) !== subj(ar.mail) && /^[A-Za-z0-9%._~-]+$/.test(subj(info.en.mail)) && /^[A-Za-z0-9%._~-]+$/.test(subj(ar.mail)), `${subj(info.en.mail)} | ${subj(ar.mail)}`);
      check('contact phone, email and LinkedIn identical in both languages', info.en.tel === ar.tel && info.en.address === ar.address && info.en.linkedin === ar.linkedin && !!ar.tel && !!ar.address && !!ar.linkedin, JSON.stringify([ar.tel, ar.address, ar.linkedin]));
    }

    // ---------- Language switching ----------
    {
      const cases2 = [
        { from: '/', hash: '', to: '/ar/', toHash: '' },
        { from: '/', hash: '#skills', to: '/ar/', toHash: '#skills' },
        { from: '/', hash: '#contact', to: '/ar/', toHash: '#contact' },
        { from: '/ar/', hash: '', to: '/', toHash: '' },
        { from: '/ar/', hash: '#projects', to: '/', toHash: '#projects' },
        { from: '/ar/', hash: '#experience', to: '/', toHash: '#experience' },
        ...cases.map((p) => ({ from: p.url, hash: '', to: p.lang === 'ar' ? p.url.replace(/^\/ar/, '') : `/ar${p.url}`, toHash: '' })),
      ];
      for (const c of cases2) {
        const { ctx, page } = await open(c.from + c.hash, { w: 1440, h: 900 });
        await settleScroll(page); // let the hash scroll finish and the scrollspy mark the section
        // Click like a real pointer. locator.click() first scrolls the sticky-header link "into view" itself, which
        // moves the page by about half a screen (scroll-padding-top) before the click; a real mouse never does that.
        const box = await page.locator('.bar-lang [data-lang-switch]').boundingBox();
        await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
        await page.waitForURL((u) => u.pathname !== c.from, { timeout: 8000 }).catch(() => {});
        await page.waitForLoadState('load');
        const u = new URL(page.url());
        const stored = await page.evaluate(() => localStorage.getItem('lang'));
        check(`switch ${c.from}${c.hash} -> ${c.to}${c.toHash}`, u.pathname === c.to && u.hash === c.toHash, `${u.pathname}${u.hash}`);
        check(`switch from ${c.from}${c.hash} stores the explicit choice`, stored === (c.to.startsWith('/ar') ? 'ar' : 'en'), String(stored));
        await ctx.close();
      }
      // Keyboard activation of the switcher and the mobile-menu switcher.
      {
        const { ctx, page } = await open('/#skills', { w: 1440, h: 900 });
        await settleScroll(page);
        await page.locator('.bar-lang [data-lang-switch]').focus();
        await page.keyboard.press('Enter');
        await page.waitForURL((u) => u.pathname !== '/', { timeout: 8000 }).catch(() => {});
        await page.waitForLoadState('load');
        const u = new URL(page.url());
        check('switch by keyboard (Enter) keeps the section', u.pathname === '/ar/' && u.hash === '#skills', `${u.pathname}${u.hash}`);
        await ctx.close();
      }
      for (const [from, to] of [['/ar/projects/core-audit/', '/projects/core-audit/'], ['/projects/lloyds-london-market/', '/ar/projects/lloyds-london-market/']]) {
        const { ctx, page } = await open(from, { w: 390, h: 844 });
        await page.click('[data-menu-btn]');
        await page.locator('.panel-lang [data-lang-switch]').click();
        await page.waitForURL((u) => u.pathname !== from, { timeout: 8000 }).catch(() => {});
        await page.waitForLoadState('load');
        check(`mobile-menu switch ${from} -> ${to}`, new URL(page.url()).pathname === to, new URL(page.url()).pathname);
        await ctx.close();
      }
      // No automatic redirect and no suggestion notice, even for an Arabic browser or a stored Arabic choice.
      for (const opts of [{ locale: 'ar-EG', extraHTTPHeaders: { 'Accept-Language': 'ar-EG,ar;q=0.9' } }, { storedLang: 'ar' }]) {
        const { storedLang, ...ctxOpts } = opts;
        const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...ctxOpts });
        if (storedLang) await ctx.addInitScript((l) => localStorage.setItem('lang', l), storedLang);
        const page = await ctx.newPage();
        await page.goto(base + '/', { waitUntil: 'networkidle' });
        await page.waitForTimeout(600);
        const hasNotice = await page.evaluate(() => !!document.querySelector('[data-lang-suggest], .lang-suggest, [role="dialog"], [role="alertdialog"]'));
        check(`no auto-redirect / notice on / for ${storedLang ? 'a stored Arabic choice' : 'an Arabic browser'}`, new URL(page.url()).pathname === '/' && !hasNotice, page.url());
        await ctx.close();
      }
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
      console.log(`  woff2 files in dist total ${fontTotal} B (all languages; the budget below is per page load)`);
      // Per-page font budget from the woff2 files the browser actually requested on load.
      for (const p of pages) {
        const f = await open(p.url, { w: 1440 });
        await f.page.waitForTimeout(300);
        const names = f.fonts.map((x) => x.url.split('/').pop().split('?')[0]);
        const bytes = f.fonts.reduce((a, x) => a + x.bytes, 0);
        const cairo = names.filter((n) => /cairo/i.test(n));
        const budget = p.lang === 'ar' ? 175000 : 150000;
        check(`fonts requested on ${p.url}: ${bytes} B <= ${budget}`, bytes <= budget && bytes > 0, names.join(', '));
        if (p.lang === 'ar') check(`Arabic page ${p.url} requests only cairo-arabic-var.woff2 as the Arabic font`, cairo.length === 1 && cairo[0] === 'cairo-arabic-var.woff2', cairo.join(', '));
        else check(`English page ${p.url} requests no Arabic font`, cairo.length === 0, cairo.join(', '));
        await f.ctx.close();
      }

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
      // Built HTML of all 8 content pages and both 404 documents, keyed by page key.
      const html = Object.fromEntries(pages.map((p) => [p.key, readFileSync(join(root, 'dist', htmlFile(p)), 'utf8')]));
      for (const p of pages) {
        const h = html[p.key];
        const is404 = p.kind === '404';
        // noindex 404 documents carry no structured data; every indexable page must.
        check(`canonical+og:image+JSON-LD ${p.url}`, /rel="canonical"/.test(h) && /og:image" content="https:\/\//.test(h) && (is404 || /application\/ld\+json/.test(h)));
        check(`og:locale matches the language ${p.url}`, new RegExp(`og:locale" content="${p.lang === 'ar' ? 'ar_AR' : 'en_US'}"`).test(h) && !/ar[-_]SA/.test(h));
        if (is404) check(`404 noindex ${p.url}`, /noindex/.test(h));
        else check(`hreflang en, ar and x-default ${p.url}`, /hreflang="en"/.test(h) && /hreflang="ar"/.test(h) && /hreflang="x-default"/.test(h));
      }
      const sm = readFileSync(join(root, 'dist', 'sitemap-0.xml'), 'utf8');
      const urls = sm.match(/<url>[\s\S]*?<\/url>/g) || [];
      check('sitemap has exactly 8 <loc>, incl. core-audit in both languages, no 404', (sm.match(/<loc>/g) || []).length === 8 && (sm.match(/projects\/core-audit\//g) || []).length >= 2 && !/404/.test(sm), String((sm.match(/<loc>/g) || []).length));
      check('every sitemap URL carries en and ar alternates', urls.length === 8 && urls.every((u) => /hreflang="en"/.test(u) && /hreflang="ar"/.test(u)));
      check('robots references sitemap', /sitemap-index\.xml/.test(readFileSync(join(root, 'dist', 'robots.txt'), 'utf8')));
      {
        const r = spawnSync(process.execPath, [join(root, 'scripts', 'seo-check.mjs')], { cwd: root, encoding: 'utf8' });
        const out = `${r.stdout || ''}${r.stderr || ''}`;
        const fails = out.split('\n').filter((l) => /FAIL/.test(l));
        console.log(out.split('\n').filter((l) => l.trim()).slice(-6).join('\n'));
        check('scripts/seo-check.mjs passes', r.status === 0 && fails.length === 0, `exit ${r.status}`);
      }
      check('no WhatsApp reference anywhere in built HTML', !Object.values(html).some((h) => /whatsapp|wa\.me|واتساب|واتس آب/i.test(h)));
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
      // Compact form for per-locale matching: tags removed without inserting spaces (so a <bdi> around a
      // Latin token does not split the string) and all whitespace dropped.
      const compact = (s) =>
        s
          .replace(/<script[\s\S]*?<\/script>/g, '')
          .replace(/<style[\s\S]*?<\/style>/g, '')
          .replace(/<[^>]+>/g, '')
          .replace(/&#39;|&#x27;/g, "'")
          .replace(/&amp;/g, '&')
          .replace(/&rsquo;/g, '\u2019')
          .replace(/&ndash;/g, '\u2013')
          .replace(/&copy;/g, '\u00a9')
          .replace(/&quot;/g, '"')
          .replace(/\s+/g, '');
      const squash = (s) => s.replace(/\s+/g, '');
      const dateParts = (L, e) => {
        try {
          return [formatMonth(L, e.start), formatEnd(L, e.end)];
        } catch {
          return [e.start, e.end];
        }
      };
      for (const hp of homes) {
        const L = hp.lang;
        const c = content[L];
        const text = compact(html[hp.key]);
        const need = [
          ...c.profile.summarySentences,
          c.profile.intro,
          c.profile.background,
          ...c.profile.strengths,
          ...c.experience.flatMap((e) => [e.role, e.company, ...dateParts(L, e), ...e.groups.flatMap((g) => [g.title, ...g.points]), ...e.environment]),
          ...c.skills.flatMap((s) => [s.title, ...s.items]),
          ...c.leadership.flatMap((l) => [l.title, l.text]),
          ...c.education.flatMap((e) => [e.title, e.institution, e.detail ?? '', e.period]),
          ...c.languages.flatMap((l) => [l.name, l.level]),
          'shaimaaakhattab@gmail.com',
          '+20 115 308 7285',
          'LinkedIn',
        ].filter(Boolean);
        const missing = need.filter((s) => !text.includes(squash(s)));
        check(`[${L}] all content strings present on home (${need.length})`, missing.length === 0, missing.slice(0, 5).join(' || '));
      }
      for (const p of cases) {
        const L = p.lang;
        const proj = content[L].projects.find((x) => x.slug === p.slug);
        const t = compact(html[p.key]);
        const pn = [proj.title, proj.role, proj.context, proj.architectureNote, proj.diagramLabel, ...proj.scope, ...proj.technologies, ...proj.contribution, proj.confidentialityNote ?? ''].filter(Boolean);
        const miss = pn.filter((s) => !t.includes(squash(s)));
        check(`[${L}] case study strings present ${p.slug}`, miss.length === 0, miss.slice(0, 3).join(' || '));
      }
      for (const L of ['en', 'ar']) {
        const ca = content[L].projects.find((p) => p.slug === 'core-audit');
        const key = L === 'ar' ? 'core-audit-ar' : 'core-audit';
        const caHtml = html[key];
        check(`[${L}] Core Audit category label on home and case study`, compact(html[L === 'ar' ? 'home-ar' : 'home']).includes(squash(ca.category)) && compact(caHtml).includes(squash(ca.category)));
        check(`[${L}] Core Audit live link opens in new tab with noopener`, new RegExp(`href="${ca.liveUrl}"[^>]*target="_blank"[^>]*rel="noopener"`).test(caHtml));
        const imgs = [...caHtml.matchAll(/<img [^>]*>/g)].map((m) => m[0]);
        check(`[${L}] Core Audit screenshots lazy, sized, with alt`, imgs.length === ca.screenshots.length && imgs.every((t) => /loading="lazy"/.test(t) && /width="\d+"/.test(t) && /height="\d+"/.test(t) && /alt="[^"]{20,}"/.test(t)), String(imgs.length));
        const sizes = ca.screenshots.map((s) => statSync(join(root, 'public', s.src)).size);
        check(`[${L}] Core Audit screenshots WebP under 250 KB`, ca.screenshots.every((s) => s.src.endsWith('.webp')) && sizes.every((n) => n < 250000), JSON.stringify(sizes));
        const ll = content[L].projects[0];
        check(`[${L}] Lloyd\u2019s confidentiality note visible`, compact(html[L === 'ar' ? 'lloyds-ar' : 'lloyds']).includes(squash(ll.confidentialityNote)));
      }
      check('Core Audit Arabic client name is exactly the approved one', compact(html['core-audit-ar']).includes(squash('شركة كور أوديت محاسبون ومراجعون قانونيون')));
      check('Arabic name and CTA wording present', compact(html['home-ar']).includes(squash('شيماء عادل')) && compact(html['home-ar']).includes(squash('تواصل معي للعمل')));
      check('location stays Cairo, Egypt (never a Saudi residence)', /Cairo, Egypt/.test(html['home']) && /القاهرة، مصر|القاهرة/.test(html['home-ar']) && !/(Based|based|Living|Located) in (Riyadh|Saudi)/i.test(html['home']) && !/مقيمة في (الرياض|السعودية)|مقرها في (الرياض|السعودية)/.test(html['home-ar']));
      // Digit sequences in visible text must come from data
      const srcFiles = ['profile', 'experience', 'education', 'projects', 'skills', 'leadership'].flatMap((f) => [join(root, 'src', 'data', `${f}.ts`), join(root, 'src', 'data', 'ar', `${f}.ts`)]);
      srcFiles.push(join(root, 'src', 'config', 'site.ts'), join(root, 'src', 'i18n', 'ui.ts'));
      const allowSrc = srcFiles.map((f) => readFileSync(f, 'utf8')).join('\n');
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
