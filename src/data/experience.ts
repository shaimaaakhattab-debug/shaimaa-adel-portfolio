import type { Experience } from './types';

export const experience: Experience[] = [
  {
    id: 'dxc',
    role: 'Senior Software Engineer (Backend) / Team Lead',
    company: 'DXC Technology Egypt',
    location: 'Cairo, Egypt',
    start: 'Dec 2021',
    end: 'Present',
    featured: true,
    groups: [
      {
        id: 'leadership',
        openByDefault: true,
        title: 'Leadership & Team Management',
        points: [
          'Led a backend engineering team of 6+ developers for 1.5+ years, driving delivery of complex insurance platform features on schedule.',
          'Mentored junior and mid-level engineers through code reviews, pair programming, and technical guidance, improving team code quality and velocity.',
          'Supported sprint planning, task allocation, and cross-team coordination within Agile/Scrum delivery cycles.',
        ],
      },
      {
        id: 'architecture',
        openByDefault: true,
        title: 'Architecture & System Design',
        points: [
          'Participated in architecture reviews and contributed to technical decision-making for enterprise insurance solutions serving Lloyd\u2019s London Market.',
          'Designed scalable microservices architecture enabling independent deployment, fault isolation, and horizontal scaling of core platform services.',
        ],
      },
      {
        id: 'development',
        title: 'Development & Delivery',
        points: [
          'Built and maintained RESTful APIs using ASP.NET Core, serving policy management, claims processing, and premium payment workflows.',
          'Implemented JWT-based authentication and role-based authorization across microservices, ensuring secure access control.',
          'Developed cloud-native and serverless services on AWS utilizing Lambda and API Gateway for serverless compute, DynamoDB and ElastiCache for high-throughput data storage and caching, and SQS/SNS to implement event-driven architecture for asynchronous workflows and notification pipelines.',
          'Optimized database performance through SQL Server query tuning and stored procedures.',
          'Created comprehensive API documentation using Swagger / OpenAPI, reducing integration time for frontend and third-party teams.',
        ],
      },
      {
        id: 'quality',
        title: 'Quality & Operations',
        points: [
          'Implemented automated unit and integration testing using xUnit and NUnit, increasing code coverage and reducing regression bugs.',
          'Enforced code quality standards through SonarQube analysis integrated into CI/CD pipelines.',
          'Monitored production environments and investigated incidents using Kibana dashboards.',
          'Managed releases, versioning, and production deployments through automated CI/CD pipelines.',
        ],
      },
    ],
    environment: [
      'ASP.NET Core',
      'C#',
      'AWS (Lambda, API Gateway, SQS, SNS, DynamoDB, ElastiCache)',
      'SQL Server',
      'Docker',
      'SonarQube',
      'Kibana',
      'xUnit',
      'NUnit',
      'JWT',
      'Swagger',
    ],
  },
  {
    id: 'smartlink',
    role: 'Software Engineer',
    company: 'Smart Link',
    location: 'Egypt',
    start: 'Oct 2019',
    end: 'Nov 2021',
    featured: false,
    groups: [
      {
        id: 'highlights',
        title: 'Highlights',
        points: [
          'Developed enterprise web applications using ASP.NET Core and Angular, delivering end-to-end features from backend API to frontend UI.',
          'Delivered new product features and enhancements across full software development lifecycle: design, implementation, testing, and deployment.',
          'Collaborated with cross-functional teams to translate business requirements into technical solutions.',
        ],
      },
    ],
    environment: ['ASP.NET Core', 'Angular', 'SQL Server', 'JavaScript', 'Bootstrap', 'ASP.NET MVC', 'ASP.NET Web Forms'],
  },
];
