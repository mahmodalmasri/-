/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { FeatureConfig, UserRole } from '../db/schema';
import { db } from '../db/engine';
import { 
  Settings, 
  ToggleLeft, 
  ToggleRight, 
  CheckCircle, 
  DollarSign, 
  Bus, 
  Trophy, 
  Bell, 
  MessageSquare, 
  Cpu, 
  Award, 
  Calendar, 
  Sparkles, 
  QrCode, 
  Video, 
  Activity as ActivityIcon,
  ShieldAlert,
  HelpCircle
} from 'lucide-react';

interface FeatureControlProps {
  features: FeatureConfig[];
  userRole: UserRole;
  operatorUser: { id: string; name: string; role: string; centerId: string | null };
  onUpdateFeaturesSignal: () => void;
}

export default function FeatureControl({ features, userRole, operatorUser, onUpdateFeaturesSignal }: FeatureControlProps) {
  const isManagement = userRole === 'super_admin' || userRole === 'center_admin';

  const handleToggle = (key: string, currentStatus: boolean) => {
    if (!isManagement) return;
    db.updateFeature(key, !currentStatus, operatorUser);
    onUpdateFeaturesSignal();
  };

  // أيقونات توضيحية لكل ميزة تسهيلاً للعرض الجمالي
  const getFeatureIcon = (key: string) => {
    switch (key) {
      case 'fees': return <DollarSign className="w-5 h-5" />;
      case 'transport': return <Bus className="w-5 h-5" />;
      case 'contests': return <Trophy className="w-5 h-5" />;
      case 'notifications': return <Bell className="w-5 h-5" />;
      case 'whatsapp': return <MessageSquare className="w-5 h-5 text-emerald-500" />;
      case 'ai': return <Cpu className="w-5 h-5 text-amber-500" />;
      case 'certificates': return <Award className="w-5 h-5 text-indigo-500" />;
      case 'honor-board': return <Sparkles className="w-5 h-5 text-yellow-500" />;
      case 'activities': return <Calendar className="w-5 h-5 text-sky-500" />;
      case 'chats': return <MessageSquare className="w-5 h-5 text-purple-500" />;
      case 'evaluations': return <ActivityIcon className="w-5 h-5 text-red-500" />;
      case 'qr': return <QrCode className="w-5 h-5 text-blue-500" />;
      case 'online-classes': return <Video className="w-5 h-5 text-pink-500" />;
      default: return <Settings className="w-5 h-5" />;
    }
  };

  const categoriesLabels: Record<FeatureConfig['category'], { label: string; text: string; bg: string }> = {
    financial: { label: 'الخدمات المالية والمحاسبية', text: 'text-red-700', bg: 'bg-red-50' },
    operational: { label: 'الشؤون اللوجستية والتشغيلية', text: 'text-blue-700', bg: 'bg-blue-50' },
    educational: { label: 'البرامج والمسار التربوي', text: 'text-indigo-700', bg: 'bg-indigo-50' },
    technical: { label: 'الموديولات التقنية وبوابات الربط', text: 'text-teal-700', bg: 'bg-teal-50' }
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-150 p-6 shadow-sm mb-6 font-sans">
      
      {/* هيدر اللوحة */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-gray-100 pb-5 mb-5 gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <span className="p-2 bg-emerald-100 text-emerald-800 rounded-xl">
              <Settings className="w-5 h-5" />
            </span>
            مركز التحكم بالميزات والخصائص الذكية
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            صك حصري للإدارة العليا ومدير الفرع لتعديل معايير تفعيل أو إيقاف الخدمات داخل المركز بنقرة واحدة.
          </p>
        </div>

        {!isManagement && (
          <div className="flex items-center gap-2 text-red-700 bg-red-50 px-3 py-2 rounded-xl text-xs border border-red-100">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>عرض فقط (مخصص للإداريين فقط للتعديل والتبديل)</span>
          </div>
        )}
      </div>

      {/* تنبيه منطقي ذكي حول الصلاحيات لولي الأمر/الطالب */}
      <div className="mb-6 p-4 bg-gray-50 border border-gray-200 rounded-xl flex gap-3 text-xs text-gray-600">
        <HelpCircle className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
        <div>
          <span className="font-bold text-emerald-950 block mb-0.5">ملاحظة أمنية هامة (Feature Visibility Logic):</span>
          إذا تم إبطال تفعيل أي ميزة من القائمة أدناه، ستختفي الميزة كلياً من القوائم الجانبية والمهات للطلاب والمعلمين والأهالي، وستبقى ظاهرة للإداري فقط رمادياً مع لافتة تشير بأنها معطلة حتى يستطيع إعادتها للخدمة مستقبلاً.
        </div>
      </div>

      {/* شبكة توزيع الخصائص */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {features.map((feature) => {
          const cat = categoriesLabels[feature.category];
          return (
            <div 
              key={feature.id}
              className={`border rounded-xl p-4 transition-all duration-200 flex flex-col justify-between ${
                feature.is_enabled 
                  ? 'bg-white border-emerald-200 shadow-sm hover:border-emerald-500' 
                  : 'bg-slate-50 border-gray-200 opacity-80'
              }`}
            >
              <div>
                {/* الفئة والمسمى */}
                <div className="flex items-center justify-between mb-3 text-xs">
                  <span className={`px-2 py-0.5 rounded-full font-bold ${cat.bg} ${cat.text}`}>
                    {cat.label}
                  </span>
                  
                  {/* شارات الحالة */}
                  {feature.is_enabled ? (
                    <span className="text-emerald-600 font-bold flex items-center gap-0.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                      مفعّل
                    </span>
                  ) : (
                    <span className="text-gray-400 font-bold">معطل</span>
                  )}
                </div>

                {/* عنوان الميزة وشرحها */}
                <div className="flex items-start gap-2.5 mb-3">
                  <div className={`p-2 rounded-lg shrink-0 ${feature.is_enabled ? 'bg-emerald-50 text-emerald-800' : 'bg-gray-100 text-gray-400'}`}>
                    {getFeatureIcon(feature.key)}
                  </div>
                  <div>
                    <h3 className="font-bold text-xs text-gray-900 leading-tight">
                      {feature.label}
                    </h3>
                    <p className="text-[11px] text-gray-500 mt-1.5 leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                </div>
              </div>

              {/* زر التبديل (متاح للإدارة فقط) */}
              <div className="border-t border-gray-100 pt-3 mt-4 flex justify-between items-center text-xs">
                <span className="text-gray-400 font-mono text-[10px]">
                  مفتاح: {feature.key}
                </span>

                <button
                  id={`feature-toggle-${feature.key}`}
                  disabled={!isManagement}
                  onClick={() => handleToggle(feature.key, feature.is_enabled)}
                  className={`flex items-center gap-1 cursor-pointer font-bold focus:outline-none ${
                    isManagement 
                      ? 'text-emerald-800 hover:text-emerald-950' 
                      : 'text-gray-400 cursor-not-allowed'
                  }`}
                >
                  {feature.is_enabled ? (
                    <ToggleRight className="w-9 h-9 text-emerald-600" />
                  ) : (
                    <ToggleLeft className="w-9 h-9 text-gray-400" />
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
}
