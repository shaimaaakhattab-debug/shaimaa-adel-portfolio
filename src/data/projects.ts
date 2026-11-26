import type { Project } from './types';

export const projects: Project[] = [
  {
    slug: 'lloyds-london-market',
    title: 'Lloyd\u2019s Insurance Platform',
    shortTitle: 'Lloyd\u2019s London Market',
    role: 'Senior Backend Engineer and Team Lead',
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
      'Served as Senior Backend Engineer and Team Lead, contributing to architecture, API development, and team delivery.',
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
      'Case study: enterprise insurance platform for Lloyd\u2019s London Market. Microservices on .NET and AWS, led by Shaimaa Adel as Senior Backend Engineer and Team Lead.',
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
];
