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

export type Pt = [number, number];
export interface PacketStop {
  offset: number;
  x: number;
  y: number;
}

function segmentLengths(points: Pt[]): number[] {
  return points.slice(1).map((p, i) => Math.hypot(p[0] - points[i][0], p[1] - points[i][1]));
}

/**
 * Keyframe stops for a packet that moves at constant speed along a polyline.
 * offset is a percentage in 0..end, proportional to the distance travelled.
 */
export function packetKeyframes(points: Pt[], end = 100): PacketStop[] {
  if (points.length < 2) throw new Error('A packet path needs at least two points');
  const lens = segmentLengths(points);
  const total = lens.reduce((a, b) => a + b, 0);
  if (total === 0) throw new Error('A packet path needs a non-zero length');
  let run = 0;
  return points.map((p, i) => {
    if (i > 0) run += lens[i - 1];
    return { offset: Math.round((run / total) * end * 100) / 100, x: p[0], y: p[1] };
  });
}

/** Point at fraction t (0..1) of the polyline length. Used for the static rest position. */
export function pointAt(points: Pt[], t: number): Pt {
  const lens = segmentLengths(points);
  const total = lens.reduce((a, b) => a + b, 0);
  let target = Math.min(1, Math.max(0, t)) * total;
  for (let i = 0; i < lens.length; i++) {
    if (target <= lens[i] || i === lens.length - 1) {
      const f = lens[i] === 0 ? 0 : Math.min(1, target / lens[i]);
      return [points[i][0] + (points[i + 1][0] - points[i][0]) * f, points[i][1] + (points[i + 1][1] - points[i][1]) * f];
    }
    target -= lens[i];
  }
  return points[0];
}

/** Samples a cubic Bezier into n+1 polyline points. */
export function sampleCubic(p0: Pt, p1: Pt, p2: Pt, p3: Pt, n = 24): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const u = 1 - t;
    const f = (k: number) => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k];
    out.push([Math.round(f(0) * 100) / 100, Math.round(f(1) * 100) / 100]);
  }
  return out;
}

/** CSS @keyframes text for a packet. The packet fades in at the start and out at the end. */
export function packetCss(name: string, points: Pt[], opts: { end?: number; bounce?: boolean } = {}): string {
  const end = opts.end ?? 100;
  const pts = opts.bounce ? [...points, ...points.slice(0, -1).reverse()] : points;
  const stops = packetKeyframes(pts, end);
  const rules = stops.map((s, i) => {
    const fade = !opts.bounce && (i === 0 || (i === stops.length - 1 && end === 100)) ? ';opacity:0' : '';
    return `${s.offset}%{transform:translate(${s.x}px,${s.y}px)${fade}}`;
  });
  if (!opts.bounce) rules.push(`${Math.round(end * 4) / 100}%{opacity:1}`, `${Math.round(end * 94) / 100}%{opacity:1}`);
  if (!opts.bounce && end < 100) {
    const last = stops[stops.length - 1];
    rules.push(`${Math.min(100, end + 1)}%{transform:translate(${last.x}px,${last.y}px);opacity:0}`, `100%{transform:translate(${last.x}px,${last.y}px);opacity:0}`);
  }
  return `@keyframes ${name}{${rules.join('')}}`;
}

/** Allow-list of words that may appear as text inside the generic case-study diagrams. */
export function buildDiagramText(technologies: string[]): string[] {
  const generic = [
    'Client',
    'API',
    'Gateway',
    'Edge',
    'JWT',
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
    'Browser',
    'Controllers',
    'Razor views',
    'ContentService',
    'SiteSettings',
    'Contact form',
    'HTML',
    'HTTP',
    'SMTP',
    'Generic, high-level view',
    'Illustrative system diagram',
  ];
  return [...new Set([...generic, ...technologies])];
}
