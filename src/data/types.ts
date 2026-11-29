export interface QuickFact {
  value: string;
  label: string;
}

export interface Profile {
  name: string;
  headline: string;
  location: string;
  intro: string;
  summary: string;
  quickFacts: QuickFact[];
  strengths: string[];
  background: string;
}

export interface ExperienceGroup {
  title: string;
  points: string[];
}

export interface Experience {
  id: string;
  role: string;
  company: string;
  location: string;
  start: string;
  end: string;
  featured: boolean;
  groups: ExperienceGroup[];
  environment: string[];
}

export type DiagramKind = 'lloyds' | 'networking' | 'coreaudit';

export interface Screenshot {
  src: string;
  width: number;
  height: number;
  alt: string;
  device: 'desktop' | 'mobile';
  caption: string;
}

export interface Project {
  slug: string;
  title: string;
  shortTitle: string;
  role: string;
  employer?: string;
  summary: string;
  context: string;
  scope: string[];
  architectureNote: string;
  diagram: DiagramKind;
  diagramLabel: string;
  technologies: string[];
  contribution: string[];
  confidentialityNote?: string;
  metaDescription: string;
  /** Visible category label, e.g. for freelance work. */
  category?: string;
  client?: string;
  liveUrl?: string;
  /** Responsive and RTL notes, shown as their own section. */
  responsive?: string[];
  screenshots?: Screenshot[];
}

export interface SkillGroup {
  title: string;
  items: string[];
  extra?: boolean;
}

export interface EducationItem {
  title: string;
  institution: string;
  detail?: string;
  period: string;
  kind: 'degree' | 'diploma' | 'certification' | 'self-study';
}

export interface LanguageItem {
  name: string;
  level: string;
}

export interface LeadershipPoint {
  title: string;
  text: string;
}
