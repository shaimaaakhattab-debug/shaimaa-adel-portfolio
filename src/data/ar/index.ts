// Arabic portfolio data. Glossary (kept consistent across every file in this folder and src/i18n/ui.ts):
// Established technical terms stay in English (owner decision); only the explanatory text around them is Arabic:
//   Microservices, Backend / Backend Development, Frontend, Full-Stack, Cloud-Native, Cloud Computing, Serverless,
//   Event-Driven Architecture, Software / System Architecture, Architecture Reviews, Code Reviews, Pair Programming,
//   Sprint Planning, Unit Tests, Integration Tests, Stored Procedures, RESTful APIs, DevOps, CI/CD,
//   Agile/Scrum, SEO. They are isolated with <bdi dir="ltr"> at render time.
//   regression bugs          -> الأخطاء التي تؤثر على وظائف كانت تعمل سابقًا (owner decision; not "الانحدار")
//   Team Lead                -> قائدة فريق
//   mentoring                -> التوجيه والإرشاد الفني
//   Developers led           -> مطوّرين تحت قيادتي
//   1.5+ years               -> لأكثر من سنة ونصف
// Technology names, company names without an official Arabic name (DXC Technology Egypt, Smart Link,
// Lloyd's London Market, Ain Shams University, ITI) stay Latin. Feminine forms are used for Shaimaa throughout.
// Numbers use Western digits (0-9). Dates stay machine-readable English strings; src/i18n/format.ts localizes them.
export { profile } from './profile';
export { experience } from './experience';
export { projects } from './projects';
export { skills } from './skills';
export { education, languages } from './education';
export { leadership } from './leadership';
