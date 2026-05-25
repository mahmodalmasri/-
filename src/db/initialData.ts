/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Center, User, Circle, Recitation, Attendance, FeatureConfig, AuditLog, Fee, TransportRoute, Activity, Contest, LearningJourney, ChatMessage, EducationalEvaluation } from './schema';

// 1. المراكز القرآنية النموذجية
export const initialCenters: Center[] = [
  {
    id: 'c1',
    name: 'مركز الفاتح النموذجي لتحفيظ القرآن الكريـم',
    city: 'الرياض',
    address: 'حي الملك فهد، شارع أحمد بن حنبل',
    phone: '+966500001111',
    email: 'alfateh@quranic.gov',
    status: 'active',
    created_at: '2026-01-10T12:00:00Z'
  },
  {
    id: 'c2',
    name: 'جمعية الهمم والوقار المتقدمة للقرآن الكريم',
    city: 'جدة',
    address: 'حي النعيم، طريق الرويس',
    phone: '+966500002222',
    email: 'himam-waqar@quranic.gov',
    status: 'active',
    created_at: '2026-01-15T15:30:00Z'
  }
];

// 2. مستخدمو المنصة بمختلف الصلاحيات والأدوار
export const initialUsers: User[] = [
  // الإدارة العليا (Super Admin)
  {
    id: 'u-super',
    username: 'superadmin',
    name: 'المهندس أحمد صالح ربيـع',
    email: 'ahmed@quranic.gov',
    role: 'super_admin',
    center_id: null,
    phone: '+966551111111',
    parent_id: null,
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
    points: 1500,
    badges: ['مؤسس المبادرة', 'المستشار التقني'],
    transport_route_id: null,
    qr_code: 'Q_SUPER_001',
    status: 'active',
    created_at: '2026-01-01T08:00:00Z'
  },
  // مدير المركز الأول
  {
    id: 'u-admin1',
    username: 'admin1',
    name: 'الشيخ فؤاد سعيد الغامدي',
    email: 'fouad@quranic.gov',
    role: 'center_admin',
    center_id: 'c1',
    phone: '+966552222222',
    parent_id: null,
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
    points: 800,
    badges: ['القائد المتميز'],
    transport_route_id: null,
    qr_code: 'Q_ADMIN_C1',
    status: 'active',
    created_at: '2026-01-11T09:00:00Z'
  },
  // مدير المركز الثاني
  {
    id: 'u-admin2',
    username: 'admin2',
    name: 'الأستاذ خالد بن سليمان السالم',
    email: 'khaled@quranic.gov',
    role: 'center_admin',
    center_id: 'c2',
    phone: '+966553333333',
    parent_id: null,
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200',
    points: 750,
    badges: ['وسام الإخلاص'],
    transport_route_id: null,
    qr_code: 'Q_ADMIN_C2',
    status: 'active',
    created_at: '2026-01-16T10:00:00Z'
  },
  // المشرف العام لمركز الفاتح
  {
    id: 'u-supervisor1',
    username: 'supervisor1',
    name: 'الأستاذ عمر بن فاروق القيسي',
    email: 'omar@quranic.gov',
    role: 'supervisor',
    center_id: 'c1',
    phone: '+966554444444',
    parent_id: null,
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=200',
    points: 620,
    badges: ['الجدية والانضباط', 'مشرف متميز'],
    transport_route_id: null,
    qr_code: 'Q_SUPERV_01',
    status: 'active',
    created_at: '2026-01-12T11:00:00Z'
  },
  // المعلمون (Teachers)
  {
    id: 'u-teacher1',
    username: 'teacher1',
    name: 'الشيخ عبد الله بن مصطفى الهاشمي',
    email: 'hashimi@quranic.gov',
    role: 'teacher',
    center_id: 'c1',
    phone: '+966555555555',
    parent_id: null,
    avatar: 'https://images.unsplash.com/photo-1628157582853-a796fa650a6a?auto=format&fit=crop&q=80&w=200',
    points: 950,
    badges: ['شيخ القراء والتحفيظ', 'العطاء المتواصل'],
    transport_route_id: null,
    qr_code: 'Q_TEACH_01',
    status: 'active',
    created_at: '2026-01-15T09:00:00Z'
  },
  {
    id: 'u-teacher2',
    username: 'teacher2',
    name: 'المقرئ يوسف بن عيسى العتيبي',
    email: 'youssef@quranic.gov',
    role: 'teacher',
    center_id: 'c1',
    phone: '+966556666666',
    parent_id: null,
    avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=200',
    points: 480,
    badges: ['نبرة قرآنية متميزة'],
    transport_route_id: null,
    qr_code: 'Q_TEACH_02',
    status: 'active',
    created_at: '2026-01-20T14:00:00Z'
  },
  // أولياء الأمور (Parents)
  {
    id: 'u-parent1',
    username: 'parent1',
    name: 'المهندس ياسر حمزة المنصوري',
    email: 'yasser@mail.com',
    role: 'parent',
    center_id: 'c1',
    phone: '+966557777777',
    parent_id: null,
    avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=200',
    points: 100,
    badges: ['أب متعاون مثالي'],
    transport_route_id: null,
    qr_code: 'Q_PARENT_01',
    status: 'active',
    created_at: '2026-02-01T07:15:00Z'
  },
  {
    id: 'u-parent2',
    username: 'parent2',
    name: 'أبو بكر أحمد الغامدي',
    email: 'ghambdi_parent@mail.com',
    role: 'parent',
    center_id: 'c1',
    phone: '+966558888888',
    parent_id: null,
    avatar: 'https://images.unsplash.com/photo-1540569014015-19a7be504e3a?auto=format&fit=crop&q=80&w=200',
    points: 120,
    badges: ['المتابعة المستمرة'],
    transport_route_id: null,
    qr_code: 'Q_PARENT_02',
    status: 'active',
    created_at: '2026-02-05T08:20:00Z'
  },
  // الطلاب (Students)
  {
    id: 'u-student1',
    username: 'student1',
    name: 'عبد الرحمن ياسر حمزة المنصوري',
    email: 'abdurahman_y@student.com',
    role: 'student',
    center_id: 'c1',
    phone: '+966557777777', // يطابق جوال الأب
    parent_id: 'u-parent1',
    avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=200',
    points: 430,
    badges: ['فارس الحفظ السريع', 'أجمل صوت بالتلاوة', 'مواظب متميز'],
    transport_route_id: 'tr1',
    qr_code: 'QR_STUD_AR_01',
    status: 'active',
    created_at: '2026-02-01T08:30:00Z'
  },
  {
    id: 'u-student2',
    username: 'student2',
    name: 'محمد أبو بكر أحمد الغامدي',
    email: 'mohamed_abubakr@student.com',
    role: 'student',
    center_id: 'c1',
    phone: '+966558888888',
    parent_id: 'u-parent2',
    avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=200',
    points: 290,
    badges: ['مجتهد مواظب', 'بطل المراجعة'],
    transport_route_id: 'tr1',
    qr_code: 'QR_STUD_MO_02',
    status: 'active',
    created_at: '2026-02-05T09:10:00Z'
  },
  {
    id: 'u-student3',
    username: 'student3',
    name: 'سفيان بن معاذ الأسعد',
    email: 'sufyan_maoz@student.com',
    role: 'student',
    center_id: 'c1',
    phone: '+966559999001',
    parent_id: null, // طالب مستقل ليس له ولي أمر مسجل بالنظام
    avatar: 'https://images.unsplash.com/photo-1501196354995-cbb51c65aaea?auto=format&fit=crop&q=80&w=200',
    points: 380,
    badges: ['صاحب الخلق الرفيع', 'صائد الأوسمة'],
    transport_route_id: 'tr2',
    qr_code: 'QR_STUD_SU_03',
    status: 'active',
    created_at: '2026-02-10T10:00:00Z'
  },
  {
    id: 'u-student-wait',
    username: 'studentwait',
    name: 'حذيفة بن أنس الهذلي',
    email: 'hozaifa_anas@mail.com',
    role: 'student',
    center_id: 'c1',
    phone: '+966559999002',
    parent_id: null,
    avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&q=80&w=200',
    points: 0,
    badges: [],
    transport_route_id: null,
    qr_code: 'QR_STUD_HZ_04',
    status: 'waiting_list', // في قائمة الانتظار
    registration_notes: 'يرغب بالتسجيل في حلقة الإتقان المسائية، المستندات المرفقة جاهزة.',
    created_at: '2026-05-20T11:00:00Z'
  }
];

// 3. الحلقات القرآنية الموزعة
export const initialCircles: Circle[] = [
  {
    id: 'circle1',
    name: 'حلقة الشيخ الهاشمي لتعليم القراءات والاتقان',
    center_id: 'c1',
    teacher_id: 'u-teacher1',
    description: 'حلقة متقدمة تركز على إتقان المخارج والصفات وحفظ الأجزاء المتقدمة بقراءة عاصم الكوفي وروايتي حفص وشعبة.',
    created_at: '2026-01-16T08:30:00Z'
  },
  {
    id: 'circle2',
    name: 'حلقة الماهر الصغير بتجويد التنزيل للواعدين',
    center_id: 'c1',
    teacher_id: 'u-teacher2',
    description: 'حلقة تستهدف البراعم والطلاب في المراحل الابتدائية لغايات التأسيس الصحيح وقصار السور وأصول التجويد النظري المبسط.',
    created_at: '2026-01-22T10:00:00Z'
  }
];

// 4. سجل التسميع اليومي للطلاب
export const initialRecitations: Recitation[] = [
  {
    id: 'rec1',
    student_id: 'u-student1',
    circle_id: 'circle1',
    examiner_id: 'u-teacher1',
    surah: 'النساء',
    from_ayah: 1,
    to_ayah: 15,
    type: 'new_memorization',
    status: 'approved',
    score: 'A+',
    errors: [
      { type: 'tajweed', count: 1 },
      { type: 'hesitation', count: 2 }
    ],
    internal_notes: 'ممتاز جداً لولا القلق في المد المنفصل، أرجو منه التركيز في مد الصلة الكبرى وتثبيت الآية العاشرة.',
    parent_notes: 'عبد الرحمن ما شاء الله متميز جداً اليوم تلا غيباً سورة النساء باتقان وحصل على ممتاز مرتفع، بارك الله فيه.',
    whatsapp_sent: true,
    created_at: '2026-05-24T16:00:00Z'
  },
  {
    id: 'rec2',
    student_id: 'u-student2',
    circle_id: 'circle1',
    examiner_id: 'u-teacher1',
    surah: 'آل عمران',
    from_ayah: 100,
    to_ayah: 120,
    type: 'revision',
    status: 'approved',
    score: 'A',
    errors: [
      { type: 'forgetting', count: 1 },
      { type: 'hesitation', count: 3 }
    ],
    internal_notes: 'مستوى متميز ولديه سرعة تذكر جيدة ولكن تردد بآيتين تشابهت عليه في الربع الأخير.',
    parent_notes: 'محمد أدى مراجعة ممتازة لسورة آل عمران، يحتاج إلى كثرة قراءة سورة آل عمران للتمكين.',
    whatsapp_sent: true,
    created_at: '2026-05-24T16:30:00Z'
  },
  {
    id: 'rec3',
    student_id: 'u-student3',
    circle_id: 'circle2',
    examiner_id: 'u-teacher2',
    surah: 'النبأ',
    from_ayah: 1,
    to_ayah: 40,
    type: 'stabilization',
    status: 'approved',
    score: 'B',
    errors: [
      { type: 'lahn_jali', count: 1 },
      { type: 'tajweed', count: 3 },
      { type: 'prompting', count: 2 }
    ],
    internal_notes: 'الرجاء تثبيت إمالة الكسرة والغرائز في مخرج التاء المدغمة.',
    parent_notes: 'سفيان حفظه مبارك لكن يرجى تدريبه ومراجعته لقصار السور بالبيت والقرابة من القرآن يومياً.',
    whatsapp_sent: false,
    created_at: '2026-05-25T15:00:00Z'
  }
];

// 5. سجل الحضور والغياب اليومي للطلاب
export const initialAttendance: Attendance[] = [
  {
    id: 'att1',
    user_id: 'u-student1',
    center_id: 'c1',
    date: '2026-05-24',
    status: 'present',
    recorded_by: 'u-teacher1',
    checked_in_at: '15:45:00',
    created_at: '2026-05-24T15:45:00Z'
  },
  {
    id: 'att2',
    user_id: 'u-student2',
    center_id: 'c1',
    date: '2026-05-24',
    status: 'present',
    recorded_by: 'u-teacher1',
    checked_in_at: '15:55:00',
    created_at: '2026-05-24T15:55:00Z'
  },
  {
    id: 'att3',
    user_id: 'u-student3',
    center_id: 'c1',
    date: '2026-05-24',
    status: 'late',
    notes: 'تأخر باص المواصلات المخصص له بسبب زحام حاد بالطريق',
    recorded_by: 'u-teacher2',
    checked_in_at: '16:20:00',
    created_at: '2026-05-24T16:20:00Z'
  },
  {
    id: 'att4',
    user_id: 'u-student1',
    center_id: 'c1',
    date: '2026-05-25',
    status: 'present',
    recorded_by: 'u-teacher1',
    checked_in_at: '15:40:00',
    created_at: '2026-05-25T15:40:00Z'
  },
  {
    id: 'att5',
    user_id: 'u-student2',
    center_id: 'c1',
    date: '2026-05-25',
    status: 'absent',
    notes: 'غياب مسبب بوعكة صحية للمركز بعد تواصل والده مسبقاً',
    recorded_by: 'u-teacher1',
    created_at: '2026-05-25T15:45:00Z'
  }
];

// 6. مركز التحكم بالخصائص والميزات (أداة تفاعلية هامة)
export const initialFeatureConfigs: FeatureConfig[] = [
  {
    id: 'fc-fees',
    key: 'fees',
    label: 'نظام إدارة الرسوم المالية واشتراكات الطلاب',
    description: 'تمكين إدارة السندات المالية والأقساط الشهرية مع إصدار كشوفات المستحقات لأولياء الأمور والإحصاء المالي العام.',
    is_enabled: true,
    category: 'financial',
    updated_at: '2026-05-20T08:00:00Z'
  },
  {
    id: 'fc-transport',
    key: 'transport',
    label: 'نظام المواصلات وتوزيع خطوط باصات المراكز',
    description: 'إدارة السائقين ومحطات النقل وأرقام الحافلات وربط الطلاب بكل مسار لإرسال إشعارات الصعود والمغادرة.',
    is_enabled: true,
    category: 'operational',
    updated_at: '2026-05-20T08:00:00Z'
  },
  {
    id: 'fc-contests',
    key: 'contests',
    label: 'المسابقات القرآنية الكبرى ولوحات الشرف والمستويات',
    description: 'أتمتة نتائج المتنافسين وتصنيف الروافد وترتيب النقاط والأوسمة وإصدار لوحة الشرف الأسبوعية على الملأ.',
    is_enabled: true,
    category: 'educational',
    updated_at: '2026-05-20T08:00:00Z'
  },
  {
    id: 'fc-notifications',
    key: 'notifications',
    label: 'مجمع الإشعارات التلقائية الفوري الداخلي وبالمتصفح',
    description: 'إطلاق كرات التنبيه الفوري للحضور أو ضعف الأداء، مستويات التأخير وتذكيرات المستحقات الدورية للأهالي.',
    is_enabled: true,
    category: 'technical',
    updated_at: '2026-05-20T08:00:00Z'
  },
  {
    id: 'fc-whatsapp',
    key: 'whatsapp',
    label: 'بوابة إرسال نتائج التسميع التلقائي لولي الأمر عبر واتساب API',
    description: 'ربط النظام تلقائياً برقم ولي الأمر المعتمد لإرسال التقييم اللفظي والدرجة المكتسبة في اللحظة التي يعلم فيها الأستاذ النتيجة.',
    is_enabled: true,
    category: 'technical',
    updated_at: '2026-05-20T08:00:00Z'
  },
  {
    id: 'fc-ai',
    key: 'ai',
    label: 'مساعد الذكاء الاصطناعي الذكي الفوري (Gemini AI Companion)',
    description: 'توجيه محرك جيميناي المعياري لتقديم خطط مراجعة للطلاب، تنبؤ بتسليم الختمة، وتحليل أوتوماتيكي للأخطاء المتكررة.',
    is_enabled: true,
    category: 'technical',
    updated_at: '2026-05-20T08:00:00Z'
  },
  {
    id: 'fc-certificates',
    key: 'certificates',
    label: 'محرر ومولد الشهادات والختاميات الرسمية',
    description: 'توليد صك حفظ أو تكريم مخصص أوتوماتيكياً وطباعته باسم الطالب وخاتم المركز الموثق بصيغة عالية الجودة.',
    is_enabled: true,
    category: 'educational',
    updated_at: '2026-05-20T08:00:00Z'
  },
  {
    id: 'fc-honor-board',
    key: 'honor-board',
    label: 'لوحة الشرف العامة وجدار التميز المفتوح للجمهور',
    description: 'عرض صدارة الطلاب الأكثر تميزاً بالمستوى أو السلوك لإثارة غبطة الشرف وحب التسابق الإيجابي.',
    is_enabled: true,
    category: 'educational',
    updated_at: '2026-05-20T08:00:00Z'
  },
  {
    id: 'fc-activities',
    key: 'activities',
    label: 'إدارة الأنشطة والرحلات التربوية الترفيهية',
    description: 'تنظيم مبادرات الرحلات الترفيهية وحجز المقاعد مع الحصول على موافقة خطية أوتوماتيكية لأولياء الأمور ودفع الرسوم.',
    is_enabled: true,
    category: 'operational',
    updated_at: '2026-05-20T08:00:00Z'
  },
  {
    id: 'fc-chats',
    key: 'chats',
    label: 'غرفة المحادثة الداخلية والبريد السلوكي المباشر',
    description: 'توفير مادة تفاعلية للتطابق والدردشة الدقيقة بين ولي الأمر والأستاذ، ولترقية كفاءة البلاغات للمشرف أو المدير.',
    is_enabled: true,
    category: 'operational',
    updated_at: '2026-05-20T08:00:00Z'
  },
  {
    id: 'fc-evaluations',
    key: 'evaluations',
    label: 'لوحة التقييم والآداب والتهذيب السلوكي القرآني',
    description: 'رصد تدرج سلوك الطلاب، كفاءة تركيزهم واهتمامهم بالبيت لتغذية التقارير التربوية الدورية بمتانة.',
    is_enabled: true,
    category: 'educational',
    updated_at: '2026-05-20T08:00:00Z'
  },
  {
    id: 'fc-qr',
    key: 'qr',
    label: 'قارئ ورمز الاستجابة السريعة للطلاب QR Code Scan',
    description: 'تخصيص ملصق بطاقة تعريفية ذكية تحمل كود QR لكل طالب لمسحه فوراً في الاستقبال لتسجيل حضور انصراف والغياب دون تعطيل.',
    is_enabled: true,
    category: 'technical',
    updated_at: '2026-05-20T08:00:00Z'
  },
  {
    id: 'fc-online-classes',
    key: 'online-classes',
    label: 'التعليم والتحفيظ الرقمي أونلاين عبر الغرف الافتراضية',
    description: 'تسهيل عمل غرف اتصال مسموعة ومرئية داخل المنصة للطلاب المغتربين أو من منازلهم مع مشاركة مصحف التجويد التفاعلي.',
    is_enabled: false, // معطلة بشكل افتراضي لاختبار ميزة التفعيل والتعطيل
    category: 'educational',
    updated_at: '2026-05-20T08:00:00Z'
  }
];

// 7. سجل الرقابة المالي والاجتماعي الأساسي (Audit Logs)
export const initialAuditLogs: AuditLog[] = [
  {
    id: 'log1',
    user_id: 'u-admin1',
    user_name: 'الشيخ فؤاد سعيد الغامدي',
    role: 'مدير مركز',
    center_id: 'c1',
    action: 'توزيع طالب على حلقة',
    details: 'تم نقل الطالب عبد الرحمن ياسر المنصوري إلى حلقة الشيخ الهاشمي لتعليم القراءات والاتقان.',
    ip_address: '192.168.1.5',
    timestamp: '2026-05-25T10:15:00Z'
  },
  {
    id: 'log2',
    user_id: 'u-supervisor1',
    user_name: 'الأستاذ عمر بن فاروق القيسي',
    role: 'مشرف عام',
    center_id: 'c1',
    action: 'قبول طلب تسجيل جديد',
    details: 'تمت مراجعة وقبول الطالب سفيان معاذ الأسعد في قائمة الحلقات الفاعلة بنجاح.',
    ip_address: '192.168.1.12',
    timestamp: '2026-05-25T11:40:00Z'
  },
  {
    id: 'log3',
    user_id: 'u-super',
    user_name: 'الأدمن أحمد صالح ربيع',
    role: 'الإدارة العليا',
    center_id: null,
    action: 'التحكم بالخصائص والميزات',
    details: 'تم تعديل إعدادات مأوى المواصلات والتسميع عبر واتساب بنجاح في عموم مراكز النظام.',
    ip_address: '10.0.0.1',
    timestamp: '2026-05-25T14:20:00Z'
  }
];

// 8. سجل الرسوم والحركات المالية
export const initialFees: Fee[] = [
  {
    id: 'fee1',
    student_id: 'u-student1',
    center_id: 'c1',
    title: 'رسوم حلقة التحفيظ والقسط الشهري لربيع الآخر',
    type: 'monthly_fees',
    original_amount: 250,
    discount: 50,
    exemption: false,
    final_amount: 200,
    paid_amount: 150,
    status: 'partially_paid',
    due_date: '2026-05-30',
    receipts: [
      {
        receipt_no: 'REC-2026-0045',
        amount: 150,
        payment_method: 'online',
        date: '2026-05-10'
      }
    ],
    created_at: '2026-05-01T09:00:00Z'
  },
  {
    id: 'fee2',
    student_id: 'u-student1',
    center_id: 'c1',
    title: 'رسوم حافلة الترحيل والمواصلات - مايو 2026',
    type: 'transport_fees',
    original_amount: 120,
    discount: 0,
    exemption: false,
    final_amount: 120,
    paid_amount: 120,
    status: 'paid',
    due_date: '2026-05-25',
    receipts: [
      {
        receipt_no: 'REC-2026-0021',
        amount: 120,
        payment_method: 'cash',
        date: '2026-05-05'
      }
    ],
    created_at: '2026-05-01T09:15:00Z'
  },
  {
    id: 'fee3',
    student_id: 'u-student2',
    center_id: 'c1',
    title: 'رسوم حلقة التحفيظ والقسط الشهري لربيع الآخر',
    type: 'monthly_fees',
    original_amount: 250,
    discount: 250, // خصم تفوق كامل 100%
    exemption: true,
    final_amount: 0,
    paid_amount: 0,
    status: 'paid',
    due_date: '2026-05-30',
    receipts: [],
    created_at: '2026-05-01T09:00:00Z'
  },
  {
    id: 'fee4',
    student_id: 'u-student3',
    center_id: 'c1',
    title: 'رسوم حلقة التحفيظ والقسط الشهري لربيع الآخر',
    type: 'monthly_fees',
    original_amount: 250,
    discount: 0,
    exemption: false,
    final_amount: 250,
    paid_amount: 0,
    status: 'unpaid',
    due_date: '2026-05-30',
    receipts: [],
    created_at: '2026-05-01T09:00:00Z'
  }
];

// 9. خطوط المواصلات والباصات المفتوحة
export const initialTransportRoutes: TransportRoute[] = [
  {
    id: 'tr1',
    name: 'حافلة النسيم والأندلس (رقم 3)',
    center_id: 'c1',
    driver_name: 'أبو فهد عبد الرحمن الحربي',
    driver_phone: '+966551122334',
    vehicle_info: 'تويوتا كوستر 2024 - لوحة ح ر ب 553',
    fee_amount: 120,
    students_count: 5,
    status: 'active',
    created_at: '2026-01-20T08:00:00Z'
  },
  {
    id: 'tr2',
    name: 'حافلة حي العزيزية والورود (رقم 7)',
    center_id: 'c1',
    driver_name: 'السائق كمال بن بشار القرشي',
    driver_phone: '+966552233445',
    vehicle_info: 'هيونداي H1 2023 - لوحة ق ر ش 442',
    fee_amount: 150,
    students_count: 3,
    status: 'active',
    created_at: '2026-01-25T08:30:00Z'
  }
];

// 10. سجل الأنشطة والرحلات التربوية
export const initialActivities: Activity[] = [
  {
    id: 'act1',
    title: 'الرحلة الربيعية لترفيه طلاب حلقة الاتقان بمنتزه سدير العلمي',
    center_id: 'c1',
    circle_id: 'circle1',
    goal: 'ربط الطلاب بالطبيعة وتحفيز التفكر في خلق الله مع مسابقة الأذكار وأداء الصلوات جماعة في المنتزه البري.',
    date: '2026-05-30',
    time: '08:00 صباحاً - 05:00 مساءً',
    location: 'منتزه سدير الترفيهي الطبيعي',
    max_students: 20,
    fee_amount: 40,
    budget: 800,
    status: 'approved',
    parent_approval_required: true,
    enrollments: ['u-student1', 'u-student2'],
    created_at: '2026-05-20T10:00:00Z'
  },
  {
    id: 'act2',
    title: 'برنامج رحلة حفظة القرآن للألعاب الافتراضية والترفيه الرقمي',
    center_id: 'c1',
    circle_id: null,
    goal: 'برنامج ترفيهي لمكافأة حفاظ الأجزاء العليا بعدد من الأنشطة العصرية وحملات غرس القيم السلوكية المعتمدة.',
    date: '2026-06-05',
    time: '04:00 مساءً - 08:00 مساءً',
    location: 'مجمع واحة الألعاب - بوليفارد الرياض',
    max_students: 35,
    fee_amount: 25,
    budget: 1500,
    status: 'pending_review',
    reviewer_notes: 'بانتظار اكمال وثيقة تأمين الحافلات من المشرف لاعتماده بشكل رسمي فوري.',
    parent_approval_required: true,
    enrollments: [],
    created_at: '2026-05-24T12:00:00Z'
  }
];

// 11. المسابقات القرآنية الدائرة
export const initialContests: Contest[] = [
  {
    id: 'con1',
    title: 'مسابقة "فرسان المنبر ومزامير آل داوود" لأروع صوت بالتلاوة',
    center_id: 'c1',
    target_type: 'students',
    start_date: '2026-05-15',
    end_date: '2026-05-28',
    criteria: 'قواعد التجويد النظرية والعملية 40%، جمال الصوت ونبرة الوقار 40%، مخارج الحروف وثبات الصوت 20%.',
    rewards: 'المركز الأول: 1000 ريال مع درع الحنجرة الذهبية. الثاني: 500 ريال. الثالث: 300 ريال.',
    status: 'ongoing',
    created_at: '2026-05-10T10:00:00Z'
  }
];

// 12. سجل المحادثات والبريد السلوكي
export const initialChatMessages: ChatMessage[] = [
  {
    id: 'msg1',
    sender_id: 'u-teacher1',
    sender_name: 'الشيخ عبد الله بن مصطفى الهاشمي',
    sender_role: 'معلم حلقة',
    receiver_id: 'u-parent1',
    receiver_name: 'المهندس ياسر حمزة المنصوري',
    receiver_role: 'ولي أمر',
    message: 'السلام عليكم ورحمة الله وبركاته، والد عبد الرحمن كيف حالكم؟ رصدنا اليوم تقدم خيالي لعبد الرحمن في حفظ وتثبيت العشر الأائل من سورة النساء، أرجو الحفاظ على هذا الزخم وتشجيعه في المنزل.',
    is_read: true,
    center_id: 'c1',
    created_at: '2026-05-24T18:00:00Z'
  },
  {
    id: 'msg2',
    sender_id: 'u-parent1',
    sender_name: 'المهندس ياسر حمزة المنصوري',
    sender_role: 'ولي أمر',
    receiver_id: 'u-teacher1',
    receiver_name: 'الشيخ عبد الله بن مصطفى الهاشمي',
    receiver_role: 'معلم حلقة',
    message: 'وعليكم السلام ورحمة الله وبركاته يا فضيلة الشيخ المصطفى. هذا كله بفضل جهدكم وتوجيهكم المبارك في الحلقة الشريفة. لقد قمنا بشراء مكافأة مادية له وسلّمناها له بالبيت باسمكم لترغيبه وتأكيد وقاره. جزاكم الله خيراً.',
    is_read: false,
    center_id: 'c1',
    created_at: '2026-05-24T19:40:00Z'
  }
];

// 13. التقييم التربوي الدوري
export const initialEducationalEvaluations: EducationalEvaluation[] = [
  {
    id: 'eval1',
    student_id: 'u-student1',
    circle_id: 'circle1',
    evaluator_id: 'u-teacher1',
    attention_level: 'excellent',
    behavior_level: 'excellent',
    retention_level: 'excellent',
    notes: 'عبد الرحمن متميز الخُلق والأدب، ينصت بشكل مبدع ويحترم زملائه في الحلقة ويسارع لمساعدة زملائه الصغار وتدريبهم.',
    created_at: '2026-05-24T17:00:00Z'
  }
];

// 14. رحلات الحفظ النموذجية المتكاملة
export const initialLearningJourneys: LearningJourney[] = [
  {
    id: 'lj1',
    title: 'الرحلة الذهبية لحفظ الأجزاء الخمسة الأخيرة من التنزيل بقراءتها ورسمها',
    center_id: 'c1',
    parts_required: 5,
    duration_months: 6,
    start_date: '2026-01-01',
    end_date: '2026-06-30',
    reward_points: 500,
    requirements: 'أن يعي الطالب مخارج الحروف كاملة، ولا يقل تقييمه الشهري عن جيد جداً، مع التزام الحضور اليومي.'
  }
];
