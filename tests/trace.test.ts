import test from 'node:test';
import assert from 'node:assert/strict';
import { waterfall, spineProgress, buildDiagramText, parseMonth, packetKeyframes, pointAt, packetCss, sampleCubic } from '../src/utils/trace.ts';
import { profile } from '../src/data/profile.ts';
import { experience } from '../src/data/experience.ts';

test('headline segments rejoin to the headline', () => {
  assert.equal(profile.headlineSegments.join(' | '), profile.headline);
  assert.equal(profile.headline, 'Senior Software Engineer | Backend Development | .NET | AWS | Microservices');
});

test('summary is the three sentences joined', () => {
  const s = profile.summarySentences;
  assert.equal(s.length, 3);
  assert.ok(s[1].startsWith('Proven track record'));
  assert.ok(s[2].startsWith('Skilled in system architecture'));
  assert.equal(s.join(' '), profile.summary);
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

test('packet keyframes are proportional to distance', () => {
  const s = packetKeyframes([[0, 0], [100, 0], [100, 300]]);
  assert.deepEqual(s.map((x) => x.offset), [0, 25, 100]);
  assert.deepEqual([s[2].x, s[2].y], [100, 300]);
  const half = packetKeyframes([[0, 0], [100, 0], [100, 300]], 80);
  assert.equal(half[2].offset, 80);
  assert.throws(() => packetKeyframes([[0, 0]]), /two points/);
  assert.throws(() => packetKeyframes([[1, 1], [1, 1]]), /non-zero/);
});

test('pointAt walks the polyline and packetCss emits keyframes', () => {
  const pts: [number, number][] = [[0, 0], [100, 0], [100, 100]];
  assert.deepEqual(pointAt(pts, 0.5), [100, 0]);
  assert.deepEqual(pointAt(pts, 0.75), [100, 50]);
  assert.deepEqual(pointAt(pts, 2), [100, 100]);
  const css = packetCss('pk-x', pts);
  assert.ok(css.startsWith('@keyframes pk-x{0%{transform:translate(0px,0px);opacity:0}'));
  assert.ok(css.includes('100%{transform:translate(100px,100px);opacity:0}'));
  assert.ok(!packetCss('pk-b', pts, { bounce: true }).includes('opacity'));
  assert.equal(sampleCubic([0, 0], [0, 10], [10, 10], [10, 0], 4).length, 5);
});

test('diagram text includes technologies and generic words', () => {
  const t = buildDiagramText(['SQS', 'Angular']);
  assert.ok(t.includes('SQS') && t.includes('Angular') && t.includes('Client'));
});
