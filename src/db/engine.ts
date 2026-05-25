/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Center, User, Circle, Recitation, Attendance, FeatureConfig, AuditLog, Fee, TransportRoute, Activity, Contest, LearningJourney, ChatMessage, EducationalEvaluation } from './schema';
import {
  initialCenters,
  initialUsers,
  initialCircles,
  initialRecitations,
  initialAttendance,
  initialFeatureConfigs,
  initialAuditLogs,
  initialFees,
  initialTransportRoutes,
  initialActivities,
  initialContests,
  initialChatMessages,
  initialEducationalEvaluations,
  initialLearningJourneys
} from './initialData';

// مفاتيح التخزين المحلي لـ LocalStorage
const KEYS = {
  CENTERS: 'quran_db_centers',
  USERS: 'quran_db_users',
  CIRCLES: 'quran_db_circles',
  RECITATIONS: 'quran_db_recitations',
  ATTENDANCE: 'quran_db_attendance',
  FEATURES: 'quran_db_features',
  AUDIT_LOGS: 'quran_db_audit_logs',
  FEES: 'quran_db_fees',
  TRANSPORT: 'quran_db_transport',
  ACTIVITIES: 'quran_db_activities',
  CONTESTS: 'quran_db_contests',
  CHATS: 'quran_db_chats',
  EVALUATIONS: 'quran_db_evaluations',
  JOURNEYS: 'quran_db_journeys'
} as const;

// تهيئة قاعدة البيانات المحلية إذا لم يكن هناك بيانات مسبقة
export function initializeDatabase() {
  if (typeof window === 'undefined') return;

  const initItem = <T>(key: string, initialData: T) => {
    if (!localStorage.getItem(key)) {
      localStorage.setItem(key, JSON.stringify(initialData));
    }
  };

  initItem(KEYS.CENTERS, initialCenters);
  initItem(KEYS.USERS, initialUsers);
  initItem(KEYS.CIRCLES, initialCircles);
  initItem(KEYS.RECITATIONS, initialRecitations);
  initItem(KEYS.ATTENDANCE, initialAttendance);
  initItem(KEYS.FEATURES, initialFeatureConfigs);
  initItem(KEYS.AUDIT_LOGS, initialAuditLogs);
  initItem(KEYS.FEES, initialFees);
  initItem(KEYS.TRANSPORT, initialTransportRoutes);
  initItem(KEYS.ACTIVITIES, initialActivities);
  initItem(KEYS.CONTESTS, initialContests);
  initItem(KEYS.CHATS, initialChatMessages);
  initItem(KEYS.EVALUATIONS, initialEducationalEvaluations);
  initItem(KEYS.JOURNEYS, initialLearningJourneys);
}

// دالة جلب الجدول بالكامل من التخزين
function getTable<T>(key: string): T[] {
  if (typeof window === 'undefined') return [];
  const raw = localStorage.getItem(key);
  return raw ? JSON.parse(raw) : [];
}

// دالة حفظ الجدول بالكامل في التخزين
function saveTable<T>(key: string, data: T[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(key, JSON.stringify(data));
}

// إطلاق عملية تدقيق ورقابة تلقائية (Audit Log Writer)
export function logAction(
  userId: string,
  userName: string,
  role: string,
  centerId: string | null,
  action: string,
  details: string
): AuditLog {
  const logs = getTable<AuditLog>(KEYS.AUDIT_LOGS);
  const newLog: AuditLog = {
    id: 'log-' + Math.random().toString(36).substr(2, 9),
    user_id: userId,
    user_name: userName,
    role,
    center_id: centerId,
    action,
    details,
    ip_address: '127.0.0.1 (قاعدة البيانات المشتركة المحلية)',
    timestamp: new Date().toISOString()
  };

  logs.unshift(newLog); // إضافة اللوح في الأعلى لرؤية فورية
  saveTable(KEYS.AUDIT_LOGS, logs);
  return newLog;
}

// =================== عمليات الجداول ===================

// 1. المراكز القرآنية
export const db = {
  getCenters: (): Center[] => getTable<Center>(KEYS.CENTERS),
  saveCenter: (center: Center, operator: { id: string; name: string; role: string }) => {
    const data = getTable<Center>(KEYS.CENTERS);
    const index = data.findIndex(c => c.id === center.id);
    let logMsg = '';
    if (index >= 0) {
      logMsg = `تعديل مركز: تم تعديل بيانات المركز ${center.name}`;
      data[index] = center;
    } else {
      logMsg = `إضافة مركز جديد: تم تسجيل مركز ${center.name} في النظام`;
      data.push(center);
    }
    saveTable(KEYS.CENTERS, data);
    logAction(operator.id, operator.name, operator.role, center.id, 'حفظ مركز', logMsg);
  },

  // 2. المستخدمون (طلاب، معلمون، مشرفون، إلخ)
  getUsers: (): User[] => getTable<User>(KEYS.USERS),
  getUsersByRole: (role: User['role']): User[] => getTable<User>(KEYS.USERS).filter(u => u.role === role),
  saveUser: (user: User, operator: { id: string; name: string; role: string; centerId: string | null }) => {
    const data = getTable<User>(KEYS.USERS);
    const index = data.findIndex(u => u.id === user.id);
    let logMsg = '';
    if (index >= 0) {
      logMsg = `تعديل مستخدم/طالب: تم تعديل بيانات ${user.name} (${user.role})`;
      data[index] = user;
    } else {
      logMsg = `إضافة مستخدم جديد: تم تسجيل ${user.name} كـ (${user.role}) في المنصة`;
      data.push(user);
    }
    saveTable(KEYS.USERS, data);
    logAction(operator.id, operator.name, operator.role, operator.centerId, 'حفظ مستخدم', logMsg);
  },

  // 3. الحلقات القرآنية
  getCircles: (): Circle[] => getTable<Circle>(KEYS.CIRCLES),
  saveCircle: (circle: Circle, operator: { id: string; name: string; role: string; centerId: string | null }) => {
    const data = getTable<Circle>(KEYS.CIRCLES);
    const index = data.findIndex(c => c.id === circle.id);
    let logMsg = '';
    if (index >= 0) {
      logMsg = `تعديل حلقة: تعديل بيانات الحلقة ${circle.name}`;
      data[index] = circle;
    } else {
      logMsg = `إنشاء حلقة جديدة: إقامة وتأسيس الحلقة ${circle.name}`;
      data.push(circle);
    }
    saveTable(KEYS.CIRCLES, data);
    logAction(operator.id, operator.name, operator.role, operator.centerId, 'حفظ حلقة', logMsg);
  },

  // 4. التسميع اليومي
  getRecitations: (): Recitation[] => getTable<Recitation>(KEYS.RECITATIONS),
  saveRecitation: (recitation: Recitation, operator: { id: string; name: string; role: string; centerId: string | null }) => {
    const data = getTable<Recitation>(KEYS.RECITATIONS);
    const index = data.findIndex(r => r.id === recitation.id);
    let logMsg = '';
    if (index >= 0) {
      logMsg = `تعديل تسميع: مراجعة تقدير التسميع للطالب ذو المعرف ${recitation.student_id}`;
      data[index] = recitation;
    } else {
      logMsg = `تسجيل تسميع جديد: رصد تسميع للطالب ذو المعرف ${recitation.student_id} في سورة ${recitation.surah} الآيات (${recitation.from_ayah}-${recitation.to_ayah})`;
      data.unshift(recitation); // في البداية لرؤيتها فوراً
    }
    saveTable(KEYS.RECITATIONS, data);
    logAction(operator.id, operator.name, operator.role, operator.centerId, 'حفظ تسميع وجدول حفظ', logMsg);
  },

  // 5. الحضور والغياب
  getAttendance: (): Attendance[] => getTable<Attendance>(KEYS.ATTENDANCE),
  saveAttendance: (attendance: Attendance, operator: { id: string; name: string; role: string; centerId: string | null }) => {
    const data = getTable<Attendance>(KEYS.ATTENDANCE);
    const index = data.findIndex(a => a.id === attendance.id);
    let logMsg = `رصد حضور: تسجيل الطالب ذو المعرف ${attendance.user_id} كـ ${attendance.status === 'present' ? 'حاضر' : attendance.status === 'late' ? 'متأخر' : 'غائب'}`;
    if (index >= 0) {
      data[index] = attendance;
    } else {
      data.push(attendance);
    }
    saveTable(KEYS.ATTENDANCE, data);
    logAction(operator.id, operator.name, operator.role, operator.centerId, 'رصد حضور وغياب', logMsg);
  },

  // 6. التحكم بالخصائص والميزات
  getFeatures: (): FeatureConfig[] => getTable<FeatureConfig>(KEYS.FEATURES),
  updateFeature: (key: string, isEnabled: boolean, operator: { id: string; name: string; role: string; centerId: string | null }) => {
    const data = getTable<FeatureConfig>(KEYS.FEATURES);
    const index = data.findIndex(f => f.key === key);
    if (index >= 0) {
      const oldVal = data[index].is_enabled;
      data[index].is_enabled = isEnabled;
      data[index].updated_at = new Date().toISOString();
      saveTable(KEYS.FEATURES, data);
      
      const details = `تعديل خصائص المنصة: تم ${isEnabled ? 'تفعيل' : 'إبطال مفعول'} ميزة "${data[index].label}" في جميع مستويات النظام.`;
      logAction(operator.id, operator.name, operator.role, operator.centerId, 'لوحة التحكم بالميزات', details);
    }
  },

  // 7. الرسوم المالية والكشوفات
  getFees: (): Fee[] => getTable<Fee>(KEYS.FEES),
  saveFee: (fee: Fee, operator: { id: string; name: string; role: string; centerId: string | null }) => {
    const data = getTable<Fee>(KEYS.FEES);
    const index = data.findIndex(f => f.id === fee.id);
    let logMsg = '';
    if (index >= 0) {
      logMsg = `تعديل سند مالي: كشف طالب برسوم "${fee.title}" بمبلغ مستحق ${fee.final_amount}`;
      data[index] = fee;
    } else {
      logMsg = `قيد مالي جديد: قيد كشف رسوم مطروحة للطالب ذو المعرف ${fee.student_id} بمبلغ ${fee.final_amount}`;
      data.unshift(fee);
    }
    saveTable(KEYS.FEES, data);
    logAction(operator.id, operator.name, operator.role, operator.centerId, 'الرسوم والسندات المالية', logMsg);
  },

  // 8. المواصلات والباصات
  getTransport: (): TransportRoute[] => getTable<TransportRoute>(KEYS.TRANSPORT),
  saveTransport: (route: TransportRoute, operator: { id: string; name: string; role: string; centerId: string | null }) => {
    const data = getTable<TransportRoute>(KEYS.TRANSPORT);
    const index = data.findIndex(r => r.id === route.id);
    let logMsg = '';
    if (index >= 0) {
      logMsg = `تعديل باص: تعديل خط النقل ${route.name}`;
      data[index] = route;
    } else {
      logMsg = `إدراج خط جافلة مواصلات جديدة: ${route.name} بسائق يدعى ${route.driver_name}`;
      data.push(route);
    }
    saveTable(KEYS.TRANSPORT, data);
    logAction(operator.id, operator.name, operator.role, operator.centerId, 'إدارة المواصلات', logMsg);
  },

  // 9. الأنشطة والرحلات
  getActivities: (): Activity[] => getTable<Activity>(KEYS.ACTIVITIES),
  saveActivity: (activity: Activity, operator: { id: string; name: string; role: string; centerId: string | null }) => {
    const data = getTable<Activity>(KEYS.ACTIVITIES);
    const index = data.findIndex(a => a.id === activity.id);
    let logMsg = '';
    if (index >= 0) {
      logMsg = `تعديل وتحيين حالة رحلة/نشاط: "${activity.title}" وحالته الحالية هي ${activity.status}`;
      data[index] = activity;
    } else {
      logMsg = `برمجة نشاط جديد: تقدم المشرف بطلب إقامة نشاط بعنوان "${activity.title}" تحت حالات المراجعة`;
      data.unshift(activity);
    }
    saveTable(KEYS.ACTIVITIES, data);
    logAction(operator.id, operator.name, operator.role, operator.centerId, 'إدارة الأنشطة والرحلات', logMsg);
  },

  // 10. المسابقات القرآنية الشاملة
  getContests: (): Contest[] => getTable<Contest>(KEYS.CONTESTS),
  saveContest: (contest: Contest, operator: { id: string; name: string; role: string; centerId: string | null }) => {
    const data = getTable<Contest>(KEYS.CONTESTS);
    const index = data.findIndex(c => c.id === contest.id);
    let logMsg = '';
    if (index >= 0) {
      logMsg = `تحيين مسابقة قرآنية: "${contest.title}"`;
      data[index] = contest;
    } else {
      logMsg = `إطلاق وافتتاح مسابقة قرآنية جديدة: "${contest.title}" لمنفعة الدارسين`;
      data.push(contest);
    }
    saveTable(KEYS.CONTESTS, data);
    logAction(operator.id, operator.name, operator.role, operator.centerId, 'المسابقات والتشجيع', logMsg);
  },

  // 11. المراسلات والمحادثة الفردية والداخلية
  getChats: (): ChatMessage[] => getTable<ChatMessage>(KEYS.CHATS),
  sendChatMessage: (msg: ChatMessage) => {
    const data = getTable<ChatMessage>(KEYS.CHATS);
    data.push(msg); // الإدراج في السجل العام للتطابق
    saveTable(KEYS.CHATS, data);
  },

  // 12. التقييمات التربوية الدورية وسجل السلوكات التفاعلية
  getEvaluations: (): EducationalEvaluation[] => getTable<EducationalEvaluation>(KEYS.EVALUATIONS),
  saveEvaluation: (evaluation: EducationalEvaluation, operator: { id: string; name: string; role: string; centerId: string | null }) => {
    const data = getTable<EducationalEvaluation>(KEYS.EVALUATIONS);
    const index = data.findIndex(e => e.id === evaluation.id);
    let logMsg = `رصد تقييم تربوي شامل للطالب ذو المعرف البارز ${evaluation.student_id}`;
    if (index >= 0) {
      data[index] = evaluation;
    } else {
      data.push(evaluation);
    }
    saveTable(KEYS.EVALUATIONS, data);
    logAction(operator.id, operator.name, operator.role, operator.centerId, 'التقييم والتهذيب السلوكي والتربوي', logMsg);
  },

  // 13. رحلات وخطة الحفظ العامة
  getLearningJourneys: (): LearningJourney[] => getTable<LearningJourney>(KEYS.JOURNEYS),
  saveLearningJourney: (journey: LearningJourney, operator: { id: string; name: string; role: string; centerId: string | null }) => {
    const data = getTable<LearningJourney>(KEYS.JOURNEYS);
    const index = data.findIndex(j => j.id === journey.id);
    let logMsg = '';
    if (index >= 0) {
      logMsg = `تعديل رحلة حفظ مقررة: "${journey.title}"`;
      data[index] = journey;
    } else {
      logMsg = `تأسيس برنامج خطة رحلة حفظ من الإدارة: "${journey.title}" لسرقة همم الطلاب`;
      data.push(journey);
    }
    saveTable(KEYS.JOURNEYS, data);
    logAction(operator.id, operator.name, operator.role, operator.centerId, 'خطط ورحلات حفظ القرآن الكريم المكثفة', logMsg);
  },

  // 14. جلب سجل العمليات والرقابة (Audit Logs)
  getAuditLogs: (): AuditLog[] => getTable<AuditLog>(KEYS.AUDIT_LOGS),
  
  // 15. تسجيل حركات الرقابة المباشرة
  logAction: (userId: string, userName: string, role: string, centerId: string | null, action: string, details: string) => {
    return logAction(userId, userName, role, centerId, action, details);
  }
};
