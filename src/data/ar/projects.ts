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
      'مسارات عمل غير متزامنة وقنوات إشعارات بنمط Event-Driven.',
    ],
    architectureNote:
      'نظرة عامة على النهج: Microservices Architecture مع RESTful APIs مبنية على ASP.NET Core، وخدمات Cloud-Native وServerless على AWS باستخدام Lambda وAPI Gateway. تدير SQS وSNS مسارات العمل غير المتزامنة بنمط Event-Driven وقنوات الإشعارات، مع تخزين البيانات في DynamoDB وElastiCache وSQL Server. المخطط عام، ويستبعد التفاصيل الداخلية عمدًا.',
    diagram: 'lloyds',
    diagramLabel:
      'مخطط عام لهندسة النظام: العميل، وAPI Gateway، وخدمات ASP.NET Core وLambda، ورسائل SQS وSNS، ومخازن البيانات (DynamoDB وElastiCache وSQL Server).',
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
      'عملت مهندسة برمجيات أولى (Backend) وقائدة فريق، وأسهمت في هندسة النظام وتطوير APIs وتسليم عمل الفريق.',
      'قادت فريقًا هندسيًا متخصصًا في Backend يضم 6+ مطوّرين لأكثر من سنة ونصف، وتولّت قيادة تسليم ميزات معقدة لمنصة التأمين في مواعيدها المحددة.',
      'شاركت في Architecture Reviews وأسهمت في اتخاذ القرارات التقنية.',
      'صمّمت Microservices Architecture قابلة للتوسع، تتيح النشر المستقل للخدمات الأساسية في المنصة وعزل الأعطال والتوسع الأفقي.',
      'بنت RESTful APIs باستخدام ASP.NET Core، ونفّذت المصادقة القائمة على JWT والتفويض حسب الأدوار عبر Microservices.',
      'طوّرت خدمات Serverless على AWS، واستخدمت SQS/SNS لتطبيق Event-Driven Architecture في مسارات العمل غير المتزامنة وقنوات الإشعارات.',
      'وثّقت APIs باستخدام Swagger / OpenAPI، مما قلّل زمن التكامل لدى فرق Frontend والجهات الخارجية.',
      'نفّذت اختبارات آلية من نوع Unit Tests وIntegration Tests، وفرضت الجودة عبر SonarQube ضمن CI/CD، وراقبت بيئة الإنتاج باستخدام Kibana.',
    ],
    confidentialityNote:
      'تُعرض تفاصيل هذا المشروع بشكل عام عمدًا احترامًا لسرية بيانات العميل. يمكن مناقشة مزيد من المعلومات عند الطلب.',
    metaDescription:
      'دراسة حالة: منصة تأمين مؤسسية تخدم Lloyd\u2019s London Market، مبنية على Microservices باستخدام .NET وAWS بقيادة شيماء عادل، مهندسة برمجيات أولى وقائدة فريق.',
  },
  {
    slug: 'networking-platform',
    title: 'منصة تواصل مهني',
    shortTitle: 'منصة التواصل المهني',
    role: 'تصميم وتنفيذ Backend',
    summary:
      'منصة تواصل مهني متكاملة (Full Stack) مبنية باستخدام ASP.NET Core وAngular، وتضم علاقات المستخدمين وإدارة الأصدقاء والمراسلة الفورية.',
    context:
      'منصة تواصل مهني متكاملة (Full Stack) مبنية باستخدام ASP.NET Core وAngular. تضم علاقات المستخدمين وإدارة الأصدقاء والمراسلة الفورية.',
    scope: [
      'علاقات المستخدمين وإدارة الأصدقاء.',
      'مراسلة فورية بين المستخدمين.',
      'واجهة Backend API يستهلكها عميل Angular.',
    ],
    architectureNote:
      'نظرة عامة: عميل Angular يستدعي ASP.NET Core API مدعومة بمخزن بيانات، وطبقة SignalR توفّر الاتصال الفوري (Real-time) للعملاء المتصلين.',
    diagram: 'networking',
    diagramLabel: 'مخطط عام لهندسة النظام: عميل Angular، وASP.NET Core API، ومخزن بيانات، وطبقة SignalR للاتصال الفوري.',
    technologies: ['ASP.NET Core', 'C#', 'Angular', 'SignalR', 'REST APIs'],
    contribution: [
      'صمّمت ونفّذت هندسة Backend API.',
      'صمّمت ونفّذت نماذج البيانات.',
      'صمّمت ونفّذت طبقة الاتصال الفوري المبنية على SignalR.',
    ],
    metaDescription:
      'دراسة حالة: منصة تواصل مهني باستخدام ASP.NET Core وAngular ومراسلة فورية عبر SignalR. تصميم Backend API ونماذج البيانات من تنفيذ شيماء عادل.',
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
      'تخطيط عربي بالأساس بنمط RTL يعمل على الهواتف وأجهزة سطح المكتب.',
      'أساسيات SEO: عنوان ووصف لكل صفحة، وروابط canonical، ووسوم Open Graph، وStructured Data، وSitemap مولّد تلقائيًا.',
    ],
    architectureNote:
      'تطبيق ASP.NET Core MVC يُعرض من جهة الخادم دون قاعدة بيانات. تعرض Controllers لكل من Home وAbout وServices وContact واجهات Razor Views مبنية من Razor Partials مشتركة للرأس والتذييل وبطاقات الخدمات ودعوة اتخاذ إجراء. تأتي نصوص الصفحات من ContentService مركزية، وتُربط بيانات العلامة التجارية والتواصل من appsettings.json بفئة SiteSettings من نوع Strongly Typed. ويتحقق Contact Controller من النموذج ثم يرسله عبر MailKit باستخدام SMTP مع SSL.',
    diagram: 'coreaudit',
    diagramLabel:
      'مخطط لهندسة النظام: يستدعي المتصفح Controllers في ASP.NET Core MVC، وهي تعرض Razor Views وRazor Partials باستخدام ContentService وSiteSettings. ويُرسَل نموذج التواصل إلى Contact Controller الذي يرسل البريد الإلكتروني عبر MailKit وSMTP.',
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
      'طوّرت الموقع للعميل كمشروع عمل حر باستخدام ASP.NET Core MVC وRazor Views.',
      'بنت Razor Partials قابلة لإعادة الاستخدام للرأس والتذييل وبطاقات الخدمات وأقسام دعوة اتخاذ إجراء.',
      'جعلت ContentService مركزية لنصوص الصفحات العربية، وربطت بيانات العلامة التجارية والتواصل بإعدادات SiteSettings من نوع Strongly Typed.',
      'نفّذت نموذج التواصل مع التحقق من البيانات على جهة الخادم ورسائل بالعربية وحماية antiforgery وحقل honeypot لمنع الرسائل المزعجة، مع إرسال الاستفسارات عبر MailKit باستخدام SMTP مع SSL.',
      'نسّقت التصميم باستخدام Bootstrap 5 RTL وملف أنماط مخصص بالأزرق الداكن والذهبي من الشعار الرسمي، مع الخطين العربيين Cairo وTajawal.',
      'أضفت تحسينات صغيرة باستخدام Vanilla JavaScript: زر العودة إلى الأعلى وسلوك قائمة التنقل على الجوال.',
      'أضفت بيانات SEO لكل صفحة، ووسوم Open Graph، وStructured Data، وSitemap مولّد من مسارات الموقع.',
      'كتبت Unit Tests باستخدام xUnit وMoq لمسار التواصل وخدمة المحتوى وخدمات إرسال البريد وSitemap.',
    ],
    responsive: [
      'عربي بالأساس: تُقدَّم الصفحات بالسمتين lang="ar" وdir="rtl"، ويعتمد التخطيط على Bootstrap 5 RTL.',
      'على الهواتف تتحول قائمة التنقل إلى قائمة تُغلق عند النقر على رابط أو خارج القائمة أو بمفتاح Escape، وتحافظ على تزامن aria-expanded.',
      'رابط Skip to Content، وعناصر Semantic Landmarks، وتنقل قابل للوصول بلوحة المفاتيح.',
    ],
    screenshots: [
      {
        src: '/images/projects/core-audit/home-desktop.webp',
        width: 1440,
        height: 900,
        device: 'desktop',
        caption: 'الصفحة الرئيسية، سطح المكتب',
        alt: 'الصفحة الرئيسية لموقع كور أوديت على سطح المكتب: واجهة رئيسية بالأزرق الداكن تعرض اسم الشركة بالعربية بالذهبي، وزرّين لدعوة اتخاذ إجراء، وأربع بطاقات مميزات.',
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
