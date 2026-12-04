import type { Experience } from '../types';

// start/end stay machine-readable English strings ('Dec 2021', 'Present'); format.ts localizes them for display.
export const experience: Experience[] = [
  {
    id: 'dxc',
    role: 'مهندسة برمجيات أولى (Backend) / قائدة فريق',
    company: 'DXC Technology Egypt',
    location: 'القاهرة، مصر',
    start: 'Dec 2021',
    end: 'Present',
    featured: true,
    groups: [
      {
        id: 'leadership',
        openByDefault: true,
        title: 'القيادة وإدارة الفريق',
        points: [
          'قدتُ فريق Backend يضم 6+ مطوّرين لأكثر من سنة ونصف، وأدرتُ تسليم ميزات معقدة لمنصة التأمين في مواعيدها المحددة.',
          'أرشدتُ مهندسين مبتدئين ومتوسطي الخبرة عبر Code Reviews و\u00A0Pair Programming والتوجيه التقني، مما حسّن جودة الكود لدى الفريق وسرعة إنجازه.',
          'ساندتُ الفريق في Sprint Planning وتوزيع المهام والتنسيق بين الفرق، ضمن دورات تسليم وفق Agile/Scrum.',
        ],
      },
      {
        id: 'architecture',
        openByDefault: true,
        title: 'Software Architecture وتصميم الأنظمة',
        points: [
          'شاركتُ في Architecture Reviews، وأسهمتُ في القرارات التقنية لحلول تأمين مؤسسية تخدم Lloyd\u2019s London Market.',
          'صمّمتُ Microservices Architecture قابلة للتوسع، تتيح النشر المستقل للخدمات الأساسية في المنصة وعزل الأعطال والتوسع الأفقي.',
        ],
      },
      {
        id: 'development',
        title: 'التطوير والتسليم',
        points: [
          'بنيتُ RESTful APIs باستخدام ASP.NET Core وتولّيتُ صيانتها، وهي تخدم مسارات إدارة وثائق التأمين ومعالجة المطالبات وسداد الأقساط.',
          'نفّذتُ المصادقة القائمة على JWT والتفويض حسب الأدوار عبر Microservices، لضمان تحكم آمن في الوصول.',
          'طوّرتُ خدمات Cloud-Native و\u00A0Serverless على AWS، باستخدام Lambda و\u00A0API Gateway لتنفيذ Serverless Compute، و\u00A0DynamoDB و\u00A0ElastiCache لتخزين البيانات والتخزين المؤقت بإنتاجية عالية، و\u00A0SQS/SNS لتنفيذ Event-Driven Architecture في مسارات العمل غير المتزامنة وقنوات الإشعارات.',
          'حسّنتُ أداء قواعد البيانات عبر ضبط استعلامات SQL Server واستخدام Stored Procedures.',
          'أعددتُ توثيقًا شاملًا لواجهات API باستخدام Swagger / OpenAPI، مما قلّل زمن التكامل لدى فرق Frontend والجهات الخارجية.',
        ],
      },
      {
        id: 'quality',
        title: 'الجودة والتشغيل',
        points: [
          'نفّذتُ اختبارات آلية من نوع Unit Tests و\u00A0Integration Tests باستخدام xUnit و\u00A0NUnit، مما رفع تغطية الكود (Code Coverage) وقلّل الأخطاء التي تؤثر على وظائف كانت تعمل سابقًا.',
          'فرضتُ معايير جودة الكود عبر تحليل SonarQube المدمج في مسارات CI/CD.',
          'راقبتُ بيئات الإنتاج وحقّقتُ في الحوادث باستخدام لوحات Kibana.',
          'أدرتُ الإصدارات وترقيم النسخ وعمليات النشر في الإنتاج عبر مسارات CI/CD الآلية.',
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
    role: 'مهندسة برمجيات',
    company: 'Smart Link',
    location: 'مصر',
    start: 'Oct 2019',
    end: 'Nov 2021',
    featured: false,
    groups: [
      {
        id: 'highlights',
        title: 'أبرز الإنجازات',
        points: [
          'طوّرتُ تطبيقات ويب مؤسسية باستخدام ASP.NET Core و\u00A0Angular، وتولّيتُ تنفيذ ميزات كاملة من Backend API وحتى واجهة المستخدم.',
          'قدّمتُ ميزات وتحسينات جديدة للمنتج على امتداد دورة تطوير البرمجيات كاملةً: التصميم والتنفيذ والاختبار والنشر.',
          'تعاونتُ مع فرق متعددة التخصصات لتحويل متطلبات العمل إلى حلول تقنية.',
        ],
      },
    ],
    environment: ['ASP.NET Core', 'Angular', 'SQL Server', 'JavaScript', 'Bootstrap', 'ASP.NET MVC', 'ASP.NET Web Forms'],
  },
];
