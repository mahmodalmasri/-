/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { User, FeatureConfig, Circle } from './db/schema';
import { db } from './db/engine';

// استيراد كافة المكونات المبدعة المصممة سابقاً
import RoleSelector from './components/RoleSelector';
import DatabaseSchemaViewer from './components/DatabaseSchemaViewer';
import FeatureControl from './components/FeatureControl';
import StudentJourney from './components/StudentJourney';
import RecitationScribe from './components/RecitationScribe';
import SupervisorBoard from './components/SupervisorBoard';
import AdminDashboard from './components/AdminDashboard';
import GeminiCompanion from './components/GeminiCompanion';

import { 
  Sparkles, 
  Settings, 
  BookOpen, 
  Users, 
  TrendingUp, 
  Database, 
  Bot, 
  Activity, 
  Layout, 
  CheckSquare, 
  LogOut,
  Moon,
  Sun
} from 'lucide-react';

export default function App() {
  // 1. الإحالات والحالة العامة للمنصة
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [features, setFeatures] = useState<FeatureConfig[]>([]);
  const [refreshTrigger, setRefreshTrigger] = useState<number>(0);
  
  // لسان التبويب النشط حسب الدور لتنظيم الشاشات
  const [activeTab, setActiveTab] = useState<string>('');

  // إشارة لتحديث البيانات المحلية المعروضة باللوحات عند حدوث CRUD
  const handleDataRefreshSignal = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  // تحميل البيانات الأولية أو المنقحة من LocalStorage
  useEffect(() => {
    // جلب الميزات النشطة
    setFeatures(db.getFeatures());

    // جلب محاكاة المستخدم الحالي (الافتراضي هو أول طالب بالملف)
    const activeUserId = localStorage.getItem('active_simulated_user_id');
    const users = db.getUsers();
    
    if (activeUserId) {
      const matched = users.find(u => u.id === activeUserId);
      if (matched) {
        setCurrentUser(matched);
        return;
      }
    }

    // تعيين الطالب الأول كافتراضي لتذوق لوحة "رحلتي مع القرآن"
    const defaultStudent = users.find(u => u.role === 'student');
    if (defaultStudent) {
      setCurrentUser(defaultStudent);
      localStorage.setItem('active_simulated_user_id', defaultStudent.id);
    }
  }, [refreshTrigger]);

  // تحديث التبويب الافتراضي تلقائياً عند تغيير الدور لضمان توجيه مثالي
  useEffect(() => {
    if (!currentUser) return;

    if (currentUser.role === 'student') {
      setActiveTab('student_journey');
    } else if (currentUser.role === 'teacher') {
      setActiveTab('recitation_scribe');
    } else if (currentUser.role === 'supervisor') {
      setActiveTab('supervisor_board');
    } else if (currentUser.role === 'super_admin' || currentUser.role === 'center_admin') {
      setActiveTab('admin_dashboard');
    } else {
      setActiveTab('companion_chat');
    }
  }, [currentUser]);

  // معالجة تغيير الدور وحفظ الخيار للمراجعة
  const handleRoleChanged = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem('active_simulated_user_id', user.id);
    handleDataRefreshSignal();
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 text-xs text-gray-500">
        جاري تهيئة منصة المراكز القرآنية الذكية وتحميل مراجعة البيانات...
      </div>
    );
  }

  // فحص حالة الميزات المحددة لتعطيل الموديولات عند الطلب الكلي لإداري
  const isWhatsAppEnabled = features.find(f => f.key === 'whatsapp')?.is_enabled ?? true;
  const isActivitiesEnabled = features.find(f => f.key === 'activities')?.is_enabled ?? true;
  const isFeesEnabled = features.find(f => f.key === 'fees')?.is_enabled ?? true;
  const isTransportEnabled = features.find(f => f.key === 'transport')?.is_enabled ?? true;
  const isStudentJourneyEnabled = features.find(f => f.key === 'evaluations')?.is_enabled ?? true; // رحلتي مع القرآن

  // منشئ قالب الهيدر واللوغو الإسلامي الجميل للمنصة
  return (
    <div className="min-h-screen bg-slate-100 flex flex-col justify-between font-sans selection:bg-emerald-800 selection:text-white pb-12 text-right" dir="rtl">
      
      {/* 2. شريط المحاكاة العلوي لتسهيل تجربة المقيمين والمدققين للتبديل السلس */}
      <div className="bg-emerald-950 text-white border-b border-emerald-900 sticky top-0 z-50 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col lg:flex-row items-center justify-between gap-4">
          
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-400 text-emerald-950 rounded-xl flex items-center justify-center font-black shadow-inner border border-amber-300">
              📖
            </div>
            <div>
              <span className="text-[10px] uppercase tracking-wider text-amber-300 font-bold block">منصات المملكة المتطورة</span>
              <h1 className="text-sm font-black text-white flex items-center gap-1.5 leading-none">
                منصة إدارة المراكز القرآنية الذكية
              </h1>
            </div>
          </div>

          {/* محدد الأدوار الذكي للمحاكاة */}
          <div className="flex items-center gap-3 w-full lg:w-auto overflow-x-auto lg:overflow-visible py-1 lg:py-0 custom-scroll">
            <RoleSelector 
              activeRole={currentUser.role} 
              onChangeRole={(role) => {}}
              activeUser={currentUser}
              onChangeUser={(user) => handleRoleChanged(user)}
            />
          </div>

        </div>
      </div>

      {/* 3. جسم الصفحة والمحتويات */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 w-full space-y-6">
        
        {/* الترحيب بالمستخدم وشارة دوره بالمركز */}
        <div className="bg-white rounded-2xl border border-gray-150 p-5 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4 text-xs font-semibold">
            <img 
              src={currentUser.avatar} 
              alt={currentUser.name} 
              className="w-14 h-14 rounded-full border-4 border-emerald-50 object-cover shadow-sm"
              onError={(e) => {
                // تلافي مشاكل تحميل الصور المرفقة
                (e.target as HTMLImageElement).src = `https://api.dicebear.com/7.x/adventurer/svg?seed=${currentUser.name}`;
              }}
            />
            
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-black text-gray-900">{currentUser.name}</span>
                
                {/* وسم مكرر الدور الملون الفخم */}
                {currentUser.role === 'super_admin' && (
                  <span className="bg-rose-100 text-rose-800 text-[10px] px-2.5 py-1 rounded-md font-bold">👑 الإدارة العليا للمراكز</span>
                )}
                {currentUser.role === 'center_admin' && (
                  <span className="bg-amber-100 text-amber-900 text-[10px] px-2.5 py-1 rounded-md font-bold">💼 مدير الفرع المعتمد</span>
                )}
                {currentUser.role === 'supervisor' && (
                  <span className="bg-blue-100 text-blue-800 text-[10px] px-2.5 py-1 rounded-md font-bold">👨‍✈️ المشرف التربوي والتعليمي</span>
                )}
                {currentUser.role === 'teacher' && (
                  <span className="bg-emerald-100 text-emerald-800 text-[10px] px-2.5 py-1 rounded-md font-bold">🕌 معلم حلقة الإتقان</span>
                )}
                {currentUser.role === 'parent' && (
                  <span className="bg-teal-150 text-emerald-950 text-[10px] px-2.5 py-1 rounded-md font-bold">🤝 ولي الأمر العائلي</span>
                )}
                {currentUser.role === 'student' && (
                  <span className="bg-purple-100 text-purple-800 text-[10px] px-2.5 py-1 rounded-md font-bold">🎓 طالب تحفيظ متميز</span>
                )}
              </div>

              <p className="text-[11px] text-gray-500 mt-1">
                المركز الحالي المنتسب له: <span className="text-emerald-950 font-bold">{currentUser.center_id === 'c1' ? 'مركز الفاتح لتعليم القرآن الكريم ┃ فرع الرياض' : 'جمعية الهمم والوقار المتقدمة للقرآن الكريم ┃ فرع جدة'}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-xs text-gray-500 font-medium">ساعات المراجعة النشطة: <strong className="text-gray-900">42 ساعة</strong></span>
            <span className="bg-amber-50 rounded-xl px-3 py-1.5 border border-amber-200 text-xs font-bold text-amber-900">
              ✨ نقاط الحافز: <strong className="font-mono text-sm leading-none">{currentUser.points || 0}</strong>
            </span>
          </div>
        </div>

        {/* 4. نظام ألسنة التبويب الديناميكية حسب رتبة والصلاحية للمحاكاة الاستثنائية */}
        <div className="flex items-center gap-1.5 border-b border-gray-200 overflow-x-auto pb-1.5 custom-scroll text-xs">
          
          {/* تبويبات الإدارة والأدمن */}
          {(currentUser.role === 'super_admin' || currentUser.role === 'center_admin') && (
            <>
              <button
                id="tab-admin-dashboard"
                onClick={() => setActiveTab('admin_dashboard')}
                className={`py-2.5 px-4 font-bold rounded-xl whitespace-nowrap cursor-pointer transition-colors ${
                  activeTab === 'admin_dashboard' 
                    ? 'bg-emerald-800 text-white shadow-sm' 
                    : 'text-gray-500 hover:text-gray-900 bg-white border border-gray-150'
                }`}
              >
                📊 لوحة الأداء والمقارنة (التقارير)
              </button>

              <button
                id="tab-feature-control"
                onClick={() => setActiveTab('feature_control')}
                className={`py-2.5 px-4 font-bold rounded-xl whitespace-nowrap cursor-pointer transition-colors ${
                  activeTab === 'feature_control' 
                    ? 'bg-emerald-800 text-white shadow-sm' 
                    : 'text-gray-500 hover:text-gray-900 bg-white border border-gray-150'
                }`}
              >
                ⚙️ مركز التحكم بالميزات
              </button>
            </>
          )}

          {/* تبويبات المشرف المهنية */}
          {currentUser.role === 'supervisor' && (
            <button
              id="tab-supervisor-board"
              onClick={() => setActiveTab('supervisor_board')}
              className={`py-2.5 px-4 font-bold rounded-xl whitespace-nowrap cursor-pointer transition-colors ${
                activeTab === 'supervisor_board' 
                  ? 'bg-emerald-800 text-white shadow-sm' 
                  : 'text-gray-500 hover:text-gray-900 bg-white border border-gray-150'
              }`}
            >
              📋 طلبات التسجيل والمبادرات المقترحة
            </button>
          )}

          {/* تبويبات المعلم ورصد اللحون */}
          {currentUser.role === 'teacher' && (
            <button
              id="tab-recitation-scribe"
              onClick={() => setActiveTab('recitation_scribe')}
              className={`py-2.5 px-4 font-bold rounded-xl whitespace-nowrap cursor-pointer transition-colors ${
                activeTab === 'recitation_scribe' 
                  ? 'bg-emerald-800 text-white shadow-sm' 
                  : 'text-gray-500 hover:text-gray-900 bg-white border border-gray-150'
              }`}
            >
              🎤 كشف رصد تسميع الحلقات
            </button>
          )}

          {/* تبويبات الطالب ورحلته الإيمانية */}
          {(currentUser.role === 'student' || currentUser.role === 'parent') && (
            <button
              id="tab-student-journey"
              onClick={() => setActiveTab('student_journey')}
              className={`py-2.5 px-4 font-bold rounded-xl whitespace-nowrap cursor-pointer transition-colors ${
                activeTab === 'student_journey' 
                  ? 'bg-emerald-800 text-white shadow-sm' 
                  : 'text-gray-500 hover:text-gray-900 bg-white border border-gray-150'
              }`}
            >
              🕌 رحلتي مع القرآن (المتابعة)
            </button>
          )}

          {/* تبويب المساعد الذكي للجميع */}
          <button
            id="tab-companion-chat"
            onClick={() => setActiveTab('companion_chat')}
            className={`py-2.5 px-4 font-bold rounded-xl whitespace-nowrap cursor-pointer transition-colors flex items-center gap-1.5 ${
              activeTab === 'companion_chat' 
                ? 'bg-purple-700 text-white shadow-sm' 
                : 'text-purple-700 hover:text-purple-900 bg-purple-50 border border-purple-100'
            }`}
          >
            <Bot className="w-4 h-4" />
            المساعد القرآني الذكي (Gemini)
          </button>

          {/* تبويب وثيقة ومخطط الداتابيز للجميع كمتطلب رئيس */}
          <button
            id="tab-db-viewer"
            onClick={() => setActiveTab('db_viewer')}
            className={`py-2.5 px-4 font-bold rounded-xl whitespace-nowrap cursor-pointer transition-colors ${
              activeTab === 'db_viewer' 
                ? 'bg-emerald-800 text-white shadow-sm' 
                : 'text-gray-500 hover:text-gray-900 bg-white border border-gray-150'
            }`}
          >
            🗂️ هيكل وقاعدة البيانات (ER & RBAC)
          </button>

        </div>

        {/* 5. عرض ولحاق الشاشات بالتفاعل المتبادل */}
        <div className="transition-all duration-300">
          
          {/* لوحة الأداء والمقارنة للمدراء */}
          {activeTab === 'admin_dashboard' && (
            <AdminDashboard 
              adminUser={currentUser} 
              onRefreshDataSignal={handleDataRefreshSignal}
              isFeesFeatureEnabled={isFeesEnabled}
              isTransportFeatureEnabled={isTransportEnabled}
            />
          )}

          {/* لوحة تحكم المميزات الذكية */}
          {activeTab === 'feature_control' && (
            <FeatureControl 
              features={features} 
              userRole={currentUser.role} 
              operatorUser={{
                id: currentUser.id,
                name: currentUser.name,
                role: currentUser.role,
                centerId: currentUser.center_id
              }}
              onUpdateFeaturesSignal={handleDataRefreshSignal}
            />
          )}

          {/* لوحة المعلم ورصد التسميع */}
          {activeTab === 'recitation_scribe' && (
            <RecitationScribe 
              teacherUser={currentUser} 
              onRefreshDataSignal={handleDataRefreshSignal}
              isWhatsAppFeatureEnabled={isWhatsAppEnabled}
            />
          )}

          {/* لوحة المشرف التربوي وقبول الطلاب */}
          {activeTab === 'supervisor_board' && (
            <SupervisorBoard 
              supervisorUser={currentUser} 
              onRefreshDataSignal={handleDataRefreshSignal}
              isActivitiesFeatureEnabled={isActivitiesEnabled}
            />
          )}

          {/* لوحة الطالب (رحلتي مع القرآن) */}
          {activeTab === 'student_journey' && (
            <StudentJourney 
              student={currentUser} 
              onRefreshDataSignal={handleDataRefreshSignal}
              isAiEnabled={features.find(f => f.key === 'ai')?.is_enabled ?? true}
            />
          )}

          {/* المساعد الديجيتال الذكي */}
          {activeTab === 'companion_chat' && (
            <GeminiCompanion currentUser={currentUser} />
          )}

          {/* شاشة هيكل الداتابيز والـ ER والبرمشنز المدمجة */}
          {activeTab === 'db_viewer' && (
            <DatabaseSchemaViewer onRefreshDataSignal={handleDataRefreshSignal} />
          )}

        </div>

      </main>

      {/* الود الأخير والفوتر الراقي */}
      <footer className="mt-12 text-center text-xs text-gray-400 border-t border-gray-200 pt-6">
        <p>جميع الحقوق محفوظة © ٢٠٢٦ ┃ منصة إدارة المراكز القرآنية الذكية الفخمة</p>
        <p className="mt-1 text-[10px] text-gray-300 font-mono">
          بنيت بحصافة كاملة وأمان فائق في المملكة العربية السعودية 🇸🇦
        </p>
      </footer>

    </div>
  );
}
