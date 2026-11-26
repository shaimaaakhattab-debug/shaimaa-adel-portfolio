import test from 'node:test';
import assert from 'node:assert/strict';
import { headlineSegments, sentences, waterfall, spineProgress, buildDiagramText, parseMonth } from '../src/utils/trace.ts';
import { profile } from '../src/data/profile.ts';
import { experience } from '../src/data/experience.ts';

test('headline segments rejoin to the headline', () => {
  assert.equal(headlineSegments(profile.headline).join(' | '), profile.headline);
});

test('summary splits into three sentences', () => {
  const s = sentences(profile.summary);
  assert.equal(s.length, 3);
  assert.ok(s[1].startsWith('Proven track record'));
  assert.ok(s[2].startsWith('Skilled in system architecture'));
  assert.equal(s.join(' '), profile.summary);
  assert.equal(sentences('Built with .NET and CI/CD. Done.').length, 2);
});

test('waterfall month arithmetic is end-inclusive', () => {
  const w = waterfall(experience, new Date('2026-03-15'));
  const smart = w.bars.find((b) => b.id === 'smartlink')!;
  const dxc = w.bars.find((b) => b.id === 'dxc')!;
  assert.equal(smart.x0, 9);
  assert.equal(smart.width, 26);
  assert.equal(dxc.x0, 35);
  assert.equal(dxc.x1, 87);
  assert.equal(smart.x1, dxc.x0);
  assert.equal(w.axisEnd, 96);
});

test('invalid month throws', () => {
  assert.throws(() => parseMonth('Foo 2020'), /Unrecognised date/);
});

test('spine progress lights nodes in order', () => {
  const base = { vh: 1000, mainTop: 1000, mainHeight: 4000, nodeTops: [500, 1500, 3000] };
  const start = spineProgress({ ...base, scrollY: 0 });
  assert.deepEqual(start.lit, [false, false, false]);
  assert.equal(start.fill, 0);
  const end = spineProgress({ ...base, scrollY: 10000 });
  assert.deepEqual(end.lit, [true, true, true]);
  assert.equal(end.fill, 1);
});

test('diagram text includes technologies and generic words', () => {
  const t = buildDiagramText(['SQS', 'Angular']);
  assert.ok(t.includes('SQS') && t.includes('Angular') && t.includes('Client'));
});
