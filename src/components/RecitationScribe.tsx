/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { User, Recitation, Circle } from '../db/schema';
import { db } from '../db/engine';
import { 
  BookOpen, 
  UserCheck, 
  MessageSquare, 
  ShieldAlert, 
  CheckCircle, 
  Plus, 
  Minus, 
  FileText, 
  Smartphone, 
  Lock, 
  CheckCheck,
  RefreshCw 
} from 'lucide-react';

interface RecitationScribeProps {
  teacherUser: User;
  onRefreshDataSignal: () => void;
  isWhatsAppFeatureEnabled: boolean;
}

// قائمة السور الكبرى لتسهيل الاختيار للتسميع
const POPULAR_SURAHS = [
  'النساء', 'آل عمران', 'البقرة', 'المائدة', 'الأنعام', 'الأعراف', 'الأنفال', 
  'التوبة', 'يونس', 'هود', 'يوسف', 'الرعد', 'إبراهيم', 'الحجر', 'النحل', 
  'الإسراء', 'الكهف', 'مريم', 'طه', 'الأنبياء', 'الحج', 'المؤمنون', 'النور', 
  'الفرقان', 'الشعراء', 'النمل', 'القصص', 'العنكبوت', 'الروم', 'لقمان', 
  'السجدة', 'الأحزاب', 'سبأ', 'فاطر', 'يس', 'الصافات', 'ص', 'الزمر', 
  'غافر', 'فصلت', 'الشورى', 'الزخرف', 'الدخان', 'الجاثية', 'الأحقاف', 
  'محمد', 'الفتح', 'الحجرات', 'ق', 'الذاريات', 'الطور', 'النجم', 'القمر', 
  'الرحمن', 'الواقعة', 'الحديد', 'المجادلة', 'الحشر', 'الممتحنة', 'الصف', 
  'الجمعة', 'المنافقون', 'التغابن', 'الطلاق', 'التحريم', 'الملك', 'القلم', 
  'الحاقة', 'المعارج', 'نوح', 'الجن', 'المزمل', 'المدثر', 'القيامة', 'الإنسان', 
  'المرسلات', 'النبأ', 'النازعات', 'عبس', 'التكوير', 'الانفطار', 'المطففين', 
  'الانشقاق', 'البروج', 'الطارق', 'الأعلى', 'الغاشية', 'الفجر', 'البلد', 'الشمس', 
  'الليل', 'الضحى', 'الشرح', 'التين', 'العلق', 'القدر', 'البينة', 'الزلزلة', 
  'العاديات', 'القارعة', 'التكاثر', 'العصر', 'الهمزة', 'الفيل', 'قريش', 
  'الماعون', 'الكوثر', 'الكافرون', 'النصر', 'المسد', 'الإخلاص', 'الفلق', 'الناس'
];

export default function RecitationScribe({ teacherUser, onRefreshDataSignal, isWhatsAppFeatureEnabled }: RecitationScribeProps) {
  // تصفية الطلاب المسجلين بالمركز
  const students = db.getUsers().filter(u => u.role === 'student' && u.center_id === teacherUser.center_id && u.status === 'active');
  const teacherCircle = db.getCircles().find(c => c.teacher_id === teacherUser.id) || db.getCircles()[0];

  // الحقول الفرعية للتسميع
  const [selectedStudentId, setSelectedStudentId] = useState(students[0]?.id || '');
  const [selectedSurah, setSelectedSurah] = useState('النساء');
  const [fromAyah, setFromAyah] = useState<number>(1);
  const [toAyah, setToAyah] = useState<number>(10);
  const [recitationType, setRecitationType] = useState<Recitation['type']>('new_memorization');
  const [recitationScore, setRecitationScore] = useState<Recitation['score']>('A+');
  
  // شارات الأخطاء الـ 7 المطلوبة حرفياً بالبرومبت
  const [errors, setErrors] = useState<Record<string, number>>({
    lahn_jali: 0, // لحن جلي
    lahn_khafi: 0, // لحن خفي
    tajweed: 0, // تجويد
    waqf_ibtida: 0, // وقف وابتداء
    forgetting: 0, // نسيان
    hesitation: 0, // تردد
    prompting: 0 // تلقين
  });

  const [internalNotes, setInternalNotes] = useState('');
  const [parentNotes, setParentNotes] = useState('');
  const [whatsappToggle, setWhatsappToggle] = useState(true);

  // الكلمات المفتاحية لقالب رسالة الواتساب المتاحة للتعديل اختيارياً
  const [msgTemplate, setMsgTemplate] = useState(
    `السلام عليكم ورحمة الله وبركاته\nتم تسجيل تسميع جديد للطالب {اسم الطالب}\nالسورة: {السورة}\nالآيات: من {من آية} إلى {إلى آية}\nنوع التسميع: {النوع}\nالتقييم: {التقييم}\nملاحظة المعلم: {ملاحظة ولي الأمر}\nنسبة الإنجاز هذا الأسبوع: {نسبة الإنجاز}%\nرابط صفحة الطالب: {الرابط}\nنسأل الله أن يبارك فيه وينفع به.`
  );
  
  const [whatsappPreview, setWhatsappPreview] = useState('');

  // إعادة ضبط التعداد عند التعديل
  const changeErrorCount = (type: string, delta: number) => {
    setErrors(prev => ({
      ...prev,
      [type]: Math.max(0, prev[type] + delta)
    }));
  };

  const selectedStudent = students.find(s => s.id === selectedStudentId) || students[0];

  // تجميع ومعالجة رسائل الواتساب للتوقعات الفورية
  useEffect(() => {
    if (!selectedStudent) return;
    
    // تحويل مسميات نوع الحفظ للعربية
    const typeLabel = recitationType === 'new_memorization' ? 'حفظ جديد' : recitationType === 'revision' ? 'مراجعة تمكين' : 'تثبيت الأجزاء';
    const scoreLabel = recitationScore === 'A+' ? 'ممتاز مرتفع A+' : recitationScore === 'A' ? 'ممتاز A' : recitationScore === 'B' ? 'جيد جداً B' : recitationScore === 'C' ? 'جيد C' : 'مقبول D';

    let compiled = msgTemplate
      .replace('{اسم الطالب}', selectedStudent.name)
      .replace('{السورة}', selectedSurah)
      .replace('{من آية}', String(fromAyah))
      .replace('{إلى آية}', String(toAyah))
      .replace('{النوع}', typeLabel)
      .replace('{التقييم}', scoreLabel)
      .replace('{ملاحظة ولي الأمر}', parentNotes || 'حافظ متميز ومواظب في السلوك.')
      .replace('{نسبة الإنجاز}', '95')
      .replace('{الرابط}', `https://quranic.gov/student/${selectedStudent.id}`);

    setWhatsappPreview(compiled);
  }, [selectedStudentId, selectedSurah, fromAyah, toAyah, recitationType, recitationScore, parentNotes, msgTemplate]);

  // إطلاق حفظ وتسميع
  const handleSaveRecitation = (isApprovedStatus: boolean) => {
    if (!selectedStudentId) return;

    const formattedErrors = Object.entries(errors)
      .filter(([_, count]) => (count as number) > 0)
      .map(([type, count]) => ({
        type: type as any,
        count: count as number
      }));

    const newRecitation: Recitation = {
      id: 'rec-' + Math.random().toString(36).substr(2, 9),
      student_id: selectedStudentId,
      circle_id: teacherCircle?.id || 'circle1',
      examiner_id: teacherUser.id,
      surah: selectedSurah,
      from_ayah: Number(fromAyah),
      to_ayah: Number(toAyah),
      type: recitationType,
      status: isApprovedStatus ? 'approved' : 'pending',
      score: recitationScore,
      errors: formattedErrors,
      internal_notes: internalNotes || 'لا توجد ملاحظات داخلية.',
      parent_notes: parentNotes || 'حفظ متميز اليوم ومستمر بالتميز.',
      whatsapp_sent: isApprovedStatus && whatsappToggle && isWhatsAppFeatureEnabled,
      created_at: new Date().toISOString()
    };

    // حفظ للتخزين
    db.saveRecitation(newRecitation, {
      id: teacherUser.id,
      name: teacherUser.name,
      role: 'معلم حلقة',
      centerId: teacherUser.center_id
    });

    // زيادة حافز ونقاط الطالب تلقائياً لغرس التحفيز
    if (isApprovedStatus && selectedStudent) {
      let addPoints = 10;
      if (recitationScore === 'A+') addPoints = 30;
      else if (recitationScore === 'A') addPoints = 20;
      
      const updatedStudent = {
        ...selectedStudent,
        points: selectedStudent.points + addPoints
      };
      db.saveUser(updatedStudent, {
        id: teacherUser.id,
        name: teacherUser.name,
        role: 'معلم حلقة',
        centerId: teacherUser.center_id
      });
    }

    // تنظيف المربعات وشارة النجاح
    alert(`الحمد لله، تم تسجيل ${isApprovedStatus ? 'واعتماد' : 'مسودة'} التسميع بنجاح للطالب: ${selectedStudent.name}. تم إرسال شارات التحفيز.`);
    
    // استعادة القيم الافتراضية للعداد
    setErrors({
      lahn_jali: 0, lahn_khafi: 0, tajweed: 0, waqf_ibtida: 0, forgetting: 0, hesitation: 0, prompting: 0
    });
    setInternalNotes('');
    setParentNotes('');
    
    onRefreshDataSignal();
  };

  const errorLabels: Record<string, { label: string; desc: string }> = {
    lahn_jali: { label: 'لحن جلي (خطأ تشكيل أو مبنى)', desc: 'يغير المعنى مفسد للقراءة الحتمية.' },
    lahn_khafi: { label: 'لحن خفي (حركات المد أو المخارج)', desc: 'يخل برونق التلاوة والتجويد الكلي.' },
    tajweed: { label: 'تجويد وغنن وصفات الحرف', desc: 'نقص مقدار النطق بغنة أو ترقيق الحروف.' },
    waqf_ibtida: { label: 'التطابق بالوقف والابتداء', desc: 'وقف في موضع يوهم غير المعنى الصحيح.' },
    forgetting: { label: 'النسيان الكامل للآية وتجاوزها', desc: 'تخطي بعض الكلمات الموثقة.' },
    hesitation: { label: 'التردد الشامل والتكرار', desc: 'التوقف لأكثر من 3 ثوانٍ أثناء الآيات.' },
    prompting: { label: 'التلقين والمساعدة لفتح القراءة', desc: 'تحريك لسان الشيخ لمساعدة التلميذ.' }
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-150 p-6 shadow-sm mb-6 font-sans">
      
      {/* هيدر صف التسميع */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-gray-100 pb-5 mb-5 gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <span className="p-2 bg-emerald-100 text-emerald-800 rounded-xl">
              <BookOpen className="w-5 h-5" />
            </span>
            لوحة المعلم المتقدمة لرصد واعتماد التسميع
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            تسجيل حركات الحفظ، تقصي الأخطاء التفصيلية، إطلاق نظام الأقساط التحفيزية وتوجيه بلاغات واتساب للأهالي.
          </p>
        </div>
        
        <div className="bg-emerald-50 px-3 py-2 border border-emerald-100 rounded-xl text-xs text-emerald-800 font-bold">
          🏛️ حلقة المعلم النشطة للفرع: <span className="text-emerald-950">{teacherCircle?.name || 'حلقة الإتقان'}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* العمود الأول والوسط: نموذج الرصد */}
        <div className="lg:col-span-2 space-y-5">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* اختيار الطالب */}
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-2">الطالب المستمع له</label>
              <select
                id="scribe-student-select"
                value={selectedStudentId}
                onChange={(e) => setSelectedStudentId(e.target.value)}
                className="w-full text-xs border border-gray-200 px-3.5 py-2.5 bg-gray-50 rounded-xl focus:bg-white focus:outline-none focus:border-emerald-500 text-right font-medium"
              >
                {students.map((student) => (
                  <option key={student.id} value={student.id}>
                    {student.name} ({student.points} نقطة)
                  </option>
                ))}
              </select>
            </div>

            {/* سورة التسميع */}
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-2">السورة المخصصة (سورة التسميع)</label>
              <select
                id="scribe-surah-select"
                value={selectedSurah}
                onChange={(e) => setSelectedSurah(e.target.value)}
                className="w-full text-xs border border-gray-200 px-3.5 py-2.5 bg-gray-50 rounded-xl focus:bg-white focus:outline-none focus:border-emerald-500 text-right font-medium"
              >
                {POPULAR_SURAHS.map((surah) => (
                  <option key={surah} value={surah}>سورة {surah}</option>
                ))}
              </select>
            </div>

            {/* من آية وإلى آية */}
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-2">من آية</label>
              <input
                id="scribe-from-ayah"
                type="number"
                min={1}
                value={fromAyah}
                onChange={(e) => setFromAyah(Math.max(1, Number(e.target.value)))}
                className="w-full text-xs border border-gray-200 px-3.5 py-2.5 bg-gray-50 rounded-xl focus:bg-white focus:outline-none text-right font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-600 mb-2">إلى آية</label>
              <input
                id="scribe-to-ayah"
                type="number"
                min={1}
                value={toAyah}
                onChange={(e) => setToAyah(Math.max(1, Number(e.target.value)))}
                className="w-full text-xs border border-gray-200 px-3.5 py-2.5 bg-gray-50 rounded-xl focus:bg-white focus:outline-none text-right font-mono"
              />
            </div>

            {/* نوع التسميع والدرجات */}
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-2">طراز ونوع عملية التسميع</label>
              <div className="grid grid-cols-3 gap-1.5 bg-gray-50 p-1.5 rounded-xl border border-gray-250">
                <button
                  onClick={() => setRecitationType('new_memorization')}
                  className={`py-1.5 text-[10px] font-bold rounded-lg cursor-pointer ${recitationType === 'new_memorization' ? 'bg-emerald-800 text-white shadow-sm' : 'text-gray-500 hover:text-gray-900'}`}
                >
                  حفظ جديد
                </button>
                <button
                  onClick={() => setRecitationType('revision')}
                  className={`py-1.5 text-[10px] font-bold rounded-lg cursor-pointer ${recitationType === 'revision' ? 'bg-emerald-800 text-white shadow-sm' : 'text-gray-500 hover:text-gray-900'}`}
                >
                  حقيبة مراجعة
                </button>
                <button
                  onClick={() => setRecitationType('stabilization')}
                  className={`py-1.5 text-[10px] font-bold rounded-lg cursor-pointer ${recitationType === 'stabilization' ? 'bg-emerald-800 text-white shadow-sm' : 'text-gray-500 hover:text-gray-900'}`}
                >
                  تثبيت الأجزاء
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-600 mb-2">التقييم والدرجة المستحقة</label>
              <div className="grid grid-cols-5 gap-1.5 bg-gray-50 p-1.5 rounded-xl border border-gray-250 font-sans">
                {['A+', 'A', 'B', 'C', 'D'].map((grade) => (
                  <button
                    key={grade}
                    onClick={() => setRecitationScore(grade as any)}
                    className={`py-1.5 text-xs font-black rounded-lg cursor-pointer ${recitationScore === grade ? 'bg-amber-400 text-emerald-950 shadow-sm font-black' : 'text-gray-500'}`}
                  >
                    {grade}
                  </button>
                ))}
              </div>
            </div>

          </div>

          {/* لوحة تنظيم الأخطاء الـ 7 المطلوبة */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-5">
            <h3 className="font-bold text-gray-900 text-xs border-b border-slate-200 pb-2 mb-3">
              نظام جرد وتعداد التلعثم والأخطاء ({Object.values(errors).reduce((a, b) => (a as number) + (b as number), 0)} خطأ إجمالي)
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {Object.entries(errorLabels).map(([key, item]) => {
                const count = errors[key] || 0;
                return (
                  <div key={key} className="bg-white border border-gray-150 p-3 rounded-xl flex items-center justify-between shadow-sm">
                    <div>
                      <span className="font-bold text-xs text-gray-900 block">{item.label}</span>
                      <span className="text-[10px] text-gray-400 block mt-0.5">{item.desc}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => changeErrorCount(key, -1)}
                        className="p-1.5 bg-gray-100 hover:bg-gray-200 rounded-lg text-gray-600 transition-colors cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="font-mono font-black text-sm text-rose-600 w-5 text-center">{count}</span>
                      <button
                        onClick={() => changeErrorCount(key, 1)}
                        className="p-1.5 bg-gray-100 hover:bg-gray-200 rounded-lg text-gray-600 transition-colors cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* الحقول النصية للملاحظات */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-2">ملاحظات المعلم الداخلية (سرية وخاصة بالإدارة)</label>
              <textarea
                placeholder="اكتب مستويات التجويد الدقيقة والمقترحات للتدخل التربوي..."
                value={internalNotes}
                onChange={(e) => setInternalNotes(e.target.value)}
                className="w-full text-xs border border-gray-200 p-3 bg-gray-50 rounded-xl focus:bg-white focus:outline-none h-24 text-right"
              ></textarea>
            </div>
            
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-2">ملاحظات منشورة لولي الأمر (تظهر في حسابه وتحتويها رسالة الواتساب)</label>
              <textarea
                placeholder="اكتب عبارات تحفيزية للأهل لمواصلة المتابعة بالمنزل..."
                value={parentNotes}
                onChange={(e) => setParentNotes(e.target.value)}
                className="w-full text-xs border border-gray-200 p-3 bg-gray-50 rounded-xl focus:bg-white focus:outline-none h-24 text-right"
              ></textarea>
            </div>
          </div>

        </div>

        {/* العمود الثالث: مجمع واتساب API وتصنيف الحفظ */}
        <div className="space-y-5">
          
          {/* كرت ميزة واتساب الفورية */}
          <div className="bg-emerald-950 text-white rounded-2xl p-5 border border-emerald-800 shadow-md flex flex-col justify-between h-full">
            <div>
              <div className="flex items-center justify-between border-b border-emerald-800 pb-3 mb-4">
                <span className="font-bold text-xs flex items-center gap-1.5">
                  <Smartphone className="w-4 h-4 text-emerald-400" />
                  ميزة إرسال نتيجة التسميع لولي الأمر
                </span>
                
                {/* مفتاح مخصص للتسميع بالواتساب */}
                <button
                  id="scribe-whatsapp-toggle"
                  disabled={!isWhatsAppFeatureEnabled}
                  onClick={() => setWhatsappToggle(!whatsappToggle)}
                  className={`px-3 py-1 rounded-lg text-[10px] font-bold cursor-pointer transition-colors ${
                    whatsappToggle && isWhatsAppFeatureEnabled
                      ? 'bg-amber-400 text-emerald-950' 
                      : 'bg-emerald-900 text-emerald-200'
                  }`}
                >
                  {whatsappToggle && isWhatsAppFeatureEnabled ? 'التفعيل تلقائي' : 'معطل مسبقاً'}
                </button>
              </div>

              {/* تحذير من فحص الميزة */}
              {!isWhatsAppFeatureEnabled && (
                <div className="mb-4 p-3 bg-emerald-900/60 rounded-xl border border-rose-500/20 text-[10px] text-emerald-300 flex gap-2">
                  <Lock className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <span>ميزة واتساب معطلة حالياً من «مركز التحكم بالميزات». لتفعيلها، تفضل بتشغيلها هناك أولاً.</span>
                </div>
              )}

              {/* محاكي القالب المعتمد */}
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-emerald-300">محرر قالب الرسالة المعتمد من الإدارة</label>
                <textarea
                  value={msgTemplate}
                  onChange={(e) => setMsgTemplate(e.target.value)}
                  className="w-full text-[10px] border border-emerald-800 bg-emerald-900/40 p-2.5 rounded-xl h-44 focus:outline-none text-right font-sans leading-normal text-emerald-100"
                ></textarea>
              </div>

              {/* معاينة الرسالة للمرسلة */}
              <div className="mt-4">
                <span className="block text-[10px] font-bold text-amber-400 mb-2">معاينة الرسالة الذاهبة لولي الأمر (Live Compiled View):</span>
                <div className="bg-emerald-900/90 text-emerald-100 text-[10px] p-3 rounded-xl font-sans whitespace-pre-wrap border border-emerald-800/80 leading-normal">
                  {whatsappPreview}
                </div>
              </div>
            </div>

            {/* أزرار الحفظ والاعتماد للفور */}
            <div className="grid grid-cols-2 gap-2 mt-6 pt-4 border-t border-emerald-800/60">
              <button
                onClick={() => handleSaveRecitation(false)}
                className="bg-emerald-900 hover:bg-emerald-800 text-emerald-100 font-bold py-2.5 px-3 rounded-xl text-xs transition-colors cursor-pointer text-center"
              >
                مسودة تعليق
              </button>
              
              <button
                id="scribe-approve-btn"
                onClick={() => handleSaveRecitation(true)}
                className="bg-amber-400 hover:bg-amber-300 text-emerald-950 font-extrabold py-2.5 px-3 rounded-xl text-xs shadow-md transition-colors cursor-pointer text-center flex items-center justify-center gap-1"
              >
                <CheckCheck className="w-4 h-4" />
                حفظ واعتماد التسميع
              </button>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
