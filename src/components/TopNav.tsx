import React from 'react';
import { User } from 'firebase/auth';
import { 
  Sun, 
  Moon, 
  Maximize, 
  Minimize, 
  Sliders, 
  Info, 
  Printer, 
  Star,
  Gamepad2,
  EyeOff,
  ShieldCheck,
  LogIn,
  Lock,
  Unlock,
  Clock
} from 'lucide-react';
import { UserProfile } from './UserModal';
import { RegistrationRequestDoc } from '../services/accessService';
import { playSoundEffect } from '../utils/audio';

interface TopNavProps {
  userProfile: UserProfile;
  onOpenUserModal: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  onOpenSoundSettings: () => void;
  onOpenInfoModal: () => void;
  onOpenQuiz: () => void;
  onPrint: () => void;
  onToggleNav?: () => void;
  firebaseUser: User | null;
  isAdmin: boolean;
  myRequest: RegistrationRequestDoc | null;
  pendingRequestsCount: number;
  onOpenAccessModal: () => void;
  onOpenSupervisorModal: () => void;
}

export const TopNav: React.FC<TopNavProps> = ({
  userProfile,
  onOpenUserModal,
  isDark,
  onToggleTheme,
  isFullscreen,
  onToggleFullscreen,
  onOpenSoundSettings,
  onOpenInfoModal,
  onOpenQuiz,
  onPrint,
  onToggleNav,
  firebaseUser,
  isAdmin,
  myRequest,
  pendingRequestsCount,
  onOpenAccessModal,
  onOpenSupervisorModal,
}) => {
  const isApproved = isAdmin || myRequest?.status === 'approved';
  const isPending = !isAdmin && myRequest?.status === 'pending';

  return (
    <header className="sticky top-0 z-40 w-full no-print bg-white/80 backdrop-blur-md rounded-b-[1.75rem] shadow-[0_5px_0_#c6defa] transition-colors duration-200 animate-fadeIn">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 flex items-center justify-between gap-2 sm:gap-4 flex-wrap">
        
        {/* Right side (RTL Start): User Profile + Google Access + Supervisor + Settings + Quiz */}
        <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
          
          {/* 2. User Profile / Avatar (صورة المستخدم) */}
          <button
            onClick={() => {
              playSoundEffect('click');
              onOpenUserModal();
            }}
            title="الملف الشخصي وصورة المستخدم"
            className="flex items-center gap-2 p-1 sm:px-2.5 sm:py-1 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-amber-100/60 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition group cursor-pointer"
          >
            <div className="relative">
              <img 
                src={userProfile.avatarUrl} 
                alt={userProfile.name} 
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl object-cover bg-white shadow-sm ring-1 ring-amber-400"
              />
              <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-emerald-500 border-2 border-white dark:border-slate-800 rounded-full"></span>
            </div>
            <div className="hidden md:flex flex-col text-right">
              <span className="text-xs font-bold truncate max-w-[90px] text-slate-700 dark:text-slate-200">
                {userProfile.name}
              </span>
              <div className="star-pill text-[11px] self-start">
                <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-600" />
                <span>{userProfile.starsCount}</span>
              </div>
            </div>
          </button>

          {/* Google Sign-In / Account Activation Button */}
          <button
            onClick={() => {
              playSoundEffect('click');
              onOpenAccessModal();
            }}
            title="تسجيل الدخول بحساب جوجل وتفعيل الحروف"
            className={`p-2 sm:px-3 sm:py-1.5 rounded-2xl border font-bold text-xs flex items-center gap-1.5 transition cursor-pointer ${
              isApproved
                ? 'bg-emerald-50 hover:bg-emerald-100 border-emerald-200 text-emerald-700'
                : isPending
                ? 'bg-amber-50 hover:bg-amber-100 border-amber-300 text-amber-800'
                : firebaseUser
                ? 'bg-rose-50 hover:bg-rose-100 border-rose-200 text-rose-700'
                : 'bg-sky-50 hover:bg-sky-100 border-sky-200 text-sky-700'
            }`}
          >
            {!firebaseUser ? (
              <>
                <LogIn className="w-4 h-4" />
                <span className="hidden sm:inline">دخول جوجل</span>
              </>
            ) : isApproved ? (
              <>
                <Unlock className="w-4 h-4" />
                <span className="hidden sm:inline">{isAdmin ? 'حساب المشرف' : 'حساب مفعل'}</span>
              </>
            ) : isPending ? (
              <>
                <Clock className="w-4 h-4" />
                <span className="hidden sm:inline">قيد المراجعة</span>
              </>
            ) : (
              <>
                <Lock className="w-4 h-4" />
                <span className="hidden sm:inline">تفعيل الحساب</span>
              </>
            )}
          </button>

          {/* Supervisor Dashboard Button (only visible for learnwithbrotes@gmail.com) */}
          {isAdmin && (
            <button
              onClick={() => {
                playSoundEffect('click');
                onOpenSupervisorModal();
              }}
              title="لوحة المشرف: قبول أو رفض الطلبات وإرسال الرموز السرية"
              className="relative p-2 sm:px-3 sm:py-1.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              <span className="hidden sm:inline">لوحة المشرف</span>
              {pendingRequestsCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black leading-tight">
                  {pendingRequestsCount}
                </span>
              )}
            </button>
          )}

          {/* 6. Settings (الإعدادات: الصوت والخط) */}
          <button
            onClick={() => {
              playSoundEffect('click');
              onOpenSoundSettings();
            }}
            title="الإعدادات (الصوت والخط)"
            className="p-2 sm:px-3 sm:py-1.5 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 hover:bg-indigo-100 dark:hover:bg-indigo-900/40 border border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 font-bold text-xs flex items-center gap-1.5 transition cursor-pointer"
          >
            <Sliders className="w-4 h-4" />
            <span className="hidden sm:inline">الإعدادات</span>
          </button>

          {/* Quiz Challenge Button */}
          <button
            onClick={() => {
              playSoundEffect('click');
              onOpenQuiz();
            }}
            title="تحدي القارئ الذكي"
            className="p-2 sm:px-3 sm:py-1.5 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm shadow-amber-500/20 transition active:scale-95 cursor-pointer"
          >
            <Gamepad2 className="w-4 h-4" />
            <span className="hidden sm:inline">تحدي</span>
          </button>
        </div>

        {/* Left side: Day/Night + Fullscreen + Info + Print + Hide/Show Toggle */}
        <div className="flex items-center gap-1 sm:gap-1.5">
          {/* 3. Day / Night mode (وضع الليل والنهار) */}
          <button
            onClick={() => {
              playSoundEffect('click');
              onToggleTheme();
            }}
            title={isDark ? 'التبديل إلى الوضع النهاري' : 'التبديل إلى الوضع الليلي'}
            className="p-2 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-amber-100/60 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 transition cursor-pointer"
          >
            {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
          </button>

          {/* 4. Fullscreen (تكبير الشاشة) */}
          <button
            onClick={() => {
              playSoundEffect('click');
              onToggleFullscreen();
            }}
            title={isFullscreen ? 'تصغير الشاشة' : 'تكبير الشاشة لملء العرض'}
            className="p-2 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-amber-100/60 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 transition cursor-pointer"
          >
            {isFullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
          </button>

          {/* Print button */}
          <button
            onClick={() => {
              playSoundEffect('click');
              onPrint();
            }}
            title="طباعة بطاقة الحرف كلوحة عمل"
            className="p-2 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-amber-100/60 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 transition hidden sm:block cursor-pointer"
          >
            <Printer className="w-4 h-4" />
          </button>

          {/* 7. App Info (معلومات التطبيق) */}
          <button
            onClick={() => {
              playSoundEffect('click');
              onOpenInfoModal();
            }}
            title="معلومات التطبيق ودليل المعلم"
            className="p-2 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-amber-100/60 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 transition cursor-pointer"
          >
            <Info className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          </button>

          {/* Toggle Hide Topbar Button */}
          {onToggleNav && (
            <button
              onClick={() => {
                playSoundEffect('click');
                onToggleNav();
              }}
              title="إخفاء شريط الأدوات والمعلومات"
              className="p-2 sm:px-3 sm:py-1.5 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-amber-100/60 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 transition flex items-center gap-1.5 cursor-pointer"
            >
              <EyeOff className="w-4 h-4 text-slate-500" />
              <span className="text-xs font-bold hidden xl:inline">إخفاء الشريط</span>
            </button>
          )}
        </div>

      </div>
    </header>
  );
};
