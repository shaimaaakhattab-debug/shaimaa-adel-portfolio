// Bidi helpers with NO runtime imports, so node --test can load them with the .ts extension.

const ESCAPES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

export function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (c) => ESCAPES[c]);
}

// Characters that can belong to one Latin run: letters, digits, spaces and the punctuation found in technology
// names, versions, emails, URLs and phone numbers. Arabic letters and Arabic punctuation are never in the set,
// so an attached conjunction prefix (و, ب, ل, ك, ف) always stays outside the isolate.
const RUN = /[A-Za-z0-9#+./@:_%=?&,()'\u2019 -]+/g;
const ALNUM = /[A-Za-z0-9]/;
/** Isolated runs up to this many characters get class "nb" (white-space: nowrap in rtl.css). */
export const NOWRAP_MAX = 28;
const count = (s: string, ch: string) => s.split(ch).length - 1;

/** Splits a raw run into [leading, core, trailing] where only the core is isolated. */
function trimRun(run: string): [string, string, string] {
  let start = 0;
  let end = run.length;
  while (start < end) {
    const c = run[start];
    const next = run[start + 1] ?? '';
    if (ALNUM.test(c)) break;
    if (c === '.' && ALNUM.test(next)) break; // .NET
    if (c === '+' && /\d/.test(next)) break; // +20 115 308 7285
    start++; // a leading parenthesis belongs to the surrounding Arabic text
  }
  while (end > start) {
    const c = run[end - 1];
    const body = run.slice(start, end);
    if (ALNUM.test(c) || c === '+' || c === '#' || c === '%') break; // 7+, C#, C++
    if (c === ')' && count(body, ')') <= count(body, '(')) break; // balanced parenthesis closes the run
    if (c === '/' && body.includes('://')) break; // trailing slash of a URL
    end--;
  }
  return [run.slice(0, start), run.slice(start, end), run.slice(end)];
}

/**
 * Wraps Latin technology names, numbers, emails, URLs and phone numbers in <bdi dir="ltr"> so they keep their
 * order inside Arabic text (otherwise ".NET" can render as "NET." and "CI/CD" as "CD/CI"). A Latin run keeps its
 * internal spaces and punctuation as ONE isolate ("ASP.NET Core", "Swagger / OpenAPI", "AWS (Lambda, API Gateway)").
 * The input is HTML-escaped first, so the result is safe for set:html.
 */
export function isolateLatin(text: string): string {
  let out = '';
  let last = 0;
  for (const m of text.matchAll(RUN)) {
    const index = m.index ?? 0;
    if (!ALNUM.test(m[0])) continue;
    const [lead, core, tail] = trimRun(m[0]);
    if (!core) continue;
    // A short term ("Cloud Computing", "Event-Driven Architecture") must not break across lines; long runs
    // (an AWS service list, a URL) may wrap, so they are left without the class.
    const attrs = core.length <= NOWRAP_MAX ? ' class="nb"' : '';
    out += escapeHtml(text.slice(last, index)) + escapeHtml(lead) + `<bdi dir="ltr"${attrs}>${escapeHtml(core)}</bdi>`;
    // The trailing punctuation belongs to the surrounding Arabic text.
    last = index + m[0].length - tail.length;
  }
  return out + escapeHtml(text.slice(last));
}

export function isLatinOnly(text: string): boolean {
  return /^[\x20-\x7E]+$/.test(text);
}
