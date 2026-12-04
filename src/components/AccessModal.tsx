import React, { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import {
  X,
  Lock,
  Unlock,
  KeyRound,
  Send,
  LogOut,
  CheckCircle2,
  Clock,
  XCircle,
  Sparkles,
  ShieldCheck,
} from 'lucide-react';
import {
  RegistrationRequestDoc,
  redeemSecretCode,
  signInWithGoogle,
  signOutGoogle,
  submitRegistrationRequest,
} from '../services/accessService';
import { ADMIN_EMAIL, BLUEPRINT_LIMITS } from '../firebase';
import { playSoundEffect } from '../utils/audio';

interface AccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  firebaseUser: User | null;
  authLoading: boolean;
  isAdmin: boolean;
  myRequest: RegistrationRequestDoc | null;
  lockedLetter: string | null;
  onTryFreeLetter: (letter: 'أ' | 'ب') => void;
  onOpenSupervisorPanel?: () => void;
}

export const AccessModal: React.FC<AccessModalProps> = ({
  isOpen,
  onClose,
  firebaseUser,
  authLoading,
  isAdmin,
  myRequest,
  lockedLetter,
  onTryFreeLetter,
  onOpenSupervisorPanel,
}) => {
  const [learnerNote, setLearnerNote] = useState('');
  const [secretCodeInput, setSecretCodeInput] = useState('');
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [isSubmittingRequest, setIsSubmittingRequest] = useState(false);
  const [isRedeemingCode, setIsRedeemingCode] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error' | 'info';
    text: string;
  } | null>(null);

  useEffect(() => {
    if (isOpen) {
      setFeedback(null);
    }
  }, [isOpen, lockedLetter]);

  if (!isOpen) return null;

  const hasFullAccess = isAdmin || myRequest?.status === 'approved';

  const handleGoogleSignIn = async () => {
    playSoundEffect('click');
    setFeedback(null);
    setIsSigningIn(true);
    try {
      await signInWithGoogle();
      playSoundEffect('success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('popup-closed-by-user')) {
        setFeedback({
          type: 'info',
          text: 'تم إغلاق نافذة تسجيل الدخول قبل إتمام العملية.',
        });
      } else {
        setFeedback({
          type: 'error',
          text: 'تعذر تسجيل الدخول بحساب جوجل. تأكد من السماح بالنوافذ المنبثقة وحاول مرة أخرى.',
        });
      }
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    playSoundEffect('click');
    setFeedback(null);
    await signOutGoogle();
  };

  const handleSubmitRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) return;
    playSoundEffect('click');
    setFeedback(null);
    setIsSubmittingRequest(true);
    try {
      await submitRegistrationRequest(firebaseUser, learnerNote);
      playSoundEffect('success');
      setLearnerNote('');
      setFeedback({
        type: 'success',
        text: 'تم إرسال طلب التسجيل إلى المشرف بنجاح. سيتم إشعارك فور القبول أو استلام الرمز السري.',
      });
    } catch {
      setFeedback({
        type: 'error',
        text: 'حدث خطأ أثناء إرسال طلب التسجيل. يرجى المحاولة مجدداً.',
      });
    } finally {
      setIsSubmittingRequest(false);
    }
  };

  const handleRedeemCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) return;
    playSoundEffect('click');
    setFeedback(null);
    setIsRedeemingCode(true);
    try {
      const result = await redeemSecretCode({
        user: firebaseUser,
        rawCode: secretCodeInput,
        hasExistingRequest: Boolean(myRequest),
      });
      if (result.ok) {
        playSoundEffect('cheer');
        setSecretCodeInput('');
        setFeedback({
          type: 'success',
          text: 'تم تفعيل الرمز السري بنجاح! جميع الحروف الـ ٢٨ مفتوحة لك الآن.',
        });
      } else {
        setFeedback({
          type: 'error',
          text: result.message,
        });
      }
    } finally {
      setIsRedeemingCode(false);
    }
  };

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/55 backdrop-blur-sm animate-fadeIn overflow-y-auto"
    >
      <div className="w-full max-w-lg rounded-3xl bg-[#FFFDF9] border-2 border-amber-300 shadow-2xl p-5 sm:p-6 text-slate-800 my-auto max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-amber-200/80">
          <div className="flex items-center gap-3">
            <div
              className={`w-11 h-11 rounded-2xl flex items-center justify-center shadow-sm ${
                hasFullAccess
                  ? 'bg-emerald-500 text-white'
                  : 'bg-amber-500 text-white'
              }`}
            >
              {hasFullAccess ? (
                <Unlock className="w-5 h-5" />
              ) : (
                <Lock className="w-5 h-5" />
              )}
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-black text-slate-900">
                {hasFullAccess
                  ? 'حساب مفعل بالكامل'
                  : lockedLetter
                  ? `حرف (${lockedLetter}) متاح بعد التفعيل`
                  : 'الدخول وتفعيل التطبيق'}
              </h2>
              <p className="text-xs text-slate-500">
                إشراف: <span dir="ltr" className="font-bold text-slate-700">{ADMIN_EMAIL}</span>
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              playSoundEffect('click');
              onClose();
            }}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-amber-50 transition cursor-pointer"
            aria-label="إغلاق"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Trial Banner */}
        {!hasFullAccess && (
          <div className="mt-4 p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 flex flex-col gap-2.5">
            <div className="flex items-start gap-2.5">
              <Sparkles className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div className="text-xs sm:text-sm text-emerald-900 leading-relaxed">
                <span className="font-black">التجربة المجانية متاحة الآن: </span>
                يمكنك تصفح ودراسة حرف <span className="font-black text-emerald-700">الألف (أ)</span> وحرف <span className="font-black text-emerald-700">الباء (ب)</span> مجاناً بدون تسجيل، ولفتح باقي الحروف سجل دخولك بحساب جوجل.
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  playSoundEffect('click');
                  onTryFreeLetter('أ');
                  onClose();
                }}
                className="flex-1 py-1.5 px-3 rounded-xl bg-white hover:bg-emerald-100 border border-emerald-300 text-emerald-800 font-bold text-xs transition cursor-pointer"
              >
                تجربة حرف الألف (أ) مجاناً
              </button>
              <button
                type="button"
                onClick={() => {
                  playSoundEffect('click');
                  onTryFreeLetter('ب');
                  onClose();
                }}
                className="flex-1 py-1.5 px-3 rounded-xl bg-white hover:bg-emerald-100 border border-emerald-300 text-emerald-800 font-bold text-xs transition cursor-pointer"
              >
                تجربة حرف الباء (ب) مجاناً
              </button>
            </div>
          </div>
        )}

        {/* Auth Loading */}
        {authLoading ? (
          <div className="py-10 text-center text-sm font-bold text-slate-500">
            جاري التحقق من حالة الحساب...
          </div>
        ) : !firebaseUser ? (
          /* Signed Out View */
          <div className="mt-4 space-y-4">
            <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 text-sm text-slate-700 leading-relaxed">
              سجل الدخول بحساب جوجل لإرسال طلب تسجيل إلى المشرف أو إدخال الرمز السري المستلم منه لفتح جميع الحروف الـ ٢٨.
            </div>

            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={isSigningIn}
              className="w-full py-3 px-4 rounded-2xl bg-white hover:bg-slate-50 border-2 border-slate-300 hover:border-amber-400 text-slate-800 font-black text-sm flex items-center justify-center gap-3 shadow-sm transition active:scale-[0.99] cursor-pointer disabled:opacity-60"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                />
              </svg>
              <span>
                {isSigningIn ? 'جاري تسجيل الدخول...' : 'تسجيل الدخول بحساب جوجل'}
              </span>
            </button>
          </div>
        ) : (
          /* Signed In View */
          <div className="mt-4 space-y-4">
            {/* Signed in user header card */}
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                {firebaseUser.photoURL ? (
                  <img
                    src={firebaseUser.photoURL}
                    alt={firebaseUser.displayName || 'User'}
                    className="w-10 h-10 rounded-xl object-cover border border-amber-300 shrink-0"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-xl bg-amber-500 text-white font-black flex items-center justify-center shrink-0">
                    {(firebaseUser.displayName || firebaseUser.email || 'U')[0]}
                  </div>
                )}
                <div className="min-w-0">
                  <div className="font-bold text-sm text-slate-900 truncate">
                    {firebaseUser.displayName || 'مستخدم جوجل'}
                  </div>
                  <div dir="ltr" className="text-xs text-slate-500 truncate text-right">
                    {firebaseUser.email}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={handleSignOut}
                className="px-3 py-1.5 rounded-xl bg-white hover:bg-rose-50 border border-slate-200 hover:border-rose-200 text-slate-600 hover:text-rose-600 text-xs font-bold flex items-center gap-1 shrink-0 transition cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>خروج</span>
              </button>
            </div>

            {/* Admin quick card */}
            {isAdmin && (
              <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-200 space-y-3">
                <div className="flex items-center gap-2 text-indigo-800 font-black text-sm">
                  <ShieldCheck className="w-5 h-5 text-indigo-600" />
                  <span>أنت مسجل كمشرف التطبيق</span>
                </div>
                <p className="text-xs text-indigo-700 leading-relaxed">
                  لديك صلاحية كاملة لجميع الحروف، ويمكنك قبول أو رفض طلبات التسجيل وإصدار الرموز السرية من لوحة المشرف.
                </p>
                {onOpenSupervisorPanel && (
                  <button
                    type="button"
                    onClick={() => {
                      playSoundEffect('click');
                      onClose();
                      onOpenSupervisorPanel();
                    }}
                    className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm transition cursor-pointer"
                  >
                    فتح لوحة المشرف
                  </button>
                )}
              </div>
            )}

            {/* Non-admin request status & actions */}
            {!isAdmin && (
              <>
                {myRequest?.status === 'approved' ? (
                  <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-300 flex items-start gap-3">
                    <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <div className="font-black text-emerald-900 text-sm">
                        تم قبول حسابك وتفعيله بالكامل
                      </div>
                      <p className="text-xs text-emerald-800 leading-relaxed">
                        يمكنك الآن استكشاف جميع الحروف العربية الـ ٢٨ مع الأصوات والتدريبات والاختبارات.
                      </p>
                      {myRequest.adminNote && (
                        <p className="text-xs text-emerald-700 bg-white/80 rounded-lg px-2.5 py-1.5 mt-1 border border-emerald-200">
                          ملاحظة المشرف: {myRequest.adminNote}
                        </p>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {/* Request status or form */}
                    {!myRequest ? (
                      <form
                        onSubmit={handleSubmitRequest}
                        className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-3"
                      >
                        <div className="font-black text-sm text-slate-800 flex items-center gap-2">
                          <Send className="w-4 h-4 text-amber-600" />
                          <span>١. إرسال طلب تسجيل للمشرف</span>
                        </div>
                        <textarea
                          value={learnerNote}
                          onChange={(e) => setLearnerNote(e.target.value)}
                          maxLength={BLUEPRINT_LIMITS.LEARNER_NOTE_MAX}
                          rows={2}
                          placeholder="أضف ملاحظة اختيارية للمشرف (مثل: اسم المتعلم أو المدرسة أو الغرض من الاستخدام)..."
                          className="w-full rounded-xl border border-amber-200 bg-white px-3 py-2 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400"
                        />
                        <button
                          type="submit"
                          disabled={isSubmittingRequest}
                          className="w-full py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-black text-sm shadow-sm transition cursor-pointer disabled:opacity-60"
                        >
                          {isSubmittingRequest
                            ? 'جاري إرسال الطلب...'
                            : 'إرسال طلب التسجيل الآن'}
                        </button>
                      </form>
                    ) : myRequest.status === 'pending' ? (
                      <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 flex items-start gap-3">
                        <Clock className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
                        <div className="space-y-1">
                          <div className="font-black text-amber-900 text-sm">
                            طلب التسجيل قيد المراجعة
                          </div>
                          <p className="text-xs text-amber-800 leading-relaxed">
                            {myRequest.hasSecretCode
                              ? 'أصدر المشرف رمزاً سرياً لطلبك. يرجى إدخال الرمز المرسل إليك في الخانة أدناه لتفعيل التطبيق فوراً.'
                              : 'تم استلام طلبك بنجاح، وبمجرد قبول المشرف للطلب أو إرسال الرمز السري لك سيتم فتح جميع الحروف.'}
                          </p>
                          {myRequest.adminNote && (
                            <p className="text-xs text-amber-900 bg-white/80 rounded-lg px-2.5 py-1.5 mt-1 border border-amber-200">
                              ملاحظة المشرف: {myRequest.adminNote}
                            </p>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="p-4 rounded-2xl bg-rose-50 border border-rose-300 flex items-start gap-3">
                        <XCircle className="w-6 h-6 text-rose-600 shrink-0 mt-0.5" />
                        <div className="space-y-1">
                          <div className="font-black text-rose-900 text-sm">
                            تم رفض طلب التسجيل
                          </div>
                          <p className="text-xs text-rose-800 leading-relaxed">
                            يمكنك التواصل مع المشرف عبر البريد الإلكتروني أو إدخال رمز سري صالح إذا تم تزويدك به.
                          </p>
                          {myRequest.adminNote && (
                            <p className="text-xs text-rose-900 bg-white/80 rounded-lg px-2.5 py-1.5 mt-1 border border-rose-200">
                              ملاحظة المشرف: {myRequest.adminNote}
                            </p>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Secret Code Entry Box */}
                    <form
                      onSubmit={handleRedeemCode}
                      className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-200 space-y-3"
                    >
                      <div className="font-black text-sm text-indigo-950 flex items-center gap-2">
                        <KeyRound className="w-4 h-4 text-indigo-600" />
                        <span>٢. التفعيل عبر الرمز السري من المشرف</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          dir="ltr"
                          value={secretCodeInput}
                          onChange={(e) => setSecretCodeInput(e.target.value.toUpperCase())}
                          maxLength={BLUEPRINT_LIMITS.CODE_MAX}
                          placeholder="BROTES-XXXXXX"
                          className="flex-1 rounded-xl border border-indigo-200 bg-white px-3 py-2 text-sm font-bold tracking-wider text-center text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400 uppercase"
                        />
                        <button
                          type="submit"
                          disabled={isRedeemingCode || !secretCodeInput.trim()}
                          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm transition cursor-pointer disabled:opacity-50 shrink-0"
                        >
                          {isRedeemingCode ? 'جاري التحقق...' : 'تفعيل'}
                        </button>
                      </div>
                    </form>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* Inline Feedback Message */}
        {feedback && (
          <div
            className={`mt-4 p-3 rounded-xl text-xs font-bold border ${
              feedback.type === 'success'
                ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                : feedback.type === 'error'
                ? 'bg-rose-50 border-rose-300 text-rose-800'
                : 'bg-sky-50 border-sky-300 text-sky-800'
            }`}
          >
            {feedback.text}
          </div>
        )}
      </div>
    </div>
  );
};
