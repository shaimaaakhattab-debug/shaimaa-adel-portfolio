export interface QuickFact {
  id: 'years' | 'led' | 'location';
  value: string;
  label: string;
}

export interface Profile {
  name: string;
  /** The headline chips joined with ' | '. */
  headline: string;
  headlineSegments: string[];
  location: string;
  intro: string;
  /** The summary as its three sentences joined with a space. */
  summary: string;
  summarySentences: [string, string, string];
  quickFacts: QuickFact[];
  strengths: string[];
  background: string;
}

export interface ExperienceGroup {
  id: 'leadership' | 'architecture' | 'development' | 'quality' | 'highlights';
  /** Rendered open in the expandable list. */
  openByDefault?: boolean;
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

export type SkillGroupId =
  | 'backend'
  | 'architecture'
  | 'cloud'
  | 'databases'
  | 'testing'
  | 'security'
  | 'api'
  | 'frontend';

export interface SkillGroup {
  id: SkillGroupId;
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
