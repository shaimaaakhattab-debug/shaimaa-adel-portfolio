import { SITE_URL, socials } from '../config/site';
import { languages } from '../data/education';
import type { Project } from '../data/types';
import type { Lang } from '../i18n/config';
import { localePath, useTranslations } from '../i18n/utils';
import { absoluteUrl, ogImageUrl } from './seo';

// Empty social links are never included. Email and phone are deliberately left out of structured data.
const sameAs = [socials.linkedin, socials.github].filter((u) => Boolean(u));

// The person is one entity (`/#person`) referenced from both languages. The Latin name is the primary name
// and the Arabic spelling is an alternate name on every page.
const NAME = 'Shaimaa Adel';
const NAME_AR = 'شيماء عادل';
const LANGUAGE_CODES: Record<string, string> = { Arabic: 'ar', English: 'en' };

const homeUrl = (lang: Lang) => absoluteUrl(localePath(lang, '/'));

export function personJsonLd(lang: Lang) {
  const t = useTranslations(lang);
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': `${SITE_URL}/#person`,
    name: NAME,
    alternateName: NAME_AR,
    jobTitle: t.meta.jobTitle,
    description: t.meta.homeDescription,
    url: homeUrl(lang),
    image: ogImageUrl(lang),
    // Codes come from the English list: the Arabic data names the languages in Arabic.
    knowsLanguage: languages.map((l) => LANGUAGE_CODES[l.name]).filter(Boolean),
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Cairo',
      addressCountry: 'EG',
    },
    sameAs,
    worksFor: { '@type': 'Organization', name: 'DXC Technology Egypt' },
    alumniOf: { '@type': 'CollegeOrUniversity', name: 'Ain Shams University' },
    knowsAbout: [
      '.NET',
      'ASP.NET Core',
      'C#',
      'AWS',
      'Microservices',
      'Event-Driven Architecture',
      'Clean Architecture',
      'CI/CD',
      'Team leadership',
    ],
  };
}

export function websiteJsonLd(lang: Lang) {
  const t = useTranslations(lang);
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${homeUrl(lang)}#website`,
    name: t.brand.name,
    url: homeUrl(lang),
    inLanguage: lang,
    publisher: { '@id': `${SITE_URL}/#person` },
  };
}

export function profilePageJsonLd(lang: Lang) {
  const t = useTranslations(lang);
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    '@id': `${homeUrl(lang)}#profilepage`,
    url: homeUrl(lang),
    name: t.meta.defaultTitle,
    description: t.meta.homeDescription,
    inLanguage: lang,
    isPartOf: { '@id': `${homeUrl(lang)}#website` },
    mainEntity: { '@id': `${SITE_URL}/#person` },
  };
}

export function breadcrumbJsonLd(lang: Lang, project: Project) {
  const t = useTranslations(lang);
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: t.caseStudy.home, item: homeUrl(lang) },
      { '@type': 'ListItem', position: 2, name: t.caseStudy.projects, item: absoluteUrl(localePath(lang, '/#projects')) },
      {
        '@type': 'ListItem',
        position: 3,
        name: project.shortTitle,
        item: absoluteUrl(localePath(lang, `/projects/${project.slug}/`)),
      },
    ],
  };
}

export function articleJsonLd(lang: Lang, project: Project) {
  const t = useTranslations(lang);
  return {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    headline: `${project.title}${t.meta.caseStudySuffix}`,
    description: project.metaDescription,
    url: absoluteUrl(localePath(lang, `/projects/${project.slug}/`)),
    image: ogImageUrl(lang),
    inLanguage: lang,
    author: { '@type': 'Person', '@id': `${SITE_URL}/#person`, name: NAME, url: homeUrl(lang) },
    about: project.technologies,
    ...(project.liveUrl ? { mentions: { '@type': 'WebSite', name: project.client ?? project.shortTitle, url: project.liveUrl } } : {}),
  };
}
