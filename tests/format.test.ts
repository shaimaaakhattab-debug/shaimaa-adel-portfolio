import test from 'node:test';
import assert from 'node:assert/strict';
import { MONTHS_AR, formatEnd, formatMonth, formatRange } from '../src/i18n/format.ts';

test('there are twelve Arabic month names', () => {
  assert.equal(MONTHS_AR.length, 12);
  assert.equal(new Set(MONTHS_AR).size, 12);
});

test('formatMonth keeps English and translates the month for Arabic with Western digits', () => {
  assert.equal(formatMonth('en', 'Dec 2021'), 'Dec 2021');
  assert.equal(formatMonth('ar', 'Dec 2021'), 'ديسمبر 2021');
  assert.equal(formatMonth('ar', 'Jan 2020'), 'يناير 2020');
  assert.equal(formatMonth('ar', 'Oct 2019'), 'أكتوبر 2019');
  assert.match(formatMonth('ar', 'May 2018'), /2018$/);
  assert.throws(() => formatMonth('ar', 'Foo 2020'), /Unrecognised date/);
});

test('formatEnd handles Present', () => {
  assert.equal(formatEnd('en', 'Present'), 'Present');
  assert.equal(formatEnd('ar', 'Present'), 'حتى الآن');
  assert.equal(formatEnd('ar', 'Nov 2021'), 'نوفمبر 2021');
});

test('formatRange joins with an en dash', () => {
  assert.equal(formatRange('en', 'Oct 2019', 'Nov 2021'), 'Oct 2019 \u2013 Nov 2021');
  assert.equal(formatRange('en', 'Dec 2021', 'Present'), 'Dec 2021 \u2013 Present');
  assert.equal(formatRange('ar', 'Dec 2021', 'Present'), 'ديسمبر 2021 \u2013 حتى الآن');
  assert.equal(formatRange('ar', 'Oct 2019', 'Nov 2021'), 'أكتوبر 2019 \u2013 نوفمبر 2021');
});
