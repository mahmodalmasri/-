/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { User, Recitation, Attendance, LearningJourney, ChatMessage } from '../db/schema';
import { db } from '../db/engine';
import { 
  BookOpen, 
  Map, 
  Trophy, 
  Award, 
  Clock, 
  Calendar, 
  QrCode, 
  Send, 
  ChevronRight, 
  MessageCircle, 
  Compass, 
  CheckCircle2, 
  AlertCircle, 
  FileText,
  UserCheck,
  TrendingUp,
  RefreshCw,
  Sparkles
} from 'lucide-react';

interface StudentJourneyProps {
  student: User;
  onRefreshDataSignal: () => void;
  isAiEnabled: boolean;
}

export default function StudentJourney({ student, onRefreshDataSignal, isAiEnabled }: StudentJourneyProps) {
  // جلب البيانات المرتبطة بالطالب
  const recitations = db.getRecitations().filter(r => r.student_id === student.id);
  const attendance = db.getAttendance().filter(a => a.user_id === student.id);
  const centers = db.getCenters();
  const circles = db.getCircles();
  const users = db.getUsers();
  
  const studentCenter = centers.find(c => c.id === student.center_id) || centers[0];
  const studentCircle = circles.find(c => db.getUsers().find(u => u.id === student.id) && c.center_id === student.center_id) || circles[0];
  const teacher = users.find(u => u.id === studentCircle?.teacher_id) || users.find(u => u.role === 'teacher') || users[0];

  // رحلة حفظ الطالب المقررة
  const journeys = db.getLearningJourneys();
  const activeJourney = journeys[0]; // رحلة حفظ 5 أجزاء

  // المحادثات النشطة
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => 
    db.getChats().filter(m => m.sender_id === student.id || m.receiver_id === student.id)
  );

  // حالة جدولة الحفظ والتأخر الاختياري
  const [isBehind, setIsBehind] = useState(true); // محاكاة تأخر جزئي لإظهار ميزة التدبير الذكي
  const [scheduleList, setScheduleList] = useState([
    { day: 'السبت', surah: 'النساء', ayahs: '1 - 5', status: 'completed' },
    { day: 'الأحد', surah: 'النساء', ayahs: '6 - 10', status: 'completed' },
    { day: 'الإثنين', surah: 'النساء', ayahs: '11 - 15', status: 'completed' },
    { day: 'الثلاثاء', surah: 'النساء', ayahs: '16 - 20', status: 'pending' },
    { day: 'الأربعاء', surah: 'النساء', ayahs: '21 - 25', status: 'delayed' },
    { day: 'الخميس', surah: 'النساء', ayahs: 'مراجعة وتثبيت الربع الأول', status: 'pending' }
  ]);

  // إرسال رسالة في الشات
  const handleSendMessage = () => {
    if (!chatInput.trim()) return;
    const newMsg: ChatMessage = {
      id: 'chat-' + Math.random().toString(36).substr(2, 9),
      sender_id: student.id,
      sender_name: student.name,
      sender_role: 'طالب',
      receiver_id: teacher.id,
      receiver_name: teacher.name,
      receiver_role: 'معلم حلقة',
      message: chatInput,
      is_read: false,
      center_id: student.center_id || 'c1',
      created_at: new Date().toISOString()
    };
    db.sendChatMessage(newMsg);
    setChatMessages([...chatMessages, newMsg]);
    setChatInput('');
    db.logAction(student.id, student.name, 'طالب', student.center_id, 'إرسال رسالة شات', `قام الطالب بإرسال رسالة لمعلم الحلقة: ${newMsg.message.substring(0, 30)}...`);
    onRefreshDataSignal();
  };

  // إعادة جدولة ذكية مقترحة
  const handleReschedule = () => {
    // توزيع الآيات المتأخرة
    const updated = scheduleList.map(item => {
      if (item.status === 'delayed') {
        return { ...item, status: 'pending', ayahs: item.ayahs + ' (تم دمجها ونسق حفظها)' };
      }
      return item;
    });
    setScheduleList(updated);
    setIsBehind(false);
    db.logAction(student.id, student.name, 'طالب', student.center_id, 'إعادة توزيع خطة الحفظ', 'قام النظام بإعادة توزيع خطة الحفظ تفادياً للتأخير المسجل.');
    onRefreshDataSignal();
  };

  // احتساب نسب وقيم
  const totalDaysPresent = attendance.filter(a => a.status === 'present' || a.status === 'late').length;
  const lastRecitation = recitations[0] || null;

  // رسائل تحفيزية متغيرة حسب نقاط الطالب
  const getMotivationMessage = () => {
    if (student.points > 400) {
      return 'أنت تمضي بخطى ثابتة نحو التيجان العلية! "يقال لصاحب القرآن اقرأ وارتقِ ورتل كما كنت ترتل في الدنيا". تميزك اليوم فخر لنا ولولديكم.';
    }
    return 'مستواك واعد ومتميز يا بطل، تذكر أن حفظ آية واحدة يرفعك درجة في الجنة، استمر وراجع بقوة وثبت حفظك اليوم.';
  };

  return (
    <div className="bg-slate-50 rounded-2xl border border-gray-200 p-6 shadow-sm font-sans text-gray-800 rtl">
      
      {/* هيدر البطاقة الإنجازية الكبرى */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        
        {/* ملف الطالب والمستويات الجمالية */}
        <div className="lg:col-span-2 bg-gradient-to-br from-emerald-900 via-emerald-950 to-emerald-900 rounded-2xl p-6 text-white shadow-md relative overflow-hidden">
          <div className="absolute top-0 left-0 w-32 h-32 bg-emerald-800/20 rounded-full blur-3xl"></div>
          
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 z-10 relative">
            <img 
              src={student.avatar} 
              alt={student.name}
              className="w-20 h-20 rounded-2xl border-2 border-amber-400 object-cover shadow-md"
            />
            <div className="text-center sm:text-right flex-1">
              <span className="bg-amber-400 text-emerald-950 text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                {student.status === 'active' ? 'طالب رسمي نشط' : 'قائمة الانتظار'}
              </span>
              <h2 className="text-xl font-bold mt-1.5 text-amber-300">{student.name}</h2>
              
              <div className="grid grid-cols-2 gap-x-4 gap-y-2 mt-3 text-xs sm:text-sm text-emerald-100/90 font-medium">
                <div>🕌 <span className="text-emerald-300">المركز:</span> {studentCenter?.name || 'مركز الفاتح'}</div>
                <div>📖 <span className="text-emerald-300">الحلقة:</span> {studentCircle?.name || 'حلقة الشيخ الهاشمي'}</div>
                <div>👤 <span className="text-emerald-300">المعلم:</span> {teacher?.name || 'الشيخ الهاشمي'}</div>
                <div>📈 <span className="text-emerald-300">المستوى:</span> الماهر بالقرآن (حفظ جزء النساء)</div>
              </div>
            </div>
          </div>

          {/* شريط التقدم للحفظ والمراجعة */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6 pt-5 border-t border-emerald-800/60 z-10 relative">
            <div>
              <div className="flex items-center justify-between text-xs text-emerald-200 mb-1.5 font-bold">
                <span>🟢 نسبة إتقان ودقة التمكين</span>
                <span>86%</span>
              </div>
              <div className="w-full bg-emerald-950/60 h-2.5 rounded-full overflow-hidden border border-emerald-800">
                <div className="bg-emerald-400 h-full rounded-full" style={{ width: '86%' }}></div>
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between text-xs text-emerald-200 mb-1.5 font-bold">
                <span>🟡 نسبة إنجاز مراجعة الأجزاء المقررة</span>
                <span>72%</span>
              </div>
              <div className="w-full bg-emerald-950/60 h-2.5 rounded-full overflow-hidden border border-emerald-800">
                <div className="bg-amber-400 h-full rounded-full" style={{ width: '72%' }}></div>
              </div>
            </div>
          </div>
        </div>

        {/* كرت الحافز والنقاط والأوسمة */}
        <div className="bg-white border border-gray-150 rounded-2xl p-5 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-gray-100 pb-3 mb-4">
              <h3 className="font-bold text-gray-950 flex items-center gap-1.5 text-xs">
                <Trophy className="w-4 h-4 text-amber-500" />
                رصيد التحفيز والتكريم
              </h3>
              <span className="bg-amber-100 text-amber-900 border border-amber-200 text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                المستوى البرونزي
              </span>
            </div>

            <div className="flex items-center gap-3 mb-5">
              <div className="p-3 bg-amber-50 rounded-2xl border border-amber-100 text-center shrink-0">
                <span className="block font-sans text-2xl font-black text-amber-600 leading-none">{student.points}</span>
                <span className="text-[10px] font-bold text-amber-900 mt-1 block">نقطة سلوكية</span>
              </div>
              <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-100 text-center shrink-0">
                <span className="block font-sans text-2xl font-black text-emerald-600 leading-none">{totalDaysPresent}</span>
                <span className="text-[10px] font-bold text-emerald-900 mt-1 block">يوم حضور</span>
              </div>
              <div className="flex-1 text-xs text-gray-500 leading-normal pl-2 font-medium">
                تُمنح النقاط بناءً على جودة الحفظ اليومي، المواظبة، والمشاركة بالمسابقات والرحلات.
              </div>
            </div>

            {/* الأوسمة المفتوحة */}
            <div className="space-y-1.5">
              <span className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">الأوسمة الفخرية المكتسبة ({student.badges.length})</span>
              <div className="flex flex-wrap gap-1.5">
                {student.badges.map((badge, bIdx) => (
                  <span key={bIdx} className="bg-emerald-50 text-emerald-800 border border-emerald-100 text-[10px] font-bold px-2 py-1 rounded-lg flex items-center gap-1">
                    <Award className="w-3.5 h-3.5 text-emerald-600" />
                    {badge}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* الباركود وQR صفحة الطالب */}
          <div className="border-t border-gray-100 pt-4 mt-4 flex items-center justify-between">
            <div className="text-right">
              <span className="text-[10px] font-bold text-gray-400 block">البطاقة الإلكترونية QR</span>
              <span className="text-xs font-mono font-bold text-emerald-900">{student.qr_code}</span>
            </div>
            <div className="p-1 bg-gray-50 border border-gray-200 rounded-lg">
              <QrCode className="w-8 h-8 text-gray-700" title="QR Code للتحقق السريع عند الحضور" />
            </div>
          </div>

        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* الملاحة اليمينية: رحلة الحفظ والجدولة الشهرية */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* 1. ميزة رحلة الحفظ المقررة */}
          {activeJourney && (
            <div className="bg-white border border-gray-150 rounded-2xl p-5 shadow-sm">
              <div className="flex items-center justify-between border-b border-gray-100 pb-3 mb-4">
                <h3 className="font-bold text-gray-900 flex items-center gap-2">
                  <Compass className="w-4 h-4 text-emerald-700" />
                  برنامج رحلة الحفظ الجارية (مبادرة المترجمين)
                </h3>
                <span className="bg-emerald-50 text-emerald-800 border border-emerald-100 text-[10px] font-bold px-2 py-0.5 rounded-full">
                  6 أشهر
                </span>
              </div>

              <div className="bg-emerald-50/50 border border-emerald-100 rounded-xl p-4 mb-4">
                <h4 className="font-bold text-xs text-emerald-950 mb-1">{activeJourney.title}</h4>
                <p className="text-[11px] text-gray-600 leading-normal">{activeJourney.requirements}</p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs font-semibold">
                <div className="p-3 bg-gray-50 border border-gray-150 rounded-xl">
                  <span className="text-gray-400 block text-[10px] mb-1">الهدف المنشود</span>
                  <span className="text-gray-800 font-bold">حفظ {activeJourney.parts_required} أجزاء كاملة</span>
                </div>
                <div className="p-3 bg-gray-50 border border-gray-150 rounded-xl">
                  <span className="text-gray-400 block text-[10px] mb-1">نسبة تقدم الطالب بالرحلة</span>
                  <span className="text-emerald-700 font-extrabold text-sm">65% 완료</span>
                </div>
                <div className="p-3 bg-gray-50 border border-gray-150 rounded-xl">
                  <span className="text-gray-400 block text-[10px] mb-1">مكافأة الفوز عند الختام</span>
                  <span className="text-amber-600 font-bold">+{activeJourney.reward_points} نقطة سلوكية</span>
                </div>
              </div>

              {/* الأيام المتوقعة وتفصيل الختم */}
              <div className="mt-4 p-3 bg-amber-50/60 border border-amber-200 rounded-xl flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 text-amber-900">
                  <Clock className="w-4 h-4 text-amber-600" />
                  <span>
                    التقدير المبرمج للـ ختم: <strong className="text-amber-950">28 يوم متبقية</strong>
                  </span>
                </div>
                <span className="bg-amber-100 text-amber-900 px-2 py-0.5 rounded font-mono font-bold">
                  تاريخ الختم المتوقع: 2026-06-25
                </span>
              </div>
            </div>
          )}

          {/* 2. جدولة الحفظ وتوليد التقسيم اليومي */}
          <div className="bg-white border border-gray-150 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3 mb-4 flex-wrap gap-2">
              <div>
                <h3 className="font-bold text-gray-950 flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-blue-600" />
                  جدولة الحفظ التلقائية المقررة لهذا الأسبوع
                </h3>
                <p className="text-[10px] text-gray-500 mt-0.5">من سورة النساء آية 1 وإلى السلسلة المقررة من المعلم.</p>
              </div>

              {isBehind && (
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-red-600 font-bold bg-red-50 border border-red-200 px-2.5 py-1 rounded-lg flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 text-red-500" />
                    لديك تأخر في خطة يوم الأمس
                  </span>
                  <button 
                    onClick={handleReschedule}
                    className="bg-purple-600 hover:bg-purple-700 text-white font-bold text-[10px] px-3 py-1.5 rounded-lg flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    إعادة توزيع الخطة ذكياً
                  </button>
                </div>
              )}
            </div>

            {/* معالم وخلاصة الجدولة للأيام */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
              {scheduleList.map((item, idx) => (
                <div 
                  key={idx}
                  className={`border rounded-xl p-3 text-center flex flex-col justify-between h-28 ${
                    item.status === 'completed' 
                      ? 'bg-emerald-50/50 border-emerald-200 text-emerald-950' 
                      : item.status === 'delayed'
                      ? 'bg-red-50 border-red-200 text-red-950'
                      : 'bg-slate-50 border-gray-200 text-gray-700'
                  }`}
                >
                  <span className="font-bold block text-gray-500 text-[10px]">{item.day}</span>
                  <div className="my-2">
                    <span className="font-bold block text-xs">{item.surah}</span>
                    <span className="text-[10px] block opacity-80 mt-0.5">آيات {item.ayahs}</span>
                  </div>
                  <div>
                    {item.status === 'completed' && <span className="bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded text-[9px]">تم التسميع</span>}
                    {item.status === 'delayed' && <span className="bg-red-100 text-red-800 font-bold px-2 py-0.5 rounded text-[9px]">متأخر</span>}
                    {item.status === 'pending' && <span className="bg-gray-200 text-gray-700 font-bold px-2 py-0.5 rounded text-[9px]">مقرر اليوم</span>}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 3. سجل التسميع والدرجات التاريخية */}
          <div className="bg-white border border-gray-150 rounded-2xl p-5 shadow-sm">
            <h3 className="font-bold text-gray-950 border-b border-gray-100 pb-3 mb-4 flex items-center gap-2">
              <FileText className="w-4 h-4 text-indigo-600" />
              أرشيف وسجل التسميع التاريخي المعتمد ({recitations.length})
            </h3>

            <div className="space-y-3">
              {recitations.length === 0 ? (
                <p className="p-8 text-center text-gray-400 text-xs">لا يوجد تسميع مرصود ومثبت لهذا الطالب حتى الآن.</p>
              ) : (
                recitations.map((rec) => (
                  <div key={rec.id} className="border border-gray-150 rounded-xl p-4 hover:bg-slate-50 transition-colors">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-sm text-gray-900">سورة {rec.surah}</span>
                        <span className="text-xs text-gray-500">الآيات: {rec.from_ayah} - {rec.to_ayah}</span>
                        <span className="bg-slate-100 text-slate-800 px-2 py-0.5 rounded text-[10px] font-bold">
                          {rec.type === 'new_memorization' ? 'حفظ جديد' : rec.type === 'revision' ? 'مراجعة لتثبيت' : 'تثبيت'}
                        </span>
                      </div>
                      <span className="font-sans font-black text-rose-600 bg-rose-50 border border-rose-200 px-3 py-1 rounded-xl text-sm">
                        {rec.score}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-150 leading-relaxed font-semibold">
                      ✍️ <strong className="text-emerald-950">ملاحظة ومتابعة الشيخ: </strong>
                      {rec.parent_notes || rec.internal_notes}
                    </p>

                    {/* قائمة الأخطاء المحصاة */}
                    {rec.errors.length > 0 && (
                      <div className="flex gap-2 flex-wrap mt-2 pt-2 border-t border-gray-100">
                        <span className="text-[10px] text-gray-400 font-bold mt-1 ">الأخطاء المرصودة:</span>
                        {rec.errors.map((err, errIdx) => {
                          const labels: Record<string, string> = {
                            lahn_jali: 'لحن جلي', lahn_khafi: 'لحن خفي', tajweed: 'تجويد',
                            waqf_ibtida: 'وقف وابتداء', forgetting: 'نسيان', hesitation: 'تردد', prompting: 'تلقين'
                          };
                          return (
                            <span key={errIdx} className="bg-red-50 text-red-800 border border-red-100 px-2 py-0.5 rounded text-[10px] font-bold">
                              {labels[err.type] || err.type} ({err.count})
                            </span>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

        {/* الملاحة اليسارية: الرسائل والمحادثة وصندوق الإرشادات */}
        <div className="space-y-6">
          
          {/* 1. الرسائل المحفزة والنصائح التربوية من لوحة الدعم */}
          <div className="bg-gradient-to-br from-yellow-500/10 to-amber-500/5 border border-amber-300 rounded-2xl p-5 shadow-sm text-right">
            <h3 className="font-bold text-amber-900 flex items-center gap-1.5 text-xs mb-3">
              <Sparkles className="w-4 h-4 text-amber-600" />
              الرسائل والمواعظ التوجيهية اليومية
            </h3>
            <p className="text-xs text-amber-950/80 leading-relaxed font-semibold">
              {getMotivationMessage()}
            </p>
          </div>

          {/* 2. المحادثة الفردية السلوكية مع المعلم */}
          <div className="bg-white border border-gray-150 rounded-2xl p-5 shadow-sm flex flex-col h-[340px] justify-between">
            <div>
              <div className="flex items-center justify-between border-b border-gray-100 pb-3 mb-3">
                <h3 className="font-bold text-gray-900 flex items-center gap-2 text-xs">
                  <MessageCircle className="w-4 h-4 text-purple-600" />
                  المحادثة المباشرة مع الشيخ {teacher?.name?.split(' ')[1] || 'الهاشمي'}
                </h3>
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></span>
              </div>

              {/* سياق الدردشة */}
              <div className="space-y-3 max-h-[190px] overflow-y-auto custom-scroll pr-1 pl-1 text-xs">
                {chatMessages.length === 0 ? (
                  <p className="text-center text-gray-400 py-6">هل ترغب بسؤال معلم الحلقة عن تلاوتك؟ أرسل رسالة له الآن.</p>
                ) : (
                  chatMessages.map((msg) => {
                    const isMe = msg.sender_id === student.id;
                    return (
                      <div key={msg.id} className={`flex flex-col ${isMe ? 'items-start' : 'items-end'}`}>
                        <div className={`p-2.5 rounded-lg max-w-[90%] leading-relaxed ${
                          isMe 
                            ? 'bg-emerald-800 text-white rounded-tr-none' 
                            : 'bg-slate-100 text-gray-800 rounded-tl-none border border-gray-200'
                        }`}>
                          {msg.message}
                        </div>
                        <span className="text-[9px] text-gray-400 mt-1 font-mono">
                          {isMe ? 'أنت' : msg.sender_name} | {new Date(msg.created_at).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* حقل الإدخال */}
            <div className="flex gap-2 border-t border-gray-100 pt-3">
              <input 
                type="text" 
                placeholder="اكتب رسالتك لفضيلة الشيخ هنا..."
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                className="flex-1 text-xs border border-gray-200 px-3 py-2 bg-gray-50 rounded-xl focus:bg-white focus:outline-none"
              />
              <button 
                onClick={handleSendMessage}
                className="p-2 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* 3. الإخطارات والإنذارات الموجهة للطالب والوالد */}
          <div className="bg-white border border-gray-150 rounded-2xl p-5 shadow-sm">
            <h3 className="font-bold text-gray-900 border-b border-gray-100 pb-3 mb-4 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-amber-500" />
              مركز الإشعارات والتنبيهات المدرسية
            </h3>

            <div className="space-y-3 text-xs">
              <div className="p-2.5 bg-emerald-50 text-emerald-900 border border-emerald-100 rounded-xl leading-normal">
                🔔 <strong>حضور الطالب اليوم: </strong>
                سجل الأستاذ حضور عبد الرحمن مبكراً وبملابس الوقار والسكينة عند الساعة 15:40 م.
              </div>
              <div className="p-2.5 bg-sky-50 text-sky-900 border border-sky-100 rounded-xl leading-normal">
                🚀 <strong>إعلان نشاط جديد: </strong>
                بانتظار اكمال الترشيح والموافقة للرحلة الربيعية لترفيه طلاب حلقة الاتقان بمنتزه سدير العلمي.
              </div>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
