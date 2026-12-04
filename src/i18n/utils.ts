import { DEFAULT_LANG, LANGS, LANG_META, type Lang } from './config';
import { ui } from './ui';

export function getLangFromUrl(url: URL): Lang {
  const first = url.pathname.split('/')[1];
  return (LANGS as readonly string[]).includes(first) && first !== DEFAULT_LANG ? (first as Lang) : DEFAULT_LANG;
}

type Dict = (typeof ui)[Lang];

export function useTranslations(lang: Lang): Dict {
  return ui[lang];
}

/** Removes a leading language prefix: '/ar/projects/x/' -> '/projects/x/'. Keeps any hash or query. */
function stripPrefix(path: string): string {
  const m = /^\/ar(?=\/|#|\?|$)/.exec(path);
  const rest = m ? path.slice(m[0].length) : path;
  return rest === '' || rest.startsWith('#') || rest.startsWith('?') ? `/${rest}` : rest;
}

/** Path for `lang`, e.g. localePath('ar', '/#contact') -> '/ar/#contact'. */
export function localePath(lang: Lang, path = '/'): string {
  const p = stripPrefix(path.startsWith('/') ? path : `/${path}`);
  return `${LANG_META[lang].prefix}${p}`;
}

/** The same page in the other language: alternatePath('/ar/projects/x/') -> '/projects/x/'. */
export function alternatePath(pathname: string, hash = ''): string {
  const current = getLangFromUrl(new URL(pathname, 'http://x'));
  const target: Lang = current === 'en' ? 'ar' : 'en';
  const p = stripPrefix(pathname);
  return `${LANG_META[target].prefix}${p}${hash}`;
}

export { isolateLatin, isLatinOnly } from './bidi';

export function otherLang(lang: Lang): Lang {
  return lang === 'en' ? 'ar' : 'en';
}
