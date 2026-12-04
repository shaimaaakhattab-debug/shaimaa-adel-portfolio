import test from 'node:test';
import assert from 'node:assert/strict';
import { NOWRAP_MAX, escapeHtml, isLatinOnly, isolateLatin } from '../src/i18n/bidi.ts';

/** Expected isolate: short terms carry the no-wrap class, long runs may wrap. */
const b = (s: string) => `<bdi dir="ltr"${s.length <= NOWRAP_MAX ? ' class="nb"' : ''}>${s}</bdi>`;

test('multi-word technical terms are ONE isolate, with the prefix outside', () => {
  for (const term of [
    'Backend Development',
    'Event-Driven Architecture',
    'Domain-Driven Design (DDD)',
    'Microservices Architecture',
    'Cloud Computing',
    'Pair Programming',
    'Swagger / OpenAPI',
    'Serverless Compute',
  ]) {
    assert.equal(isolateLatin(term), b(term), term);
    assert.equal(isolateLatin(`و${term}`), `و${b(term)}`, `و${term}`);
    assert.equal(isolateLatin(`باستخدام ${term}.`), `باستخدام ${b(term)}.`, term);
  }
  assert.equal(isolateLatin('Cloud Computing وDevOps'), `${b('Cloud Computing')} و${b('DevOps')}`);
  assert.equal(isolateLatin('APIs والتوثيق'), `${b('APIs')} والتوثيق`);
});

test('parentheses around Latin terms stay outside the isolate; balanced ones stay inside', () => {
  assert.equal(isolateLatin('أسهمت (Backend) وقادت'), `أسهمت (${b('Backend')}) وقادت`);
  assert.equal(isolateLatin('رفع التغطية (Code Coverage).'), `رفع التغطية (${b('Code Coverage')}).`);
  assert.equal(isolateLatin('Domain-Driven Design (DDD) والتصميم'), `${b('Domain-Driven Design (DDD)')} والتصميم`);
});

test('single technology names are isolated', () => {
  assert.equal(isolateLatin('.NET'), b('.NET'));
  assert.equal(isolateLatin('C#'), b('C#'));
  assert.equal(isolateLatin('xUnit'), b('xUnit'));
  assert.equal(isolateLatin('CI/CD'), b('CI/CD'));
});

test('multi-word names and punctuation stay one isolate', () => {
  assert.equal(isolateLatin('ASP.NET Core'), b('ASP.NET Core'));
  assert.equal(isolateLatin('Swagger / OpenAPI'), b('Swagger / OpenAPI'));
  const aws = 'AWS (Lambda, API Gateway, SQS, SNS, DynamoDB, ElastiCache)';
  assert.equal(isolateLatin(aws), b(aws));
});

test('numbers, versions, emails, URLs and phone numbers', () => {
  assert.equal(isolateLatin('7+'), b('7+'));
  assert.equal(isolateLatin('1.5+'), b('1.5+'));
  assert.equal(isolateLatin('+20 115 308 7285'), b('+20 115 308 7285'));
  assert.equal(isolateLatin('shaimaaakhattab@gmail.com'), b('shaimaaakhattab@gmail.com'));
  assert.equal(isolateLatin('https://coreauditcpa.com/'), b('https://coreauditcpa.com/'));
});

test('an attached Arabic conjunction stays outside the isolate', () => {
  assert.equal(isolateLatin('.NET وAWS'), `${b('.NET')} و${b('AWS')}`);
  assert.equal(isolateLatin('بـ.NET'), `بـ${b('.NET')}`);
  assert.equal(isolateLatin('لـAWS'), `لـ${b('AWS')}`);
  assert.equal(isolateLatin('وAWS'), `و${b('AWS')}`);
  assert.equal(isolateLatin('كـDDD'), `كـ${b('DDD')}`);
  assert.equal(isolateLatin('فAWS'), `ف${b('AWS')}`);
});

// The conjunction و takes a NO-BREAK SPACE (U+00A0) before a Latin term, so a line can never end with a stranded و.
const NB = '\u00A0';
const WAW_NORMAL_SPACE = /(?<![\u0600-\u06FF])\u0648 (?=<bdi|[A-Za-z0-9]|\.[A-Za-z])/;
const WAW_ATTACHED = /(?<![\u0600-\u06FF])\u0648(?=<bdi|[A-Za-z0-9]|\.[A-Za-z])/;

test('the conjunction و is followed by a no-break space (U+00A0), kept outside the isolate', () => {
  assert.equal(isolateLatin(`و${NB}Pair Programming`), `و${NB}${b('Pair Programming')}`);
  assert.equal(isolateLatin(`و${NB}Angular`), `و${NB}${b('Angular')}`);
  assert.equal(isolateLatin(`و${NB}.NET`), `و${NB}${b('.NET')}`);
  assert.equal(isolateLatin(`.NET و${NB}AWS`), `${b('.NET')} و${NB}${b('AWS')}`);
  assert.equal(isolateLatin(`ASP.NET Core و${NB}Angular`), `${b('ASP.NET Core')} و${NB}${b('Angular')}`);
  assert.equal(isolateLatin(`Cloud Computing و${NB}DevOps`), `${b('Cloud Computing')} و${NB}${b('DevOps')}`);
  assert.equal(isolateLatin(`عبر و${NB}LinkedIn`), `عبر و${NB}${b('LinkedIn')}`);
  // The no-break space is neither stripped, doubled, converted to a normal space nor moved into the isolate.
  const html = isolateLatin(`و${NB}Angular`);
  assert.doesNotMatch(html, /\u0648<bdi|<bdi[^>]*>\u00A0|\u0648[\s\u00A0]{2,}/);
  assert.ok(html.startsWith(`\u0648${NB}<bdi`));
  assert.match(isolateLatin(`باستخدام C# و${NB}Docker`), /<\/bdi> \u0648\u00A0<bdi/);
  for (const ok of [html, isolateLatin(`ASP.NET Core و${NB}Angular`)]) {
    assert.doesNotMatch(ok, WAW_NORMAL_SPACE);
    assert.doesNotMatch(ok, WAW_ATTACHED);
  }
});

test('a standalone و followed by a normal space (U+0020) or attached to a Latin term is rejected', () => {
  // The helper keeps whatever space it is given, so the source copy rule is what catches these forms.
  for (const bad of ['و Angular', 'و .NET', 'ASP.NET Core و Angular', 'عبر و LinkedIn']) {
    assert.match(isolateLatin(bad), WAW_NORMAL_SPACE, bad);
  }
  for (const bad of ['وAngular', 'و.NET', '.NET وAWS', 'وAWS']) {
    assert.match(isolateLatin(bad), WAW_ATTACHED, bad);
  }
  // Ordinary Arabic words that start with و are never flagged.
  for (const fine of ['والتوثيق', 'وقلّل الأخطاء', 'وظائف Angular']) {
    assert.doesNotMatch(isolateLatin(fine), WAW_NORMAL_SPACE, fine);
    assert.doesNotMatch(isolateLatin(fine), WAW_ATTACHED, fine);
  }
});

test('Arabic text and Arabic punctuation are never wrapped', () => {
  assert.equal(isolateLatin('الخدمات المصغّرة، والبرمجة.'), 'الخدمات المصغّرة، والبرمجة.');
  assert.equal(isolateLatin('خبرة 7+ سنوات في .NET.'), `خبرة ${b('7+')} سنوات في ${b('.NET')}.`);
  assert.equal(isolateLatin('(مثال)'), '(مثال)');
});

test('surrounding punctuation stays outside the isolate', () => {
  assert.equal(isolateLatin('باستخدام (AWS)، و.NET'), `باستخدام (${b('AWS')})، و${b('.NET')}`);
  assert.equal(isolateLatin('نستخدم C#، ثم Docker.'), `نستخدم ${b('C#')}، ثم ${b('Docker')}.`);
});

test('input is HTML-escaped', () => {
  assert.equal(isolateLatin('<script>alert(1)</script>'), `&lt;${b('script')}&gt;${b('alert(1)')}&lt;/${b('script')}&gt;`);
  assert.equal(isolateLatin('أ & ب'), 'أ &amp; ب');
  assert.equal(escapeHtml(`"'<>&`), '&quot;&#39;&lt;&gt;&amp;');
});

test('isLatinOnly', () => {
  assert.ok(isLatinOnly('ASP.NET Core'));
  assert.ok(!isLatinOnly('.NET وAWS'));
});
