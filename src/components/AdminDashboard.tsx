/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { User, Activity, AuditLog, Fee, TransportRoute } from '../db/schema';
import { db } from '../db/engine';
import { 
  Building2, 
  TrendingUp, 
  DollarSign, 
  HelpCircle, 
  CheckCircle2, 
  XSquare, 
  Clock, 
  ShieldAlert, 
  BookOpen, 
  UserCheck, 
  Database,
  BarChart4,
  RefreshCw,
  AlertOctagon,
  Award
} from 'lucide-react';
import FinancialReports from './FinancialReports';

interface AdminDashboardProps {
  adminUser: User;
  onRefreshDataSignal: () => void;
  isFeesFeatureEnabled: boolean;
  isTransportFeatureEnabled: boolean;
}

export default function AdminDashboard({ adminUser, onRefreshDataSignal, isFeesFeatureEnabled, isTransportFeatureEnabled }: AdminDashboardProps) {
  const [dashboardMode, setDashboardMode] = useState<'general' | 'financial'>('general');
  const centers = db.getCenters();
  const allUsers = db.getUsers();
  const recitations = db.getRecitations();
  const auditLogs = db.getAuditLogs();
  const fees = db.getFees();
  const transportRoutes = db.getTransport();
  
  // الأنشطة بانتظار المراجعة والاعتماد
  const pendingActivities = db.getActivities().filter(a => a.status === 'pending_review');

  // حقل كتابة مبررات الإدارة عند قبول النشاط أو رفضه
  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({});

  // 1. مراجعة النشاط واعتماده
  const handleReviewActivity = (activityId: string, newStatus: 'approved' | 'rejected' | 'needs_modification') => {
    const rawActivities = db.getActivities();
    const matchedIdx = rawActivities.findIndex(a => a.id === activityId);
    if (matchedIdx < 0) return;

    const notesItem = reviewNotes[activityId] || 'تم الاعتماد والتوجيه لبدء التنظيم الفوري.';

    const updated: Activity = {
      ...rawActivities[matchedIdx],
      status: newStatus,
      reviewer_notes: notesItem
    };

    db.saveActivity(updated, {
      id: adminUser.id,
      name: adminUser.name,
      role: adminUser.role === 'super_admin' ? 'الإدارة العليا للمراكز' : 'مدير المركز',
      centerId: adminUser.center_id
    });

    alert(`القرار مثبت بنجاح: تم الانتقال بحالة النشاط «${updated.title}» إلى [${newStatus === 'approved' ? 'مقبول وفردي' : 'مرفوض ومعدل'}]`);
    onRefreshDataSignal();
  };

  // حاسبة لمقارنة المقاييس بين المركزين
  const getCenterStats = (centerId: string) => {
    const centerUsers = allUsers.filter(u => u.center_id === centerId);
    const centerStudents = centerUsers.filter(u => u.role === 'student');
    const centerTeachers = centerUsers.filter(u => u.role === 'teacher');
    
    // الرسوم المجمعة لمركزه
    const centerFees = fees.filter(f => f.center_id === centerId);
    const totalRevenue = centerFees.reduce((acc, f) => acc + f.paid_amount, 0);
    const anticipatedRevenue = centerFees.reduce((acc, f) => acc + f.final_amount, 0);

    // سجلات التسميع لطلاب مركزه
    const studentIds = centerStudents.map(s => s.id);
    const centerRecitations = recitations.filter(r => studentIds.includes(r.student_id));

    return {
      studentsCount: centerStudents.length,
      teachersCount: centerTeachers.length,
      revenueCollected: totalRevenue,
      revenueTarget: anticipatedRevenue,
      recitationsCount: centerRecitations.length
    };
  };

  const statC1 = getCenterStats('c1');
  const statC2 = getCenterStats('c2');

  // إجمالي العوائد والحسابات العامة
  const totalSystemRevenue = fees.reduce((sum, f) => sum + f.paid_amount, 0);
  const totalUnpaidRevenue = fees.reduce((sum, f) => sum + (f.final_amount - f.paid_amount), 0);

  return (
    <div className="bg-slate-50 rounded-2xl border border-gray-250 p-6 shadow-sm font-sans text-gray-800 rtl">
      
      {/* هيدر الداشبورد */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-gray-150 pb-5 mb-5 gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-950 flex items-center gap-2">
            <span className="p-2 bg-emerald-100 text-emerald-800 rounded-xl">
              <BarChart4 className="w-5 h-5" />
            </span>
            لوحة الإحصائيات والمقارنة التنافسية للأداء (Stages 10 & 11)
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            مقارنة فورية تراكمية للمقاييس وحصاد الدار الدورية، رقابة كشوف الطمر المالي وسحب الرقابة وعمليات التدقيق.
          </p>
        </div>

        <button 
          onClick={onRefreshDataSignal}
          className="flex items-center gap-1 bg-white hover:bg-gray-100 text-gray-700 font-bold text-xs p-2 rounded-xl border border-gray-250 cursor-pointer self-start md:self-auto transition-colors"
        >
          <RefreshCw className="w-4 h-4" /> تحديث مباشر للإحصائيات
        </button>
      </div>

      {/* أزرار التبديل الفرعية المتميزة للرقابة والمالية */}
      <div className="flex items-center gap-3 border-b border-gray-200 pb-3 mb-6 text-xs font-bold">
        <button
          id="admin-dashboard-general-mode"
          onClick={() => setDashboardMode('general')}
          className={`py-2 px-4 rounded-xl transition-all cursor-pointer ${
            dashboardMode === 'general'
              ? 'bg-emerald-800 text-white shadow-sm font-extrabold'
              : 'bg-white border border-gray-200 text-gray-600 hover:text-gray-900 font-semibold'
          }`}
        >
          📋 الرؤية الرقابية والأنشطة المقترحة
        </button>
        <button
          id="admin-dashboard-financial-mode"
          onClick={() => setDashboardMode('financial')}
          className={`py-2 px-4 rounded-xl transition-all cursor-pointer ${
            dashboardMode === 'financial'
              ? 'bg-emerald-800 text-white shadow-sm font-extrabold'
              : 'bg-white border border-gray-200 text-gray-650 hover:text-gray-900 font-semibold'
          }`}
        >
          💵 الرؤية والمخططات المالية (Financial Reports)
        </button>
      </div>

      {dashboardMode === 'financial' ? (
        <FinancialReports 
          onRefreshDataSignal={onRefreshDataSignal} 
          isFeesFeatureEnabled={isFeesFeatureEnabled} 
        />
      ) : (
        <>
          {/* الرسوم التوضيحية العامة: كروت الكسب العام */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6 text-xs">

        
        <div className="bg-white border border-gray-200 p-4 rounded-xl shadow-sm">
          <span className="text-gray-400 font-bold block">إجمالي الطلاب الفاعلين بالدار</span>
          <div className="flex items-center justify-between mt-2.5">
            <span className="font-sans font-black text-2xl text-emerald-900">
              {allUsers.filter(u => u.role === 'student' && u.status === 'active').length}
            </span>
            <span className="bg-emerald-50 text-emerald-800 font-bold px-2 py-0.5 rounded text-[10px]">
              +{allUsers.filter(u => u.status === 'waiting_list').length} بانتظار الاعتماد
            </span>
          </div>
        </div>

        <div className="bg-white border border-gray-200 p-4 rounded-xl shadow-sm">
          <span className="text-gray-400 font-bold block">مجموع التحفيظ والتسميع</span>
          <div className="flex items-center justify-between mt-2.5">
            <span className="font-sans font-black text-2xl text-emerald-950">{recitations.length}</span>
            <span className="text-gray-500 font-semibold">تسميع مقيد</span>
          </div>
        </div>

        <div className="bg-white border border-gray-200 p-4 rounded-xl shadow-sm">
          <span className="text-gray-400 font-bold block">الإيرادات المالية المجمعة</span>
          <div className="flex items-center justify-between mt-2.5">
            <span className="font-sans font-black text-2xl text-emerald-800">
              {isFeesFeatureEnabled ? `${totalSystemRevenue} ريال` : 'معطلة'}
            </span>
            {isFeesFeatureEnabled && (
              <span className="bg-red-50 text-red-700 font-bold px-2 py-0.5 rounded text-[10px]" title="مستحقات معلقة">
                -{totalUnpaidRevenue} متأخر
              </span>
            )}
          </div>
        </div>

        <div className="bg-white border border-gray-200 p-4 rounded-xl shadow-sm">
          <span className="text-gray-400 font-bold block">السياق اللوجستي والمواصلات</span>
          <div className="flex items-center justify-between mt-2.5">
            <span className="font-sans font-black text-2xl text-blue-900">
              {isTransportFeatureEnabled ? transportRoutes.length : 'معطلة'}
            </span>
            <span className="text-gray-550 font-semibold">{isTransportFeatureEnabled ? 'حافلات خدمة نشطة' : 'الميزة غير فاعلة'}</span>
          </div>
        </div>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* كرت مقارنة أداء المراكز بصيغة بانتون المقصوصة */}
        <div className="lg:col-span-2 space-y-6">
          
          <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
            <h3 className="font-bold text-gray-900 border-b border-gray-100 pb-3 mb-4 flex items-center gap-1.5 text-xs">
              <Building2 className="w-4 h-4 text-emerald-800" />
              مقارنة المقاييس بين الفروع والمراكز الفاعلة
            </h3>

            {/* تفصيل في جدول مقارنة أنيق */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-gray-700 font-medium">
              
              {/* المركز الأول */}
              <div className="bg-emerald-900/5 border border-emerald-850/10 p-4 rounded-xl leading-normal">
                <span className="text-[10px] bg-emerald-800 text-white font-bold px-2 py-0.5 rounded-full">مركز الرياض الرئيس</span>
                <h4 className="font-black text-xs text-emerald-950 mt-2">مركز الفاتح النموذجي للقرآن الكريـم</h4>
                
                <div className="space-y-2 mt-4">
                  <div className="flex justify-between border-b border-emerald-900/10 pb-1.5">
                    <span className="text-gray-500">عدد المنتسبين من الدارسين:</span>
                    <strong className="text-gray-900 font-sans">{statC1.studentsCount} حلقة/طالب</strong>
                  </div>
                  <div className="flex justify-between border-b border-emerald-900/10 pb-1.5">
                    <span className="text-gray-500">حلقات المعلمين:</span>
                    <strong className="text-gray-900 font-sans">{statC1.teachersCount} معلم رعاية</strong>
                  </div>
                  <div className="flex justify-between border-b border-emerald-900/10 pb-1.5">
                    <span className="text-gray-500">تسجيلات التسميع المقيدة:</span>
                    <strong className="text-gray-900 font-sans">{statC1.recitationsCount} حركة</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">الإيرادات المحفوظة بالخزنة:</span>
                    <strong className="text-emerald-800 font-sans">{statC1.revenueCollected} / {statC1.revenueTarget} ريال</strong>
                  </div>
                </div>
              </div>

              {/* المركز الثاني */}
              <div className="bg-amber-500/5 border border-amber-850/10 p-4 rounded-xl leading-normal">
                <span className="text-[10px] bg-amber-500 text-emerald-950 font-bold px-2 py-0.5 rounded-full">جمعية جدة المتقدمة</span>
                <h4 className="font-black text-xs text-amber-950 mt-2">جمعية الهمم والوقار المتقدمة للقرآن الكريم</h4>
                
                <div className="space-y-2 mt-4">
                  <div className="flex justify-between border-b border-amber-500/10 pb-1.5">
                    <span className="text-gray-500">عدد المنتسبين من الدارسين:</span>
                    <strong className="text-gray-900 font-sans">{statC2.studentsCount} حلقة/طالب</strong>
                  </div>
                  <div className="flex justify-between border-b border-amber-500/10 pb-1.5">
                    <span className="text-gray-500">حلقات المعلمين:</span>
                    <strong className="text-gray-900 font-sans">{statC2.teachersCount} معلمين</strong>
                  </div>
                  <div className="flex justify-between border-b border-amber-500/10 pb-1.5">
                    <span className="text-gray-500">تسجيلات التسميع المقيدة:</span>
                    <strong className="text-gray-900 font-sans">{statC2.recitationsCount} حركة</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">الإيرادات المحفوظة بالخزنة:</span>
                    <strong className="text-emerald-800 font-sans">{statC2.revenueCollected} / {statC2.revenueTarget} ريال</strong>
                  </div>
                </div>
              </div>

            </div>
          </div>

          {/* تصفح واعتماد أنشطة المشرفين المقترحة */}
          <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
            <h3 className="font-bold text-gray-900 border-b border-gray-100 pb-3 mb-4 flex items-center justify-between text-xs">
              <span>طلبات الأنشطة والرحلات الواردة بانتظار قرار الإدارة ({pendingActivities.length} طلب معلق)</span>
              <span className="text-[10px] bg-amber-50 text-amber-900 px-2 py-0.5 rounded-full font-bold">بانتظار االمراجعة والاعتبارية</span>
            </h3>

            {pendingActivities.length === 0 ? (
              <p className="text-center text-gray-400 py-10 text-xs">الحمد لله، لا توجد طلبات أنشطة معلقة بانتظار الاعتماد والمراجعة حالياً.</p>
            ) : (
              <div className="space-y-4">
                {pendingActivities.map((act) => (
                  <div key={act.id} className="bg-slate-50 border border-gray-250 p-4 rounded-xl">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <span className="font-bold text-xs text-gray-900">{act.title}</span>
                        <p className="text-[10px] text-gray-400 mt-0.5">مرفوع بواسطة: مشرف المركز ┃ تاريخ النشاط المقدر: {act.date}</p>
                      </div>
                      <span className="font-sans text-[11px] text-emerald-850 bg-emerald-50 px-2.5 py-1 rounded font-bold">
                        الميزانية المقررة: {act.budget} ريال
                      </span>
                    </div>

                    <p className="text-xs text-gray-600 bg-white p-2.5 rounded border border-gray-200 mt-2 leading-relaxed">
                      🎯 <strong>الهدف التربوي المنشود: </strong> {act.goal}
                    </p>

                    {/* مربع كتابة مبررات الإدارة وتوصيات الاستجابة */}
                    <div className="mt-3 flex items-center gap-3">
                      <input
                        type="text"
                        placeholder="اكتب التوجيه للمشرف (أو اتركها للاعتماد التلقائي)..."
                        value={reviewNotes[act.id] || ''}
                        onChange={(e) => setReviewNotes({ ...reviewNotes, [act.id]: e.target.value })}
                        className="flex-1 text-xs border border-gray-200 px-3 py-2 bg-white rounded-xl focus:outline-none"
                      />
                      
                      <div className="flex gap-1 shrink-0">
                        <button
                          id={`approve-act-${act.id}`}
                          onClick={() => handleReviewActivity(act.id, 'approved')}
                          className="bg-emerald-800 hover:bg-emerald-950 text-white font-bold text-[10px] px-3 py-2 rounded-xl cursor-pointer transition-colors"
                        >
                          اعتماد وقبول
                        </button>
                        <button
                          id={`reject-act-${act.id}`}
                          onClick={() => handleReviewActivity(act.id, 'rejected')}
                          className="bg-rose-100 hover:bg-rose-200 text-rose-800 font-bold text-[10px] px-3 py-2 rounded-xl cursor-not-allowed text-center"
                          title="رفض"
                        >
                          رفض
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

        {/* جانب سجل الرقابة وتدقيق الحسابات الكامل والنهائي (Audit Logs Inspector) */}
        <div>
          <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm text-xs select-none">
            <h3 className="font-bold text-gray-950 border-b border-gray-100 pb-3 mb-4 flex items-center gap-1.5">
              <Database className="w-4 h-4 text-slate-700" />
              سجل تدقيق الرقابة والعمليات الفوري (Audit Train)
            </h3>

            <div className="space-y-3 max-h-[380px] overflow-y-auto custom-scroll text-[10px] leading-relaxed font-mono">
              {auditLogs.map((log) => (
                <div key={log.id} className="border-b border-gray-150 pb-2.5 last:border-b-0">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-emerald-900 border-l border-emerald-800 pl-1.5">{log.action}</span>
                    <span className="text-gray-400 font-mono text-[9px]">
                      {new Date(log.timestamp).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  
                  <p className="text-gray-500 font-sans text-[11px] mb-1 leading-normal">{log.details}</p>
                  
                  <div className="flex gap-2 text-[9px] text-gray-400">
                    <span>المنفذ: {log.user_name} ({log.role})</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>

      </>
      )}

    </div>
  );
}
