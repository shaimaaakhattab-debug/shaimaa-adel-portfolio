// Pure date helpers with NO runtime imports, so node --test can load them with the .ts extension.
// Data keeps machine-readable English dates ('Dec 2021', 'Present'); these turn them into display text.
// Arabic uses Western digits (0-9) and the Gregorian month names used across the Arabic-speaking world.

export type FormatLang = 'en' | 'ar';

export const MONTHS_AR = [
  'يناير',
  'فبراير',
  'مارس',
  'أبريل',
  'مايو',
  'يونيو',
  'يوليو',
  'أغسطس',
  'سبتمبر',
  'أكتوبر',
  'نوفمبر',
  'ديسمبر',
];

const MONTHS_EN = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

/** 'Dec 2021' -> en 'Dec 2021', ar 'ديسمبر 2021'. */
export function formatMonth(lang: FormatLang, value: string): string {
  if (lang === 'en') return value;
  const m = /^([A-Za-z]{3})\s+(\d{4})$/.exec(value.trim());
  const index = m ? MONTHS_EN.indexOf(m[1].toLowerCase()) : -1;
  if (!m || index < 0) throw new Error(`Unrecognised date: ${value}`);
  return `${MONTHS_AR[index]} ${m[2]}`;
}

/** 'Present' -> en 'Present', ar 'حتى الآن'. Any other value is formatted as a month. */
export function formatEnd(lang: FormatLang, value: string): string {
  if (value.trim().toLowerCase() === 'present') return lang === 'ar' ? 'حتى الآن' : 'Present';
  return formatMonth(lang, value);
}

/** 'Dec 2021', 'Present' -> 'Dec 2021 – Present' / 'ديسمبر 2021 – حتى الآن' (en dash). */
export function formatRange(lang: FormatLang, start: string, end: string): string {
  return `${formatMonth(lang, start)} \u2013 ${formatEnd(lang, end)}`;
}
