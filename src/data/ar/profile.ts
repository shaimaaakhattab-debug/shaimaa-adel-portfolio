import type { Profile } from '../types';

const headlineSegments = ['مهندسة برمجيات أولى', 'Backend Development', '.NET', 'AWS', 'Microservices'];

const summarySentences: [string, string, string] = [
  'مهندسة برمجيات أولى وقائدة فريق، بخبرة تزيد على 7 سنوات في تصميم أنظمة Backend على مستوى المؤسسات وفق نهج Cloud-Native وتسليمها باستخدام .NET و\u00A0AWS.',
  'خبرة مثبتة في قيادة فرق هندسية سلّمت حلول Microservices معقدة لمنصات تأمين المؤسسات، في قطاعات منظّمة وعالية الطلب.',
  'كفاءة في هندسة الأنظمة و\u00A0CI/CD والاختبار الآلي، وإرشاد فرق التطوير في بيئات Agile.',
];

export const profile: Profile = {
  name: 'شيماء عادل',
  headline: headlineSegments.join(' | '),
  headlineSegments,
  location: 'القاهرة، مصر',
  intro: summarySentences[0],
  summary: summarySentences.join(' '),
  summarySentences,
  quickFacts: [
    { id: 'years', value: '7+', label: 'سنوات من الخبرة' },
    { id: 'led', value: '6+', label: 'مطوّرين تحت قيادتي' },
    { id: 'location', value: 'القاهرة، مصر', label: 'الموقع' },
  ],
  background:
    'أبني أنظمة Backend على مستوى المؤسسات وفق نهج Cloud-Native باستخدام .NET و\u00A0AWS. في DXC Technology Egypt أعمل على منصات تأمين تخدم Lloyd\u2019s London Market، في قطاع منظّم وعالي الطلب. وقبل ذلك، في Smart Link، طوّرتُ تطبيقات ويب للمؤسسات باستخدام ASP.NET Core و\u00A0Angular، وتولّيتُ تسليمها بالكامل.',
  strengths: [
    'هندسة الأنظمة وتصميم Microservices',
    'ASP.NET Core وخدمات Serverless على AWS',
    'CI/CD والاختبار الآلي وجودة الكود',
    'التوجيه الفني وقيادة فرق هندسية تعتمد منهجية Agile',
  ],
};
