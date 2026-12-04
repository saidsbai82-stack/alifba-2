import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import firebaseConfig from '../../firebase-applet-config.json';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
  isQuotaError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = {
      hasError: false,
      errorMessage: '',
      isQuotaError: false,
    };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    const msg = error?.message || '';
    const isQuotaError = msg.includes('Quota exceeded');
    return {
      hasError: true,
      errorMessage: msg,
      isQuotaError,
    };
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const upgradeUrl = `https://console.firebase.google.com/project/${firebaseConfig.projectId}/firestore/databases/${firebaseConfig.firestoreDatabaseId}/data?openUpgradeDialog=true`;

    return (
      <div
        dir="rtl"
        className="min-h-screen bg-[#FAF8F1] flex items-center justify-center p-4 text-slate-800"
      >
        <div className="max-w-md w-full bg-white rounded-3xl border-2 border-amber-300 shadow-xl p-6 text-center space-y-4">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center">
            <AlertTriangle className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-black text-slate-800">
            {this.state.isQuotaError
              ? 'تم بلوغ الحد اليومي لقاعدة البيانات'
              : 'حدث خطأ غير متوقع في الاتصال'}
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            {this.state.isQuotaError
              ? 'تم تجاوز حصة القراءة المجانية اليومية لـ Firestore وستتجدد غداً، أو يمكن للمشرف ترقية الخطة.'
              : 'تعذر إتمام العملية الحالية مع قاعدة البيانات. يمكنك إعادة المحاولة الآن.'}
          </p>
          {this.state.isQuotaError && (
            <a
              href={upgradeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block text-xs font-bold text-indigo-600 underline"
            >
              فتح إعدادات قاعدة البيانات في Firebase
            </a>
          )}
          <div>
            <button
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm inline-flex items-center gap-2 shadow-sm cursor-pointer transition"
            >
              <RotateCcw className="w-4 h-4" />
              <span>إعادة تحميل التطبيق</span>
            </button>
          </div>
        </div>
      </div>
    );
  }
}
