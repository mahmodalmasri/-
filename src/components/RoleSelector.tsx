/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { User, UserRole } from '../db/schema';
import { db } from '../db/engine';
import { Shield, Sparkles, UserCheck, RefreshCw, Layers, Layout, AlertCircle } from 'lucide-react';

interface RoleSelectorProps {
  activeRole: UserRole;
  onChangeRole: (role: UserRole) => void;
  activeUser: User;
  onChangeUser: (user: User) => void;
}

export default function RoleSelector({ activeRole, onChangeRole, activeUser, onChangeUser }: RoleSelectorProps) {
  const allUsers = db.getUsers();
  
  // تجميع المستخدمين حسب رتبهم للتسهيل
  const roleLabels: Record<UserRole, { label: string; bg: string; border: string; text: string; desc: string }> = {
    super_admin: { 
      label: 'الإدارة العليا للمراكز', 
      bg: 'bg-amber-500/10', 
      border: 'border-amber-500/30', 
      text: 'text-amber-500',
      desc: 'صلاحيات مطلقة لإضافة المراكز وتفعيل/تعطيل الميزات ومقارنة أداء الفروع بالكامل.'
    },
    center_admin: { 
      label: 'مدير المركز', 
      bg: 'bg-emerald-500/10', 
      border: 'border-emerald-500/30', 
      text: 'text-emerald-500',
      desc: 'إدارة المركز المخصص بالكامل: الطلاب، المعلمين، الحواجز المالية، وسندات الصرف والمواصلات.'
    },
    supervisor: { 
      label: 'المشرف التربوي', 
      bg: 'bg-teal-500/10', 
      border: 'border-teal-500/30', 
      text: 'text-teal-500',
      desc: 'قبول وتوزيع الطلاب الجدد، اقتراح الأنشطة والرحلات، وإطلاق برامج حفظ مكثفة.'
    },
    teacher: { 
      label: 'معلم الحلقة', 
      bg: 'bg-sky-500/10', 
      border: 'border-sky-500/30', 
      text: 'text-sky-500',
      desc: 'رصد الحضور اليومي، وتسجيل التسميع مع رصد الأخطاء وصناعة تقارير واتساب الفورية.'
    },
    parent: { 
      label: 'ولي الأمر المتابع', 
      bg: 'bg-purple-500/10', 
      border: 'border-purple-500/30', 
      text: 'text-purple-500',
      desc: 'مراجعة أداء الأبناء الإنجازي اليومي، سندات الدفع والاستحقاق، ومراسلة المعلم لتربية حسنة.'
    },
    student: { 
      label: 'الطالب (رحلتي مع القرآن)', 
      bg: 'bg-blue-500/10', 
      border: 'border-blue-500/30', 
      text: 'text-blue-500',
      desc: 'متابعة خطة الحفظ اليومية، شريط تقدم المراجعة والختام المتوقع، وتجميع الأوسمة والنقاط التشجيعية.'
    }
  };

  const currentInfo = roleLabels[activeRole];

  // فلترة واختيار الحساب الممثل لهذه الصلاحية في الداتا تجريبياً
  const handleRoleChangeInternal = (role: UserRole) => {
    onChangeRole(role);
    const matchedUsers = allUsers.filter(u => u.role === role && u.status === 'active');
    if (matchedUsers.length > 0) {
      onChangeUser(matchedUsers[0]);
    } else {
      // مستخدم افتراضي احتياطي
      const fallbackUser: User = {
        id: 'u-temp-' + role,
        username: 'temp_' + role,
        name: role === 'super_admin' ? 'المهندس أحمد صالح ربيع' : 'مستخدم تجريبي',
        email: `${role}@example.com`,
        role,
        center_id: 'c1',
        phone: '+9660000000',
        parent_id: null,
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100',
        points: 0,
        badges: [],
        transport_route_id: null,
        qr_code: 'QR_TEMP',
        status: 'active',
        created_at: new Date().toISOString()
      };
      onChangeUser(fallbackUser);
    }
  };

  return (
    <div className="bg-emerald-950 text-white rounded-2xl border border-emerald-800 p-5 shadow-xl mb-6 font-sans">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Layers className="w-5 h-5 text-amber-400" />
            <h2 className="text-lg font-semibold tracking-tight">محاكي الهوية والأدوار بالنظام الذكي</h2>
            <span className="bg-emerald-800 text-emerald-300 text-xs px-2.5 py-0.5 rounded-full font-medium">سياق تفاعلي</span>
          </div>
          <p className="text-sm text-emerald-200/80 leading-relaxed max-w-2xl">
            تتيح لك المنصة التبديل الفوري بين صلاحيات النظام المختلفة لاستعراض آليات العمل وتأثير إيقاف أو تنشيط المزايا.
          </p>
        </div>

        {/* أزرار اختيار الأدوار الـ 6 */}
        <div className="flex flex-wrap gap-2 justify-start md:justify-end">
          {Object.entries(roleLabels).map(([role, cfg]) => {
            const isActive = activeRole === role;
            return (
              <button
                key={role}
                id={`role-btn-${role}`}
                onClick={() => handleRoleChangeInternal(role as UserRole)}
                className={`px-3 py-2 text-xs font-semibold rounded-lg transition-all duration-200 border cursor-pointer hover:shadow-md ${
                  isActive
                    ? 'bg-amber-400 text-emerald-950 border-amber-300 font-bold'
                    : 'bg-emerald-900/60 hover:bg-emerald-900 text-emerald-200 border-emerald-800'
                }`}
              >
                {role === 'super_admin' && '👑 '}
                {role === 'center_admin' && '🕌 '}
                {role === 'supervisor' && '💡 '}
                {role === 'teacher' && '📖 '}
                {role === 'parent' && '👥 '}
                {role === 'student' && '✨ '}
                {role === 'student' ? 'رحلتي مع القرآن (طالب)' : cfg.label.split(' ')[0] + ' ' + (cfg.label.split(' ')[1] || '')}
              </button>
            );
          })}
        </div>
      </div>

      {/* تفاصيل الهوية النشطة الحالية */}
      <div className="mt-4 pt-4 border-t border-emerald-800/80 flex flex-col md:flex-row items-start md:items-center gap-4 justify-between bg-emerald-900/40 p-3 rounded-xl">
        <div className="flex items-center gap-3">
          <img
            src={activeUser.avatar}
            alt={activeUser.name}
            className="w-12 h-12 rounded-full border-2 border-amber-400 object-cover"
          />
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-bold text-sm text-amber-300">{activeUser.name}</span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border uppercase tracking-widest ${currentInfo.bg} ${currentInfo.border} ${currentInfo.text}`}>
                {currentInfo.label}
              </span>
            </div>
            <p className="text-xs text-emerald-200/70 mt-1 max-w-xl">
              <strong className="text-emerald-300">نطاق الصلاحية حالياً: </strong>
              {currentInfo.desc}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs bg-emerald-950/80 px-3 py-2 rounded-lg border border-emerald-800/60 self-stretch md:self-auto text-center justify-center">
          <UserCheck className="w-4 h-4 text-emerald-400" />
          <span>
            المعرف النشط للـ API: <code className="text-amber-300 select-all font-mono">{activeUser.id}</code>
          </span>
        </div>
      </div>
    </div>
  );
}
