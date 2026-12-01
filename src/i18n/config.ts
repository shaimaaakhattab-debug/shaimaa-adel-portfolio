export const LANGS = ['en', 'ar'] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = 'en';

interface LangMeta {
  htmlLang: string;
  dir: 'ltr' | 'rtl';
  hreflang: string;
  ogLocale: string;
  /** The language's own name, shown in the switcher. */
  label: string;
  /** URL prefix, empty for the default language. */
  prefix: string;
}

// Arabic uses the generic `ar` / `ar_AR`, never `ar-SA`: the site must not imply a Saudi residence.
export const LANG_META: Record<Lang, LangMeta> = {
  en: { htmlLang: 'en', dir: 'ltr', hreflang: 'en', ogLocale: 'en_US', label: 'English', prefix: '' },
  ar: { htmlLang: 'ar', dir: 'rtl', hreflang: 'ar', ogLocale: 'ar_AR', label: 'العربية', prefix: '/ar' },
};
