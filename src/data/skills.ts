import type { SkillGroup } from './types';

export const skills: SkillGroup[] = [
  {
    id: 'backend',
    title: 'Backend Engineering',
    items: ['C#', 'ASP.NET Core', '.NET Core', 'ASP.NET MVC', 'Entity Framework', 'LINQ', 'REST APIs', 'ABP Framework'],
  },
  {
    id: 'architecture',
    title: 'Architecture & Design',
    items: [
      'Microservices',
      'Event-Driven Architecture',
      'Clean Architecture',
      'DDD',
      'SOLID Principles',
      'Design Patterns',
      'OOP',
    ],
  },
  {
    id: 'cloud',
    title: 'Cloud & DevOps',
    items: ['AWS (Lambda, API Gateway, SQS, SNS, DynamoDB, ElastiCache)', 'Docker', 'CI/CD', 'Git'],
  },
  {
    id: 'databases',
    title: 'Databases',
    items: ['SQL Server', 'DynamoDB', 'Stored Procedures'],
  },
  {
    id: 'testing',
    title: 'Testing & Engineering Practices',
    items: ['xUnit', 'NUnit', 'SonarQube', 'Kibana'],
  },
  {
    id: 'security',
    title: 'Security',
    items: ['JWT Authentication & Authorization', 'OAuth2'],
    extra: true,
  },
  {
    id: 'api',
    title: 'API & Documentation',
    items: ['RESTful API Design', 'Swagger / OpenAPI'],
    extra: true,
  },
  {
    id: 'frontend',
    title: 'Frontend (Supporting)',
    items: ['Angular', 'JavaScript', 'HTML', 'CSS', 'Bootstrap'],
    extra: true,
  },
];
