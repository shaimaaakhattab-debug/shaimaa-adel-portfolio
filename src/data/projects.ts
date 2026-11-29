import type { Project } from './types';

export const projects: Project[] = [
  {
    slug: 'lloyds-london-market',
    title: 'Lloyd\u2019s Insurance Platform',
    shortTitle: 'Lloyd\u2019s London Market',
    role: 'Senior Software Engineer (Backend) and Team Lead',
    employer: 'DXC Technology Egypt',
    summary:
      'Enterprise-grade insurance platform serving Lloyd\u2019s London Market, covering policy management, claims processing, premium payments, and a customer self-service portal.',
    context:
      'An enterprise-grade insurance platform serving Lloyd\u2019s London Market, delivered by DXC Technology Egypt in a high-demand, regulated industry. The platform covers policy management, claims processing, premium payments, and a customer self-service portal.',
    scope: [
      'Policy management, claims processing, and premium payment workflows exposed through RESTful APIs.',
      'A customer self-service portal.',
      'Core platform services that deploy independently, isolate faults, and scale horizontally.',
      'Asynchronous workflows and notification pipelines driven by events.',
    ],
    architectureNote:
      'A high-level view of the approach: a microservices architecture with RESTful APIs built on ASP.NET Core, and cloud-native, serverless services on AWS using Lambda and API Gateway. SQS and SNS drive event-driven, asynchronous workflows and notification pipelines, with data in DynamoDB, ElastiCache, and SQL Server. The diagram is generic and intentionally leaves out internal detail.',
    diagram: 'lloyds',
    diagramLabel:
      'Generic architecture diagram: client, API Gateway, ASP.NET Core and Lambda services, SQS and SNS messaging, and data stores (DynamoDB, ElastiCache, SQL Server).',
    technologies: [
      'ASP.NET Core',
      'C#',
      'AWS Lambda',
      'API Gateway',
      'SQS',
      'SNS',
      'DynamoDB',
      'ElastiCache',
      'SQL Server',
      'Docker',
      'JWT',
      'Swagger / OpenAPI',
      'xUnit',
      'NUnit',
      'SonarQube',
      'Kibana',
      'CI/CD',
    ],
    contribution: [
      'Served as Senior Software Engineer (Backend) and Team Lead, contributing to architecture, API development, and team delivery.',
      'Led a backend engineering team of 6+ developers for 1.5+ years, driving delivery of complex insurance platform features on schedule.',
      'Participated in architecture reviews and contributed to technical decision-making.',
      'Designed scalable microservices architecture enabling independent deployment, fault isolation, and horizontal scaling of core platform services.',
      'Built RESTful APIs with ASP.NET Core and implemented JWT-based authentication and role-based authorization across microservices.',
      'Developed serverless services on AWS and used SQS/SNS to implement event-driven architecture for asynchronous workflows and notification pipelines.',
      'Documented APIs with Swagger / OpenAPI, reducing integration time for frontend and third-party teams.',
      'Implemented automated unit and integration tests, enforced quality through SonarQube in CI/CD, and monitored production with Kibana.',
    ],
    confidentialityNote:
      'Details of this project are intentionally kept high-level to respect client confidentiality. Further information can be discussed on request.',
    metaDescription:
      'Case study: enterprise insurance platform for Lloyd\u2019s London Market. Microservices on .NET and AWS, led by Shaimaa Adel as Senior Software Engineer and Team Lead.',
  },
  {
    slug: 'networking-platform',
    title: 'Professional Networking Platform',
    shortTitle: 'Networking Platform',
    role: 'Backend design and implementation',
    summary:
      'Full-stack social networking application built with ASP.NET Core and Angular, featuring user connections, friend management, and real-time messaging.',
    context:
      'A full-stack social networking application built with ASP.NET Core and Angular. It features user connections, friend management, and real-time messaging.',
    scope: [
      'User connections and friend management.',
      'Real-time messaging between users.',
      'A backend API consumed by an Angular client.',
    ],
    architectureNote:
      'A high-level view: an Angular client calls an ASP.NET Core API backed by a data store, and a SignalR-based layer delivers real-time communication to connected clients.',
    diagram: 'networking',
    diagramLabel:
      'Generic architecture diagram: Angular client, ASP.NET Core API, data store, and a SignalR real-time layer.',
    technologies: ['ASP.NET Core', 'C#', 'Angular', 'SignalR', 'REST APIs'],
    contribution: [
      'Designed and implemented the backend API architecture.',
      'Designed and implemented the data models.',
      'Designed and implemented the SignalR-based real-time communication layer.',
    ],
    metaDescription:
      'Case study: professional networking platform with ASP.NET Core, Angular, and SignalR real-time messaging. Backend API architecture and data models by Shaimaa Adel.',
  },
  {
    slug: 'core-audit',
    title: 'Core Audit Corporate Website',
    shortTitle: 'Core Audit',
    category: 'Freelance Project | Corporate Website',
    role: 'Freelance Web Developer',
    client: 'Core Audit, Certified Accountants and Auditors (Saudi Arabia)',
    liveUrl: 'https://coreauditcpa.com/',
    summary:
      'Arabic-first, right-to-left corporate website for an accounting and audit firm, built with ASP.NET Core MVC. It presents the firm\u2019s services and sends contact-form enquiries by email.',
    context:
      'A freelance engagement for a real client, Core Audit, Certified Accountants and Auditors (Saudi Arabia). The website is Arabic-first with a right-to-left layout and a navy and gold identity taken from the firm\u2019s official logo. It is live at coreauditcpa.com.',
    scope: [
      'Home, About, Services and Contact pages, plus a detail page for each service.',
      'A contact form with server-side validation and Arabic messages that emails each enquiry to the firm.',
      'An Arabic-first, right-to-left layout that works on phones and desktops.',
      'Search basics: per-page titles and descriptions, canonical links, Open Graph tags, structured data and a generated sitemap.',
    ],
    architectureNote:
      'A server-rendered ASP.NET Core MVC application with no database. Controllers for Home, About, Services and Contact render Razor views built from shared partials for the header, footer, service cards and call to action. Page copy comes from a central ContentService, and brand and contact details are bound from appsettings.json to a strongly typed SiteSettings class. The Contact controller validates the form and sends it through MailKit over SMTP with SSL.',
    diagram: 'coreaudit',
    diagramLabel:
      'Architecture diagram: the browser calls ASP.NET Core MVC controllers, which render Razor views and partials using ContentService and SiteSettings. The contact form posts to the Contact controller, which sends email through MailKit over SMTP.',
    technologies: [
      'ASP.NET Core MVC',
      '.NET 8',
      'C#',
      'Razor',
      'Bootstrap 5 RTL',
      'Bootstrap Icons',
      'MailKit',
      'Vanilla JavaScript',
      'xUnit',
      'Moq',
    ],
    contribution: [
      'Developed the website for the client as a freelance project, using ASP.NET Core MVC with Razor views.',
      'Built reusable Razor partials for the header, footer, service cards and call-to-action sections.',
      'Centralised the Arabic page content in a ContentService and bound brand and contact details to a strongly typed SiteSettings configuration.',
      'Implemented the contact form with server-side validation, Arabic messages, antiforgery protection and a honeypot spam field, sending enquiries through MailKit over SMTP with SSL.',
      'Styled the layout with Bootstrap 5 RTL and a custom stylesheet using the navy and gold palette from the official logo, with the Cairo and Tajawal Arabic fonts.',
      'Added small vanilla JavaScript enhancements: a back-to-top button and mobile navigation behaviour.',
      'Added per-page SEO metadata, Open Graph tags, structured data and a sitemap generated from the site routes.',
      'Wrote unit tests with xUnit and Moq for the contact flow, content service, email senders and sitemap.',
    ],
    responsive: [
      'Arabic-first: the pages are served with lang="ar" and dir="rtl", and the layout uses Bootstrap 5 RTL.',
      'On phones the navigation collapses into a menu that closes on a link tap, an outside click or Escape, and keeps aria-expanded in sync.',
      'A skip-to-content link, semantic landmarks and keyboard-focusable navigation.',
    ],
    screenshots: [
      {
        src: '/images/projects/core-audit/home-desktop.webp',
        width: 1440,
        height: 900,
        device: 'desktop',
        caption: 'Home page, desktop',
        alt: 'Core Audit home page on desktop: a navy hero with the firm name in Arabic and gold, two call-to-action buttons and four highlight tiles.',
      },
      {
        src: '/images/projects/core-audit/services-desktop.webp',
        width: 1440,
        height: 900,
        device: 'desktop',
        caption: 'Services page, desktop',
        alt: 'Core Audit services page on desktop: a navy title band above illustrated cards for external audit, accounting and bookkeeping, and tax and financial consulting, laid out right to left.',
      },
      {
        src: '/images/projects/core-audit/contact-desktop.webp',
        width: 1440,
        height: 900,
        device: 'desktop',
        caption: 'Contact page, desktop',
        alt: 'Core Audit contact page on desktop: the enquiry form with name, email, phone, service and message fields beside a navy panel of contact details.',
      },
      {
        src: '/images/projects/core-audit/home-mobile.webp',
        width: 780,
        height: 1688,
        device: 'mobile',
        caption: 'Home page, mobile',
        alt: 'Core Audit home page on a phone: the menu button, the firm name in Arabic and two full-width call-to-action buttons.',
      },
      {
        src: '/images/projects/core-audit/services-mobile.webp',
        width: 780,
        height: 1688,
        device: 'mobile',
        caption: 'Services page, mobile',
        alt: 'Core Audit services page on a phone: the title band and the first service card, external audit, in a single column.',
      },
    ],
    metaDescription:
      'Case study: freelance corporate website for Core Audit, Certified Accountants and Auditors. Arabic-first RTL site built by Shaimaa Adel with ASP.NET Core MVC, Razor and MailKit.',
  },
];
