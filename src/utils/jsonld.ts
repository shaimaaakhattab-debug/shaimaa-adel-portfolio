import { SITE_NAME, SITE_URL, socials } from '../config/site';
import { profile } from '../data';
import type { Project } from '../data';
import { absoluteUrl, ogImageUrl } from './seo';

// Empty social links are never included. Email and phone are deliberately left out of structured data.
const sameAs = [socials.linkedin, socials.github].filter((u) => Boolean(u));

export function personJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': `${SITE_URL}/#person`,
    name: profile.name,
    jobTitle: 'Senior Software Engineer and Team Lead',
    url: absoluteUrl('/'),
    image: ogImageUrl(),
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

export function websiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    name: SITE_NAME,
    url: absoluteUrl('/'),
    inLanguage: 'en',
    publisher: { '@id': `${SITE_URL}/#person` },
  };
}

export function breadcrumbJsonLd(project: Project) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: absoluteUrl('/') },
      { '@type': 'ListItem', position: 2, name: 'Projects', item: absoluteUrl('/#projects') },
      { '@type': 'ListItem', position: 3, name: project.shortTitle, item: absoluteUrl(`/projects/${project.slug}/`) },
    ],
  };
}

export function articleJsonLd(project: Project) {
  return {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    headline: `${project.title}: case study`,
    description: project.metaDescription,
    url: absoluteUrl(`/projects/${project.slug}/`),
    image: ogImageUrl(),
    inLanguage: 'en',
    author: { '@type': 'Person', name: profile.name, url: absoluteUrl('/') },
    about: project.technologies,
    ...(project.liveUrl ? { mentions: { '@type': 'WebSite', name: project.client ?? project.shortTitle, url: project.liveUrl } } : {}),
  };
}
