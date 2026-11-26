/**
 * Pure helpers for the "Trace" design. No imports, so they run under node --test.
 */

export function headlineSegments(headline: string): string[] {
  return headline.split(' | ');
}

export function sentences(text: string): string[] {
  return text.split(/(?<=[.!?])\s+/);
}

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

/** Parses "Dec 2021" into { month: 0..11, year }. Throws on anything else. */
export function parseMonth(value: string): { month: number; year: number } {
  const m = /^([A-Za-z]{3})\s+(\d{4})$/.exec(value.trim());
  const month = m ? MONTHS.indexOf(m[1].toLowerCase()) : -1;
  if (!m || month < 0) throw new Error(`Unrecognised date: ${value}`);
  return { month, year: Number(m[2]) };
}

export function monthIndex(value: string, axisStartYear: number): number {
  const { month, year } = parseMonth(value);
  return (year - axisStartYear) * 12 + month;
}

export interface WaterfallInput {
  id: string;
  start: string;
  end: string;
}
export interface WaterfallBar {
  id: string;
  x0: number;
  x1: number;
  width: number;
}
export interface WaterfallResult {
  bars: WaterfallBar[];
  axisStartYear: number;
  axisEnd: number;
  ticks: { year: number; at: number }[];
}

/** Month positions with the end month inclusive. January of the earliest start year is 0. */
export function waterfall(items: WaterfallInput[], now: Date): WaterfallResult {
  const axisStartYear = Math.min(...items.map((i) => parseMonth(i.start).year));
  const nowYear = now.getFullYear();
  const nowIndex = (nowYear - axisStartYear) * 12 + now.getMonth();
  const bars = items.map((i) => {
    const x0 = monthIndex(i.start, axisStartYear);
    const x1 = (i.end.trim().toLowerCase() === 'present' ? nowIndex : monthIndex(i.end, axisStartYear)) + 1;
    return { id: i.id, x0, x1, width: x1 - x0 };
  });
  const axisEnd = (nowYear - axisStartYear + 1) * 12;
  const ticks: { year: number; at: number }[] = [];
  for (let y = axisStartYear; y <= nowYear; y++) ticks.push({ year: y, at: (y - axisStartYear) * 12 });
  return { bars, axisStartYear, axisEnd, ticks };
}

export interface SpineInput {
  scrollY: number;
  vh: number;
  mainTop: number;
  mainHeight: number;
  nodeTops: number[];
}

/** Scroll progress along the trace spine. lit[i] is true once the packet reaches node i. */
export function spineProgress({ scrollY, vh, mainTop, mainHeight, nodeTops }: SpineInput): {
  p: number;
  fill: number;
  lit: boolean[];
} {
  const raw = (scrollY + 0.6 * vh - mainTop) / mainHeight;
  const p = Math.min(1, Math.max(0, raw));
  const y = p * mainHeight;
  const first = nodeTops[0] ?? 0;
  const last = nodeTops[nodeTops.length - 1] ?? first;
  const span = Math.max(1, last - first);
  const fill = Math.min(1, Math.max(0, (y - first) / span));
  return { p, fill, lit: nodeTops.map((t) => t <= y) };
}

/** Allow-list of words that may appear as text inside the generic case-study diagrams. */
export function buildDiagramText(technologies: string[]): string[] {
  const generic = [
    'Client',
    'API',
    'Gateway',
    'Services',
    'Service',
    'Messaging',
    'Data',
    'Data store',
    'Real-time',
    'REST',
    'Events',
    'Queue',
    'Store',
    'Generic, high-level view',
    'Illustrative system diagram',
  ];
  return [...new Set([...generic, ...technologies])];
}
