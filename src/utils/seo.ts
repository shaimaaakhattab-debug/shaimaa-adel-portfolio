import { OG_IMAGE, SITE_NAME, SITE_URL } from '../config/site';

export function absoluteUrl(path: string): string {
  return new URL(path, SITE_URL).toString();
}

export function pageTitle(title?: string): string {
  return title ? `${title} | ${SITE_NAME}` : SITE_NAME;
}

export function canonicalFor(pathname: string): string {
  const clean = pathname === '/' ? '/' : pathname.replace(/\/?$/, '/');
  return absoluteUrl(clean);
}

export function ogImageUrl(): string {
  return absoluteUrl(OG_IMAGE);
}
