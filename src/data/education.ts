import type { EducationItem, LanguageItem } from './types';

export const education: EducationItem[] = [
  {
    title: 'Bachelor of Computer and Information Science',
    institution: 'Ain Shams University',
    detail: 'Information Systems Department',
    period: '2014 \u2013 2018',
    kind: 'degree',
  },
  {
    title: 'Professional Diploma in Web Application Development',
    institution: 'ITI',
    detail: 'Full Stack .NET & Web Development',
    period: '2018 \u2013 2019',
    kind: 'diploma',
  },
  {
    title: 'Fundamentals of Distributed Systems',
    institution: 'Udemy Business / DXC Technology',
    period: '2026',
    kind: 'certification',
  },
  {
    title: 'ABP Framework',
    institution: 'YouTube',
    detail: 'Self-study (professional development)',
    period: '2026',
    kind: 'self-study',
  },
];

export const languages: LanguageItem[] = [
  { name: 'Arabic', level: 'Native' },
  { name: 'English', level: 'Fluent' },
];
