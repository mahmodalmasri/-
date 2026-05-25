/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// مرجع متكامل لقواعد بيانات منصة إدارة المراكز القرآنية الذكية
// Relational Database Schema Definitions for Smart Quranic Centers

export type UserRole = 'super_admin' | 'center_admin' | 'supervisor' | 'teacher' | 'parent' | 'student';

// 1. جدول المراكز القرآنية (Centers)
export interface Center {
  id: string; // Key, Primary
  name: string; // اسم المركز
  city: string; // المدينة
  address: string; // العنوان التفصيلي
  phone: string; // هاتف التواصل
  email: string; // البريد الإلكتروني للمركز
  status: 'active' | 'inactive'; // حالة المركز
  created_at: string;
}

// 2. جدول المستخدمين (Users - يشمل الطلاب والمعلمين والمشرفين وأولياء الأمور)
export interface User {
  id: string; // Key, Primary
  username: string; // اسم المستخدم للدخول
  name: string; // الاسم الكامل باللغة العربية
  email: string; // البريد الإلكتروني
  role: UserRole; // الصلاحية / الدور في النظام
  center_id: string | null; // معرف المركز (خارجي - Foreign Key -> Center.id) (null للأدمن العام)
  phone: string; // رقم الجوال (أو جوال ولي الأمر للطالب)
  parent_id: string | null; // معرف ولي الأمر (خارجي - Foreign Key -> User.id) (خاص بالطلاب فقط)
  avatar: string; // رابط الصورة الشخصية
  points: number; // رصيد النقاط التحفيزية
  badges: string[]; // الأوسمة المكتسبة (مثال: 'حافظ الجمعة'، 'المواظب'، 'سفير الأخلاق')
  transport_route_id: string | null; // معرف هط المواصلات (Foreign Key -> TransportRoute.id)
  qr_code: string; // رمز الاستجابة السريعة الفريد للطالب للتسجيل والدخول السريع
  status: 'pending' | 'active' | 'inactive' | 'waiting_list'; // حالة الحساب والقبول والانتظار
  registration_notes?: string; // ملاحظات طلب التسجيل
  created_at: string;
}

// 3. جدول الحلقات القرآنية (Circles)
export interface Circle {
  id: string; // Key, Primary
  name: string; // اسم الحلقة (مثال: حلقة عاصم الكوفي، حلقة الإتقان)
  center_id: string; // معرف المركز (خارجي - Foreign Key -> Center.id)
  teacher_id: string; // معرف المعلم (خارجي - Foreign Key -> User.id)
  description: string; // وصف الحلقة وأهدافها
  created_at: string;
}

// 4. سجل التسميع اليومي (Recitations)
export interface Recitation {
  id: string; // Key, Primary
  student_id: string; // معرّف الطالب (خارجي -> User.id)
  circle_id: string; // معرّف الحلقة (خارجي -> Circle.id)
  examiner_id: string; // معرّف المعلم المستمع (خارجي -> User.id)
  surah: string; // اسم السورة
  from_ayah: number; // من آية
  to_ayah: number; // إلى آية
  type: 'new_memorization' | 'revision' | 'stabilization'; // نوع التسميع: حفظ جديد / مراجعة / تثبيت
  status: 'pending' | 'approved' | 'rejected'; // حالة الاعتماد
  score: 'A+' | 'A' | 'B' | 'C' | 'D'; // التقييم ممتاز، جيد جداً، إلخ
  errors: {
    type: 'lahn_jali' | 'lahn_khafi' | 'tajweed' | 'waqf_ibtida' | 'forgetting' | 'hesitation' | 'prompting';
    count: number;
  }[]; // أنواع الأخطاء وعددها بالتفصيل
  internal_notes: string; // ملاحظات المعلم الداخلية
  parent_notes: string; // ملاحظات ترسل لولي الأمر
  whatsapp_sent: boolean; // هل تم إرسال التنبيه عبر واتساب لولي الأمر؟
  created_at: string; // تاريخ التسميع والوقت
}

// 5. سجل الحضور والغياب (Attendance)
export interface Attendance {
  id: string; // Key, Primary
  user_id: string; // معرف الطالب أو المعلم (خارجي -> User.id)
  center_id: string; // معرف المركز (خارجي -> Center.id)
  date: string; // تاريخ اليوم (YYYY-MM-DD)
  status: 'present' | 'absent' | 'late'; // حالة الحضور: حاضر / غائب / متأخر
  notes?: string; // سبب التأخر أو الغياب أو الملاحظة السلوكية
  recorded_by: string; // معرف المشرف أو المعلم الذي رصد الحضور (خارجي -> User.id)
  checked_in_at?: string; // وقت الدخول بدقة
  created_at: string;
}

// 6. جدول التحكم بالخصائص والميزات (FeatureConfig)
export interface FeatureConfig {
  id: string; // Key, Primary
  key: string; // رمز الميزة (مثال: 'fees', 'transport', 'contests')
  label: string; // اسم الميزة باللغة العربية
  description: string; // شرح مقتضب للميزة
  is_enabled: boolean; // الحالة: مفعّل / معطّل
  category: 'financial' | 'operational' | 'educational' | 'technical'; // تصنيف الميزة
  updated_at: string;
}

// 7. سجل العمليات والرقابة (AuditLog)
export interface AuditLog {
  id: string; // Key, Primary
  user_id: string; // معرف المستخدم منفذ العملية (Foreign Key -> User.id)
  user_name: string; // اسم المستخدم منفذ العملية للتوثيق المباشر
  role: string; // منصب منفذ العملية
  center_id: string | null; // لفلترة السجلات حسب المركز
  action: string; // العملية (مثال: إضافة طالب، تعديل تسميع، تعطيل ميزة الرسوم)
  details: string; // النص التوضيحي للبيانات قبل وبعد التعديل
  ip_address: string; // عنوان آي بي المنفذ
  timestamp: string; // التوقيت الفعلي
}

// 8. سجل الرسوم والحركات المالية (Fees)
export interface Fee {
  id: string; // Key, Primary
  student_id: string; // معرف الطالب (خارجي -> User.id)
  center_id: string; // معرف المركز (خارجي -> Center.id)
  title: string; // مسمى الرسوم (مثال: قسط شهري - مايو 2026، اشتراك باص)
  type: 'monthly_fees' | 'transport_fees' | 'activities_fees' | 'other';
  original_amount: number; // المبلغ الأصلي قبل الخصومات
  discount: number; // الخصومات المالية الممنوحة لقراية أو تميز
  exemption: boolean; // هل الطالب معفى بالكامل؟
  final_amount: number; // المبلغ المستحق الفعلي
  paid_amount: number; // المدفوع الفعلي حتى الآن
  status: 'paid' | 'unpaid' | 'partially_paid'; // حالة السداد
  due_date: string; // تاريخ الاستحقاق الأخير
  receipts: {
    receipt_no: string; // رقم السند
    amount: number; // المبلغ المدفوع بالسند
    payment_method: 'cash' | 'card' | 'bank_transfer' | 'online'; // طريقة الدفع
    date: string; // تاريخ السند
  }[]; // قائمة السندات المرتبطة بهذا القسط
  created_at: string;
}

// 9. جدول المواصلات وخطوط الباص (Transport)
export interface TransportRoute {
  id: string; // Key, Primary
  name: string; // اسم خط الباص (مثال: خط حي النسيم، خط باص ضاحية الشمال)
  center_id: string; // معرف المركز (خارجي -> Center.id)
  driver_name: string; // اسم السائق
  driver_phone: string; // جوال السائق
  vehicle_info: string; // معلومات المركبة ورقم اللوحة
  fee_amount: number; // رسوم الاشتراك الشهري بالباص
  students_count: number; // عدد المشتركين الحاليين
  status: 'active' | 'inactive';
  created_at: string;
}

// 10. جدول الأنشطة والرحلات (Activities)
export interface Activity {
  id: string; // Key, Primary
  title: string; // عنوان النشاط (مثال: رحلة ترفيهية لطلاب حلقة عاصم، دورة التجويد المكثفة)
  center_id: string; // معرف المركز (خارجي -> Center.id)
  circle_id: string | null; // مخصص لحلقة معينة أو عام للمركز بالكامل
  goal: string; // الهدف التربوي والتوعوي للنشاط
  date: string; // تاريخ إقامة النشاط
  time: string; // توقيت البدء والانتهاء
  location: string; // مكان التجمع والنشاط
  max_students: number; // المقاعد المتاحة
  fee_amount: number; // رسوم الاشتراك إن وجدت (0 إذا كان مجانياً)
  budget: number; // الميزانية المرصودة للنشاط من إدارة المركز
  status: 'pending_review' | 'approved' | 'rejected' | 'needs_modification'; // حالة الاعتماد من الإدارة
  reviewer_notes?: string; // ملاحظات الإدارة على طلب النشاط
  parent_approval_required: boolean; // هل يتطلب موافقة ولي الأمر الرسمية؟
  files?: string[]; // مستندات أو صور ذات علاقة بالنشاط
  enrollments?: string[]; // قائمة معرفات الطلاب المسجلين بالنشاط (student_ids)
  created_at: string;
}

// 11. جدول المسابقات القرآنية (Contests)
export interface Contest {
  id: string; // Key, Primary
  title: string; // اسم المسابقة (مثال: مسابقة الماهر بالقرآن السنوية)
  center_id: string; // معرف المركز الفارق
  target_type: 'students' | 'circles' | 'centers'; // الفئة المستهدفة
  start_date: string; // بداية المسابقة
  end_date: string; // نهايتها
  criteria: string; // معايير التحكيم والنجاح
  rewards: string; // الجوائز والمكافآت المرصودة
  status: 'upcoming' | 'ongoing' | 'completed';
  created_at: string;
}

// 12. جدول رحلات وخطة الحفظ (LearningJourney)
export interface LearningJourney {
  id: string; // Key, Primary
  title: string; // اسم رحلة الحفظ (مثال: حفظ 5 أجزاء في 6 أشهر)
  center_id: string;
  parts_required: number; // عدد الأجزاء المطلوبة للحفظ
  duration_months: number; // المدة بالأشهر
  start_date: string;
  end_date: string;
  reward_points: number; // نقاط المكافأة عند الختم والنجاح
  requirements: string; // المتطلبات والشروط
}

// 13. رسائل المحادثة الداخلية (Chats / Communications)
export interface ChatMessage {
  id: string; // Key, Primary
  sender_id: string; // معرف الراسل (خارجي -> User.id)
  sender_name: string; // اسم الراسل المعروض
  sender_role: string; // صلاحية الراسل
  receiver_id: string; // معرف المستقبل (خارجي -> User.id)
  receiver_name: string; // اسم المستقبل
  receiver_role: string; // صلاحية المستقبل
  message: string; // نص المحادثة
  is_read: boolean; // هل قرأت الرسالة؟
  center_id: string; // لفرز الرسائل داخل المركز
  created_at: string; // وقت وتاريخ الإرسال
}

// 14. التقييم التربوي والسلوكي (EducationalEvaluation)
export interface EducationalEvaluation {
  id: string; // Key, Primary
  student_id: string; // الطالب
  circle_id: string; // الحلقة
  evaluator_id: string; // المعلم أو المشرف
  attention_level: 'excellent' | 'good' | 'average' | 'poor'; // مستوى التركيز والانتباه والإنصات
  behavior_level: 'excellent' | 'good' | 'average' | 'poor'; // السلوك والآداب القرآنية
  retention_level: 'excellent' | 'good' | 'average' | 'poor'; // الحفظ والاتقان
  notes: string; // الملاحظات التربوية
  created_at: string; // تاريخ هذا التقييم الدوري
}
