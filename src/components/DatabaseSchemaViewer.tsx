/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { db } from '../db/engine';
import { 
  Database, 
  GitFork, 
  ShieldCheck, 
  Search, 
  ChevronRight, 
  ChevronLeft, 
  Plus, 
  Trash2, 
  CheckCircle2, 
  X, 
  HelpCircle, 
  Key, 
  CornerDownLeft, 
  Lock
} from 'lucide-react';

interface DatabaseSchemaViewerProps {
  onRefreshDataSignal: () => void;
}

type TableName = 'centers' | 'users' | 'circles' | 'recitations' | 'attendance' | 'feature_configs' | 'fees' | 'transport_routes' | 'activities' | 'audit_logs';

export default function DatabaseSchemaViewer({ onRefreshDataSignal }: DatabaseSchemaViewerProps) {
  const [activeTab, setActiveTab] = useState<'tables' | 'relations' | 'rbac'>('tables');
  const [activeTable, setActiveTable] = useState<TableName>('users');
  const [dbSearch, setDbSearch] = useState('');

  // جلب كافة الجداول من محرك العمليات
  const tables: Record<TableName, { label: string; count: number; fields: { name: string; type: string; key?: string; link?: string }[] }> = {
    centers: {
      label: 'المراكز (centers)',
      count: db.getCenters().length,
      fields: [
        { name: 'id', type: 'string', key: 'PK' },
        { name: 'name', type: 'string' },
        { name: 'city', type: 'string' },
        { name: 'address', type: 'string' },
        { name: 'phone', type: 'string' },
        { name: 'email', type: 'string' },
        { name: 'status', type: "'active' | 'inactive'" },
        { name: 'created_at', type: 'ISOString' }
      ]
    },
    users: {
      label: 'المستخدمون والطلاب (users)',
      count: db.getUsers().length,
      fields: [
        { name: 'id', type: 'string', key: 'PK' },
        { name: 'username', type: 'string' },
        { name: 'name', type: 'string' },
        { name: 'email', type: 'string' },
        { name: 'role', type: 'UserRole' },
        { name: 'center_id', type: 'string | null', key: 'FK', link: 'centers.id' },
        { name: 'phone', type: 'string' },
        { name: 'parent_id', type: 'string | null', key: 'FK', link: 'users.id' },
        { name: 'avatar', type: 'string (URL)' },
        { name: 'points', type: 'number' },
        { name: 'badges', type: 'string[]' },
        { name: 'transport_route_id', type: 'string | null', key: 'FK', link: 'transport_routes.id' },
        { name: 'qr_code', type: 'string' },
        { name: 'status', type: "'pending' | 'active' | 'inactive' | 'waiting_list'" },
        { name: 'registration_notes', type: 'string' },
        { name: 'created_at', type: 'ISOString' }
      ]
    },
    circles: {
      label: 'حلقات التحفيظ (circles)',
      count: db.getCircles().length,
      fields: [
        { name: 'id', type: 'string', key: 'PK' },
        { name: 'name', type: 'string' },
        { name: 'center_id', type: 'string', key: 'FK', link: 'centers.id' },
        { name: 'teacher_id', type: 'string', key: 'FK', link: 'users.id' },
        { name: 'description', type: 'string' },
        { name: 'created_at', type: 'ISOString' }
      ]
    },
    recitations: {
      label: 'سجل التسميع (recitations)',
      count: db.getRecitations().length,
      fields: [
        { name: 'id', type: 'string', key: 'PK' },
        { name: 'student_id', type: 'string', key: 'FK', link: 'users.id' },
        { name: 'circle_id', type: 'string', key: 'FK', link: 'circles.id' },
        { name: 'examiner_id', type: 'string', key: 'FK', link: 'users.id' },
        { name: 'surah', type: 'string' },
        { name: 'from_ayah', type: 'number' },
        { name: 'to_ayah', type: 'number' },
        { name: 'type', type: "'new_memorization' | 'revision' | 'stabilization'" },
        { name: 'status', type: "'pending' | 'approved' | 'rejected'" },
        { name: 'score', type: 'string' },
        { name: 'errors', type: 'JSON Array' },
        { name: 'internal_notes', type: 'string' },
        { name: 'parent_notes', type: 'string' },
        { name: 'whatsapp_sent', type: 'boolean' },
        { name: 'created_at', type: 'ISOString' }
      ]
    },
    attendance: {
      label: 'سجل الحضور والغياب (attendance)',
      count: db.getAttendance().length,
      fields: [
        { name: 'id', type: 'string', key: 'PK' },
        { name: 'user_id', type: 'string', key: 'FK', link: 'users.id' },
        { name: 'center_id', type: 'string', key: 'FK', link: 'centers.id' },
        { name: 'date', type: 'string (YYYY-MM-DD)' },
        { name: 'status', type: "'present' | 'absent' | 'late'" },
        { name: 'notes', type: 'string' },
        { name: 'recorded_by', type: 'string', key: 'FK', link: 'users.id' },
        { name: 'checked_in_at', type: 'string' },
        { name: 'created_at', type: 'ISOString' }
      ]
    },
    fees: {
      label: 'المدفوعات والأقساط (fees)',
      count: db.getFees().length,
      fields: [
        { name: 'id', type: 'string', key: 'PK' },
        { name: 'student_id', type: 'string', key: 'FK', link: 'users.id' },
        { name: 'center_id', type: 'string', key: 'FK', link: 'centers.id' },
        { name: 'title', type: 'string' },
        { name: 'type', type: 'string' },
        { name: 'original_amount', type: 'number' },
        { name: 'discount', type: 'number' },
        { name: 'exemption', type: 'boolean' },
        { name: 'final_amount', type: 'number' },
        { name: 'paid_amount', type: 'number' },
        { name: 'status', type: 'string' },
        { name: 'due_date', type: 'string' },
        { name: 'receipts', type: 'JSON Array' },
        { name: 'created_at', type: 'ISOString' }
      ]
    },
    transport_routes: {
      label: 'خطوط الباصات (transport_routes)',
      count: db.getTransport().length,
      fields: [
        { name: 'id', type: 'string', key: 'PK' },
        { name: 'name', type: 'string' },
        { name: 'center_id', type: 'string', key: 'FK', link: 'centers.id' },
        { name: 'driver_name', type: 'string' },
        { name: 'driver_phone', type: 'string' },
        { name: 'vehicle_info', type: 'string' },
        { name: 'fee_amount', type: 'number' },
        { name: 'students_count', type: 'number' },
        { name: 'status', type: 'string' },
        { name: 'created_at', type: 'ISOString' }
      ]
    },
    activities: {
      label: 'الأنشطة والرحلات (activities)',
      count: db.getActivities().length,
      fields: [
        { name: 'id', type: 'string', key: 'PK' },
        { name: 'title', type: 'string' },
        { name: 'center_id', type: 'string', key: 'FK', link: 'centers.id' },
        { name: 'circle_id', type: 'string | null', key: 'FK', link: 'circles.id' },
        { name: 'goal', type: 'string' },
        { name: 'date', type: 'string' },
        { name: 'time', type: 'string' },
        { name: 'location', type: 'string' },
        { name: 'max_students', type: 'number' },
        { name: 'fee_amount', type: 'number' },
        { name: 'budget', type: 'number' },
        { name: 'status', type: 'string' },
        { name: 'reviewer_notes', type: 'string' },
        { name: 'parent_approval_required', type: 'boolean' },
        { name: 'enrollments', type: 'JSON Array' },
        { name: 'created_at', type: 'ISOString' }
      ]
    },
    audit_logs: {
      label: 'سجل العمليات والرقابة (audit_logs)',
      count: db.getAuditLogs().length,
      fields: [
        { name: 'id', type: 'string', key: 'PK' },
        { name: 'user_id', type: 'string', key: 'FK', link: 'users.id' },
        { name: 'user_name', type: 'string' },
        { name: 'role', type: 'string' },
        { name: 'center_id', type: 'string | null' },
        { name: 'action', type: 'string' },
        { name: 'details', type: 'string' },
        { name: 'ip_address', type: 'string' },
        { name: 'timestamp', type: 'ISOString' }
      ]
    },
    feature_configs: {
      label: 'مركز التحكم بالميزات (feature_configs)',
      count: db.getFeatures().length,
      fields: [
        { name: 'id', type: 'string', key: 'PK' },
        { name: 'key', type: 'string' },
        { name: 'label', type: 'string' },
        { name: 'description', type: 'string' },
        { name: 'is_enabled', type: 'boolean' },
        { name: 'category', type: 'string' },
        { name: 'updated_at', type: 'ISOString' }
      ]
    }
  };

  // دالة لجلب البيانات الفعلية للجدول النشط لغايات التصفح
  const getTableRows = (): any[] => {
    switch (activeTable) {
      case 'centers': return db.getCenters();
      case 'users': return db.getUsers();
      case 'circles': return db.getCircles();
      case 'recitations': return db.getRecitations();
      case 'attendance': return db.getAttendance();
      case 'fees': return db.getFees();
      case 'transport_routes': return db.getTransport();
      case 'activities': return db.getActivities();
      case 'audit_logs': return db.getAuditLogs();
      case 'feature_configs': return db.getFeatures();
      default: return [];
    }
  };

  const currentRows = getTableRows().filter(row => {
    if (!dbSearch) return true;
    const jsonStr = JSON.stringify(row).toLowerCase();
    return jsonStr.includes(dbSearch.toLowerCase());
  });

  // مصفوفة الصلاحيات (Role-Based Access Control)
  const modulesAuth = [
    { module: 'إدارة المراكز والبيانات العليا', super: 'كامل الصلاحيات (تعديل كامل)', admin: 'قراءة تقارير فقط', supervisor: 'لا سياق', teacher: 'لا سياق', parent: 'لا سياق', student: 'لا سياق' },
    { module: 'إدارة وتفعيل ميزات المنصة', super: 'كامل الصلاحيات (تعديل كامل)', admin: 'رؤية الحالة فقط', supervisor: 'لا سياق', teacher: 'لا سياق', parent: 'لا سياق', student: 'لا سياق' },
    { module: 'إدارة شؤون المعلمين والحلقات', super: 'تعديل وحذف عام', admin: 'إدارة كاملة بالمركز', supervisor: 'عرض ومتابعة المعلمين', teacher: 'عرض حافز زملائه', parent: 'لا سياق', student: 'لا سياق' },
    { module: 'إدارة الطلاب وقبول التسجيل', super: 'تعديل وحذف عام', admin: 'إدارة كاملة بالمركز', supervisor: 'قبول، رفض، إضافة للحلقة', teacher: 'رؤية طلاب الحلقة فقط', parent: 'لا سياق', student: 'لا سياق' },
    { module: 'تسجيل التسميع ورصد الأخطاء', super: 'قراءة فقط', admin: 'متابعة تقارير', supervisor: 'قراءة وتعديل استثنائي', teacher: 'إدارة وتسميع كامل للحلقة', parent: 'رؤية أداء أبنائه فقط', student: 'رؤية صفحة "رحلتي" فقط' },
    { module: 'الرقابة المالية والرسوم واشتراكات الصرف', super: 'مراقبة عامة للفروع', admin: 'تنصيب السندات والإعفاء والخصم', supervisor: 'عرض مبسط للمتأخرين', teacher: 'لا سياق', parent: 'دفع وقراءة فواتير الأبناء', student: 'لا سياق' },
    { module: 'المواصلات وباصات التوزيع', super: 'رؤية فقط', admin: 'تنصيب السائقين والاشتراكات', supervisor: 'رؤية وضبط مسار الطلاب', teacher: 'متابعة خط ترحيل الطلاب اليومي', parent: 'رؤية حالة اشتراك الأبناء', student: 'رؤية الباص ورقم السائق' },
    { module: 'الأنشطة والرحلات والمسابقات الكبرى', super: 'مراقبة ومساواة', admin: 'مراجعة واعتماد أنشطة المشرفين', supervisor: 'إنشاء وبناء الأنشطة وطلب الاعتماد', teacher: 'مشاركة الطلاب والترشيح', parent: 'إعطاء موافقة ولي الأمر', student: 'المشاركة والحصول على الجوائز' },
    { module: 'سجل العمليات والرقابة (Audit Logs)', super: 'كامل الصلاحيات (كل الفروع)', admin: 'سجل العمليات لمركزه فقط', supervisor: 'لا سياق', teacher: 'لا سياق', parent: 'لا سياق', student: 'لا سياق' }
  ];

  return (
    <div className="bg-white rounded-2xl border border-gray-150 p-6 shadow-sm mb-6 font-sans antialiased text-gray-800">
      
      {/* هيدر الصفحة */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-gray-100 pb-5 mb-6 gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <span className="p-2 bg-emerald-100 text-emerald-800 rounded-xl">
              <Database className="w-5 h-5" />
            </span>
            هيكلية المشروع وقاعده البيانات العلائقية (Stages 1 & 2)
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            عرض معايير تكوين المنصة، معالجة الجداول المتكاملة، ومصفوفة تحجيم الهويات والصلاحيات المتبقية.
          </p>
        </div>

        {/* أزرار التبديل الذكي بين التصفح والعلاقات */}
        <div className="flex bg-gray-100 p-1 rounded-xl border border-gray-200 self-start md:self-auto">
          <button
            onClick={() => setActiveTab('tables')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg flex items-center gap-2 cursor-pointer transition-all ${
              activeTab === 'tables' 
                ? 'bg-white text-emerald-950 shadow-sm' 
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            <Database className="w-4 h-4" />
            تصفح وجداول البيانات
          </button>
          <button
            onClick={() => setActiveTab('relations')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg flex items-center gap-2 cursor-pointer transition-all ${
              activeTab === 'relations' 
                ? 'bg-white text-emerald-950 shadow-sm' 
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            <GitFork className="w-4 h-4" />
            مخطط تكوين العلاقات (ER Schema)
          </button>
          <button
            onClick={() => setActiveTab('rbac')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg flex items-center gap-2 cursor-pointer transition-all ${
              activeTab === 'rbac' 
                ? 'bg-white text-emerald-950 shadow-sm' 
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            مصفوفة الصلاحيات (RBAC)
          </button>
        </div>
      </div>

      {activeTab === 'tables' && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          
          {/* قائمة الجداول والأعمدة في اليسار */}
          <div className="lg:col-span-1 border-b lg:border-b-0 lg:border-l border-gray-150 pb-6 lg:pb-0 lg:pl-6">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
              جداول النظام النشطة ({Object.keys(tables).length})
            </h3>
            <div className="space-y-1">
              {Object.entries(tables).map(([key, item]) => {
                const isSelected = activeTable === key;
                return (
                  <button
                    key={key}
                    onClick={() => {
                      setActiveTable(key as TableName);
                      setDbSearch('');
                    }}
                    className={`w-full text-right px-3 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between transition-all cursor-pointer ${
                      isSelected 
                        ? 'bg-gradient-to-r from-emerald-800 to-emerald-900 text-white shadow-sm font-bold' 
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    <span>{item.label.split(' ')[0]}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono ${isSelected ? 'bg-emerald-950/70 text-amber-300' : 'bg-gray-200 text-gray-700'}`}>
                      {item.count} سجل
                    </span>
                  </button>
                );
              })}
            </div>

            {/* تفاصيل مخطط الجدول المحدد */}
            <div className="mt-6 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <h4 className="text-xs font-bold text-slate-700 mb-2 flex items-center justify-between">
                <span>مخطط الأعمدة والـ Types</span>
                <span className="text-[10px] font-mono text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded">
                  SQL Table Structure
                </span>
              </h4>
              <div className="space-y-2 max-h-64 overflow-y-auto custom-scroll text-[11px] font-mono">
                {tables[activeTable].fields.map((field, idx) => (
                  <div key={idx} className="flex items-start justify-between border-b border-gray-150/60 pb-1.5 last:border-b-0">
                    <span className="text-gray-900 font-semibold flex items-center gap-1">
                      {field.key && <Key className={`w-3 h-3 ${field.key === 'PK' ? 'text-amber-500' : 'text-blue-500'}`} title={field.key} />}
                      {field.name}
                    </span>
                    <span className="text-gray-500 text-right">{field.type}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* تصفح محتوى الجدول في اليمين */}
          <div className="lg:col-span-3">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-gray-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder={`البحث في جدول ${tables[activeTable].label.split(' ')[0]}...`}
                  value={dbSearch}
                  onChange={(e) => setDbSearch(e.target.value)}
                  className="w-full text-xs border border-gray-200 pr-10 pl-4 py-2 bg-gray-50 rounded-xl focus:bg-white focus:outline-none focus:border-emerald-500 text-right"
                />
              </div>
              <div className="text-xs text-gray-500 bg-gray-50 px-3 py-2 rounded-xl border border-gray-150 flex items-center gap-2">
                <span>عرض {currentRows.length} من أصل {tables[activeTable].count}</span>
              </div>
            </div>

            {/* كرت الجدول الفعلي */}
            <div className="border border-gray-150 rounded-xl overflow-hidden shadow-sm bg-white">
              <div className="max-h-[380px] overflow-auto custom-scroll">
                <table className="w-full text-right text-xs border-collapse">
                  <thead className="bg-gray-50 text-gray-700 font-semibold border-b border-gray-150 sticky top-0">
                    <tr>
                      {tables[activeTable].fields.map((f, idx) => (
                        <th key={idx} className="p-3 text-right text-xs shrink-0 whitespace-nowrap">
                          <span className="flex items-center gap-1.5 justify-start">
                            {f.key && <Key className="w-3 h-3 text-amber-500" />}
                            {f.name}
                          </span>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {currentRows.length === 0 ? (
                      <tr>
                        <td colSpan={100} className="p-12 text-center text-gray-400 text-xs">
                          لا توجد سجلات مطابقة للبحث داخل هذا الجدول حالياً.
                        </td>
                      </tr>
                    ) : (
                      currentRows.map((row, rowIdx) => (
                        <tr key={rowIdx} className="border-b border-gray-100 hover:bg-emerald-50/30 transition-colors">
                          {tables[activeTable].fields.map((f, colIdx) => {
                            const val = row[f.name];
                            let rendered = String(val === undefined || val === null ? 'NULL' : val);
                            
                            // تنسيق مخصص للحزم والجماليات
                            if (typeof val === 'object' && val !== null) {
                              rendered = JSON.stringify(val);
                            }
                            if (f.name === 'id') {
                              return (
                                <td key={colIdx} className="p-3 font-mono font-bold text-emerald-800 whitespace-nowrap bg-slate-50">
                                  {rendered}
                                </td>
                              );
                            }
                            return (
                              <td key={colIdx} className="p-3 max-w-[200px] truncate text-gray-600 font-mono text-[11px]" title={rendered}>
                                {rendered === 'true' && <span className="bg-emerald-100 text-emerald-800 text-[10px] px-2 py-0.5 rounded-full font-bold">TRUE</span>}
                                {rendered === 'false' && <span className="bg-red-100 text-red-800 text-[10px] px-2 py-0.5 rounded-full font-bold">FALSE</span>}
                                {rendered !== 'true' && rendered !== 'false' && rendered}
                              </td>
                            );
                          })}
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

        </div>
      )}

      {/* الرؤية الثنائية للعلاقات */}
      {activeTab === 'relations' && (
        <div>
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 mb-6">
            <h3 className="font-bold text-gray-900 border-b border-slate-200 pb-3 mb-4 text-sm">
              مخطط تدفق مفاتيح العلاقات والترابط (ER Schema Relationship Visualization)
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed max-w-4xl mb-6">
              يعتمد النظام على هيكلية قواعد بيانات من الدرجة الثالثة (3NF) لضمان اتساق البيانات وحفظ سجلات النشاط والأقساط ومستويات الحضور، ويرتبط الجدول عن طريق مفاتيح أساسية (Primary Keys) ومفاتيح خارجية (Foreign Keys).
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              
              {/* جدول المراكز العلاقة */}
              <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm hover:border-emerald-500 transition-all relative overflow-hidden">
                <div className="absolute top-0 right-0 left-0 h-1 bg-amber-500"></div>
                <h4 className="font-mono text-xs font-bold text-gray-900 mb-3 flex items-center justify-between">
                  <span>Centers (المراكز)</span>
                  <span className="text-[9px] bg-amber-50 text-amber-700 px-2 py-0.5 rounded border border-amber-200">الجدول الأساس</span>
                </h4>
                <div className="space-y-1.5 text-xs">
                  <div className="p-2 bg-amber-500/5 rounded border border-amber-500/20 font-mono font-bold flex justify-between">
                    <span className="text-amber-700">id [PK]</span>
                    <span className="text-slate-400">Primary Key</span>
                  </div>
                  <div className="p-2 text-gray-600 font-mono flex justify-between">
                    <span>name</span>
                    <span>string</span>
                  </div>
                  <div className="p-2 text-gray-600 font-mono flex justify-between">
                    <span>city, email</span>
                    <span>string</span>
                  </div>
                </div>
              </div>

              {/* المستخدمون والطلاب العلاقة */}
              <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm hover:border-emerald-500 transition-all relative overflow-hidden">
                <div className="absolute top-0 right-0 left-0 h-1 bg-emerald-500"></div>
                <h4 className="font-mono text-xs font-bold text-gray-900 mb-3 flex items-center justify-between">
                  <span>Users (المستخدمون والطلاب)</span>
                  <span className="text-[9px] bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded border border-emerald-200">الربط المركزي</span>
                </h4>
                <div className="space-y-1.5 text-xs font-mono">
                  <div className="p-1.5 bg-emerald-500/5 rounded border border-emerald-500/20 font-bold flex justify-between">
                    <span className="text-emerald-700">id [PK]</span>
                    <span className="text-slate-400">Primary Key</span>
                  </div>
                  <div className="p-1.5 bg-blue-50 rounded border border-blue-200 flex justify-between items-center text-[11px]">
                    <span className="text-blue-800 font-semibold">center_id [FK]</span>
                    <span className="text-gray-500 flex items-center gap-1">
                      <CornerDownLeft className="w-3.5 h-3.5 text-blue-500" />
                      Centers.id
                    </span>
                  </div>
                  <div className="p-1.5 bg-purple-50 rounded border border-purple-200 flex justify-between items-center text-[11px]">
                    <span className="text-purple-800 font-semibold">parent_id [FK]</span>
                    <span className="text-gray-500 flex items-center gap-1">
                      <CornerDownLeft className="w-3.5 h-3.5 text-purple-500" />
                      Users.id
                    </span>
                  </div>
                  <div className="p-1.5 text-gray-600 flex justify-between">
                    <span>role, name, points</span>
                    <span>string | number</span>
                  </div>
                </div>
              </div>

              {/* حلقات التحفيظ */}
              <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm hover:border-emerald-500 transition-all relative overflow-hidden">
                <div className="absolute top-0 right-0 left-0 h-1 bg-teal-500"></div>
                <h4 className="font-mono text-xs font-bold text-gray-900 mb-3 flex items-center justify-between">
                  <span>Circles (الحلقات)</span>
                  <span className="text-[9px] bg-teal-50 text-teal-700 px-2 py-0.5 rounded border border-teal-200">التربية والعمليات</span>
                </h4>
                <div className="space-y-1.5 text-xs font-mono">
                  <div className="p-2 bg-teal-500/5 rounded border border-teal-500/20 font-bold flex justify-between">
                    <span className="text-teal-700">id [PK]</span>
                    <span className="text-slate-400">Primary Key</span>
                  </div>
                  <div className="p-2 bg-blue-50 rounded border border-blue-200 flex justify-between items-center text-[11px]">
                    <span className="text-blue-800 font-semibold">center_id [FK]</span>
                    <span className="text-gray-500">Centers.id</span>
                  </div>
                  <div className="p-2 bg-emerald-50 rounded border border-emerald-200 flex justify-between items-center text-[11px]">
                    <span className="text-emerald-800 font-semibold">teacher_id [FK]</span>
                    <span className="text-gray-500">Users.id (role=teacher)</span>
                  </div>
                </div>
              </div>

              {/* سجل التسميع */}
              <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm hover:border-emerald-500 transition-all relative overflow-hidden">
                <div className="absolute top-0 right-0 left-0 h-1 bg-violet-500"></div>
                <h4 className="font-mono text-xs font-bold text-gray-900 mb-3 flex items-center justify-between">
                  <span>Recitations (التسميع)</span>
                  <span className="text-[9px] bg-violet-50 text-violet-700 px-2 py-0.5 rounded border border-violet-200">حفظ ومتابعة</span>
                </h4>
                <div className="space-y-1.5 text-xs font-mono">
                  <div className="p-1.5 bg-violet-500/5 rounded border border-violet-500/20 font-bold flex justify-between">
                    <span className="text-violet-700">id [PK]</span>
                    <span className="text-slate-400">Primary Key</span>
                  </div>
                  <div className="p-1.5 bg-emerald-50 rounded border border-emerald-200 flex justify-between items-center text-[11px]">
                    <span className="text-emerald-800 font-semibold">student_id [FK]</span>
                    <span className="text-gray-500">Users.id (role=student)</span>
                  </div>
                  <div className="p-1.5 bg-teal-50 rounded border border-teal-200 flex justify-between items-center text-[11px]">
                    <span className="text-teal-800 font-semibold">circle_id [FK]</span>
                    <span className="text-gray-500">Circles.id</span>
                  </div>
                </div>
              </div>

              {/* السندات المالية */}
              <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm hover:border-emerald-500 transition-all relative overflow-hidden">
                <div className="absolute top-0 right-0 left-0 h-1 bg-red-500"></div>
                <h4 className="font-mono text-xs font-bold text-gray-900 mb-3 flex items-center justify-between">
                  <span>Fees (الرسوم والمالية)</span>
                  <span className="text-[9px] bg-red-50 text-red-700 px-2 py-0.5 rounded border border-red-200">الخزانة والتقارير</span>
                </h4>
                <div className="space-y-1.5 text-xs font-mono">
                  <div className="p-1.5 bg-red-500/5 rounded border border-red-500/20 font-bold flex justify-between">
                    <span className="text-red-700">id [PK]</span>
                    <span className="text-slate-400">Primary Key</span>
                  </div>
                  <div className="p-1.5 bg-emerald-50 rounded border border-emerald-200 flex justify-between items-center text-[11px]">
                    <span className="text-emerald-800 font-semibold">student_id [FK]</span>
                    <span className="text-gray-500">Users.id</span>
                  </div>
                </div>
              </div>

              {/* سجل تدقيق العمليات والرقابة */}
              <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm hover:border-emerald-500 transition-all relative overflow-hidden">
                <div className="absolute top-0 right-0 left-0 h-1 bg-slate-700"></div>
                <h4 className="font-mono text-xs font-bold text-gray-900 mb-3 flex items-center justify-between">
                  <span>Audit Logs (الرقابة والدعم)</span>
                  <span className="text-[9px] bg-slate-50 text-slate-700 px-2 py-0.5 rounded border border-slate-200">أمن النظام</span>
                </h4>
                <div className="space-y-1.5 text-xs font-mono">
                  <div className="p-1.5 bg-slate-700/5 rounded border border-slate-500/20 font-bold flex justify-between">
                    <span className="text-slate-800 font-bold">id [PK]</span>
                    <span className="text-slate-400">Primary Key</span>
                  </div>
                  <div className="p-1.5 bg-emerald-50 rounded border border-emerald-200 flex justify-between items-center text-[11px]">
                    <span className="text-emerald-800 font-semibold">user_id [FK]</span>
                    <span className="text-gray-500">Users.id (Operator)</span>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* مصفوفة الصلاحيات وتحكم الأدوار */}
      {activeTab === 'rbac' && (
        <div>
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6 flex gap-3 text-amber-900">
            <Lock className="w-5 h-5 shrink-0 mt-0.5" />
            <div className="text-xs">
              <span className="font-bold block mb-1">صلاحيات الهوية الدقيقة (Role-Based Access Control)</span>
              تطبق قواعد الحماية والفلترة على كل دالة في المنصة. لا يعرض أي سجل مالي لولي أمر إلا ما يتعلق بأبنائه الصادقين، كما يتطابق عرض جدول "حلقات المعلم" دائمًا مع الحلقات التي يشرف عليها.
            </div>
          </div>

          <div className="border border-gray-200 rounded-xl overflow-hidden shadow-sm bg-white">
            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead className="bg-gray-50 border-b border-gray-200 font-bold text-gray-800">
                  <tr>
                    <th className="p-3">الوحدة البرمجية / الخدمة</th>
                    <th className="p-3 border-r border-gray-150">👑 الإدارة العليا</th>
                    <th className="p-3 border-r border-gray-150">🕌 مدير المركز</th>
                    <th className="p-3 border-r border-gray-150">💡 المشرف</th>
                    <th className="p-3 border-r border-gray-150">📖 المعلم</th>
                    <th className="p-3 border-r border-gray-150">👥 ولي الأمر</th>
                    <th className="p-3 border-r border-gray-150">✨ الطالب</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 font-medium">
                  {modulesAuth.map((m, idx) => (
                    <tr key={idx} className="hover:bg-gray-50/50">
                      <td className="p-3 font-semibold text-gray-900 bg-slate-50">{m.module}</td>
                      <td className="p-3 border-r border-gray-150 text-emerald-800 font-semibold">{m.super}</td>
                      <td className="p-3 border-r border-gray-150 text-teal-800">{m.admin}</td>
                      <td className="p-3 border-r border-gray-150 text-sky-800">{m.supervisor}</td>
                      <td className="p-3 border-r border-gray-150 text-indigo-800">{m.teacher}</td>
                      <td className="p-3 border-r border-gray-150 text-purple-800">{m.parent}</td>
                      <td className="p-3 border-r border-gray-150 text-slate-500">{m.student}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
