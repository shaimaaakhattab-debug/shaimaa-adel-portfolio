import type { Lang } from '../i18n/config';
import * as ar from './ar';
import { education, languages } from './education';
import { experience } from './experience';
import { leadership } from './leadership';
import { profile } from './profile';
import { projects } from './projects';
import { skills } from './skills';

const en = { profile, experience, projects, skills, leadership, education, languages };

export type Content = typeof en;

/** All site content for a language. Components never import the data files directly. */
export function getContent(lang: Lang): Content {
  return lang === 'ar' ? { ...ar } : en;
}

/** The case-study slugs. Both languages build the same pages from this one list. */
export const projectSlugs: string[] = projects.map((p) => p.slug);

/** A project and the next one in the list (wraps around), for the case-study pager. */
export function getProjectPair(lang: Lang, slug: string) {
  const list = getContent(lang).projects;
  const i = list.findIndex((p) => p.slug === slug);
  if (i < 0) throw new Error(`Unknown project slug: ${slug}`);
  return { project: list[i], other: list[(i + 1) % list.length] };
}
