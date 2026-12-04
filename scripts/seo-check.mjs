// SEO checks on the built site (dist only). Run `npm run build` first. Exits 1 when any check fails.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, extname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const { SITE_URL } = await import(pathToFileURL(join(root, 'src', 'config', 'site.ts')).href);

let failures = 0;
const check = (ok, label, detail = '') => {
  if (!ok) failures++;
  console.log(`${ok ? 'PASS' : 'FAIL'} ${label}${!ok && detail ? ` -> ${detail}` : ''}`);
};

const walk = (d) =>
  readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));
const read = (f) => readFileSync(f, 'utf8');

const slugs = ['lloyds-london-market', 'networking-platform', 'core-audit'];
const pages = [
  { lang: 'en', path: '/', file: 'index.html' },
  { lang: 'ar', path: '/ar/', file: 'ar/index.html' },
  ...slugs.map((s) => ({ lang: 'en', path: `/projects/${s}/`, file: `projects/${s}/index.html`, case: true })),
  ...slugs.map((s) => ({ lang: 'ar', path: `/ar/projects/${s}/`, file: `ar/projects/${s}/index.html`, case: true })),
];
const LOCALE = { en: 'en_US', ar: 'ar_AR' };
const OG_FILE = { en: 'og-image.png', ar: 'og-image-ar.png' };
const MANIFEST = { en: '/site.webmanifest', ar: '/ar/site.webmanifest' };
const HOME_TITLE = {
  en: 'Shaimaa Adel | Senior Software Engineer & Team Lead | .NET & AWS',
  ar: 'شيماء عادل | مهندسة برمجيات أولى وقائدة فريق | .NET و\u00A0AWS',
};
const url = (path) => new URL(path, SITE_URL).toString();
const decode = (s) =>
  s.replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

function parse(html) {
  const tags = [...html.matchAll(/<(link|meta)\b([^>]*)>/g)].map((m) => {
    const attrs = {};
    for (const a of m[2].matchAll(/([a-zA-Z:-]+)\s*=\s*"([^"]*)"/g)) attrs[a[1]] = decode(a[2]);
    return { tag: m[1], ...attrs };
  });
  const meta = (key) => tags.filter((t) => t.tag === 'meta' && (t.property === key || t.name === key)).map((t) => t.content);
  const links = (rel) => tags.filter((t) => t.tag === 'link' && t.rel === rel);
  const title = decode((/<title>([\s\S]*?)<\/title>/.exec(html) || [])[1] || '');
  const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
  const htmlTag = /<html\b([^>]*)>/.exec(html)[1];
  return {
    tags,
    meta,
    links,
    title,
    ld,
    lang: /lang="([^"]*)"/.exec(htmlTag)?.[1],
    dir: /dir="([^"]*)"/.exec(htmlTag)?.[1],
  };
}

const parsed = new Map();
for (const p of pages) {
  const f = join(dist, p.file);
  if (!existsSync(f)) {
    check(false, `${p.path} exists in dist`);
    continue;
  }
  parsed.set(p.path, { ...p, html: read(f), ...parse(read(f)) });
}

// Resolve an absolute site URL to its parsed page.
const byUrl = (u) => parsed.get(new URL(u).pathname);

for (const p of pages) {
  const d = parsed.get(p.path);
  if (!d) continue;
  const other = p.lang === 'en' ? 'ar' : 'en';
  const label = (s) => `${p.path} ${s}`;
  check(d.lang === p.lang && d.dir === (p.lang === 'ar' ? 'rtl' : 'ltr'), label('html lang/dir'), `${d.lang}/${d.dir}`);
  const canon = d.links('canonical');
  check(canon.length === 1 && canon[0].href === url(p.path), label('self canonical'), JSON.stringify(canon.map((c) => c.href)));
  const alt = Object.fromEntries(d.links('alternate').filter((a) => a.hreflang).map((a) => [a.hreflang, a.href]));
  const enUrl = url(p.lang === 'en' ? p.path : p.path.replace(/^\/ar/, '') || '/');
  const arUrl = url(p.lang === 'ar' ? p.path : `/ar${p.path}`);
  check(alt.en === enUrl && alt.ar === arUrl && alt['x-default'] === enUrl, label('hreflang en/ar/x-default (x-default = English)'), JSON.stringify(alt));
  check(Object.keys(alt).length === 3, label('hreflang has exactly en, ar, x-default'), Object.keys(alt).join(','));
  const back = byUrl(alt[other] ?? '');
  const backAlt = back ? Object.fromEntries(back.links('alternate').filter((a) => a.hreflang).map((a) => [a.hreflang, a.href])) : {};
  check(Boolean(back) && backAlt[p.lang] === url(p.path), label('hreflang reciprocal'), JSON.stringify(backAlt));
  check(d.meta('og:locale')[0] === LOCALE[p.lang] && d.meta('og:locale:alternate')[0] === LOCALE[other], label('og:locale and alternate'), `${d.meta('og:locale')} / ${d.meta('og:locale:alternate')}`);
  const img = url(`/${OG_FILE[p.lang]}`);
  check(d.meta('og:image')[0] === img && d.meta('twitter:image')[0] === img, label('og/twitter image is per language'), `${d.meta('og:image')} ${d.meta('twitter:image')}`);
  check(d.meta('og:url')[0] === url(p.path), label('og:url = canonical'));
  const alt1 = d.meta('og:image:alt')[0] || '';
  check(alt1.length > 0 && !/Team Lead|قائدة فريق/.test(alt1), label('og:image:alt present, no Team Lead'), alt1);
  if (p.case) {
    check(!/Team Lead|قائدة فريق/.test(d.title) && !/Team Lead|قائدة فريق/.test(d.meta('og:title')[0] || ''), label('case-study title/og:title have no Team Lead'), d.title);
  } else {
    // The owner asked for Team Lead in the home page titles (English and Arabic).
    const want = HOME_TITLE[p.lang];
    const dec = (s) => s.replace(/&amp;/g, '&');
    check(dec(d.title) === want && dec(d.meta('og:title')[0] || '') === want, label('home title/og:title are the approved title'), d.title);
  }
  // Home titles are held to 65 (the approved English title is 64). Case-study titles carry the project name plus the
  // brand, so they get 75.
  const titleMax = p.case ? 75 : 65;
  check(d.title.length > 0 && d.title.length <= titleMax, label(`title <= ${titleMax} (${d.title.length})`), d.title);
  const desc = d.meta('description')[0] || '';
  check(desc.length > 0 && desc.length <= 160, label(`description <= 160 (${desc.length})`), desc);
  check(d.meta('og:description')[0] === desc && d.meta('twitter:description')[0] === desc, label('og/twitter description match'));
  const manifest = d.links('manifest');
  check(manifest.length === 1 && manifest[0].href === MANIFEST[p.lang], label('manifest link'), JSON.stringify(manifest));
  check(d.meta('robots')[0] === 'index, follow', label('indexable'));
  // JSON-LD
  check(d.ld.length > 0, label('JSON-LD parses'));
  const types = d.ld.map((x) => x['@type']);
  const inLang = d.ld.filter((x) => 'inLanguage' in x);
  check(inLang.length > 0 && inLang.every((x) => x.inLanguage === p.lang), label('JSON-LD inLanguage'), JSON.stringify(inLang.map((x) => x.inLanguage)));
  if (p.case) {
    check(types.includes('BreadcrumbList') && types.includes('TechArticle'), label('JSON-LD breadcrumb + article'), types.join(','));
    const crumbs = d.ld.find((x) => x['@type'] === 'BreadcrumbList').itemListElement.map((i) => i.item);
    check(crumbs.every((c) => (p.lang === 'ar' ? c.startsWith(url('/ar/')) : !c.startsWith(url('/ar/')))), label('breadcrumb URLs are localized'), crumbs.join(' '));
    const art = d.ld.find((x) => x['@type'] === 'TechArticle');
    check(art.url === url(p.path), label('article url'), art.url);
  } else {
    const person = d.ld.find((x) => x['@type'] === 'Person');
    check(types.includes('Person') && types.includes('WebSite') && types.includes('ProfilePage'), label('JSON-LD person + website + profile page'), types.join(','));
    check(person && person['@id'] === `${SITE_URL}/#person` && !/Team Lead|قائدة فريق/.test(person.jobTitle), label('Person @id and jobTitle (no Team Lead)'), person?.jobTitle);
    check(person && person.name === 'Shaimaa Adel' && person.alternateName === 'شيماء عادل', label('Person name and alternateName'));
    check(person && JSON.stringify(person.knowsLanguage) === '["ar","en"]', label('Person knowsLanguage'), JSON.stringify(person?.knowsLanguage));
    check(person && person.address?.addressCountry === 'EG' && person.address?.addressLocality === 'Cairo', label('Person address is Cairo, EG'));
    const site = d.ld.find((x) => x['@type'] === 'WebSite');
    check(site['@id'] === `${url(p.path)}#website`, label('WebSite @id'), site['@id']);
  }
}

// English keeps Team Lead where the user wants it.
const enHome = parsed.get('/')?.html ?? '';
check(/Team Lead/.test(enHome.replace(/<head>[\s\S]*?<\/head>/, '')), 'English home keeps Team Lead in the body (intro, DXC role, Leadership)');

// Social cards
for (const lang of ['en', 'ar']) {
  const f = join(dist, OG_FILE[lang]);
  const size = existsSync(f) ? statSync(f).size : -1;
  check(size > 0 && size < 250000, `${OG_FILE[lang]} exists and is < 250,000 B (${size})`);
}

// Manifests
for (const [lang, file, start] of [['en', 'site.webmanifest', '/'], ['ar', 'ar/site.webmanifest', '/ar/']]) {
  const f = join(dist, file);
  let m = null;
  try {
    m = JSON.parse(read(f));
  } catch {}
  check(Boolean(m), `${file} parses`);
  if (!m) continue;
  check(m.lang === lang && m.dir === (lang === 'ar' ? 'rtl' : 'ltr') && m.start_url === start, `${file} lang/dir/start_url`, `${m.lang}/${m.dir}/${m.start_url}`);
  check(!/Team Lead|قائدة فريق/.test(m.description), `${file} description has no Team Lead`, m.description);
  check(m.icons.every((i) => i.src.startsWith('/') && existsSync(join(dist, i.src))), `${file} icons exist`);
}

// 404 pages
for (const f of ['404.html', 'ar/404.html', 'ar/404/index.html']) {
  const p = join(dist, f);
  if (!existsSync(p)) {
    check(false, `${f} exists`);
    continue;
  }
  const d = parse(read(p));
  check(/noindex/.test(d.meta('robots')[0] || ''), `${f} noindex`);
  check(d.links('alternate').filter((a) => a.hreflang).length === 0, `${f} has no hreflang`);
}

// Sitemap
const sm = read(join(dist, 'sitemap-0.xml'));
const blocks = [...sm.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => m[1]);
const locs = blocks.map((b) => /<loc>([^<]*)<\/loc>/.exec(b)[1]);
check(locs.length === 8, `sitemap has 8 URLs (${locs.length})`, locs.join(' '));
check(pages.every((p) => locs.includes(url(p.path))), 'sitemap lists the 8 expected URLs');
check(!locs.some((l) => l.includes('404')), 'sitemap has no 404');
check(
  blocks.every((b) => /hreflang="en"/.test(b) && /hreflang="ar"/.test(b)),
  'every sitemap URL has en and ar alternates'
);
check(!/hreflang="ar-/.test(sm), 'sitemap uses hreflang ar');
check(/Sitemap: .*sitemap-index\.xml/.test(read(join(dist, 'robots.txt'))), 'robots.txt points to sitemap-index.xml');

// Whole-site greps
const textExt = new Set(['.html', '.xml', '.txt', '.webmanifest', '.json', '.js', '.css', '.svg']);
const files = walk(dist).filter((f) => textExt.has(extname(f)) || f.endsWith('_headers'));
const grep = (re) => files.filter((f) => re.test(read(f))).map((f) => f.slice(dist.length + 1));
for (const [re, label] of [
  [/ar[-_]SA/i, "no 'ar-SA' or 'ar_SA'"],
  [/wa\.me|whatsapp/i, 'no wa.me or whatsapp'],
  [/github\.com/i, 'no github.com'],
  [/areaServed/, 'no areaServed'],
  [/addressCountry"\s*:\s*"SA"|\+966|\u0627\u0644\u0631\u064a\u0627\u0636|Riyadh/i, 'no Saudi address or phone'],
]) {
  const hits = grep(re);
  check(hits.length === 0, `dist: ${label}`, hits.slice(0, 5).join(', '));
}

// Established technical terms stay in English on the Arabic site (owner decision), including metadata, alt text,
// accessibility labels and the manifest. These Arabic renderings must not appear anywhere in the build.
const translated =
  /البرمجة الثنائية|الانحدار|الإجراءات المخز|بدون خوادم|بلا خوادم|الخدمات المصغ|خدمات مصغ|الأنظمة الخلفية|الواجهة الخلفية|الواجهات الأمامية|الواجهة الأمامية|الحوسبة السحابية|خدمات سحابية|قائمة على الأحداث|القائمة على الأحداث|مراجعات الكود|مراجعات المعمارية|السبرنت|تحسين محركات البحث|1\.5\+ سنة|الموقع الإلكتروني لشركة كور أوديت|أبرز الأعمال/;
{
  const hits = files.filter((f) => translated.test(decode(read(f)))).map((f) => f.slice(dist.length + 1));
  check(hits.length === 0, 'dist: no translated technical terms or old Arabic wording', hits.slice(0, 5).join(', '));
}

console.log(failures ? `\n${failures} check(s) FAILED` : '\nAll SEO checks passed');
process.exit(failures ? 1 : 0);
