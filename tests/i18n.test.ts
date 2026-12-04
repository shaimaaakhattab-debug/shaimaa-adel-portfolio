import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ui } from '../src/i18n/ui.ts';
import { formatRange } from '../src/i18n/format.ts';
import { profile as enProfile } from '../src/data/profile.ts';
import { experience as enExperience } from '../src/data/experience.ts';
import { projects as enProjects } from '../src/data/projects.ts';
import { skills as enSkills } from '../src/data/skills.ts';
import { leadership as enLeadership } from '../src/data/leadership.ts';
import { education as enEducation, languages as enLanguages } from '../src/data/education.ts';
import { profile as arProfile } from '../src/data/ar/profile.ts';
import { experience as arExperience } from '../src/data/ar/experience.ts';
import { projects as arProjects } from '../src/data/ar/projects.ts';
import { skills as arSkills } from '../src/data/ar/skills.ts';
import { leadership as arLeadership } from '../src/data/ar/leadership.ts';
import { education as arEducation, languages as arLanguages } from '../src/data/ar/education.ts';
import { socials } from '../src/config/site.ts';

const enData = {
  profile: enProfile,
  experience: enExperience,
  projects: enProjects,
  skills: enSkills,
  leadership: enLeadership,
  education: enEducation,
  languages: enLanguages,
};
const arData = {
  profile: arProfile,
  experience: arExperience,
  projects: arProjects,
  skills: arSkills,
  leadership: arLeadership,
  education: arEducation,
  languages: arLanguages,
};

/** Every string leaf of a value (functions are evaluated with a sample argument). */
function strings(value: unknown, out: string[] = []): string[] {
  if (typeof value === 'string') out.push(value);
  else if (typeof value === 'function') out.push(String((value as (n: number) => unknown)(3)));
  else if (Array.isArray(value)) value.forEach((v) => strings(v, out));
  else if (value && typeof value === 'object') Object.values(value).forEach((v) => strings(v, out));
  return out;
}

/** Flattened `a.b.0.c` -> value map. */
function flatten(value: unknown, prefix = '', out: Record<string, unknown> = {}): Record<string, unknown> {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    for (const [k, v] of Object.entries(value)) flatten(v, prefix ? `${prefix}.${k}` : k, out);
  } else out[prefix] = value;
  return out;
}

const arStrings = [...strings(arData), ...strings(ui.ar)];
const enStrings = [...strings(enData), ...strings(ui.en)];

test('ui dictionaries have identical key sets and no empty values', () => {
  const en = flatten(ui.en);
  const ar = flatten(ui.ar);
  assert.deepEqual(Object.keys(ar).sort(), Object.keys(en).sort());
  for (const [k, v] of Object.entries(ar)) {
    assert.ok(typeof v === typeof en[k], `type of ${k}`);
    if (typeof v === 'string') assert.ok(v.trim().length > 0, `empty ar value: ${k}`);
  }
});

test('ar UI values differ from en except for an allow-list', () => {
  // The Skills section is English on the Arabic site too (owner decision).
  const allowed = new Set(['footer.linkedin', 'sections.labels.skills', 'sections.titles.skills', 'sections.also']);
  const en = flatten(ui.en);
  const ar = flatten(ui.ar);
  for (const [k, v] of Object.entries(ar)) {
    if (typeof v !== 'string' || allowed.has(k)) continue;
    assert.notEqual(v, en[k], `ar value equals en value: ${k}`);
  }
});

test('data parity: lengths and ids match', () => {
  assert.deepEqual(arData.experience.map((e) => e.id), enData.experience.map((e) => e.id));
  enData.experience.forEach((e, i) => {
    const a = arData.experience[i];
    assert.deepEqual(a.groups.map((g) => [g.id, g.points.length, !!g.openByDefault]), e.groups.map((g) => [g.id, g.points.length, !!g.openByDefault]));
  });
  assert.deepEqual(arData.projects.map((p) => p.slug), enData.projects.map((p) => p.slug));
  enData.projects.forEach((p, i) => {
    const a = arData.projects[i];
    assert.equal(a.scope.length, p.scope.length, `${p.slug} scope`);
    assert.equal(a.contribution.length, p.contribution.length, `${p.slug} contribution`);
    assert.equal(a.responsive?.length, p.responsive?.length, `${p.slug} responsive`);
    assert.equal(a.screenshots?.length, p.screenshots?.length, `${p.slug} screenshots`);
    assert.equal(!!a.confidentialityNote, !!p.confidentialityNote, `${p.slug} confidentiality note`);
    assert.equal(!!a.client, !!p.client);
    assert.equal(!!a.category, !!p.category);
    assert.equal(!!a.employer, !!p.employer);
  });
  assert.deepEqual(arData.skills.map((s) => [s.id, !!s.extra, s.items.length]), enData.skills.map((s) => [s.id, !!s.extra, s.items.length]));
  assert.equal(arData.leadership.length, enData.leadership.length);
  assert.deepEqual(arData.education.map((e) => [e.kind, !!e.detail]), enData.education.map((e) => [e.kind, !!e.detail]));
  assert.equal(arData.languages.length, enData.languages.length);
  assert.equal(arData.profile.strengths.length, enData.profile.strengths.length);
  assert.equal(arData.profile.headlineSegments.length, enData.profile.headlineSegments.length);
  assert.deepEqual(arData.profile.quickFacts.map((f) => f.id), enData.profile.quickFacts.map((f) => f.id));
});

test('facts are identical across languages', () => {
  enData.experience.forEach((e, i) => {
    const a = arData.experience[i];
    assert.deepEqual([a.start, a.end, a.company, a.featured], [e.start, e.end, e.company, e.featured]);
    assert.deepEqual(a.environment, e.environment);
  });
  enData.projects.forEach((p, i) => {
    const a = arData.projects[i];
    assert.deepEqual(
      [a.slug, a.diagram, a.liveUrl, a.technologies, a.employer],
      [p.slug, p.diagram, p.liveUrl, p.technologies, p.employer],
    );
    assert.deepEqual(
      a.screenshots?.map((s) => [s.src, s.width, s.height, s.device]),
      p.screenshots?.map((s) => [s.src, s.width, s.height, s.device]),
    );
  });
  enData.skills.forEach((s, i) => assert.deepEqual(arData.skills[i].items, s.items));
  enData.education.forEach((e, i) => {
    assert.equal(arData.education[i].period, e.period);
    assert.equal(arData.education[i].institution === e.institution || /^[\x20-\x7E]+$/.test(arData.education[i].institution), true);
  });
  for (const id of ['years', 'led'] as const) {
    const en = enData.profile.quickFacts.find((f) => f.id === id)!;
    const ar = arData.profile.quickFacts.find((f) => f.id === id)!;
    assert.equal(ar.value, en.value);
  }
  // The key numbers appear in the Arabic leadership copy and the profile.
  // 1.5+ years is written out in Arabic as "more than a year and a half" (owner decision).
  const lead = arData.leadership[0].text;
  assert.ok(lead.includes('6+') && lead.includes('لأكثر من سنة ونصف'));
  assert.ok(arData.profile.intro.includes('7'));
  assert.ok(enData.leadership[0].text.includes('6+') && enData.leadership[0].text.includes('1.5+'));
  assert.equal(formatRange('ar', enData.experience[0].start, enData.experience[0].end), 'ديسمبر 2021 \u2013 حتى الآن');
  // Contact details are not part of the translated data.
  assert.ok(socials.email && socials.phone);
});

/** Latin tokens, normalised: no leading/trailing dots, slashes or plus signs. */
function latinTokens(texts: string[]): Set<string> {
  const set = new Set<string>();
  for (const t of texts) {
    // Case-insensitive: "Serverless" in Arabic is the same term as "serverless" in an English sentence.
    for (const m of t.matchAll(/[A-Za-z][A-Za-z0-9#+./]*/g)) set.add(m[0].replace(/^[./+]+|[./+]+$/g, '').toLowerCase());
  }
  return set;
}

test('no forbidden Arabic renderings of technical terms', () => {
  const forbidden = [
    'الخدمات المصغّرة',
    'الخدمات المصغرة',
    'خدمات مصغّرة',
    'خدمات مصغرة',
    'بدون خوادم',
    'عديمة الخوادم',
    'البرمجة الثنائية',
    'التطوير الخلفي',
    'الحوسبة السحابية',
    'مراجعة الكود',
    'مراجعات الكود',
    'اختبارات الوحدات',
    'اختبارات الوحدة',
    'الإجراءات المخزنة',
    'الإجراءات المخزّنة',
    'الأنظمة الخلفية',
    'أنظمة خلفية',
    'إلى حتى الآن',
  ];
  for (const s of arStrings) for (const f of forbidden) assert.ok(!s.includes(f), `"${f}" found in: ${s}`);
  // The English Experience group counter stays "3 points"; the Arabic site shows no count label at all.
  assert.equal(ui.en.sections.points(3), '3 points');
  assert.equal(ui.ar.sections.points(3), '');
  for (const s of arStrings) assert.doesNotMatch(s, /نقاط|نقطتان|نقطة واحدة/, s);
  assert.ok(!/(^|\s)(من|from)\s/.test(ui.ar.sections.waterfallItem('DXC', 'ديسمبر 2021', 'حتى الآن')));
  assert.equal(ui.ar.sections.waterfallItem('DXC', 'ديسمبر 2021', 'حتى الآن'), 'DXC، ديسمبر 2021 \u2013 حتى الآن');
});

test('established technical terms appear in English in the Arabic copy', () => {
  const text = arStrings.join('\n');
  for (const term of ['Microservices', 'Serverless', 'Pair Programming', 'Code Reviews', 'Stored Procedures', 'Cloud Computing', 'Backend Development', 'Event-Driven Architecture']) {
    assert.ok(text.includes(term), `${term} missing from the Arabic copy`);
  }
  // Networking: the body says "social networking application" (as the English source does); the title mirrors the
  // English title "Professional Networking Platform".
  const networking = arProjects.find((p) => p.slug === 'networking-platform')!;
  assert.ok(networking.summary.includes('تطبيق تواصل اجتماعي متكامل (Full Stack) مبني باستخدام'));
  assert.ok(networking.context.includes('تطبيق تواصل اجتماعي متكامل (Full Stack) مبني باستخدام'));
  assert.equal(networking.title, 'منصة تواصل مهني');
  assert.ok(arProfile.summary.includes('خبرة مثبتة في قيادة فرق هندسية') && !arProfile.summary.includes('سجل حافل'));
  assert.ok(arExperience[0].groups.find((g) => g.id === 'quality')!.points.some((p) => p.includes('وحقّقتُ في الحوادث')));
  // Lloyd's meta description carries her official title.
  const lloyds = arProjects.find((p) => p.slug === 'lloyds-london-market')!;
  assert.ok(lloyds.metaDescription.includes('مهندسة برمجيات أولى (Backend) وقائدة فريق'));
  assert.doesNotMatch(lloyds.metaDescription, /Senior Backend Engineer/);
});

test('the conjunction و is followed by a no-break space (U+00A0) before any Latin term in Arabic copy', () => {
  // Fails on "وAngular", "و.NET", "و7" (attached), on "و Angular" with a normal space (U+0020, which can break
  // the line and strand the و), and on "و" + an isolate. Ordinary Arabic words starting with و are untouched.
  const attached = /(?<![\u0600-\u06FF])\u0648(?=[A-Za-z0-9]|\.[A-Za-z]|<bdi|<span)/;
  const normalSpace = /(?<![\u0600-\u06FF])\u0648 (?=[A-Za-z0-9]|\.[A-Za-z]|<bdi|<span)/;
  for (const s of arStrings) {
    assert.doesNotMatch(s, attached, s);
    assert.doesNotMatch(s, normalSpace, s);
  }
  assert.ok(arStrings.some((s) => /\u0648\u00A0(Angular|AWS|Pair Programming|\.NET)/.test(s)));
  // The checks themselves reject the bad forms.
  assert.match('و Angular', normalSpace);
  assert.match('وAngular', attached);
  assert.doesNotMatch('و\u00A0Angular', normalSpace);
  assert.doesNotMatch('و\u00A0Angular', attached);
  // Generated Arabic assets: the manifest.
  const manifest = readFileSync(new URL('../public/ar/site.webmanifest', import.meta.url), 'utf8');
  assert.doesNotMatch(manifest, attached);
  assert.doesNotMatch(manifest, normalSpace);
  assert.match(manifest, /\u0648\u00A0AWS/);
  // The approved phrase starts with an ordinary Arabic word and is left alone.
  assert.ok(arStrings.some((s) => s.includes('وقلّل الأخطاء التي تؤثر على وظائف كانت تعمل سابقًا')));
});

/** Arabic renderings that must not come back: these terms stay in English. */
const translatedTerms = [
  /البرمجة الثنائية/,
  /الانحدار/,
  /الإجراءات المخزّنة|الإجراءات المخزنة/,
  /بدون خوادم|بلا خوادم/,
  /الخدمات المصغّرة|خدمات مصغّرة|الخدمات المصغرة|خدمات مصغرة/,
  /الأنظمة الخلفية|الواجهة الخلفية|للأنظمة الخلفية/,
  /الواجهات الأمامية|الواجهة الأمامية/,
  /الحوسبة السحابية|خدمات سحابية|أنظمة خلفية سحابية/,
  /قائمة على الأحداث|القائمة على الأحداث/,
  /مراجعات الكود|مراجعات المعمارية/,
  /السبرنت/,
  /تحسين محركات البحث/,
  /1\.5\+ سنة/,
  /الموقع الإلكتروني لشركة كور أوديت/,
  /أبرز الأعمال/,
];

test('the Skills section is entirely English on the Arabic site', () => {
  const arabic = /[\u0600-\u06FF]/;
  for (const g of arSkills) {
    assert.doesNotMatch(g.title, arabic, g.title);
    for (const it of g.items) assert.doesNotMatch(it, arabic, it);
  }
  for (const s of [ui.ar.sections.labels.skills, ui.ar.sections.titles.skills, ui.ar.sections.also]) assert.doesNotMatch(s, arabic, s);
  assert.deepEqual(
    arSkills.map((g) => g.title),
    [
      'Backend Engineering',
      'Software Architecture & Design',
      'Cloud Computing & DevOps',
      'Databases',
      'Testing & Engineering Practices',
      'Security',
      'APIs & Documentation',
      'Frontend (Supporting Skills)',
    ],
  );
  // The header navigation link to the section stays Arabic.
  assert.equal(ui.ar.nav.skills, 'المهارات');
});

test('translated renderings of established terms do not come back', () => {
  for (const s of arStrings) for (const re of translatedTerms) assert.doesNotMatch(s, re, s);
});

test('Arabic copy introduces no new Latin tokens', () => {
  const vocabulary = latinTokens(enStrings);
  // Single characters left over from possessives ("Lloyd's") are covered by the English strings too.
  const languageCodes = new Set(['en', 'ar']); // lang.switchHreflang
  // English headings the owner asked for explicitly on the Arabic Skills section ("Cloud Computing & DevOps").
  const ownerTerms = latinTokens(['Cloud Computing']);
  const unknown = [...latinTokens(arStrings)].filter((tok) => !vocabulary.has(tok) && !languageCodes.has(tok) && !ownerTerms.has(tok));
  // The dictionary of the CURRENT English values is the vocabulary; nothing is allow-listed except language codes.
  assert.deepEqual(unknown, []);
});

test('no residence claims, WhatsApp or GitHub in either language', () => {
  const all = [...enStrings, ...arStrings];
  for (const s of arStrings) {
    assert.doesNotMatch(s, /(مقيمة|مقرها|تقيم|تسكن|ساكنة)[^.]*(السعودية|الرياض|جدة)/, s);
    assert.doesNotMatch(s, /(السعودية|الرياض|جدة)[^.]*(مقيمة|مقرها|تقيم|تسكن|ساكنة)/, s);
    assert.doesNotMatch(s, /واتساب|واتس اب/, s);
  }
  for (const s of enStrings) {
    assert.doesNotMatch(s, /Saudi[^.]*(based in|lives|located in|relocat|resid)/i, s);
    assert.doesNotMatch(s, /(based in|lives in|located in|relocat\w*|resid\w*)[^.]*Saudi/i, s);
  }
  for (const s of all) {
    assert.doesNotMatch(s, /riyadh|jeddah|الرياض|(^|[\s،])جدة($|[\s،.])/i, s);
    assert.doesNotMatch(s, /whatsapp|github/i, s);
  }
  assert.equal(socials.github, '');
});

test('SEO strings fit their limits and differ per language', () => {
  for (const lang of ['en', 'ar'] as const) {
    const t = ui[lang];
    const data = lang === 'en' ? enData : arData;
    // The owner-approved English title is 64 characters, so home titles are held to 65.
    assert.ok(t.meta.defaultTitle.length <= 65, `${lang} default title: ${t.meta.defaultTitle.length}`);
    assert.ok(t.meta.homeDescription.length <= 160, `${lang} home description: ${t.meta.homeDescription.length}`);
    assert.ok(t.meta.notFoundDescription.length <= 160);
    for (const p of data.projects) {
      assert.ok(`${p.title}${t.meta.caseStudySuffix}`.length <= 60, `${lang} ${p.slug} title`);
      // Two existing English descriptions are 162 and 177 characters; English copy must stay unchanged (FEAT-004 may
      // shorten what search engines see). The Arabic ones are held to 160.
      const limit = lang === 'en' ? 180 : 160;
      assert.ok(p.metaDescription.length <= limit, `${lang} ${p.slug} description: ${p.metaDescription.length}`);
    }
  }
  assert.equal(ui.en.meta.defaultTitle, 'Shaimaa Adel | Senior Software Engineer & Team Lead | .NET & AWS');
  assert.notEqual(ui.en.meta.defaultTitle, ui.ar.meta.defaultTitle);
  assert.notEqual(ui.en.meta.homeDescription, ui.ar.meta.homeDescription);
});

test('the approved Regression phrase is present verbatim in the Arabic copy', () => {
  const approved = 'وقلّل الأخطاء التي تؤثر على وظائف كانت تعمل سابقًا';
  const quality = arExperience[0].groups.find((g) => g.id === 'quality')!;
  assert.ok(quality.points[0].includes(approved), quality.points[0]);
  assert.ok(arStrings.some((s) => s.includes(approved)));
});

test('Arabic copy uses Western digits and no tatweel padding', () => {
  for (const s of arStrings) {
    assert.doesNotMatch(s, /[\u0660-\u0669\u06F0-\u06F9]/, s);
    assert.doesNotMatch(s, /\u0640/, s);
  }
});

test('Arabic copy is feminine and uses the approved wording', () => {
  assert.ok(arProfile.headline.includes('مهندسة'));
  assert.ok(arProfile.intro.includes('مهندسة') && arProfile.intro.includes('قائدة فريق'));
  assert.ok(ui.ar.hero.availability.includes('متاحة'));
  assert.ok(arExperience[0].role.includes('قائدة فريق'));
  assert.equal(ui.ar.hero.factLed, 'مطوّرين تحت قيادتي');
  assert.equal(arProfile.quickFacts.find((f) => f.id === 'led')!.label, 'مطوّرين تحت قيادتي');
  assert.equal(arProjects.find((p) => p.slug === 'core-audit')!.client, 'شركة كور أوديت محاسبون ومراجعون قانونيون');
  assert.equal(arProfile.name, 'شيماء عادل');
  for (const s of arStrings) {
    assert.doesNotMatch(s, /(^|[\s،.])(مهندس|متاح|مطور|مطوّر|ماهر|خبير)($|[\s،.])/, s);
    assert.doesNotMatch(s, /مطورين قمتُ بقيادتهم/, s);
  }
});

test('Arabic copy contains no English prose outside technology and company names', () => {
  const vocabulary = latinTokens(enStrings);
  // Every Arabic string with Latin text must be made of known tokens only (checked above); here make sure the
  // long English descriptions were not pasted: no run of 4+ lowercase English words.
  for (const s of arStrings) assert.doesNotMatch(s, /\b[a-z]{3,}\s+[a-z]{3,}\s+[a-z]{3,}\s+[a-z]{3,}\b/, s);
  assert.ok(vocabulary.size > 50);
});
