/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { db } from '../db/engine';
import { Fee, Center, User } from '../db/schema';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell,
  AreaChart,
  Area
} from 'recharts';
import { 
  Coins, 
  TrendingUp, 
  AlertCircle, 
  CheckCircle2, 
  Activity, 
  FileText, 
  BadgePercent, 
  BellRing,
  Calendar,
  Building,
  ArrowUpRight,
  UserCheck2,
  Lock,
  Search,
  Printer,
  PlusCircle,
  X,
  ShieldCheck,
  Check,
  Info,
  Receipt
} from 'lucide-react';

interface FinancialReportsProps {
  onRefreshDataSignal: () => void;
  isFeesFeatureEnabled: boolean;
}

// ألوان مخصصة راقية للرسوم البيانية
const COLORS = {
  emerald: ['#10b981', '#059669', '#34d399', '#a7f3d0'],
  rose: ['#f43f5e', '#e11d48', '#fb7185', '#fecdd3'],
  indigo: ['#6366f1', '#4f46e5', '#818cf8', '#c7d2fe'],
  amber: ['#f59e0b', '#d97706', '#fbbf24', '#fef3c7'],
  mixed: ['#10b981', '#f43f5e', '#6366f1', '#f59e0b', '#14b8a6', '#a855f7']
};

export default function FinancialReports({ onRefreshDataSignal, isFeesFeatureEnabled }: FinancialReportsProps) {
  const fees = db.getFees();
  const centers = db.getCenters();
  const allUsers = db.getUsers();

  const [selectedCenterId, setSelectedCenterId] = useState<string>('all');
  const [searchStudentQuery, setSearchStudentQuery] = useState('');

  // حالات إصدار الفاتورة أو الرسوم الجديدة
  const [isNewFeeModalOpen, setIsNewFeeModalOpen] = useState(false);
  const [newFeeStudentId, setNewFeeStudentId] = useState('');
  const [newFeeTitle, setNewFeeTitle] = useState('');
  const [newFeeType, setNewFeeType] = useState<'monthly_fees' | 'transport_fees' | 'activities_fees' | 'other'>('monthly_fees');
  const [newFeeOriginalAmount, setNewFeeOriginalAmount] = useState<number>(300);
  const [newFeeDiscount, setNewFeeDiscount] = useState<number>(0);
  const [newFeeExemption, setNewFeeExemption] = useState(false);
  const [newFeeDueDate, setNewFeeDueDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 30); // تاريخ الاستحقاق الافتراضي بعد شهر
    return d.toISOString().substring(0, 10);
  });

  // حالات عرض سند القبض الاحترافي القابل للطباعة الفردية
  const [activeReceipt, setActiveReceipt] = useState<{
    receiptNo: string;
    studentName: string;
    studentPhone: string;
    centerName: string;
    title: string;
    amount: number;
    paymentMethod: string;
    date: string;
  } | null>(null);
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState(false);

  if (!isFeesFeatureEnabled) {
    return (
      <div className="bg-white border border-rose-150 rounded-2xl p-8 shadow-sm text-center font-sans space-y-4">
        <div className="p-4 bg-rose-50 rounded-2xl inline-block text-rose-800">
          <Lock className="w-10 h-10 mx-auto" />
        </div>
        <h3 className="text-lg font-extrabold text-gray-950">نظام التقارير المالية والرسوم غير مفعّل</h3>
        <p className="text-xs text-gray-550 max-w-md mx-auto leading-normal">
          يرجى تفعيل «الرسوم والحركات المالية» من صفحة مركز التحكم بالميزات لإتاحة جرد المدخولات والخزائن والرسوم البيانية التفاعلية.
        </p>
      </div>
    );
  }

  // تصفية الرسوم بناءً على المركز المختار
  const filteredFees = fees.filter(fee => {
    if (selectedCenterId === 'all') return true;
    return fee.center_id === selectedCenterId;
  });

  // حسابات إحصائية سريعة
  const totalRequired = filteredFees.reduce((acc, f) => acc + f.final_amount, 0);
  const totalPaid = filteredFees.reduce((acc, f) => acc + f.paid_amount, 0);
  const totalArrears = totalRequired - totalPaid;
  const collectionRate = totalRequired > 0 ? Math.round((totalPaid / totalRequired) * 100) : 0;
  
  // عدد الطلاب الذين لديهم مستحقات غير مسددة بالكامل
  const totalUnpaidStudentsCount = filteredFees.filter(f => f.status !== 'paid').length;

  // 1. حساب وتحضير بيانات المقارنة لكل مركز للـ BarChart
  const centerDataForChart = centers.map((center) => {
    const centerFees = fees.filter(f => f.center_id === center.id);
    const required = centerFees.reduce((acc, f) => acc + f.final_amount, 0);
    const paid = centerFees.reduce((acc, f) => acc + f.paid_amount, 0);
    const rate = required > 0 ? Math.round((paid / required) * 100) : 0;
    
    return {
      name: center.name.replace('نموذجي للقرآن الكريم', '').replace('المتقدمة للقرآن الكريم', '').trim(),
      'التحصيل الفعلي': paid,
      'المتأخرات القائمة': required - paid,
      'المستحق الكلي': required,
      'نسبة التحصيل': rate
    };
  });

  // 2. حساب وتوزيع الرسوم حسب النوع للـ PieChart
  const feeTypeLabels: Record<string, string> = {
    monthly_fees: 'قسط شهري',
    transport_fees: 'اشتراك مواصلات',
    activities_fees: 'رسوم أنشطة',
    other: 'رسوم أخرى'
  };

  const typeDistribution = filteredFees.reduce<Record<string, number>>((acc, fee) => {
    const label = feeTypeLabels[fee.type] || 'أخرى';
    acc[label] = (acc[label] || 0) + fee.paid_amount;
    return acc;
  }, {});

  const pieChartData = Object.entries(typeDistribution).map(([name, value]) => ({
    name,
    value
  }));

  // 3. ترتيب وتوزيع التحصيل حسب تواريخ الاستحقاق أو تاريخ الإنشاء للـ AreaChart
  // سنقوم بتجميع المجموع للمبالغ المحصلة المكتسبة حسب الشهر
  const collectionsOverTime = filteredFees.reduce<Record<string, { paid: number; arrears: number }>>((acc, f) => {
    // استخراج الشهر من تاريخ الاستحقاق YYYY-MM-DD
    const month = f.due_date ? f.due_date.substring(0, 7) : '2026-05';
    if (!acc[month]) {
      acc[month] = { paid: 0, arrears: 0 };
    }
    acc[month].paid += f.paid_amount;
    acc[month].arrears += (f.final_amount - f.paid_amount);
    return acc;
  }, {});

  const timelineChartData = Object.entries(collectionsOverTime)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, data]) => ({
      month: month,
      'المبالغ المستلمة': data.paid,
      'المبالغ المتأخرة': data.arrears
    }));

  // الطلاب أصحاب الذمم غير المستوفاة لعرض كشف مفصل
  const studentDuesList = filteredFees
    .filter(fee => fee.status !== 'paid')
    .map(fee => {
      const studentObj = allUsers.find(u => u.id === fee.student_id);
      const centerObj = centers.find(c => c.id === fee.center_id);
      
      // حساب الأيام المتأخرة
      let daysOverdue = 0;
      if (fee.due_date) {
        const dueDate = new Date(fee.due_date);
        const now = new Date();
        const d1 = new Date(dueDate.getFullYear(), dueDate.getMonth(), dueDate.getDate());
        const d2 = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        daysOverdue = Math.floor((d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24));
      }

      return {
        id: fee.id,
        studentName: studentObj?.name || 'طالب مجهول',
        studentPhone: studentObj?.phone || 'غير مسجل',
        centerName: centerObj?.name || 'فرع تالي',
        title: fee.title,
        status: fee.status,
        final_amount: fee.final_amount,
        paid_amount: fee.paid_amount,
        due: fee.final_amount - fee.paid_amount,
        dueDate: fee.due_date,
        daysOverdue: daysOverdue
      };
    })
    .filter(item => {
      if (!searchStudentQuery) return true;
      return item.studentName.includes(searchStudentQuery) || item.title.includes(searchStudentQuery);
    });

  // استخراج قائمة المقبوضات (Receipts) المباشرة
  const collectionReceipts = filteredFees.flatMap(fee => {
    const studentObj = allUsers.find(u => u.id === fee.student_id);
    const centerObj = centers.find(c => c.id === fee.center_id);
    
    return (fee.receipts || []).map(r => ({
      receiptNo: r.receipt_no,
      amount: r.amount,
      paymentMethod: r.payment_method === 'cash' ? 'نقدي' : r.payment_method === 'online' ? 'دفع إلكتروني' : 'تحويل بنكي',
      date: r.date,
      studentName: studentObj?.name || 'طالب مجهول',
      studentPhone: studentObj?.phone || 'غير مسجل',
      centerName: centerObj?.name || 'فرع تالي',
      title: fee.title
    }));
  }).sort((a, b) => b.date.localeCompare(a.date));

  // معالجة إنشاء رسوم جديدة
  const handleCreateFee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFeeStudentId) {
      alert('يرجى اختيار الطالب المعني بالإجراء أولاً');
      return;
    }
    if (!newFeeTitle.trim()) {
      alert('يرجى كتابة بيان أو مسمى الرسوم');
      return;
    }

    const studentObj = allUsers.find(u => u.id === newFeeStudentId);
    if (!studentObj) return;

    const finalAmt = newFeeExemption ? 0 : Math.max(0, newFeeOriginalAmount - newFeeDiscount);

    const newFee: Fee = {
      id: 'fee-' + Math.floor(100000 + Math.random() * 900000),
      student_id: newFeeStudentId,
      center_id: studentObj.center_id || centers[0]?.id || 'center-1',
      title: newFeeTitle,
      type: newFeeType,
      original_amount: newFeeExemption ? 0 : newFeeOriginalAmount,
      discount: newFeeExemption ? 0 : newFeeDiscount,
      exemption: newFeeExemption,
      final_amount: finalAmt,
      paid_amount: 0,
      status: finalAmt === 0 ? 'paid' : 'unpaid',
      due_date: newFeeDueDate,
      receipts: [],
      created_at: new Date().toISOString()
    };

    db.saveFee(newFee, {
      id: 'super_admin_id',
      name: 'إدارة المالية العامة',
      role: 'مدير مالي',
      centerId: studentObj.center_id
    });

    db.logAction(
      'super_admin_id',
      'إدارة النظام',
      'مدير النظام المالي',
      studentObj.center_id,
      'إصدار رسوم جديدة',
      `تم طرح ومطالبة الطالب "${studentObj.name}" بـ "${newFeeTitle}" بمبلغ مستحق ${finalAmt} ريال`
    );

    setIsNewFeeModalOpen(false);
    setNewFeeStudentId('');
    setNewFeeTitle('');
    setNewFeeOriginalAmount(300);
    setNewFeeDiscount(0);
    setNewFeeExemption(false);
    
    alert(`تم بنجاح تسجيل القيد المالي وإخطار حساب الطالب المطالب!`);
    onRefreshDataSignal();
  };

  // معالجة تذكير الطالب بمستحقاته المالية بالواتساب مجازياً
  const handleSendReminder = (studentName: string, amount: number, title: string, phone: string) => {
    const formattedMsg = `تحية طيبة من إدارة المركز القرآني الموقر.\nنود تذكيركم بلطف بأنه يتبقى قسط مستحق للدارس (${studentName}) عن (${title}) بقيمة ${amount} ريال.\nشاكرين ومقدرين حسن تعاونكم الدائم معنا.`;
    
    // محاكاة إرسال الإشعار وتوثيقه بسجل العمليات
    db.logAction(
      'super_admin_id',
      'إدارة النظام',
      'مدير النظام المالي',
      selectedCenterId === 'all' ? null : selectedCenterId,
      'إشعار مالي',
      `تم إرسال تذكير سداد واتساب لولي أمر الطالب ${studentName} بمستحق ${amount} ريال`
    );

    alert(`تم بنجاح إطلاق تذكير السداد ودفعه لولي أمر الطالب "${studentName}" بالهاتف!\n\nنص التذكير المرسل:\n${formattedMsg}`);
    onRefreshDataSignal();
  };

  // تسوية قسط بالكامل
  const handleSettleFee = (feeId: string) => {
    const targetFee = fees.find(f => f.id === feeId);
    if (!targetFee) return;

    if (!confirm(`هل تود تأكيد استلام السداد وتصفية المتبقي (${targetFee.final_amount - targetFee.paid_amount} ريال) لقسط الطالب المختار؟`)) return;

    const receiptNo = 'RCP-' + Math.floor(100000 + Math.random() * 900000);
    const amountPaid = targetFee.final_amount - targetFee.paid_amount;
    const updatedFee: Fee = {
      ...targetFee,
      paid_amount: targetFee.final_amount,
      status: 'paid',
      receipts: [
        ...(targetFee.receipts || []),
        {
          receipt_no: receiptNo,
          amount: amountPaid,
          payment_method: 'online',
          date: new Date().toISOString().substring(0, 10)
        }
      ]
    };

    db.saveFee(updatedFee, {
      id: 'super_admin_id',
      name: 'إدارة المالية العامة',
      role: 'مدير مالي',
      centerId: targetFee.center_id
    });

    const studentObj = allUsers.find(u => u.id === targetFee.student_id);
    const centerObj = centers.find(c => c.id === targetFee.center_id);

    // تفعيل عرض السند مباشرةً كـ Popup لطباعته
    setActiveReceipt({
      receiptNo,
      studentName: studentObj?.name || 'طالب مجهول',
      studentPhone: studentObj?.phone || 'غير مسجل',
      centerName: centerObj?.name || 'الفرع الرئيسي للقرآن الكريم',
      title: targetFee.title,
      amount: amountPaid,
      paymentMethod: 'دفع إلكتروني',
      date: new Date().toISOString().substring(0, 10)
    });
    setIsReceiptModalOpen(true);
    
    onRefreshDataSignal();
  };

  return (
    <div id="printable-financial-reports" className="space-y-6 font-sans">
      
      {/* تنسيقات الطباعة الديناميكية المحسنة */}
      <style dangerouslySetInnerHTML={{__html: `
        @media print {
          /* تصفير الهوامش والظلال للفولدرات الورقية المريحة */
          body {
            background-color: #ffffff !important;
            color: #000000 !important;
            font-family: sans-serif !important;
            padding: 0 !important;
            margin: 0 !important;
          }
          
          /* إخفاء شريط المحاكاة والتوجيه والتصفية والأزرار الفورية */
          .bg-emerald-950,
          header,
          footer,
          .print\\:hidden,
          button,
          select,
          input,
          .no-print {
            display: none !important;
            visibility: hidden !important;
            height: 0 !important;
            overflow: hidden !important;
          }

          /* إظهار المحتوى المالي فقط ومنع خروج العناصر عن مساق الورق */
          #printable-financial-reports {
            position: absolute;
            left: 0;
            top: 0;
            width: 100% !important;
            padding: 0 !important;
            margin: 0 !important;
            visibility: visible !important;
            display: block !important;
          }

          #printable-financial-reports * {
            visibility: visible !important;
          }

          /* ضمان حفظ خلفيات الألوان بالاستمارة المطبوعة */
          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }

          /* جعل الرسوم البيانية تظهر بجانب بعضها في صف واحد للطباعة المحسنة */
          #printable-financial-reports .grid.grid-cols-1.lg\\:grid-cols-3 {
            display: grid !important;
            grid-template-columns: 1.8fr 1.2fr !important;
            gap: 12px !important;
            width: 100% !important;
          }

          /* تهيئة الرسوم البيانية لتناسب العرض الورقي المنظم */
          .recharts-responsive-container {
            width: 100% !important;
            max-width: 100% !important;
            height: 180px !important;
            display: block !important;
            margin: 0 auto !important;
          }

          /* إزالة ظلال البوكسات وتوضيح الحدود للطباعة السريعة */
          .bg-white {
            background: #ffffff !important;
            box-shadow: none !important;
            border: 1px solid #cbd5e1 !important;
            border-radius: 8px !important;
            padding: 12px !important;
          }

          /* تنظيم حجم الخطوط وجرد العناصر لمنع انشقاق الفقرات */
          tr {
            page-break-inside: avoid !important;
          }

          @page {
            size: A4 portrait;
            margin: 1cm;
          }
        }
      `}} />

      {/* رأس التقرير المالي الاحترافي المخصص للطباعة الورقية فقط */}
      <div className="hidden print:flex items-center justify-between border-b-2 border-emerald-800 pb-4 mb-6" dir="rtl">
        <div className="text-right">
          <span className="text-[9px] text-emerald-800 font-bold tracking-widest block">المملكة العربية السعودية 🇸🇦</span>
          <h1 className="text-base font-black text-emerald-950 mt-1">منصة إدارة المراكز القرآنية الذكية الموحدة</h1>
          <p className="text-[10px] text-gray-500 mt-1">
            الفرع المستهدف بالتدقيق: <span className="font-bold text-gray-950">{selectedCenterId === 'all' ? 'جميع الفروع والمراكز المعتمدة' : centers.find(c => c.id === selectedCenterId)?.name}</span>
          </p>
        </div>
        <div className="text-left text-xs font-semibold text-gray-400 space-y-1">
          <div>تاريخ استخراج السند: <span className="font-mono text-gray-900">{new Date().toLocaleDateString('ar-SA')}</span></div>
          <div>الوقت الحالي: <span className="font-mono text-gray-900">{new Date().toLocaleTimeString('ar-SA')}</span></div>
          <div className="text-[9px] text-white bg-emerald-800 px-2 py-0.5 rounded font-black border border-emerald-600 block text-center">
            نسخة مطبوعة معتمدة المالية
          </div>
        </div>
      </div>
      
      {/* هيدر التصفية والتوجيه المالي */}
      <div className="bg-white border border-gray-150 rounded-2xl p-5 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4 print:hidden">
        <div>
          <h3 className="font-extrabold text-sm text-gray-900 flex items-center gap-1.5">
            <Coins className="w-5 h-5 text-emerald-700" />
            مرصد الحصاد المالي والمطالبات الفوقية للدار
          </h3>
          <p className="text-[10px] text-gray-500 mt-1">
            جرد الدفعات، مقارنة التحصيل العيني للرسع، حساب متأخرات الطلاب بالفرعين والتدقيق المستمر لميزانية المبادرات.
          </p>
        </div>

        {/* أزرار العمليات والفلترة مجمعة */}
        <div className="flex items-center gap-3 shrink-0 flex-wrap">
          {/* زر طرح رسوم أو أقسام جديدة */}
          <button
            onClick={() => {
              // تهيئة مسبقة لعنوان القسط بقسط الشهر الحالي
              const currentMonthAr = new Date().toLocaleString('ar-SA', { month: 'long', year: 'numeric' });
              setNewFeeTitle(`رسوم الدراسة وباقة الاستفادة - ${currentMonthAr}`);
              setIsNewFeeModalOpen(true);
            }}
            className="bg-indigo-600 hover:bg-indigo-800 text-white font-bold text-xs px-4 py-2.5 rounded-xl cursor-pointer transition-colors flex items-center gap-2 print:hidden shadow-sm"
            title="طرح رسوم مخصصة لطالب من طلاب المركز"
          >
            <PlusCircle className="w-4 h-4" />
            <span>إصدار قسط مالي/مطالبة</span>
          </button>

          {/* زر طباعة التقرير المالي المتميز */}
          <button
            onClick={() => window.print()}
            className="bg-emerald-800 hover:bg-emerald-950 text-white font-bold text-xs px-4 py-2.5 rounded-xl cursor-pointer transition-colors flex items-center gap-2 print:hidden shadow-sm"
            title="فتح نافذة الطباعة لتسجيل وعرض المستحقات ورقياً"
          >
            <Printer className="w-4 h-4" />
            <span>طباعة التقرير المالي</span>
          </button>

          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-600 font-bold">فلترة حسب الفرع المالي:</span>
            <select
              id="financial-center-filter"
              value={selectedCenterId}
              onChange={(e) => setSelectedCenterId(e.target.value)}
              className="text-xs border border-gray-200 px-3.5 py-2 bg-gray-50 rounded-xl focus:bg-white focus:outline-none focus:border-emerald-600 font-semibold"
            >
              <option value="all">كل الفروع القرآنية</option>
              {centers.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* لوحة المؤشرات المالية للمركز المختار */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* التحصيل المالي الكلي */}
        <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-gray-400 block">إجمالي المبالغ المحصلة</span>
            <span className="text-xl font-black text-emerald-800 leading-none block">
              {totalPaid.toLocaleString()} <span className="text-xs font-semibold">ريال</span>
            </span>
            <span className="text-[9px] text-emerald-600 font-bold block bg-emerald-50 px-1.5 py-0.5 rounded-full inline-block">
              مجموع السندات المثبتة
            </span>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-800 rounded-2xl">
            <TrendingUp className="w-5 h-5" />
          </div>
        </div>

        {/* إجمالي المستحقات والمتأخرات بانتظار السداد */}
        <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-gray-400 block">المتأخرات والذمم المعلقة</span>
            <span className="text-xl font-black text-rose-600 leading-none block">
              {totalArrears.toLocaleString()} <span className="text-xs font-semibold">ريال</span>
            </span>
            <span className="text-[9px] text-rose-500 font-bold block bg-rose-50 px-1.5 py-0.5 rounded-full inline-block">
              أقساط لم تستوفَ بعد
            </span>
          </div>
          <div className="p-3 bg-rose-50 text-rose-800 rounded-2xl">
            <AlertCircle className="w-5 h-5" />
          </div>
        </div>

        {/* نسبة التحصيل العام */}
        <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-gray-400 block">كفاءة ومعدل الإنجاز المالي</span>
            <span className="text-xl font-black text-indigo-700 leading-none block">
              {collectionRate}%
            </span>
            <div className="w-24 bg-gray-150 h-1.5 rounded-full overflow-hidden mt-1">
              <div className="bg-indigo-600 h-full" style={{ width: `${collectionRate}%` }}></div>
            </div>
          </div>
          <div className="p-3 bg-indigo-50 text-indigo-800 rounded-2xl">
            <BadgePercent className="w-5 h-5" />
          </div>
        </div>

        {/* الديون المعلقة ومقاعد المتأخرين */}
        <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-gray-400 block">مطالبات لم تتم بالكلية</span>
            <span className="text-xl font-black text-gray-900 leading-none block">
              {totalUnpaidStudentsCount} <span className="text-xs font-semibold">قسط مالي</span>
            </span>
            <span className="text-[9px] text-amber-600 font-bold block bg-amber-50 px-1.5 py-0.5 rounded-full inline-block">
              أهالي بانتظار إشعار السداد
            </span>
          </div>
          <div className="p-3 bg-amber-50 text-amber-800 rounded-2xl">
            <BellRing className="w-5 h-5" />
          </div>
        </div>

      </div>

      {/* الرسوم البيانية الاستثنائية للتحليل الإداري المقارن */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* 1. مقارنة تحصيل ومتأخرات المراكز القرآنية - Bar Chart */}
        <div className="lg:col-span-2 bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <h4 className="font-extrabold text-xs text-gray-900 flex items-center gap-1.5">
              <Building className="w-4 h-4 text-emerald-800" />
              مقارنة الاستيفاء والتحصيل المالي التفصيلي بين الفروع القرآنية
            </h4>
            <span className="text-[9px] text-gray-400 italic">محدث مباشرة من السجلات</span>
          </div>

          <div className="h-64 sm:h-72 w-full text-xs font-semibold">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={centerDataForChart}
                margin={{ top: 10, right: 5, left: 5, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#64748b" tickMargin={6} />
                <YAxis stroke="#64748b" />
                <Tooltip 
                  contentStyle={{ direction: 'rtl', textAlign: 'right', borderRadius: '12px', border: '1px solid #e2e8f0' }}
                  formatter={(value, name) => [`${value} ${name === 'نسبة التحصيل' ? '%' : 'ريال'}`, name]}
                />
                <Legend iconSize={10} iconType="circle" />
                <Bar dataKey="التحصيل الفعلي" fill={COLORS.emerald[1]} radius={[4, 4, 0, 0]} />
                <Bar dataKey="المتأخرات القائمة" fill={COLORS.rose[1]} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* قسم تقييم كفاءة تحصيل العمل والنسب المئوية الدقيقة لكل فرع */}
          <div className="border-t border-gray-150 pt-4 mt-5">
            <h5 className="font-extrabold text-[11px] text-gray-500 mb-3 flex items-center gap-1">
              <span className="w-1.5 h-3 bg-emerald-700 rounded-sm"></span>
              مؤشرات كفاءة التحصيل للفروع (تقييم الأداء المالي والمحصلين بالجمعية)
            </h5>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {centerDataForChart.map((center, index) => {
                const rate = center['نسبة التحصيل'];
                // تحديد تقييم نصي ولون بناءً على نسبة التحصيل
                let badgeColor = "bg-rose-50 text-rose-700 border-rose-100";
                let ratingText = "بحاجة لمتابعة عاجلة";
                if (rate >= 80) {
                  badgeColor = "bg-emerald-50 text-emerald-800 border-emerald-200";
                  ratingText = "كفاءة تحصيل ممتازة";
                } else if (rate >= 60) {
                  badgeColor = "bg-indigo-50 text-indigo-800 border-indigo-200";
                  ratingText = "كفاءة تحصيل مستقرة";
                } else if (rate >= 40) {
                  badgeColor = "bg-amber-50 text-amber-800 border-amber-200";
                  ratingText = "كفاءة متوسطة متأخرة";
                }

                return (
                  <div key={index} className="bg-slate-50 border border-gray-150 rounded-xl p-3.5 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-xs text-slate-800">{center.name}</span>
                      <span className={`text-[9px] px-2 py-0.5 rounded font-bold border ${badgeColor}`}>
                        {ratingText}
                      </span>
                    </div>
                    
                    {/* شريط التقدم الفخم */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] font-bold">
                        <span className="text-gray-400">نسبة استيفاء الرسوم:</span>
                        <span className="text-slate-800 font-mono">{rate}%</span>
                      </div>
                      <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full transition-all duration-500 ${
                            rate >= 80 ? 'bg-emerald-600' : rate >= 60 ? 'bg-indigo-600' : rate >= 40 ? 'bg-amber-500' : 'bg-rose-600'
                          }`}
                          style={{ width: `${rate}%` }}
                        ></div>
                      </div>
                    </div>
                    
                    {/* الجرد السريع بالأرقام */}
                    <div className="flex justify-between text-[10px] text-gray-500 border-t border-slate-200/70 pt-2 font-semibold">
                      <span>التحصيل: <strong className="text-emerald-800 font-mono">{center['التحصيل الفعلي'].toLocaleString()} ريال</strong></span>
                      <span>المستحق الكلي: <strong className="text-indigo-950 font-mono">{center['المستحق الكلي'].toLocaleString()} ريال</strong></span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* 2. توزيع دخل الرسوم حسب نوعها - Pie Chart */}
        <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm flex flex-col justify-between">
          <div>
            <h4 className="font-extrabold text-xs text-gray-900 flex items-center gap-1.5 mb-2">
              <Activity className="w-4 h-4 text-indigo-700" />
              توزيع المبالغ المستلمة حسب قنوات ونوع الرسوم
            </h4>
            <p className="text-[10px] text-gray-400">تنوع باقات الإشتراك والأقساط الشهرية المستلمة</p>
          </div>

          <div className="h-44 w-full flex items-center justify-center my-3 text-xs">
            {pieChartData.length === 0 ? (
              <span className="text-gray-450 italic">لا توجد بيانات سداد كافية لتكوين الدائرة</span>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieChartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={75}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {pieChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS.mixed[index % COLORS.mixed.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ direction: 'rtl', borderRadius: '12px' }}
                    formatter={(value) => [`${value} ريال`, '']}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* دليل ألوان توزيع الدخل */}
          <div className="grid grid-cols-2 gap-2 text-[10px] font-semibold border-t border-gray-100 pt-3 text-gray-600">
            {pieChartData.map((item, idx) => (
              <div key={idx} className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: COLORS.mixed[idx % COLORS.mixed.length] }}></span>
                <span className="truncate">{item.name}: <strong className="text-gray-900">{item.value} ريال</strong></span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* 3. تتبع التحصيل والتحصيل المستقبلي مع الزمن - Area Chart */}
      <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
        <h4 className="font-extrabold text-xs text-gray-900 flex items-center gap-1.5 mb-4">
          <Calendar className="w-4 h-4 text-emerald-800" />
          تتبع التدفقات المالية الشهرية (المستحقات المتوالية والتحصيل)
        </h4>

        <div className="h-48 sm:h-56 w-full text-xs font-semibold">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={timelineChartData}
              margin={{ top: 10, right: 5, left: 5, bottom: 5 }}
            >
              <defs>
                <linearGradient id="colorCollected" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorDelayed" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" stroke="#64748b" />
              <YAxis stroke="#64748b" />
              <Tooltip 
                contentStyle={{ direction: 'rtl', borderRadius: '12px' }}
                formatter={(value) => [`${value} ريال`, '']}
              />
              <Legend iconSize={8} />
              <Area type="monotone" dataKey="المبالغ المستلمة" stroke="#10b981" fillOpacity={1} fill="url(#colorCollected)" strokeWidth={2.5} />
              <Area type="monotone" dataKey="المبالغ المتأخرة" stroke="#f43f5e" fillOpacity={1} fill="url(#colorDelayed)" strokeWidth={2.5} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* كشف الطلاب المتأخرين في السداد بسبل الإشعار والمحاسبة */}
      <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-4 mb-4">
          <div>
            <h4 className="font-extrabold text-xs text-gray-905 flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-rose-600" />
              كشف مطالبات الدارسين المتبقية (أقساط لم تُدفع بالكامل)
            </h4>
            <p className="text-[10px] text-gray-400 mt-0.5">
              البحث بأسماء الطلاب وتوجيه تذكير مباشر على هاتف الأجهزة لولي الأمر مجازياً.
            </p>
          </div>

          {/* مربع البحث */}
          <div className="relative w-full sm:w-64">
            <input
              id="dues-search-input"
              type="text"
              placeholder="ابحث باسم الطالب أو القسط..."
              value={searchStudentQuery}
              onChange={(e) => setSearchStudentQuery(e.target.value)}
              className="w-full text-xs border border-gray-200 pr-9 pl-3.5 py-2.5 bg-gray-50 rounded-xl focus:bg-white focus:outline-none focus:border-emerald-600 font-medium"
            />
            <Search className="w-4 h-4 text-gray-400 absolute right-3 top-3" />
          </div>
        </div>

        {studentDuesList.length === 0 ? (
          <div className="text-center text-gray-400 py-8 text-xs italic">
            لا توجد أقساط معلقة تطابق معايير البحث المفتوح.
          </div>
        ) : (
          <div className="overflow-x-auto custom-scroll">
            <table className="w-full text-xs text-right border-collapse leading-normal font-medium text-gray-700">
              <thead>
                <tr className="bg-gray-50 text-gray-500 font-extrabold border-b border-gray-150">
                  <th className="p-3">اسم الطالب</th>
                  <th className="p-3">الفرع التعليمي</th>
                  <th className="p-3">بيان المطالبة</th>
                  <th className="p-3">المطلوب</th>
                  <th className="p-3">المدفوع</th>
                  <th className="p-3">المتبقي (المتأخر)</th>
                  <th className="p-3">مستحق في</th>
                  <th className="p-3 text-center">دقة وإجراء المحاسبة</th>
                </tr>
              </thead>
              <tbody>
                {studentDuesList.map((item) => {
                  const isOverdue30Plus = item.daysOverdue > 30;
                  return (
                    <tr 
                      key={item.id} 
                      className={`border-b border-gray-100 hover:bg-slate-50/50 transition-colors ${
                        isOverdue30Plus ? 'bg-rose-50/70 border-rose-200' : ''
                      }`}
                    >
                      <td className={`p-3 font-extrabold ${isOverdue30Plus ? 'text-rose-900 bg-rose-50/30' : 'text-gray-900'}`}>
                        <div className="flex items-center gap-2">
                          <span>{item.studentName}</span>
                          {isOverdue30Plus && (
                            <span className="bg-rose-100 text-rose-800 text-[9px] px-2 py-0.5 rounded-md font-bold shrink-0 animate-pulse border border-rose-200">
                              ⚠️ متأخر جداً ({item.daysOverdue} يوم)
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="p-3">{item.centerName}</td>
                      <td className="p-3 select-none">
                        <span className="bg-indigo-50 text-indigo-900 text-[10px] px-2.5 py-1 rounded">
                          {item.title}
                        </span>
                      </td>
                      <td className="p-3 font-mono text-gray-600">{item.final_amount} ريال</td>
                      <td className="p-3 font-mono text-emerald-700">{item.paid_amount} ريال</td>
                      <td className="p-3 font-mono font-bold text-rose-600">
                        {item.due} ريال
                      </td>
                      <td className="p-3 text-gray-400 font-mono text-[11px]">{item.dueDate}</td>
                      <td className="p-3">
                        <div className="flex items-center justify-center gap-1.5 flex-wrap">
                          {/* تسوية كاملة */}
                          <button
                            onClick={() => handleSettleFee(item.id)}
                            className="bg-emerald-800 hover:bg-emerald-950 text-white font-bold text-[10px] px-2.5 py-1.5 rounded-lg cursor-pointer transition-colors"
                            title="تسجيل استلام المبلغ نقداً أو عبر البنك وتسوية القسط"
                          >
                            تأكيد استلام
                          </button>

                          {/* إرسال تذكير بالواتساب */}
                          <button
                            onClick={() => handleSendReminder(item.studentName, item.due, item.title, item.studentPhone)}
                            className="bg-purple-100 hover:bg-purple-200 text-purple-800 font-bold text-[10px] px-2.5 py-1.5 rounded-lg cursor-pointer transition-colors flex items-center gap-1"
                          >
                            <ArrowUpRight className="w-3.5 h-3.5" />
                            إشعار الأهالي
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* سجل إيصالات الاستلام والمقبوضات الصادرة */}
      <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm print:hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-4 mb-4">
          <div>
            <h4 className="font-extrabold text-xs text-gray-900 flex items-center gap-1.5 font-sans">
              <Receipt className="w-4 h-4 text-emerald-800" />
              سجل المقبوضات وإيصالات الاستلام الصادرة بالمركز
            </h4>
            <p className="text-[10px] text-gray-400 mt-0.5">
              استعراض فوري لجميع سندات القبض المدفوعة مع إمكانية طباعة السند المالي الرسمي في أي وقت.
            </p>
          </div>
        </div>

        {collectionReceipts.length === 0 ? (
          <div className="text-center text-gray-400 py-8 text-xs italic">
            لا توجد أي مقبوضات مسجلة أو إيصالات صادرة بعد.
          </div>
        ) : (
          <div className="overflow-x-auto custom-scroll">
            <table className="w-full text-xs text-right border-collapse leading-normal font-medium text-gray-700">
              <thead>
                <tr className="bg-gray-50 text-gray-500 font-extrabold border-b border-gray-150">
                  <th className="p-3">رقم السند</th>
                  <th className="p-3">اسم الدارس</th>
                  <th className="p-3">الفرع التعليمي</th>
                  <th className="p-3">بيان المقبوض عنه</th>
                  <th className="p-3">المبلغ المستلم</th>
                  <th className="p-3">طريقة السداد</th>
                  <th className="p-3">تاريخ التحصيل</th>
                  <th className="p-3 text-center">إجراءات المستند</th>
                </tr>
              </thead>
              <tbody>
                {collectionReceipts.map((rcp) => (
                  <tr key={rcp.receiptNo} className="border-b border-gray-100 hover:bg-slate-50/50 transition-colors">
                    <td className="p-3 font-mono font-bold text-emerald-800">{rcp.receiptNo}</td>
                    <td className="p-3 font-extrabold text-gray-900">{rcp.studentName}</td>
                    <td className="p-3">{rcp.centerName}</td>
                    <td className="p-3">
                      <span className="bg-slate-100 text-slate-800 text-[10px] px-2 py-0.5 rounded">
                        {rcp.title}
                      </span>
                    </td>
                    <td className="p-3 font-mono font-bold text-emerald-700">{rcp.amount} ريال</td>
                    <td className="p-3">
                      <span className="bg-emerald-50 text-emerald-950 text-[10px] px-2 py-0.5 rounded font-bold border border-emerald-100">
                        {rcp.paymentMethod}
                      </span>
                    </td>
                    <td className="p-3 font-mono text-gray-400 text-[11px]">{rcp.date}</td>
                    <td className="p-3 text-center">
                      <button
                        onClick={() => {
                          setActiveReceipt(rcp);
                          setIsReceiptModalOpen(true);
                        }}
                        className="bg-indigo-50 hover:bg-indigo-100 text-indigo-800 font-extrabold text-[10px] px-2.5 py-1.5 rounded-lg transition-colors flex items-center gap-1 mx-auto cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>معاينة وطباعة السند</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* مودال إصدار قسط مالي أو مطالبة جديدة */}
      {isNewFeeModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto font-sans print:hidden">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden border border-slate-100 animate-in fade-in zoom-in-95 duration-200">
            {/* رئيس المودال */}
            <div className="bg-emerald-900 text-white p-5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Receipt className="w-5 h-5 text-emerald-300" />
                <div>
                  <h3 className="font-extrabold text-sm">تسجيل قيد مالي / إصدار قسط جديد</h3>
                  <p className="text-[10px] text-emerald-200">طرح ومطالبة الرسوم على الطلاب المعتمدين بالمركز</p>
                </div>
              </div>
              <button 
                onClick={() => setIsNewFeeModalOpen(false)}
                className="text-white hover:bg-emerald-800 p-1.5 rounded-xl transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* محتوى الاستمارة الدقيقة */}
            <form onSubmit={handleCreateFee} className="p-6 space-y-4 text-right" dir="rtl">
              <div>
                <label className="block text-[11px] font-bold text-gray-500 mb-1.5">اختر الطالب المعني بالإجراء:</label>
                <select
                  value={newFeeStudentId}
                  onChange={(e) => setNewFeeStudentId(e.target.value)}
                  className="w-full text-xs border border-gray-200 px-3 py-2.5 bg-gray-50 rounded-xl focus:bg-white focus:outline-none focus:border-emerald-600 font-semibold"
                  required
                >
                  <option value="">-- اختر طالب من الفروع القرآنية --</option>
                  {allUsers.filter(u => u.role === 'student').map(s => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({centers.find(c => c.id === s.center_id)?.name || 'غير محدد'})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-gray-500 mb-1.5">نوع ومجال الرسوم :</label>
                  <select
                    value={newFeeType}
                    onChange={(e) => setNewFeeType(e.target.value as any)}
                    className="w-full text-xs border border-gray-200 px-3 py-2.5 bg-gray-50 rounded-xl focus:bg-white focus:outline-none focus:border-emerald-600 font-semibold"
                    required
                  >
                    <option value="monthly_fees">رسوم العضوية أو القسط الشهري</option>
                    <option value="transport_fees">أجور النقل والمواصلات</option>
                    <option value="activities_fees">رسوم المسابقات والأنشطة</option>
                    <option value="other">رسوم أخرى / عامة</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-500 mb-1.5">قيمة الرسوم الأصلية (ريال):</label>
                  <input
                    type="number"
                    min="0"
                    value={newFeeOriginalAmount}
                    onChange={(e) => setNewFeeOriginalAmount(Number(e.target.value))}
                    className="w-full text-xs border border-gray-200 px-3 py-2.5 bg-gray-50 rounded-xl focus:bg-white focus:outline-none focus:border-emerald-600 font-semibold font-mono"
                    disabled={newFeeExemption}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-500 mb-1.5">بيان الرسوم / مسمى الفاتورة:</label>
                <input
                  type="text"
                  value={newFeeTitle}
                  onChange={(e) => setNewFeeTitle(e.target.value)}
                  placeholder="مثال: قسط مسار تحفيظ القرآن الكريم - مايو 2026"
                  className="w-full text-xs border border-gray-200 px-3 py-2.5 bg-gray-50 rounded-xl focus:bg-white focus:outline-none focus:border-emerald-600 font-semibold"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-gray-500 mb-1.5">الخصم الممنوح (ريال):</label>
                  <input
                    type="number"
                    min="0"
                    max={newFeeOriginalAmount}
                    value={newFeeDiscount}
                    onChange={(e) => setNewFeeDiscount(Number(e.target.value))}
                    className="w-full text-xs border border-gray-200 px-3 py-2.5 bg-gray-50 rounded-xl focus:bg-white focus:outline-none focus:border-emerald-600 font-semibold font-mono"
                    disabled={newFeeExemption}
                    required
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-500 mb-1.5">تاريخ الاستحقاق الأخير:</label>
                  <input
                    type="date"
                    value={newFeeDueDate}
                    onChange={(e) => setNewFeeDueDate(e.target.value)}
                    className="w-full text-xs border border-gray-200 px-3 py-2.5 bg-gray-50 rounded-xl focus:bg-white focus:outline-none focus:border-emerald-600 font-semibold font-mono"
                    required
                  />
                </div>
              </div>

              {/* تحفيز الإعفاء الكامل لأسر الأيتام أو حفاظ القرآن */}
              <div className="bg-emerald-50 border border-emerald-150 rounded-xl p-3 flex items-start gap-2.5">
                <input
                  type="checkbox"
                  id="exempt-checkbox"
                  checked={newFeeExemption}
                  onChange={(e) => {
                    setNewFeeExemption(e.target.checked);
                    if (e.target.checked) {
                      setNewFeeDiscount(0);
                    }
                  }}
                  className="mt-0.5 accent-emerald-800 cursor-pointer"
                />
                <label htmlFor="exempt-checkbox" className="text-[10px] text-emerald-950 font-bold leading-relaxed cursor-pointer selection:bg-transparent">
                  منح الدارس "إعفاء مالي كامل" (لقصة تشجيعية، تكفل جمعية، أو ظروف رعاية أسر الأيتام).
                </label>
              </div>

              <div className="flex gap-2 justify-end border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setIsNewFeeModalOpen(false)}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-900 font-bold text-xs px-4 py-2.5 rounded-xl cursor-pointer transition-colors"
                >
                  إلغاء الإجراء
                </button>
                <button
                  type="submit"
                  className="bg-emerald-800 hover:bg-emerald-950 text-white font-bold text-xs px-5 py-2.5 rounded-xl cursor-pointer transition-colors flex items-center gap-1.5"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>اعتماد وإصدار المطالبة</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* مودال معاينة وطباعة سند القبض الفردي المعتمد */}
      {isReceiptModalOpen && activeReceipt && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto font-sans print:bg-white print:absolute print:inset-0 print:z-50 print:p-0 print:flex print:items-center print:justify-center">
          <div className="bg-white rounded-2xl w-full max-w-xl shadow-2xl overflow-hidden border border-slate-100 p-6 space-y-6 relative animate-in fade-in zoom-in-95 duration-200 print:shadow-none print:border-0 print:p-0">
            
            {/* قسيمة ترويسة سند القبض الرسمي (في الطباعة والشاشة) */}
            <div className="flex items-center justify-between border-b-2 border-emerald-800 pb-4" dir="rtl">
              <div className="text-right">
                <span className="text-[8px] text-emerald-800 font-bold block">المملكة العربية السعودية 🇸🇦</span>
                <span className="text-[7.5px] text-gray-500 block">الجمعية الخيرية لتحفيظ القرآن الكريم</span>
                <h2 className="text-sm font-black text-emerald-950 mt-1">{activeReceipt.centerName}</h2>
                <span className="inline-block bg-emerald-50 text-emerald-800 text-[8px] px-2 py-0.5 rounded font-black border border-emerald-150 mt-1">
                  إدارة الشؤون المالية والتحصيل
                </span>
              </div>
              
              <div className="text-center shrink-0 px-2">
                <div className="font-bold text-xs text-slate-800 border-2 border-emerald-800 px-3 py-1.5 rounded-xl bg-emerald-50/50">
                  سَنَدُ قَبْضٍ مَالِيّ
                </div>
                <div className="text-[9px] text-emerald-900 font-extrabold font-mono mt-1.5">
                  رقم: <span className="text-gray-900 font-black">{activeReceipt.receiptNo}</span>
                </div>
              </div>
              
              <div className="text-left text-[9px] text-gray-500 space-y-0.5 font-medium">
                <div>التاريخ: <span className="font-mono text-gray-900 font-bold">{activeReceipt.date}</span></div>
                <div>وقت الإصدار: <span className="font-mono text-gray-900">{new Date().toLocaleTimeString('ar-SA')}</span></div>
                <div className="text-[8px] text-emerald-700 font-bold mt-1">حالة السند: معتمد ومقفل</div>
              </div>
            </div>

            {/* تفاصيل السند الدقيق */}
            <div className="space-y-4 text-right leading-relaxed text-xs text-gray-700 bg-slate-50/70 p-4 rounded-xl border border-dashed border-gray-200" dir="rtl">
              <p className="flex items-baseline gap-1.5">
                <span>استلمنا من الطالب / الطالبة:</span>
                <strong className="text-gray-950 border-b border-gray-300 pb-0.5 flex-1 font-black text-xs">{activeReceipt.studentName}</strong>
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <p className="flex items-baseline gap-1.5">
                  <span>مبلغاً وقدره:</span>
                  <strong className="text-emerald-800 font-mono border-b border-gray-300 pb-0.5 flex-1 font-black">{activeReceipt.amount} ريال سعودي</strong>
                </p>
                <p className="flex items-baseline gap-1.5">
                  <span>طريقة الدفع:</span>
                  <span className="text-indigo-900 border-b border-gray-300 pb-0.5 flex-1 font-bold">{activeReceipt.paymentMethod}</span>
                </p>
              </div>

              <p className="flex items-baseline gap-1.5">
                <span>وذلك قيمة:</span>
                <strong className="text-gray-950 border-b border-gray-300 pb-0.5 flex-1 font-bold">{activeReceipt.title}</strong>
              </p>
              
              <p className="flex items-baseline gap-1.5">
                <span>رقم للتواصل:</span>
                <span className="text-gray-950 font-mono border-b border-gray-300 pb-0.5 flex-1">{activeReceipt.studentPhone}</span>
              </p>

              <div className="bg-emerald-800/10 text-emerald-950 text-[9.5px] px-3 py-2 rounded-lg font-semibold flex items-center gap-1.5 mt-2">
                <Info className="w-3.5 h-3.5 text-emerald-800" />
                <span>إن هذه المساهمات المالية تذهب مباشرةً لرعاية الحلقات وتغطية كفالات المعلمين، بارك الله في صدقاتكم ونفع بكم.</span>
              </div>
            </div>

            {/* حقل التوقيعات والاعتماد الرسمي */}
            <div className="grid grid-cols-2 gap-8 text-center text-xs pt-4 border-t border-gray-100" dir="rtl">
              <div>
                <span className="text-gray-400 block mb-6">المُستلم / أمين الصندوق الدوار</span>
                <strong className="text-gray-900 font-bold border-b border-gray-300 px-6 pb-1">أشرف الخالدي - الشؤون المالية</strong>
              </div>
              <div>
                <span className="text-gray-400 block mb-6">الختم والاعتماد الإداري للفرع</span>
                <strong className="text-gray-900 font-bold border-b border-gray-300 px-6 pb-1">إدارة شؤون الحلقات والتعليم</strong>
              </div>
            </div>

            {/* أزرار الإجراء والطباعة */}
            <div className="flex gap-2 justify-end pt-4 border-t border-gray-100 print:hidden">
              <button
                type="button"
                onClick={() => {
                  setIsReceiptModalOpen(false);
                  setActiveReceipt(null);
                }}
                className="bg-gray-100 hover:bg-gray-200 text-gray-900 font-bold text-xs px-4 py-2.5 rounded-xl cursor-pointer transition-colors"
              >
                إغلاق المعاينة
              </button>
              <button
                type="button"
                onClick={() => {
                  window.print();
                }}
                className="bg-emerald-800 hover:bg-emerald-950 text-white font-bold text-xs px-5 py-2.5 rounded-xl cursor-pointer transition-colors flex items-center gap-1.5"
              >
                <Printer className="w-4 h-4" />
                <span>طباعة السند المالي</span>
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
