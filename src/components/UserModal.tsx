import React, { useState, useRef } from 'react';
import {
  User,
  Star,
  X,
  Check,
  Sparkles,
  UserPlus,
  Pencil,
  Trash2,
  Upload,
  Search,
  ArrowRight,
  Users,
  RotateCcw,
} from 'lucide-react';
import { playSoundEffect } from '../utils/audio';

export interface UserProfile {
  id: string;
  name: string;
  level?: string;
  notes?: string;
  role: 'student_boy' | 'student_girl' | 'teacher' | 'custom';
  avatarUrl: string;
  starsCount: number;
}

interface UserModalProps {
  isOpen: boolean;
  onClose: () => void;
  learners: UserProfile[];
  activeLearnerId: string;
  onSelectLearner: (id: string) => void;
  onAddLearner: (learner: Omit<UserProfile, 'id'>) => void;
  onUpdateLearner: (learner: UserProfile) => void;
  onDeleteLearner: (id: string) => void;
  isDark: boolean;
}

const PRESET_AVATARS = [
  {
    role: 'student_boy' as const,
    label: 'متعلم بطل',
    url: 'https://api.dicebear.com/7.x/bottts/svg?seed=AhmadHero&backgroundColor=b6e3f4',
    bg: 'bg-blue-50',
  },
  {
    role: 'student_girl' as const,
    label: 'متعلمة متميزة',
    url: 'https://api.dicebear.com/7.x/bottts/svg?seed=FatimaStar&backgroundColor=ffd5dc',
    bg: 'bg-pink-50',
  },
  {
    role: 'teacher' as const,
    label: 'المعلم المبدع',
    url: 'https://api.dicebear.com/7.x/bottts/svg?seed=TeacherArabic&backgroundColor=c0aede',
    bg: 'bg-purple-50',
  },
  {
    role: 'custom' as const,
    label: 'النجم الصغير',
    url: 'https://api.dicebear.com/7.x/bottts/svg?seed=LittleChamp&backgroundColor=ffdfbf',
    bg: 'bg-amber-50',
  },
];

// Compress uploaded profile photo cleanly so many learners fit safely in localStorage
function compressAvatarImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 180;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable'));
          return;
        }
        // Center-crop square from original image
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, size, size);
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = () => reject(new Error('Invalid image file'));
      img.src = reader.result as string;
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

export const UserModal: React.FC<UserModalProps> = ({
  isOpen,
  onClose,
  learners,
  activeLearnerId,
  onSelectLearner,
  onAddLearner,
  onUpdateLearner,
  onDeleteLearner,
  isDark,
}) => {
  const [mode, setMode] = useState<'list' | 'form'>('list');
  const [editingLearnerId, setEditingLearnerId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [level, setLevel] = useState('');
  const [notes, setNotes] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState(PRESET_AVATARS[0].url);
  const [selectedRole, setSelectedRole] = useState<UserProfile['role']>('student_boy');
  const [starsCount, setStarsCount] = useState(0);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!isOpen) return null;

  const activeLearner = learners.find((l) => l.id === activeLearnerId) || learners[0];

  const filteredLearners = learners.filter((learner) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      learner.name.toLowerCase().includes(q) ||
      (learner.level || '').toLowerCase().includes(q) ||
      (learner.notes || '').toLowerCase().includes(q)
    );
  });

  const openAddForm = () => {
    playSoundEffect('click');
    setEditingLearnerId(null);
    setName('');
    setLevel('');
    setNotes('');
    setSelectedAvatar(PRESET_AVATARS[0].url);
    setSelectedRole('student_boy');
    setStarsCount(0);
    setErrorMsg(null);
    setConfirmDeleteId(null);
    setMode('form');
  };

  const openEditForm = (learner: UserProfile) => {
    playSoundEffect('click');
    setEditingLearnerId(learner.id);
    setName(learner.name);
    setLevel(learner.level || '');
    setNotes(learner.notes || '');
    setSelectedAvatar(learner.avatarUrl);
    setSelectedRole(learner.role);
    setStarsCount(learner.starsCount);
    setErrorMsg(null);
    setConfirmDeleteId(null);
    setMode('form');
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressAvatarImage(file);
      setSelectedAvatar(compressed);
      setSelectedRole('custom');
      setErrorMsg(null);
      playSoundEffect('chime');
    } catch {
      setErrorMsg('تعذّر قراءة الصورة المختارة، يرجى اختيار صورة أخرى صالحة.');
    } finally {
      e.target.value = '';
    }
  };

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) {
      setErrorMsg('المرجو إدخال اسم المتعلم أولاً.');
      return;
    }

    playSoundEffect('success');

    if (editingLearnerId) {
      onUpdateLearner({
        id: editingLearnerId,
        name: cleanName,
        level: level.trim(),
        notes: notes.trim(),
        role: selectedRole,
        avatarUrl: selectedAvatar,
        starsCount,
      });
    } else {
      onAddLearner({
        name: cleanName,
        level: level.trim(),
        notes: notes.trim(),
        role: selectedRole,
        avatarUrl: selectedAvatar,
        starsCount: 0,
      });
    }

    setErrorMsg(null);
    setMode('list');
  };

  const handleConfirmDelete = (id: string) => {
    if (learners.length <= 1) {
      setErrorMsg('يجب الإبقاء على متعلم واحد على الأقل.');
      setConfirmDeleteId(null);
      return;
    }
    playSoundEffect('click');
    onDeleteLearner(id);
    setConfirmDeleteId(null);
    setErrorMsg(null);
  };

  const handleClose = () => {
    setMode('list');
    setConfirmDeleteId(null);
    setErrorMsg(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/50 backdrop-blur-sm animate-fadeIn">
      <div
        className={`w-full max-w-2xl max-h-[90vh] flex flex-col rounded-3xl p-5 sm:p-6 shadow-2xl transition-all border ${
          isDark
            ? 'bg-[#FCF9F2] border-amber-300 text-slate-800'
            : 'bg-white border-amber-200 text-slate-800'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3.5 border-b border-amber-200/80 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500 text-white flex items-center justify-center shadow-md">
              {mode === 'list' ? <Users className="w-5 h-5" /> : <User className="w-5 h-5" />}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg sm:text-xl font-black text-slate-800">
                  {mode === 'list'
                    ? 'إدارة المتعلمين والملف الشخصي'
                    : editingLearnerId
                    ? 'تعديل معلومات المتعلم'
                    : 'إضافة متعلم جديد'}
                </h2>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
                  {learners.length} متعلم
                </span>
              </div>
              <p className="text-xs text-slate-500">
                {mode === 'list'
                  ? 'يمكنك تسجيل عدد غير محدود من المتعلمين والتبديل بينهم بسهولة'
                  : 'أدخل بيانات المتعلم وأضف صورته الشخصية أو اختر رمزاً'}
              </p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Inline Error Message */}
        {errorMsg && (
          <div className="mt-3 px-3.5 py-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center justify-between shrink-0">
            <span>{errorMsg}</span>
            <button onClick={() => setErrorMsg(null)} className="text-rose-500 hover:text-rose-700 cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {mode === 'list' ? (
          <>
            {/* Active Learner Quick Banner */}
            {activeLearner && (
              <div className="mt-3.5 p-3 sm:p-3.5 rounded-2xl bg-gradient-to-r from-amber-50 via-yellow-50/70 to-amber-50 border border-amber-300 flex items-center justify-between gap-3 shrink-0">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={activeLearner.avatarUrl}
                    alt={activeLearner.name}
                    className="w-12 h-12 rounded-2xl object-cover bg-white border-2 border-amber-400 shadow-sm shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500 text-white">
                        المتعلم النشط
                      </span>
                      {activeLearner.level && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white text-amber-800 border border-amber-200">
                          {activeLearner.level}
                        </span>
                      )}
                    </div>
                    <p className="text-base font-black text-slate-900 truncate mt-0.5">
                      {activeLearner.name}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <div className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white border border-amber-200 text-amber-600 font-black text-xs shadow-xs">
                    <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                    <span>{activeLearner.starsCount}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => openEditForm(activeLearner)}
                    className="p-2 rounded-xl bg-white hover:bg-amber-100 border border-amber-200 text-amber-700 transition cursor-pointer"
                    title="تعديل بيانات المتعلم النشط"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* Search + Add Learner Bar */}
            <div className="my-3.5 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ابحث عن متعلم بالاسم أو المستوى..."
                  className="w-full pr-10 pl-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
              </div>
              <button
                type="button"
                onClick={openAddForm}
                className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 active:scale-95 text-white font-bold text-sm shadow-sm shadow-amber-500/20 flex items-center justify-center gap-1.5 transition cursor-pointer shrink-0"
              >
                <UserPlus className="w-4 h-4" />
                <span>إضافة متعلم</span>
              </button>
            </div>

            {/* Scrollable List of Learners (Supports Large Number of Learners) */}
            <div className="flex-1 overflow-y-auto space-y-2 pr-0.5 min-h-[180px]">
              {filteredLearners.map((learner) => {
                const isActive = learner.id === activeLearner?.id;
                const isConfirmingDelete = confirmDeleteId === learner.id;

                return (
                  <div
                    key={learner.id}
                    className={`p-3 rounded-2xl border transition-all flex items-center justify-between gap-2.5 ${
                      isActive
                        ? 'bg-amber-50/80 border-amber-400 shadow-xs'
                        : 'bg-slate-50/70 hover:bg-amber-50/40 border-slate-200'
                    }`}
                  >
                    <div
                      onClick={() => {
                        playSoundEffect('click');
                        onSelectLearner(learner.id);
                      }}
                      className="flex items-center gap-3 flex-1 min-w-0 cursor-pointer"
                    >
                      <img
                        src={learner.avatarUrl}
                        alt={learner.name}
                        className="w-11 h-11 rounded-xl object-cover bg-white border border-amber-200 shadow-xs shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-bold text-sm text-slate-900 truncate">
                            {learner.name}
                          </span>
                          {learner.level && (
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-600">
                              {learner.level}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 mt-0.5 text-[11px] text-slate-500">
                          <span className="inline-flex items-center gap-0.5 font-bold text-amber-600">
                            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                            {learner.starsCount} نجمة
                          </span>
                          {learner.notes && <span className="truncate">• {learner.notes}</span>}
                        </div>
                      </div>
                    </div>

                    {/* Row Actions */}
                    <div className="flex items-center gap-1.5 shrink-0">
                      {!isConfirmingDelete ? (
                        <>
                          {!isActive ? (
                            <button
                              type="button"
                              onClick={() => {
                                playSoundEffect('click');
                                onSelectLearner(learner.id);
                              }}
                              className="px-2.5 py-1.5 rounded-xl bg-white hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 text-emerald-700 font-bold text-xs transition cursor-pointer"
                            >
                              اختيار
                            </button>
                          ) : (
                            <span className="px-2 py-1 rounded-xl bg-emerald-100 text-emerald-700 font-bold text-[11px] flex items-center gap-1">
                              <Check className="w-3 h-3" />
                              نشط
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => openEditForm(learner)}
                            className="p-1.5 rounded-xl bg-white hover:bg-amber-100 border border-slate-200 text-slate-600 hover:text-amber-700 transition cursor-pointer"
                            title="تعديل"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              playSoundEffect('click');
                              setConfirmDeleteId(learner.id);
                            }}
                            className="p-1.5 rounded-xl bg-white hover:bg-rose-50 border border-slate-200 text-slate-500 hover:text-rose-600 hover:border-rose-200 transition cursor-pointer"
                            title="حذف المتعلم"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      ) : (
                        <div className="flex items-center gap-1 bg-rose-50 border border-rose-200 rounded-xl px-2 py-1">
                          <span className="text-[11px] font-bold text-rose-700 ml-1">تأكيد الحذف؟</span>
                          <button
                            type="button"
                            onClick={() => handleConfirmDelete(learner.id)}
                            className="px-2 py-0.5 rounded-lg bg-rose-600 text-white text-[11px] font-bold hover:bg-rose-700 cursor-pointer"
                          >
                            نعم
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2 py-0.5 rounded-lg bg-white text-slate-600 text-[11px] font-bold border border-slate-200 hover:bg-slate-100 cursor-pointer"
                          >
                            لا
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}

              {filteredLearners.length === 0 && (
                <div className="py-10 text-center text-slate-400 text-sm">
                  لا يوجد متعلم يطابق كلمة البحث.
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="pt-3.5 mt-3 border-t border-slate-200 flex justify-end shrink-0">
              <button
                type="button"
                onClick={handleClose}
                className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm transition cursor-pointer"
              >
                إغلاق
              </button>
            </div>
          </>
        ) : (
          /* ADD / EDIT FORM */
          <form onSubmit={handleSubmitForm} className="flex-1 overflow-y-auto pt-4 space-y-4 pr-0.5">
            {/* Personal Photo Upload + Live Preview */}
            <div className="p-3.5 rounded-2xl bg-amber-50/60 border border-amber-200 flex flex-col sm:flex-row items-center gap-4">
              <img
                src={selectedAvatar}
                alt="الصورة الشخصية للمتعلم"
                className="w-20 h-20 rounded-2xl object-cover bg-white border-2 border-amber-400 shadow-sm shrink-0"
              />
              <div className="flex-1 text-center sm:text-right">
                <p className="text-sm font-bold text-slate-800 mb-1">الصورة الشخصية للمتعلم</p>
                <p className="text-xs text-slate-500 mb-2.5">
                  يمكنك رفع صورة شخصية حقيقية من جهازك أو اختيار رمز من الأسفل
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs shadow-xs flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>إضافة صورة شخصية</span>
                  </button>
                  {selectedRole === 'custom' && selectedAvatar.startsWith('data:') && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedAvatar(PRESET_AVATARS[0].url);
                        setSelectedRole('student_boy');
                      }}
                      className="px-3 py-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 font-bold text-xs transition cursor-pointer"
                    >
                      استعادة الصورة الافتراضية
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Name + Level + Notes */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  اسم المتعلم <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="مثال: يوسف، مريم..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  المستوى / القسم (اختياري)
                </label>
                <input
                  type="text"
                  value={level}
                  onChange={(e) => setLevel(e.target.value)}
                  placeholder="مثال: المستوى الأول / التمهيدي"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                ملاحظات أو العمر (اختياري)
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="مثال: 6 سنوات، يتدرب على المدود..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>

            {/* Preset Avatars */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2 flex items-center justify-between">
                <span>أو اختر شخصية رمزية جاهزة</span>
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {PRESET_AVATARS.map((avatar) => {
                  const isSelected = selectedAvatar === avatar.url;
                  return (
                    <button
                      key={avatar.label}
                      type="button"
                      onClick={() => {
                        setSelectedAvatar(avatar.url);
                        setSelectedRole(avatar.role);
                        playSoundEffect('click');
                      }}
                      className={`p-2 rounded-xl border text-center flex flex-col items-center gap-1.5 transition-all relative cursor-pointer ${
                        avatar.bg
                      } ${
                        isSelected
                          ? 'border-amber-500 ring-2 ring-amber-400/50 shadow-sm'
                          : 'border-slate-200 hover:border-amber-300'
                      }`}
                    >
                      <img
                        src={avatar.url}
                        alt={avatar.label}
                        className="w-10 h-10 rounded-lg object-cover bg-white p-0.5 shadow-xs"
                      />
                      <span className="text-[11px] font-bold text-slate-700 truncate w-full">
                        {avatar.label}
                      </span>
                      {isSelected && (
                        <div className="absolute top-1.5 left-1.5 w-4 h-4 rounded-full bg-amber-500 text-white flex items-center justify-center">
                          <Check className="w-3 h-3" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Reset Stars Option when Editing */}
            {editingLearnerId && (
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                  <span>النجوم المكتسبة: {starsCount} نجمة</span>
                </div>
                {starsCount > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      playSoundEffect('click');
                      setStarsCount(0);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-white hover:bg-rose-50 border border-slate-200 text-rose-600 font-bold text-xs flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>تصفير النجوم</span>
                  </button>
                )}
              </div>
            )}

            {/* Form Action Buttons */}
            <div className="flex items-center gap-2.5 pt-2">
              <button
                type="submit"
                className="flex-1 py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-600 active:scale-95 text-white font-bold text-sm shadow-md shadow-amber-500/20 transition flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>{editingLearnerId ? 'حفظ التعديلات' : 'حفظ وإضافة المتعلم'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('list');
                  setErrorMsg(null);
                }}
                className="py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm transition flex items-center gap-1 cursor-pointer"
              >
                <ArrowRight className="w-4 h-4" />
                <span>رجوع</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
