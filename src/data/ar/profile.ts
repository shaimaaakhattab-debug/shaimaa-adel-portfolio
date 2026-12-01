import type { Profile } from '../types';

const headlineSegments = ['مهندسة برمجيات أولى', 'Backend Development', '.NET', 'AWS', 'Microservices'];

const summarySentences: [string, string, string] = [
  'مهندسة برمجيات أولى وقائدة فريق بخبرة تزيد على 7 سنوات في تصميم وتسليم أنظمة Backend بنمط Cloud-Native على مستوى المؤسسات باستخدام .NET وAWS.',
  'لديها سجل مُثبت في قيادة فرق هندسية سلّمت حلول Microservices معقدة لمنصات تأمين المؤسسات، في قطاعات منظّمة وعالية الطلب.',
  'تمتلك مهارات في هندسة الأنظمة وCI/CD والاختبار الآلي، وفي توجيه فرق التطوير في بيئات Agile.',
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
    'أبني أنظمة Backend بنمط Cloud-Native على مستوى المؤسسات باستخدام .NET وAWS. في DXC Technology Egypt أعمل على منصات تأمين تخدم Lloyd\u2019s London Market، في قطاع منظّم وعالي الطلب. وقبل ذلك، في Smart Link، طوّرتُ تطبيقات ويب للمؤسسات وسلّمتها من البداية إلى النهاية باستخدام ASP.NET Core وAngular.',
  strengths: [
    'هندسة الأنظمة وتصميم Microservices',
    'ASP.NET Core وخدمات Serverless على AWS',
    'CI/CD والاختبار الآلي وجودة الكود',
    'التوجيه الفني وقيادة فرق هندسية تعمل بمنهجية Agile',
  ],
};
