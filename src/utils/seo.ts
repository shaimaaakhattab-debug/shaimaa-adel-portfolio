import { OG_IMAGES, SITE_URL } from '../config/site';
import type { Lang } from '../i18n/config';
import { getLangFromUrl, localePath, useTranslations } from '../i18n/utils';

export function absoluteUrl(path: string): string {
  return new URL(path, SITE_URL).toString();
}

/** `Title | Brand` in the page language, or the brand name alone. */
export function pageTitle(lang: Lang, title?: string): string {
  const brand = useTranslations(lang).brand.name;
  return title ? `${title} | ${brand}` : brand;
}

export function canonicalFor(pathname: string): string {
  const clean = pathname === '/' ? '/' : pathname.replace(/\/?$/, '/');
  return absoluteUrl(clean);
}

/** Absolute URLs of the same page in each language. x-default is the English page. */
export function alternateUrls(pathname: string): { en: string; ar: string; xDefault: string } {
  const lang = getLangFromUrl(new URL(pathname, SITE_URL));
  const clean = pathname === '/' ? '/' : pathname.replace(/\/?$/, '/');
  const en = absoluteUrl(lang === 'en' ? clean : localePath('en', clean));
  const ar = absoluteUrl(lang === 'ar' ? clean : localePath('ar', clean));
  return { en, ar, xDefault: en };
}

export function ogImageUrl(lang: Lang): string {
  return absoluteUrl(OG_IMAGES[lang]);
}
