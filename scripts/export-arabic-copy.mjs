// Writes the owner's Arabic review copy: every Arabic string next to its English source, in render order.
// Usage: node scripts/export-arabic-copy.mjs   ->  d:\proj\ShaimaaPortfolioNew\.review\bilingual\arabic-copy.md
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { ui } from '../src/i18n/ui.ts';
import { formatRange } from '../src/i18n/format.ts';
import { profile as enProfile } from '../src/data/profile.ts';
import { experience as enExperience } from '../src/data/experience.ts';
import { projects as enProjects } from '../src/data/projects.ts';
import { skills as enSkills } from '../src/data/skills.ts';
import { leadership as enLeadership } from '../src/data/leadership.ts';
import { education as enEducation, languages as enLanguages } from '../src/data/education.ts';
import { profile as arProfile } from '../src/data/ar/profile.ts';
import { experience as arExperience } from '../src/data/ar/experience.ts';
import { projects as arProjects } from '../src/data/ar/projects.ts';
import { skills as arSkills } from '../src/data/ar/skills.ts';
import { leadership as arLeadership } from '../src/data/ar/leadership.ts';
import { education as arEducation, languages as arLanguages } from '../src/data/ar/education.ts';

const OUT = 'd:\\proj\\ShaimaaPortfolioNew\\.review\\bilingual\\arabic-copy.md';
const { en, ar } = ui;

const cell = (s) => String(s ?? '').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
let md = '';
const h = (level, text) => (md += `\n${'#'.repeat(level)} ${text}\n\n`);
const table = (rows) => {
  md += '| Item | English source | Arabic |\n| --- | --- | --- |\n';
  for (const [label, e, a] of rows) {
    if (e === undefined && a === undefined) continue;
    md += `| ${cell(label)} | ${cell(e)} | ${cell(a)} |\n`;
  }
  md += '\n';
};
const list = (label, e = [], a = []) => e.map((x, i) => [`${label} ${i + 1}`, x, a[i]]);

md += '# Arabic copy for review\n\n';
md +=
  'Every Arabic string of the bilingual portfolio next to its English source, in render order. Arabic uses feminine forms for Shaimaa, Western digits (0-9), and keeps technology names in Latin. Latin names are isolated for right-to-left display when the page is rendered. Please mark any wording you want changed.\n';

h(2, 'Header and navigation');
table([
  ['Skip link', en.skip, ar.skip],
  ['Brand', en.brand.name, ar.brand.name],
  ['Brand link label', en.brand.home, ar.brand.home],
  ['Primary navigation label', en.nav.primary, ar.nav.primary],
  ['Mobile navigation label', en.nav.mobile, ar.nav.mobile],
  ...['about', 'experience', 'projects', 'skills', 'leadership', 'education', 'contact'].map((k) => [`Nav: ${k}`, en.nav[k], ar.nav[k]]),
  ['Menu button', en.nav.menu, ar.nav.menu],
  ['Close menu', en.nav.closeMenu, ar.nav.closeMenu],
  ['Hire me (primary button)', en.cta.hire, ar.cta.hire],
  ['Language switcher (visible text)', en.lang.switchLabel, ar.lang.switchLabel],
  ['Language switcher (accessible label)', en.lang.switchAria, ar.lang.switchAria],
  ['Theme toggle', en.a11y.themeToggle, ar.a11y.themeToggle],
]);

h(2, 'Hero');
table([
  ['Availability badge', en.hero.availability, ar.hero.availability],
  ['Name', enProfile.name, arProfile.name],
  ...list('Headline segment', enProfile.headlineSegments, arProfile.headlineSegments),
  ['Headline', enProfile.headline, arProfile.headline],
  ['Introduction', enProfile.intro, arProfile.intro],
  ['Download CV button', en.cta.cv, ar.cta.cv],
  ['Location label', en.hero.locationLabel, ar.hero.locationLabel],
  ['Location line', en.hero.location, ar.hero.location],
  ...enProfile.quickFacts.map((f, i) => [`Quick fact: ${f.id}`, `${f.value} ${f.label}`, `${arProfile.quickFacts[i].value} ${arProfile.quickFacts[i].label}`]),
]);

h(2, 'About');
table([
  ['Section kicker', `${en.sections.kickerPrefix}${en.sections.labels.about}`, `${ar.sections.kickerPrefix}${ar.sections.labels.about}`],
  ['Section title', en.sections.titles.about, ar.sections.titles.about],
  ['Profile label', en.sections.profile, ar.sections.profile],
  ...list('Profile sentence', enProfile.summarySentences, arProfile.summarySentences),
  ['Background label', en.sections.background, ar.sections.background],
  ['Background', enProfile.background, arProfile.background],
  ...list('Strength', enProfile.strengths, arProfile.strengths),
]);

h(2, 'Experience');
table([
  ['Section kicker', `${en.sections.kickerPrefix}${en.sections.labels.experience}`, `${ar.sections.kickerPrefix}${ar.sections.labels.experience}`],
  ['Section title', en.sections.titles.experience, ar.sections.titles.experience],
  ['Environment label', en.sections.environment, ar.sections.environment],
  ['Points counter (3)', en.sections.points(3), '(not shown on the Arabic site)'],
  ['Case study link', en.sections.readLloyds, ar.sections.readLloyds],
]);
enExperience.forEach((e, i) => {
  const a = arExperience[i];
  h(3, `${e.company}`);
  table([
    ['Role', e.role, a.role],
    ['Company', e.company, a.company],
    ['Location', e.location, a.location],
    ['Dates', formatRange('en', e.start, e.end), formatRange('ar', a.start, a.end)],
    ...e.groups.flatMap((g, gi) => [
      [`Group ${gi + 1} title`, g.title, a.groups[gi].title],
      ...list(`Group ${gi + 1} point`, g.points, a.groups[gi].points),
    ]),
    ['Environment (unchanged technology names)', e.environment.join(', '), a.environment.join(', ')],
  ]);
});

h(2, 'Projects section');
table([
  ['Section kicker', `${en.sections.kickerPrefix}${en.sections.labels.projects}`, `${ar.sections.kickerPrefix}${ar.sections.labels.projects}`],
  ['Section title', en.sections.titles.projects, ar.sections.titles.projects],
  ['Card label', en.sections.caseStudy, ar.sections.caseStudy],
  ['Card link', en.sections.readCaseStudy, ar.sections.readCaseStudy],
  ...enProjects.map((p, i) => [`Card: ${p.slug}`, `${p.title}. ${p.summary}`, `${arProjects[i].title}. ${arProjects[i].summary}`]),
]);

h(2, 'Skills');
table([
  ['Section kicker', `${en.sections.kickerPrefix}${en.sections.labels.skills}`, `${ar.sections.kickerPrefix}${ar.sections.labels.skills}`],
  ['Section title', en.sections.titles.skills, ar.sections.titles.skills],
  ['Additional skills label', en.sections.also, ar.sections.also],
  ...enSkills.map((s, i) => [`Group: ${s.id}`, `${s.title}: ${s.items.join(', ')}`, `${arSkills[i].title}: ${arSkills[i].items.join(', ')}`]),
]);

h(2, 'Leadership');
table([
  ['Section kicker', `${en.sections.kickerPrefix}${en.sections.labels.leadership}`, `${ar.sections.kickerPrefix}${ar.sections.labels.leadership}`],
  ['Section title', en.sections.titles.leadership, ar.sections.titles.leadership],
  ['Region label', en.a11y.leadershipRegion, ar.a11y.leadershipRegion],
  ...enLeadership.flatMap((l, i) => [
    [`Point ${i + 1} title`, l.title, arLeadership[i].title],
    [`Point ${i + 1} text`, l.text, arLeadership[i].text],
  ]),
]);

h(2, 'Education and languages');
table([
  ['Section kicker', `${en.sections.kickerPrefix}${en.sections.labels.education}`, `${ar.sections.kickerPrefix}${ar.sections.labels.education}`],
  ['Section title', en.sections.titles.education, ar.sections.titles.education],
  ['Languages label', en.sections.languages, ar.sections.languages],
  ...enEducation.flatMap((e, i) => [
    [`Item ${i + 1} title`, e.title, arEducation[i].title],
    [`Item ${i + 1} institution`, e.institution, arEducation[i].institution],
    [`Item ${i + 1} detail`, e.detail, arEducation[i].detail],
    [`Item ${i + 1} period`, e.period, arEducation[i].period],
  ]),
  ...enLanguages.map((l, i) => [`Language ${i + 1}`, `${l.name} (${l.level})`, `${arLanguages[i].name} (${arLanguages[i].level})`]),
]);

h(2, 'Contact');
table([
  ['Section kicker', `${en.sections.kickerPrefix}${en.sections.labels.contact}`, `${ar.sections.kickerPrefix}${ar.sections.labels.contact}`],
  ['Section title', en.sections.titles.contact, ar.sections.titles.contact],
  ['Lead', en.contact.lead, ar.contact.lead],
  ['Availability and location note', en.contact.note, ar.contact.note],
  ['Email label', en.contact.email, ar.contact.email],
  ['Phone label', en.contact.phone, ar.contact.phone],
  ['Location label', en.contact.location, ar.contact.location],
  ['Location value', enProfile.location, arProfile.location],
  ['LinkedIn button', en.contact.linkedin, ar.contact.linkedin],
  ['Email button', en.contact.sendEmail, ar.contact.sendEmail],
  ['Email subject', en.contact.mailtoSubject, ar.contact.mailtoSubject],
]);

h(2, 'Footer');
table([
  ['Back to top', en.footer.backToTop, ar.footer.backToTop],
  ['Email', en.footer.email, ar.footer.email],
  ['LinkedIn', en.footer.linkedin, ar.footer.linkedin],
  ['Availability line', en.footer.availability, ar.footer.availability],
]);

h(2, 'Accessibility labels');
table([
  ['Section prefix', en.a11y.section, ar.a11y.section],
  ['New tab note', en.a11y.newTab, ar.a11y.newTab],
  ['Breadcrumb', en.a11y.breadcrumb, ar.a11y.breadcrumb],
  ['Case studies navigation', en.a11y.caseStudies, ar.a11y.caseStudies],
  ['Diagram title', en.diagram.topologyTitle, ar.diagram.topologyTitle],
  ['Diagram description', en.diagram.topologyDesc, ar.diagram.topologyDesc],
  ['Diagram description (mobile)', en.diagram.topologyMobileDesc, ar.diagram.topologyMobileDesc],
  ['Diagram caption', en.diagram.generic, ar.diagram.generic],
]);

enProjects.forEach((p, i) => {
  const a = arProjects[i];
  h(2, `Case study: ${p.shortTitle}  (/ar/projects/${p.slug}/)`);
  const cs = en.caseStudy;
  const acs = ar.caseStudy;
  table([
    ['Breadcrumb: home', cs.home, acs.home],
    ['Breadcrumb: projects', cs.projects, acs.projects],
    ['Eyebrow', cs.eyebrow, acs.eyebrow],
    ['Title', p.title, a.title],
    ['Short title', p.shortTitle, a.shortTitle],
    ['Category', p.category, a.category],
    ['Summary', p.summary, a.summary],
    ['Role label', cs.role, acs.role],
    ['Role', p.role, a.role],
    ['Employer label', cs.employer, acs.employer],
    ['Employer', p.employer, a.employer],
    ['Client label', cs.client, acs.client],
    ['Client', p.client, a.client],
    ['Live site label', cs.liveSite, acs.liveSite],
    ['Context heading', cs.context, acs.context],
    ['Context', p.context, a.context],
    ['Scope heading', cs.scope, acs.scope],
    ...list('Scope', p.scope, a.scope),
    ['Architecture heading', cs.architecture, acs.architecture],
    ['Architecture note', p.architectureNote, a.architectureNote],
    ['Diagram description', p.diagramLabel, a.diagramLabel],
    ['Diagram text heading', cs.textDescription, acs.textDescription],
    ['Technologies heading', cs.technologies, acs.technologies],
    ['Technologies (unchanged)', p.technologies.join(', '), a.technologies.join(', ')],
    ['Contribution heading', cs.contribution, acs.contribution],
    ['Built heading', cs.built, acs.built],
    ...list('Contribution', p.contribution, a.contribution),
    ['Confidentiality heading', cs.confidentiality, acs.confidentiality],
    ['Confidentiality note', p.confidentialityNote, a.confidentialityNote],
    ['Responsive heading', cs.responsive, acs.responsive],
    ...list('Responsive note', p.responsive, a.responsive),
    ['Screenshots heading', cs.screenshots, acs.screenshots],
    ...(p.screenshots ?? []).flatMap((s, si) => [
      [`Screenshot ${si + 1} caption`, s.caption, a.screenshots[si].caption],
      [`Screenshot ${si + 1} alt text`, s.alt, a.screenshots[si].alt],
    ]),
    ['Back to projects', cs.backToProjects, acs.backToProjects],
    ['Next case study', cs.next, acs.next],
  ]);
});

h(2, '404 page');
table([
  ['Heading', en.notFound.heading, ar.notFound.heading],
  ['Body', en.notFound.body, ar.notFound.body],
  ['Home button', en.notFound.home, ar.notFound.home],
  ['Projects button', en.notFound.projects, ar.notFound.projects],
]);

h(2, 'Metadata (search results and social previews)');
table([
  ['Home page title', en.meta.defaultTitle, ar.meta.defaultTitle],
  ['Home page description', en.meta.homeDescription, ar.meta.homeDescription],
  ['404 title', en.meta.notFoundTitle, ar.meta.notFoundTitle],
  ['404 description', en.meta.notFoundDescription, ar.meta.notFoundDescription],
  ['Case study title suffix', en.meta.caseStudySuffix, ar.meta.caseStudySuffix],
  ...enProjects.map((p, i) => [`Case study description: ${p.slug}`, p.metaDescription, arProjects[i].metaDescription]),
]);

h(2, 'Glossary used');
md +=
  '- Kept in English (established technical terms): Microservices, Backend / Backend Development, Frontend, Full Stack, cloud-native, Cloud Computing, Serverless, Event-Driven Architecture, Software Architecture, Architecture Reviews, Code Reviews, Pair Programming, Sprint Planning, Unit Tests, Integration Tests, Stored Procedures, RESTful APIs, DevOps, CI/CD, Agile/Scrum, SEO, RTL, Structured Data, Sitemap\n- Regression bugs: الأخطاء التي تؤثر على وظائف كانت تعمل سابقًا\n- System architecture as a skill or review subject: هندسة الأنظمة / هندسة النظام\n- Team Lead: قائدة فريق\n- Mentoring: الإرشاد والتوجيه\n- Developers led: مطوّرين تحت قيادتي\n- 1.5+ years: لأكثر من سنة ونصف\n- Kept in Latin: .NET, ASP.NET Core, C#, AWS and its services, SQL Server, DynamoDB, CI/CD, Agile/Scrum, REST, JWT, Docker and all other technology names, plus DXC Technology Egypt, Smart Link, Lloyd\u2019s London Market, Ain Shams University and ITI (no official Arabic names were provided).\n';

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, md, 'utf8');
console.log(`wrote ${OUT} (${md.length} chars)`);
