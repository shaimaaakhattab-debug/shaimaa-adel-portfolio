import type { EducationItem, LanguageItem } from '../types';

export const education: EducationItem[] = [
  {
    title: 'بكالوريوس الحاسبات والمعلومات',
    institution: 'Ain Shams University',
    detail: 'قسم نظم المعلومات',
    period: '2014 \u2013 2018',
    kind: 'degree',
  },
  {
    title: 'دبلوم مهني في تطوير تطبيقات الويب',
    institution: 'ITI',
    detail: 'Full Stack .NET وتطوير الويب',
    period: '2018 \u2013 2019',
    kind: 'diploma',
  },
  {
    title: 'أساسيات الأنظمة الموزعة',
    institution: 'Udemy Business / DXC Technology',
    period: '2026',
    kind: 'certification',
  },
  {
    title: 'ABP Framework',
    institution: 'YouTube',
    detail: 'تعلّم ذاتي (تطوير مهني)',
    period: '2026',
    kind: 'self-study',
  },
];

export const languages: LanguageItem[] = [
  { name: 'العربية', level: 'اللغة الأم' },
  { name: 'الإنجليزية', level: 'بطلاقة' },
];
