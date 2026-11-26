import type { SkillGroup } from './types';

export const skills: SkillGroup[] = [
  {
    title: 'Backend Engineering',
    items: ['C#', 'ASP.NET Core', '.NET Core', 'ASP.NET MVC', 'Entity Framework', 'LINQ', 'REST APIs', 'ABP Framework'],
  },
  {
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
    title: 'Cloud & DevOps',
    items: ['AWS (Lambda, API Gateway, SQS, SNS, DynamoDB, ElastiCache)', 'Docker', 'CI/CD', 'Git'],
  },
  {
    title: 'Databases',
    items: ['SQL Server', 'DynamoDB', 'Stored Procedures'],
  },
  {
    title: 'Testing & Engineering Practices',
    items: ['xUnit', 'NUnit', 'SonarQube', 'Kibana'],
  },
  {
    title: 'Security',
    items: ['JWT Authentication & Authorization', 'OAuth2'],
    extra: true,
  },
  {
    title: 'API & Documentation',
    items: ['RESTful API Design', 'Swagger / OpenAPI'],
    extra: true,
  },
  {
    title: 'Frontend (Supporting)',
    items: ['Angular', 'JavaScript', 'HTML', 'CSS', 'Bootstrap'],
    extra: true,
  },
];
