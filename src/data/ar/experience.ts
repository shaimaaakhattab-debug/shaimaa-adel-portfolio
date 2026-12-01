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
          'قادت فريقًا هندسيًا متخصصًا في Backend يضم 6+ مطوّرين لأكثر من سنة ونصف، وتولّت قيادة تسليم ميزات معقدة لمنصة التأمين في مواعيدها المحددة.',
          'أرشدت المهندسين المبتدئين ومتوسطي الخبرة عبر Code Reviews وPair Programming والتوجيه التقني، مما حسّن جودة الكود لدى الفريق وسرعة إنجازه.',
          'دعمت Sprint Planning وتوزيع المهام والتنسيق بين الفرق ضمن دورات تسليم تعتمد Agile/Scrum.',
        ],
      },
      {
        id: 'architecture',
        openByDefault: true,
        title: 'Software Architecture وتصميم الأنظمة',
        points: [
          'شاركت في Architecture Reviews وأسهمت في اتخاذ القرارات التقنية لحلول تأمين مؤسسية تخدم Lloyd\u2019s London Market.',
          'صمّمت Microservices Architecture قابلة للتوسع، تتيح النشر المستقل للخدمات الأساسية في المنصة وعزل الأعطال والتوسع الأفقي.',
        ],
      },
      {
        id: 'development',
        title: 'التطوير والتسليم',
        points: [
          'بنت RESTful APIs وتولّت صيانتها باستخدام ASP.NET Core، تدعم مسارات إدارة وثائق التأمين ومعالجة المطالبات وسداد الأقساط.',
          'نفّذت المصادقة القائمة على JWT والتفويض حسب الأدوار عبر Microservices، لضمان تحكم آمن في الوصول.',
          'طوّرت خدمات Cloud-Native وServerless على AWS، مستخدمةً Lambda وAPI Gateway للمعالجة بنمط Serverless، وDynamoDB وElastiCache لتخزين البيانات والتخزين المؤقت بإنتاجية عالية، وSQS/SNS لتطبيق Event-Driven Architecture في مسارات العمل غير المتزامنة وقنوات الإشعارات.',
          'حسّنت أداء قواعد البيانات عبر ضبط استعلامات SQL Server واستخدام Stored Procedures.',
          'أعدّت توثيقًا شاملًا لواجهات API باستخدام Swagger / OpenAPI، مما قلّل زمن التكامل لدى فرق Frontend والجهات الخارجية.',
        ],
      },
      {
        id: 'quality',
        title: 'الجودة والتشغيل',
        points: [
          'نفّذت اختبارات آلية من نوع Unit Tests وIntegration Tests باستخدام xUnit وNUnit، مما رفع تغطية الكود (Code Coverage) وقلّل الأخطاء التي تؤثر على وظائف كانت تعمل سابقًا.',
          'فرضت معايير جودة الكود عبر تحليل SonarQube المدمج في مسارات CI/CD.',
          'راقبت بيئات الإنتاج وحقّقت في الحوادث باستخدام لوحات Kibana.',
          'أدارت الإصدارات وترقيم النسخ وعمليات النشر في الإنتاج عبر مسارات CI/CD الآلية.',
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
          'طوّرت تطبيقات ويب مؤسسية باستخدام ASP.NET Core وAngular، وسلّمت ميزات متكاملة تمتد من Backend API إلى واجهة المستخدم في Frontend.',
          'سلّمت ميزات وتحسينات جديدة للمنتج عبر دورة حياة تطوير البرمجيات كاملةً: التصميم والتنفيذ والاختبار والنشر.',
          'تعاونت مع فرق متعددة التخصصات لتحويل متطلبات العمل إلى حلول تقنية.',
        ],
      },
    ],
    environment: ['ASP.NET Core', 'Angular', 'SQL Server', 'JavaScript', 'Bootstrap', 'ASP.NET MVC', 'ASP.NET Web Forms'],
  },
];
