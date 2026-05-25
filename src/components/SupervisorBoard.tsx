/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { User, Circle, Activity } from '../db/schema';
import { db } from '../db/engine';
import { 
  Users, 
  Calendar, 
  PlusCircle, 
  CheckCircle, 
  XSquare, 
  Clock, 
  CornerDownLeft, 
  DollarSign, 
  MapPin, 
  Mail, 
  Check, 
  AlertCircle,
  FilePlus2
} from 'lucide-react';

interface SupervisorBoardProps {
  supervisorUser: User;
  onRefreshDataSignal: () => void;
  isActivitiesFeatureEnabled: boolean;
}

export default function SupervisorBoard({ supervisorUser, onRefreshDataSignal, isActivitiesFeatureEnabled }: SupervisorBoardProps) {
  const circles = db.getCircles().filter(c => c.center_id === supervisorUser.center_id);
  const allUsers = db.getUsers();
  
  // تصفية طلبات التسجيل المعلقة (waiting_list or pending)
  const registrationRequests = allUsers.filter(u => 
    (u.status === 'waiting_list' || u.status === 'pending') && 
    u.center_id === supervisorUser.center_id
  );

  // قائمة الأنشطة المخصصة لهذا المركز
  const activities = db.getActivities().filter(a => a.center_id === supervisorUser.center_id);

  // حقول رصد نشاط جديد
  const [actTitle, setActTitle] = useState('');
  const [selectedCircleId, setSelectedCircleId] = useState(circles[0]?.id || '');
  const [actGoal, setActGoal] = useState('');
  const [actDate, setActDate] = useState('2026-05-30');
  const [actTime, setActTime] = useState('08:00 صباحاً - 05:00 مساءً');
  const [actLocation, setActLocation] = useState('');
  const [actMaxStudents, setActMaxStudents] = useState<number>(20);
  const [actFee, setActFee] = useState<number>(0);
  const [actBudget, setActBudget] = useState<number>(0);
  const [parentsApproval, setParentsApproval] = useState(true);

  // حقل فلترة لوحة التسجيل
  const [selectedCircleForStudent, setSelectedCircleForStudent] = useState<Record<string, string>>({});

  // معالجة قبول طلب التسجيل وتثبيت الحلقة
  const handleAcceptStudent = (studentId: string) => {
    const matchedUser = allUsers.find(u => u.id === studentId);
    const assignedCircleId = selectedCircleForStudent[studentId] || circles[0]?.id || '';
    
    if (!matchedUser) return;
    if (!assignedCircleId) {
      alert('الرجاء اختيار حلقة لتوزيع الطالب عليها أولاً قبل الاعتماد.');
      return;
    }

    const assignedCircle = circles.find(c => c.id === assignedCircleId);

    // تحديث حالة الطالب إلى فاعل
    const updated: User = {
      ...matchedUser,
      status: 'active',
      points: 100, // نقاط ترحيب بانتساب المركز
      badges: ['عضو جديد بالمنظومة']
    };

    db.saveUser(updated, {
      id: supervisorUser.id,
      name: supervisorUser.name,
      role: 'مشرف تربوي',
      centerId: supervisorUser.center_id
    });

    alert(`تم بنجاح قبول الطالب «${matchedUser.name}» وتفعيل حسابه وحساب ولي أمره، وتوزيعه لحلقة: ${assignedCircle?.name || 'الافتراضية'}`);
    onRefreshDataSignal();
  };

  // معالجة رفض طلب التسجيل
  const handleRejectStudent = (studentId: string) => {
    const matchedUser = allUsers.find(u => u.id === studentId);
    if (!matchedUser) return;

    if (!confirm(`هل أنت متأكد من رفض طلب تسجيل الطالب: ${matchedUser.name}؟`)) return;

    const updated: User = {
      ...matchedUser,
      status: 'inactive'
    };

    db.saveUser(updated, {
      id: supervisorUser.id,
      name: supervisorUser.name,
      role: 'مشرف تربوي',
      centerId: supervisorUser.center_id
    });

    alert(`تم تسجيل الرفض وتعطيل الطلب لـ ${matchedUser.name}`);
    onRefreshDataSignal();
  };

  // حجز وإرسال النشاط المقترح للإدارة لتجربتها
  const handleProposeActivity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!actTitle.trim()) {
      alert('الرجاء كتابة مسمى النشاط المقترح.');
      return;
    }

    const newActivity: Activity = {
      id: 'act-' + Math.random().toString(36).substr(2, 9),
      title: actTitle,
      center_id: supervisorUser.center_id || 'c1',
      circle_id: selectedCircleId || null,
      goal: actGoal || 'تطوير الجوانب السلوكية وحفظ أركان الصلاة.',
      date: actDate,
      time: actTime,
      location: actLocation || 'مسجد المركز',
      max_students: Number(actMaxStudents),
      fee_amount: Number(actFee),
      budget: Number(actBudget),
      status: 'pending_review',
      parent_approval_required: parentsApproval,
      enrollments: [],
      created_at: new Date().toISOString()
    };

    db.saveActivity(newActivity, {
      id: supervisorUser.id,
      name: supervisorUser.name,
      role: 'مشرف تربوي',
      centerId: supervisorUser.center_id
    });

    alert(`تم رفع مقترح النشاط «${actTitle}» بنجاح وهو قيد المراجعة والاعتماد الآن من قبل إدارة وعمادة المراكز.`);
    
    // تصفير الخانات
    setActTitle('');
    setActGoal('');
    setActLocation('');
    setActBudget(0);
    setActFee(0);

    onRefreshDataSignal();
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-150 p-6 shadow-sm mb-6 font-sans">
      
      {/* هيدر مشرف الإشراف */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-gray-150 pb-5 mb-6 gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <span className="p-2 bg-emerald-100 text-emerald-800 rounded-xl">
              <Users className="w-5 h-5" />
            </span>
            لوحة المشرف التربوي واعتماد شؤون الطلاب
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            إدارة تدفق التسجيل، قبول الطلاب الجدد، توزيعهم على الحلقات النشطة، وتنظيم الرحلات والبرامجات الترفيهية الفعالة.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* القسم الأول: طلبات التسجيل والقبول */}
        <div className="lg:col-span-2 space-y-6">
          
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-5">
            <h3 className="font-bold text-slate-900 border-b border-slate-200 pb-2 mb-4 flex items-center justify-between text-xs">
              <span>طلبات التسجيل الجديدة المعلقة بالفحص ({registrationRequests.length} طلب)</span>
              <span className="text-[10px] bg-amber-100 text-amber-900 px-2 py-0.5 rounded-full font-bold">بانتظار االتوزيع بالدراسة</span>
            </h3>

            {registrationRequests.length === 0 ? (
              <p className="text-center text-gray-400 py-10 text-xs">لا توجد طلبات تسجيل جديدة في انتظار القبول حالياً لمركزكم.</p>
            ) : (
              <div className="space-y-4">
                {registrationRequests.map((req) => (
                  <div key={req.id} className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div className="flex items-start gap-3">
                      <img src={req.avatar} alt={req.name} className="w-11 h-11 rounded-lg object-cover border-2 border-emerald-100 shrink-0" />
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-extrabold text-xs text-gray-900">{req.name}</span>
                          <span className="bg-gray-100 text-gray-600 text-[10px] font-bold px-2 py-0.5 rounded">
                            {req.status === 'waiting_list' ? 'بانتظار الفحص' : 'قيد الانتظار'}
                          </span>
                        </div>
                        <p className="text-[11px] text-gray-500 mt-1 flex items-center gap-1">
                          <Mail className="w-3.5 h-3.5" /> {req.email} │ الجوال المرفق: {req.phone}
                        </p>
                        {req.registration_notes && (
                          <div className="mt-2 text-[10px] text-purple-800 bg-purple-50 p-2 rounded-lg border border-purple-100">
                            📝 <strong>ملاحظة والتمس: </strong> {req.registration_notes}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* أزرار توزيع حلقة واعتماد للقبول */}
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full md:w-auto self-stretch">
                      
                      {/* محدد اختيار الحلقة للتسجيل */}
                      <div className="flex items-center gap-1.5 shrink-0 bg-slate-100 px-2 py-1.5 rounded-lg border border-gray-200">
                        <span className="text-[10px] text-gray-500 font-bold whitespace-nowrap">احجز حلقة:</span>
                        <select
                          id={`select-circle-for-${req.id}`}
                          value={selectedCircleForStudent[req.id] || ''}
                          onChange={(e) => setSelectedCircleForStudent({ ...selectedCircleForStudent, [req.id]: e.target.value })}
                          className="text-[10px] border-0 bg-transparent focus:ring-0 p-0 text-gray-800 font-bold max-w-[130px]"
                        >
                          <option value="">-- اختر حلقة --</option>
                          {circles.map(c => (
                            <option key={c.id} value={c.id}>{c.name.split(' ل')[0] || c.name}</option>
                          ))}
                        </select>
                      </div>

                      <div className="flex gap-1">
                        <button
                          id={`accept-student-${req.id}`}
                          onClick={() => handleAcceptStudent(req.id)}
                          className="bg-emerald-800 hover:bg-emerald-950 text-white font-bold text-[10px] px-3 py-2 rounded-lg flex items-center gap-1 transition-colors cursor-pointer flex-1 justify-center"
                        >
                          <Check className="w-3.5 h-3.5" />
                          قبول وتوصيل
                        </button>
                        <button
                          id={`reject-student-${req.id}`}
                          onClick={() => handleRejectStudent(req.id)}
                          className="bg-rose-100 hover:bg-rose-200 text-rose-800 font-bold text-[10px] p-2 rounded-lg transition-colors cursor-pointer"
                          title="رفض طلب التسجيل"
                        >
                          <XSquare className="w-4 h-4" />
                        </button>
                      </div>

                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* تصفح الأنشطة وحالتها المقررة */}
          <div className="bg-white border border-gray-150 rounded-xl p-5">
            <h3 className="font-bold text-gray-900 border-b border-gray-150 pb-2 mb-4 text-xs">
              سجل أنشطة ورحلات الحلقات بالمركز ({activities.length} مبادرة نشطة)
            </h3>
            
            <div className="space-y-3">
              {activities.length === 0 ? (
                <p className="text-center text-gray-400 py-6 text-xs">لا يوجد أنشطة معلنة أو مبرمجة لمركزكم حتى الآن.</p>
              ) : (
                activities.map((act) => (
                  <div key={act.id} className="border border-gray-150 rounded-xl p-4 hover:bg-slate-50 transition-colors">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-bold text-xs text-gray-900">{act.title}</span>
                      
                      {/* شارة حالة النشاط */}
                      {act.status === 'approved' && (
                        <span className="bg-emerald-100 text-emerald-800 text-[9px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                          <CheckCircle className="w-3 h-3 text-emerald-600" /> تمت الموافقة والاعتماد
                        </span>
                      )}
                      {act.status === 'pending_review' && (
                        <span className="bg-amber-100 text-amber-800 text-[9px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                          <Clock className="w-3 h-3 text-amber-600" /> قيد المراجعة الإدارية
                        </span>
                      )}
                      {act.status === 'rejected' && (
                        <span className="bg-red-100 text-red-800 text-[9px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                          <XSquare className="w-3 h-3 text-red-600" /> مرفوض وموضح الأسباب
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-slate-500 leading-normal">{act.goal}</p>
                    
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-3 pt-3 border-t border-gray-100 text-[10px] font-semibold text-gray-650">
                      <div>🗓️ التاريخ: {act.date}</div>
                      <div>📍 المكان: {act.location}</div>
                      <div>💸 الميزانية: {act.budget} ريال</div>
                      <div>👥 أقصى مقاعد: {act.max_students} تلميذ</div>
                    </div>

                    {act.reviewer_notes && (
                      <div className="mt-2.5 p-2 bg-slate-100 border border-gray-250 text-[10px] text-gray-700 rounded flex gap-1 items-start">
                        <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                        <span><strong>ملاحظات الإدارة العليا: </strong> {act.reviewer_notes}</span>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

        {/* القسم الثاني: مقترح نشاط حلقة جديد */}
        <div>
          <div className="bg-emerald-950 text-white rounded-2xl p-5 border border-emerald-800 shadow-md">
            <h3 className="font-bold text-xs border-b border-emerald-800 pb-3 mb-4 flex items-center gap-2 text-amber-300">
              <FilePlus2 className="w-4 h-4" />
              برمجة نشاط حلقة جديد وإرساله للاعتماد
            </h3>

            {!isActivitiesFeatureEnabled && (
              <div className="mb-4 p-3 bg-rose-950/40 rounded-xl border border-rose-500/30 text-[10px] text-rose-300">
                ⚠️ ميزة الأنشطة والرحلات معطلة حالياً بنظام لوحة التحكم العام. لن تعرض للطلاب وعامة المستخدمين إلا بعد قيام الأدمن بإعادة تفعيلها.
              </div>
            )}

            <form onSubmit={handleProposeActivity} className="space-y-3 text-xs leading-normal">
              
              <div>
                <label className="block text-[10px] font-bold text-emerald-300 mb-1">اسم النشاط أو المبادرة</label>
                <input
                  id="act-input-title"
                  type="text"
                  placeholder="مثال: رحلة برية لطلاب حلقة الاتقان"
                  value={actTitle}
                  onChange={(e) => setActTitle(e.target.value)}
                  className="w-full text-xs font-semibold border border-emerald-800 bg-emerald-900/40 p-2.5 rounded-xl text-white focus:outline-none placeholder-emerald-400"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-emerald-300 mb-1">الحلقة المستهدفة بالنشاط</label>
                <select
                  id="act-input-circle"
                  value={selectedCircleId}
                  onChange={(e) => setSelectedCircleId(e.target.value)}
                  className="w-full text-xs border border-emerald-800 bg-emerald-900/40 p-2.5 rounded-xl text-white focus:outline-none"
                >
                  <option value="" className="text-emerald-950">عام لكافة حلقات المركز</option>
                  {circles.map(c => (
                    <option key={c.id} value={c.id} className="text-emerald-950">{c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-emerald-300 mb-1">الهدف التربوي والسلوكي</label>
                <textarea
                  placeholder="اكتب الغايات النبيلة المرصودة من هذا النشاط..."
                  value={actGoal}
                  onChange={(e) => setActGoal(e.target.value)}
                  className="w-full text-xs border border-emerald-800 bg-emerald-900/40 p-2.5 rounded-xl text-white focus:outline-none h-16"
                ></textarea>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-bold text-emerald-300 mb-1">التاريخ المقترح</label>
                  <input
                    id="act-input-date"
                    type="date"
                    value={actDate}
                    onChange={(e) => setActDate(e.target.value)}
                    className="w-full text-xs border border-emerald-800 bg-emerald-900/40 p-2 rounded-xl text-white focus:outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-emerald-300 mb-1">مكان التجمع</label>
                  <input
                    id="act-input-location"
                    type="text"
                    placeholder="موقع ومحطة التجمع"
                    value={actLocation}
                    onChange={(e) => setActLocation(e.target.value)}
                    className="w-full text-xs border border-emerald-800 bg-emerald-900/40 p-2 rounded-xl text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-1.5 text-center">
                <div>
                  <label className="block text-[9px] font-bold text-emerald-300 mb-1">الميزانية</label>
                  <input
                    id="act-input-budget"
                    type="number"
                    value={actBudget}
                    onChange={(e) => setActBudget(Number(e.target.value))}
                    className="w-full text-xs border border-emerald-800 bg-emerald-900/40 p-2 rounded-xl text-white focus:outline-none font-mono text-center"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-emerald-300 mb-1">رسوم الطالب</label>
                  <input
                    id="act-input-fee"
                    type="number"
                    value={actFee}
                    onChange={(e) => setActFee(Number(e.target.value))}
                    className="w-full text-xs border border-emerald-800 bg-emerald-900/40 p-2 rounded-xl text-white focus:outline-none font-mono text-center"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-emerald-300 mb-1">موافقة الأب</label>
                  <button
                    type="button"
                    onClick={() => setParentsApproval(!parentsApproval)}
                    className={`w-full py-2 rounded-xl border text-[9px] font-bold transition-colors ${
                      parentsApproval 
                        ? 'bg-amber-400 border-amber-300 text-emerald-950 font-black' 
                        : 'border-emerald-800 bg-emerald-900/50 text-emerald-300'
                    }`}
                  >
                    {parentsApproval ? 'إلزامية' : 'غير مطلوبة'}
                  </button>
                </div>
              </div>

              <button
                id="act-submit-btn"
                type="submit"
                className="w-full bg-amber-400 hover:bg-amber-300 text-emerald-950 font-black py-2.5 rounded-xl shadow-md transition-colors cursor-pointer text-center mt-3"
              >
                تثبيت ومطالبة موافقة الإدارة دمجاً
              </button>

            </form>
          </div>
        </div>

      </div>

    </div>
  );
}
