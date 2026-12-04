import type { Project } from '../types';

export const projects: Project[] = [
  {
    slug: 'lloyds-london-market',
    title: 'منصة Lloyd\u2019s للتأمين',
    shortTitle: 'Lloyd\u2019s London Market',
    role: 'مهندسة برمجيات أولى (Backend) وقائدة فريق',
    employer: 'DXC Technology Egypt',
    summary:
      'منصة تأمين على مستوى المؤسسات تخدم Lloyd\u2019s London Market، وتشمل إدارة وثائق التأمين ومعالجة المطالبات وسداد الأقساط وبوابة خدمة ذاتية للعملاء.',
    context:
      'منصة تأمين على مستوى المؤسسات تخدم Lloyd\u2019s London Market، سلّمتها DXC Technology Egypt في قطاع منظّم وعالي الطلب. تغطي المنصة إدارة وثائق التأمين ومعالجة المطالبات وسداد الأقساط وبوابة خدمة ذاتية للعملاء.',
    scope: [
      'مسارات إدارة وثائق التأمين ومعالجة المطالبات وسداد الأقساط، متاحة عبر RESTful APIs.',
      'بوابة خدمة ذاتية للعملاء.',
      'خدمات أساسية للمنصة قابلة للنشر المستقل وعزل الأعطال والتوسع الأفقي.',
      'مسارات عمل غير متزامنة وقنوات إشعارات تعمل وفق نهج Event-Driven.',
    ],
    architectureNote:
      'نظرة عامة على النهج: Microservices Architecture مع RESTful APIs مبنية على ASP.NET Core، وخدمات Cloud-Native و\u00A0Serverless على AWS باستخدام Lambda و\u00A0API Gateway. تتولى SQS و\u00A0SNS تشغيل مسارات العمل غير المتزامنة وقنوات الإشعارات وفق Event-Driven Architecture، مع تخزين البيانات في DynamoDB و\u00A0ElastiCache و\u00A0SQL Server. المخطط عام، ولا يتضمن التفاصيل الداخلية عن قصد.',
    diagram: 'lloyds',
    diagramLabel:
      'مخطط عام لهندسة النظام: العميل، و\u00A0API Gateway، وخدمات ASP.NET Core و\u00A0Lambda، ورسائل SQS و\u00A0SNS، ومخازن البيانات (DynamoDB و\u00A0ElastiCache و\u00A0SQL Server).',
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
      'شغلتُ منصب مهندسة برمجيات أولى (Backend) وقائدة فريق، وأسهمتُ في هندسة النظام وتطوير APIs وتسليم أعمال الفريق.',
      'قدتُ فريق Backend يضم 6+ مطوّرين لأكثر من سنة ونصف، وأدرتُ تسليم ميزات معقدة لمنصة التأمين في مواعيدها المحددة.',
      'شاركتُ في Architecture Reviews، وأسهمتُ في القرارات التقنية.',
      'صمّمتُ Microservices Architecture قابلة للتوسع، تتيح النشر المستقل للخدمات الأساسية في المنصة وعزل الأعطال والتوسع الأفقي.',
      'بنيتُ RESTful APIs باستخدام ASP.NET Core، ونفّذتُ المصادقة القائمة على JWT والتفويض حسب الأدوار عبر Microservices.',
      'طوّرتُ خدمات Serverless على AWS، واستخدمتُ SQS/SNS لتنفيذ Event-Driven Architecture في مسارات العمل غير المتزامنة وقنوات الإشعارات.',
      'وثّقتُ APIs باستخدام Swagger / OpenAPI، مما قلّل زمن التكامل لدى فرق Frontend والجهات الخارجية.',
      'نفّذتُ اختبارات آلية من نوع Unit Tests و\u00A0Integration Tests، وفرضتُ الجودة عبر SonarQube ضمن CI/CD، وراقبتُ بيئة الإنتاج باستخدام Kibana.',
    ],
    confidentialityNote:
      'تُعرض تفاصيل هذا المشروع بصورة عامة عن قصد، حفاظًا على سرية معلومات العميل. ويمكن مناقشة مزيد من التفاصيل عند الطلب.',
    metaDescription:
      'دراسة حالة: منصة تأمين مؤسسية تخدم Lloyd\u2019s London Market على Microservices باستخدام .NET و\u00A0AWS، بقيادة شيماء عادل، مهندسة برمجيات أولى (Backend) وقائدة فريق.',
  },
  {
    slug: 'networking-platform',
    title: 'منصة تواصل مهني',
    shortTitle: 'منصة التواصل المهني',
    role: 'تصميم وتنفيذ Backend',
    summary:
      'تطبيق تواصل اجتماعي متكامل (Full Stack) مبني باستخدام ASP.NET Core و\u00A0Angular، ويضم علاقات المستخدمين وإدارة الأصدقاء والمراسلة الفورية.',
    context:
      'تطبيق تواصل اجتماعي متكامل (Full Stack) مبني باستخدام ASP.NET Core و\u00A0Angular. يضم علاقات المستخدمين وإدارة الأصدقاء والمراسلة الفورية.',
    scope: [
      'علاقات المستخدمين وإدارة الأصدقاء.',
      'مراسلة فورية بين المستخدمين.',
      'واجهة Backend API يستهلكها عميل Angular.',
    ],
    architectureNote:
      'نظرة عامة: يستدعي عميل Angular واجهة ASP.NET Core API مدعومة بمخزن بيانات، وتتولى طبقة SignalR الاتصال الفوري بالعملاء المتصلين.',
    diagram: 'networking',
    diagramLabel: 'مخطط عام لهندسة النظام: عميل Angular، و\u00A0ASP.NET Core API، ومخزن بيانات، وطبقة SignalR للاتصال الفوري.',
    technologies: ['ASP.NET Core', 'C#', 'Angular', 'SignalR', 'REST APIs'],
    contribution: [
      'صمّمتُ ونفّذتُ هندسة Backend API.',
      'صمّمتُ ونفّذتُ نماذج البيانات.',
      'صمّمتُ ونفّذتُ طبقة الاتصال الفوري المبنية على SignalR.',
    ],
    metaDescription:
      'دراسة حالة: منصة تواصل مهني باستخدام ASP.NET Core و\u00A0Angular ومراسلة فورية عبر SignalR. تصميم Backend API ونماذج البيانات من تنفيذ شيماء عادل.',
  },
  {
    slug: 'core-audit',
    title: 'موقع شركة كور أوديت',
    shortTitle: 'كور أوديت',
    category: 'مشروع عمل حر | موقع شركة',
    role: 'مطوّرة ويب بنظام العمل الحر',
    client: 'شركة كور أوديت محاسبون ومراجعون قانونيون',
    liveUrl: 'https://coreauditcpa.com/',
    summary:
      'موقع إلكتروني لشركة محاسبة ومراجعة، بواجهة عربية بالأساس وتخطيط RTL، مبني باستخدام ASP.NET Core MVC. يعرض خدمات الشركة ويرسل استفسارات نموذج التواصل بالبريد الإلكتروني.',
    context:
      'مشروع عمل حر لعميل فعلي هو شركة كور أوديت محاسبون ومراجعون قانونيون في المملكة العربية السعودية. الموقع عربي بالأساس بتخطيط RTL، وبهوية بصرية بالأزرق الداكن والذهبي مستمدة من الشعار الرسمي للشركة. الموقع منشور حاليًا على coreauditcpa.com.',
    scope: [
      'الصفحة الرئيسية وصفحات من نحن والخدمات والتواصل، مع صفحة تفصيلية لكل خدمة.',
      'نموذج تواصل مع التحقق من البيانات على جهة الخادم ورسائل بالعربية، يرسل كل استفسار بالبريد الإلكتروني إلى الشركة.',
      'تخطيط RTL عربي يعمل على الهواتف وأجهزة سطح المكتب.',
      'أساسيات SEO: عنوان ووصف لكل صفحة، وروابط canonical، ووسوم Open Graph، و\u00A0Structured Data، و\u00A0Sitemap مولّد تلقائيًا.',
    ],
    architectureNote:
      'تطبيق ASP.NET Core MVC يُعرض من جهة الخادم دون قاعدة بيانات. تتولى Controllers الخاصة بصفحات Home و\u00A0About و\u00A0Services و\u00A0Contact عرض Razor Views المبنية من Razor Partials مشتركة للرأس والتذييل وبطاقات الخدمات ودعوة اتخاذ إجراء. تأتي نصوص الصفحات من ContentService مركزية، وتُربط بيانات العلامة التجارية والتواصل من appsettings.json بفئة SiteSettings من نوع Strongly Typed. ويتحقق Contact Controller من النموذج ثم يرسله عبر MailKit باستخدام SMTP مع SSL.',
    diagram: 'coreaudit',
    diagramLabel:
      'مخطط لهندسة النظام: يستدعي المتصفح Controllers في ASP.NET Core MVC، وهي تعرض Razor Views و\u00A0Razor Partials باستخدام ContentService و\u00A0SiteSettings. ويُرسَل نموذج التواصل إلى Contact Controller الذي يرسل البريد الإلكتروني عبر MailKit و\u00A0SMTP.',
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
      'طوّرتُ الموقع للعميل كمشروع عمل حر باستخدام ASP.NET Core MVC و\u00A0Razor Views.',
      'بنيتُ Razor Partials قابلة لإعادة الاستخدام للرأس والتذييل وبطاقات الخدمات وأقسام دعوة اتخاذ إجراء.',
      'جمعتُ نصوص الصفحات العربية في ContentService مركزية، وربطتُ بيانات العلامة التجارية والتواصل بإعدادات SiteSettings من نوع Strongly Typed.',
      'نفّذتُ نموذج التواصل مع التحقق من البيانات على جهة الخادم ورسائل بالعربية وحماية antiforgery وحقل honeypot لمنع الرسائل المزعجة، مع إرسال الاستفسارات عبر MailKit باستخدام SMTP مع SSL.',
      'نسّقتُ التصميم باستخدام Bootstrap 5 RTL وملف أنماط مخصص بالأزرق الداكن والذهبي من الشعار الرسمي، مع الخطين العربيين Cairo و\u00A0Tajawal.',
      'أضفتُ تحسينات صغيرة باستخدام Vanilla JavaScript: زر العودة إلى الأعلى وسلوك قائمة التنقل على الجوال.',
      'أضفتُ بيانات SEO لكل صفحة، ووسوم Open Graph، و\u00A0Structured Data، و\u00A0Sitemap مولّد من مسارات الموقع.',
      'كتبتُ Unit Tests باستخدام xUnit و\u00A0Moq لمسار التواصل وخدمة المحتوى وخدمات إرسال البريد و\u00A0Sitemap.',
    ],
    responsive: [
      'عربي بالأساس: تُقدَّم الصفحات بالسمتين lang="ar" و\u00A0dir="rtl"، ويعتمد التخطيط على Bootstrap 5 RTL.',
      'تتحول قائمة التنقل على الهواتف إلى قائمة تُغلق بالنقر على أحد الروابط أو خارجها أو بمفتاح Escape، مع الحفاظ على تزامن aria-expanded.',
      'رابط skip-to-content، وعناصر semantic landmarks، وتنقل يمكن استخدامه بلوحة المفاتيح.',
    ],
    screenshots: [
      {
        src: '/images/projects/core-audit/home-desktop.webp',
        width: 1440,
        height: 900,
        device: 'desktop',
        caption: 'الصفحة الرئيسية، سطح المكتب',
        alt: 'الصفحة الرئيسية لموقع كور أوديت على سطح المكتب: قسم افتتاحي بالأزرق الداكن يعرض اسم الشركة بالعربية بالذهبي، وزرّين لدعوة اتخاذ إجراء، وأربع بطاقات مميزات.',
      },
      {
        src: '/images/projects/core-audit/services-desktop.webp',
        width: 1440,
        height: 900,
        device: 'desktop',
        caption: 'صفحة الخدمات، سطح المكتب',
        alt: 'صفحة الخدمات لموقع كور أوديت على سطح المكتب: شريط عنوان بالأزرق الداكن فوق بطاقات مصوّرة للمراجعة الخارجية، والمحاسبة ومسك الدفاتر، والاستشارات الضريبية والمالية، بتخطيط RTL.',
      },
      {
        src: '/images/projects/core-audit/contact-desktop.webp',
        width: 1440,
        height: 900,
        device: 'desktop',
        caption: 'صفحة التواصل، سطح المكتب',
        alt: 'صفحة التواصل لموقع كور أوديت على سطح المكتب: نموذج الاستفسار بحقول الاسم والبريد الإلكتروني والهاتف والخدمة والرسالة، بجوار لوحة زرقاء داكنة ببيانات التواصل.',
      },
      {
        src: '/images/projects/core-audit/home-mobile.webp',
        width: 780,
        height: 1688,
        device: 'mobile',
        caption: 'الصفحة الرئيسية، الجوال',
        alt: 'الصفحة الرئيسية لموقع كور أوديت على الهاتف: زر القائمة، واسم الشركة بالعربية، وزرّين بعرض الشاشة كاملًا لدعوة اتخاذ إجراء.',
      },
      {
        src: '/images/projects/core-audit/services-mobile.webp',
        width: 780,
        height: 1688,
        device: 'mobile',
        caption: 'صفحة الخدمات، الجوال',
        alt: 'صفحة الخدمات لموقع كور أوديت على الهاتف: شريط العنوان وبطاقة الخدمة الأولى، المراجعة الخارجية، في عمود واحد.',
      },
    ],
    metaDescription:
      'دراسة حالة: موقع إلكتروني بنظام العمل الحر لشركة كور أوديت محاسبون ومراجعون قانونيون، بتخطيط RTL، بنته شيماء عادل على ASP.NET Core MVC.',
  },
];
