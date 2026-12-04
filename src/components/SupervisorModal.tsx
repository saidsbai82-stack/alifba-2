import React, { useState } from 'react';
import { User } from 'firebase/auth';
import {
  X,
  ShieldCheck,
  Check,
  Ban,
  KeyRound,
  Mail,
  Copy,
  RefreshCw,
  Trash2,
  Search,
  Users,
  CheckCircle2,
  Clock,
  XCircle,
  Plus,
} from 'lucide-react';
import {
  adminDeleteSecretCode,
  adminIssueSecretCode,
  adminUpdateRequestStatus,
  generateRandomSecretCode,
  RegistrationRequestDoc,
  RegistrationStatus,
  SecretCodeDoc,
} from '../services/accessService';
import { BLUEPRINT_LIMITS } from '../firebase';
import { playSoundEffect } from '../utils/audio';

interface SupervisorModalProps {
  isOpen: boolean;
  onClose: () => void;
  adminUser: User;
  requests: RegistrationRequestDoc[];
  secretCodes: SecretCodeDoc[];
}

export const SupervisorModal: React.FC<SupervisorModalProps> = ({
  isOpen,
  onClose,
  adminUser,
  requests,
  secretCodes,
}) => {
  const [activeTab, setActiveTab] = useState<'requests' | 'codes'>('requests');
  const [statusFilter, setStatusFilter] = useState<'all' | RegistrationStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [adminNotesByUid, setAdminNotesByUid] = useState<Record<string, string>>({});
  const [busyUid, setBusyUid] = useState<string | null>(null);

  // Code issuance modal/inline state for a specific request
  const [issuingForRequest, setIssuingForRequest] = useState<RegistrationRequestDoc | null>(null);
  const [draftCode, setDraftCode] = useState<string>(() => generateRandomSecretCode());
  const [issuedResult, setIssuedResult] = useState<{
    code: string;
    email: string;
    name: string;
  } | null>(null);

  // Standalone code creator (Codes tab)
  const [standaloneCode, setStandaloneCode] = useState<string>(() => generateRandomSecretCode());
  const [standaloneEmail, setStandaloneEmail] = useState('');
  const [standaloneName, setStandaloneName] = useState('');
  const [isCreatingStandalone, setIsCreatingStandalone] = useState(false);

  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [confirmDeleteCode, setConfirmDeleteCode] = useState<string | null>(null);

  if (!isOpen) return null;

  const pendingCount = requests.filter((r) => r.status === 'pending').length;

  const filteredRequests = requests.filter((req) => {
    if (statusFilter !== 'all' && req.status !== statusFilter) return false;
    if (!searchQuery.trim()) return true;
    const q = searchQuery.trim().toLowerCase();
    return (
      req.displayName.toLowerCase().includes(q) ||
      req.email.toLowerCase().includes(q) ||
      req.learnerNote.toLowerCase().includes(q)
    );
  });

  const handleStatusChange = async (
    req: RegistrationRequestDoc,
    nextStatus: RegistrationStatus
  ) => {
    playSoundEffect('click');
    setActionError(null);
    setBusyUid(req.uid);
    try {
      const note =
        adminNotesByUid[req.uid] !== undefined
          ? adminNotesByUid[req.uid]
          : req.adminNote || '';
      await adminUpdateRequestStatus(req.uid, nextStatus, note);
      playSoundEffect(nextStatus === 'approved' ? 'success' : 'click');
    } catch {
      setActionError('تعذر تحديث حالة الطلب. يرجى المحاولة مرة أخرى.');
    } finally {
      setBusyUid(null);
    }
  };

  const openIssueCodeFor = (req: RegistrationRequestDoc) => {
    playSoundEffect('click');
    setActionError(null);
    setIssuingForRequest(req);
    setDraftCode(generateRandomSecretCode());
    setIssuedResult(null);
  };

  const handleConfirmIssueForApplicant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!issuingForRequest) return;
    playSoundEffect('click');
    setActionError(null);
    setBusyUid(issuingForRequest.uid);
    try {
      const note =
        adminNotesByUid[issuingForRequest.uid] !== undefined
          ? adminNotesByUid[issuingForRequest.uid]
          : issuingForRequest.adminNote || '';
      const savedCode = await adminIssueSecretCode({
        adminUser,
        rawCode: draftCode,
        targetEmail: issuingForRequest.email,
        targetUid: issuingForRequest.uid,
        targetName: issuingForRequest.displayName,
        adminNote: note,
      });
      playSoundEffect('success');
      setIssuedResult({
        code: savedCode,
        email: issuingForRequest.email,
        name: issuingForRequest.displayName,
      });
      setIssuingForRequest(null);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'تعذر إصدار الرمز السري.'
      );
    } finally {
      setBusyUid(null);
    }
  };

  const handleCreateStandaloneCode = async (e: React.FormEvent) => {
    e.preventDefault();
    playSoundEffect('click');
    setActionError(null);
    setIsCreatingStandalone(true);
    try {
      await adminIssueSecretCode({
        adminUser,
        rawCode: standaloneCode,
        targetEmail: standaloneEmail,
        targetName: standaloneName,
      });
      playSoundEffect('success');
      setStandaloneCode(generateRandomSecretCode());
      setStandaloneEmail('');
      setStandaloneName('');
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'تعذر إنشاء الرمز السري.'
      );
    } finally {
      setIsCreatingStandalone(false);
    }
  };

  const handleDeleteCode = async (code: string) => {
    playSoundEffect('click');
    setActionError(null);
    try {
      await adminDeleteSecretCode(code);
      setConfirmDeleteCode(null);
    } catch {
      setActionError('تعذر حذف الرمز السري.');
    }
  };

  const buildMailtoHref = (email: string, name: string, code: string) => {
    const subject = encodeURIComponent('الرمز السري لتفعيل لوحة الحركات والمدود التفاعلية');
    const body = encodeURIComponent(
      `مرحباً ${name || 'بك'}،\n\nتمت الموافقة على تزويدك بالرمز السري لتفعيل جميع الحروف في لوحة الحركات والمدود التفاعلية.\n\nالرمز السري الخاص بحسابك هو:\n${code}\n\nيرجى تسجيل الدخول بحساب جوجل في التطبيق ثم إدخال هذا الرمز لتفعيل جميع الحروف الـ ٢٨.\n\nتحيات المشرف`
    );
    return `mailto:${encodeURIComponent(email)}?subject=${subject}&body=${body}`;
  };

  const handleCopyMessage = async (code: string, name?: string) => {
    const text = `مرحباً ${name || ''}،\nالرمز السري الخاص بك لتفعيل لوحة الحركات والمدود التفاعلية هو: ${code}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCode(code);
      setTimeout(() => setCopiedCode(null), 2200);
    } catch {}
  };

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/60 backdrop-blur-sm animate-fadeIn overflow-y-auto"
    >
      <div className="w-full max-w-4xl rounded-3xl bg-[#FFFDF9] border-2 border-indigo-300 shadow-2xl p-4 sm:p-6 text-slate-800 my-auto max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-indigo-100 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-indigo-600 to-blue-600 text-white flex items-center justify-center shadow-md">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-black text-slate-900">
                لوحة المشرف وإدارة طلبات التسجيل
              </h2>
              <p dir="ltr" className="text-xs font-bold text-indigo-600 text-right">
                {adminUser.email}
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              playSoundEffect('click');
              onClose();
            }}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
            aria-label="إغلاق"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-2 mt-3 pb-3 border-b border-slate-200 shrink-0">
          <button
            type="button"
            onClick={() => {
              playSoundEffect('click');
              setActiveTab('requests');
            }}
            className={`px-4 py-2 rounded-xl font-black text-xs sm:text-sm flex items-center gap-2 transition cursor-pointer ${
              activeTab === 'requests'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>طلبات التسجيل ({requests.length})</span>
            {pendingCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black">
                {pendingCount} جديد
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              playSoundEffect('click');
              setActiveTab('codes');
            }}
            className={`px-4 py-2 rounded-xl font-black text-xs sm:text-sm flex items-center gap-2 transition cursor-pointer ${
              activeTab === 'codes'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <KeyRound className="w-4 h-4" />
            <span>الرموز السرية ({secretCodes.length})</span>
          </button>
        </div>

        {/* Error banner */}
        {actionError && (
          <div className="mt-3 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold shrink-0">
            {actionError}
          </div>
        )}

        {/* Newly issued code ready-to-send card */}
        {issuedResult && (
          <div className="mt-3 p-4 rounded-2xl bg-emerald-50 border-2 border-emerald-300 space-y-2.5 shrink-0">
            <div className="flex items-center justify-between">
              <div className="font-black text-sm text-emerald-900 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                <span>تم حفظ الرمز السري لـ {issuedResult.name}</span>
              </div>
              <button
                type="button"
                onClick={() => setIssuedResult(null)}
                className="text-xs text-emerald-700 hover:underline cursor-pointer"
              >
                إخفاء
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                dir="ltr"
                className="px-3 py-1.5 rounded-xl bg-white border border-emerald-300 font-black text-base tracking-wider text-indigo-700"
              >
                {issuedResult.code}
              </span>
              <button
                type="button"
                onClick={() => handleCopyMessage(issuedResult.code, issuedResult.name)}
                className="px-3 py-1.5 rounded-xl bg-white hover:bg-emerald-100 border border-emerald-300 text-emerald-800 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>
                  {copiedCode === issuedResult.code ? 'تم النسخ ✓' : 'نسخ الرمز والرسالة'}
                </span>
              </button>
              <a
                href={buildMailtoHref(
                  issuedResult.email,
                  issuedResult.name,
                  issuedResult.code
                )}
                className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-1.5"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>إرسال بالبريد الإلكتروني</span>
              </a>
            </div>
          </div>
        )}

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto mt-3 pr-1 space-y-3">
          {activeTab === 'requests' ? (
            <>
              {/* Filter & Search Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1 flex-wrap">
                  {(
                    [
                      { id: 'all', label: 'الكل' },
                      { id: 'pending', label: 'قيد الانتظار' },
                      { id: 'approved', label: 'مقبولة' },
                      { id: 'rejected', label: 'مرفوضة' },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setStatusFilter(f.id)}
                      className={`px-3 py-1 rounded-lg text-xs font-bold border transition cursor-pointer ${
                        statusFilter === f.id
                          ? 'bg-amber-500 text-white border-amber-500'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-amber-50'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
                <div className="relative flex-1 min-w-[200px] max-w-xs">
                  <Search className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="بحث بالاسم أو البريد..."
                    className="w-full pr-9 pl-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-indigo-400"
                  />
                </div>
              </div>

              {/* Inline Issue Secret Code Form for Selected Request */}
              {issuingForRequest && (
                <form
                  onSubmit={handleConfirmIssueForApplicant}
                  className="p-4 rounded-2xl bg-indigo-50 border-2 border-indigo-300 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="font-black text-sm text-indigo-950">
                      إصدار رمز سري لـ: {issuingForRequest.displayName} (
                      <span dir="ltr">{issuingForRequest.email}</span>)
                    </div>
                    <button
                      type="button"
                      onClick={() => setIssuingForRequest(null)}
                      className="text-xs font-bold text-slate-500 hover:text-slate-800 cursor-pointer"
                    >
                      إلغاء
                    </button>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      dir="ltr"
                      value={draftCode}
                      onChange={(e) => setDraftCode(e.target.value.toUpperCase())}
                      maxLength={BLUEPRINT_LIMITS.CODE_MAX}
                      required
                      className="flex-1 min-w-[180px] px-3 py-2 rounded-xl border border-indigo-200 bg-white text-sm font-black tracking-wider text-center uppercase"
                    />
                    <button
                      type="button"
                      onClick={() => setDraftCode(generateRandomSecretCode())}
                      className="px-3 py-2 rounded-xl bg-white hover:bg-indigo-100 border border-indigo-200 text-indigo-700 text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>رمز جديد</span>
                    </button>
                    <button
                      type="submit"
                      disabled={busyUid === issuingForRequest.uid}
                      className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black cursor-pointer disabled:opacity-50"
                    >
                      حفظ وإصدار الرمز
                    </button>
                  </div>
                </form>
              )}

              {/* Requests List */}
              {filteredRequests.length === 0 ? (
                <div className="py-12 text-center text-slate-400 text-sm font-bold">
                  لا توجد طلبات مطابقة حالياً
                </div>
              ) : (
                <div className="space-y-2.5">
                  {filteredRequests.map((req) => {
                    const noteValue =
                      adminNotesByUid[req.uid] !== undefined
                        ? adminNotesByUid[req.uid]
                        : req.adminNote || '';
                    const isBusy = busyUid === req.uid;

                    return (
                      <div
                        key={req.uid}
                        className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-2.5"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            {req.photoURL ? (
                              <img
                                src={req.photoURL}
                                alt={req.displayName}
                                className="w-10 h-10 rounded-xl object-cover border border-slate-200 shrink-0"
                              />
                            ) : (
                              <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 font-black flex items-center justify-center shrink-0">
                                {req.displayName[0]}
                              </div>
                            )}
                            <div className="min-w-0">
                              <div className="font-black text-sm text-slate-900 truncate">
                                {req.displayName}
                              </div>
                              <div dir="ltr" className="text-xs text-slate-500 truncate text-right">
                                {req.email}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 flex-wrap">
                            {req.status === 'pending' && (
                              <span className="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-800 text-[11px] font-black inline-flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                قيد الانتظار
                              </span>
                            )}
                            {req.status === 'approved' && (
                              <span className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 text-[11px] font-black inline-flex items-center gap-1">
                                <CheckCircle2 className="w-3 h-3" />
                                {req.codeRedeemed ? 'مفعل برمز سري' : 'مقبول'}
                              </span>
                            )}
                            {req.status === 'rejected' && (
                              <span className="px-2.5 py-1 rounded-lg bg-rose-100 text-rose-800 text-[11px] font-black inline-flex items-center gap-1">
                                <XCircle className="w-3 h-3" />
                                مرفوض
                              </span>
                            )}
                            {req.hasSecretCode && !req.codeRedeemed && (
                              <span className="px-2 py-1 rounded-lg bg-indigo-100 text-indigo-800 text-[10px] font-bold">
                                صدر له رمز سري
                              </span>
                            )}
                          </div>
                        </div>

                        {req.learnerNote && (
                          <div className="p-2.5 rounded-xl bg-amber-50/70 border border-amber-100 text-xs text-slate-700">
                            <span className="font-bold text-amber-800">ملاحظة صاحب الطلب: </span>
                            {req.learnerNote}
                          </div>
                        )}

                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <input
                            type="text"
                            value={noteValue}
                            onChange={(e) =>
                              setAdminNotesByUid((prev) => ({
                                ...prev,
                                [req.uid]: e.target.value,
                              }))
                            }
                            maxLength={BLUEPRINT_LIMITS.ADMIN_NOTE_MAX}
                            placeholder="ملاحظة المشرف (اختياري)..."
                            className="flex-1 min-w-[180px] px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-400"
                          />

                          <div className="flex items-center gap-1.5 flex-wrap">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleStatusChange(req, 'approved')}
                              className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold flex items-center gap-1 transition cursor-pointer disabled:opacity-50"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>قبول</span>
                            </button>

                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleStatusChange(req, 'rejected')}
                              className="px-3 py-1.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white text-xs font-bold flex items-center gap-1 transition cursor-pointer disabled:opacity-50"
                            >
                              <Ban className="w-3.5 h-3.5" />
                              <span>رفض</span>
                            </button>

                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => openIssueCodeFor(req)}
                              className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1 transition cursor-pointer disabled:opacity-50"
                            >
                              <KeyRound className="w-3.5 h-3.5" />
                              <span>إرسال رمز سري</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          ) : (
            /* Secret Codes Tab */
            <div className="space-y-4">
              <form
                onSubmit={handleCreateStandaloneCode}
                className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-200 space-y-3"
              >
                <div className="font-black text-sm text-indigo-950 flex items-center gap-2">
                  <Plus className="w-4 h-4 text-indigo-600" />
                  <span>توليد رمز سري جديد</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <div className="flex items-center gap-1">
                    <input
                      type="text"
                      dir="ltr"
                      value={standaloneCode}
                      onChange={(e) => setStandaloneCode(e.target.value.toUpperCase())}
                      maxLength={BLUEPRINT_LIMITS.CODE_MAX}
                      required
                      placeholder="BROTES-XXXXXX"
                      className="w-full px-3 py-2 rounded-xl border border-indigo-200 bg-white text-xs font-black tracking-wider text-center uppercase"
                    />
                    <button
                      type="button"
                      onClick={() => setStandaloneCode(generateRandomSecretCode())}
                      title="توليد رمز عشوائي"
                      className="p-2 rounded-xl bg-white hover:bg-indigo-100 border border-indigo-200 text-indigo-600 cursor-pointer shrink-0"
                    >
                      <RefreshCw className="w-4 h-4" />
                    </button>
                  </div>
                  <input
                    type="email"
                    dir="ltr"
                    value={standaloneEmail}
                    onChange={(e) => setStandaloneEmail(e.target.value)}
                    maxLength={BLUEPRINT_LIMITS.EMAIL_MAX}
                    placeholder="بريد المستفيد (اختياري)"
                    className="px-3 py-2 rounded-xl border border-indigo-200 bg-white text-xs"
                  />
                  <input
                    type="text"
                    value={standaloneName}
                    onChange={(e) => setStandaloneName(e.target.value)}
                    maxLength={BLUEPRINT_LIMITS.DISPLAY_NAME_MAX}
                    placeholder="اسم المستفيد (اختياري)"
                    className="px-3 py-2 rounded-xl border border-indigo-200 bg-white text-xs"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isCreatingStandalone}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black transition cursor-pointer disabled:opacity-50"
                >
                  {isCreatingStandalone ? 'جاري الحفظ...' : 'حفظ الرمز السري'}
                </button>
              </form>

              {secretCodes.length === 0 ? (
                <div className="py-10 text-center text-slate-400 text-sm font-bold">
                  لم يتم إنشاء أي رموز سرية بعد
                </div>
              ) : (
                <div className="space-y-2">
                  {secretCodes.map((c) => (
                    <div
                      key={c.code}
                      className="p-3 rounded-2xl bg-white border border-slate-200 flex flex-wrap items-center justify-between gap-2"
                    >
                      <div className="space-y-0.5 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span
                            dir="ltr"
                            className="px-2.5 py-1 rounded-lg bg-indigo-50 border border-indigo-200 font-black text-xs tracking-wider text-indigo-800"
                          >
                            {c.code}
                          </span>
                          {c.used ? (
                            <span className="px-2 py-0.5 rounded-lg bg-slate-100 text-slate-600 text-[11px] font-bold">
                              مستخدم ({c.usedByEmail})
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-lg bg-emerald-100 text-emerald-700 text-[11px] font-bold">
                              متاح للتفعيل
                            </span>
                          )}
                        </div>
                        {(c.targetEmail || c.targetName) && (
                          <div className="text-[11px] text-slate-500">
                            مخصص لـ: {c.targetName || ''}{' '}
                            {c.targetEmail && (
                              <span dir="ltr" className="font-bold">
                                ({c.targetEmail})
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleCopyMessage(c.code, c.targetName)}
                          className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          <span>{copiedCode === c.code ? 'نُسخ ✓' : 'نسخ'}</span>
                        </button>

                        {c.targetEmail && !c.used && (
                          <a
                            href={buildMailtoHref(c.targetEmail, c.targetName, c.code)}
                            className="px-2.5 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 text-xs font-bold flex items-center gap-1"
                          >
                            <Mail className="w-3.5 h-3.5" />
                            <span>بريد</span>
                          </a>
                        )}

                        {confirmDeleteCode === c.code ? (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleDeleteCode(c.code)}
                              className="px-2 py-1 rounded-lg bg-rose-600 text-white text-[11px] font-bold cursor-pointer"
                            >
                              تأكيد الحذف
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteCode(null)}
                              className="px-2 py-1 rounded-lg bg-slate-100 text-slate-600 text-[11px] font-bold cursor-pointer"
                            >
                              إلغاء
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteCode(c.code)}
                            title="حذف الرمز"
                            className="p-1.5 rounded-xl text-rose-500 hover:bg-rose-50 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
