import React from 'react';
import { Info, BookOpen, Sparkles, CheckCircle2, Laptop, Keyboard, X, Volume2 } from 'lucide-react';

interface InfoModalProps {
  isOpen: boolean;
  onClose: () => void;
  isDark: boolean;
}

export const InfoModal: React.FC<InfoModalProps> = ({ isOpen, onClose, isDark }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div 
        className={`w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl p-6 shadow-2xl transition-all border ${
          isDark 
            ? 'bg-slate-900 border-slate-700 text-slate-100' 
            : 'bg-white border-amber-200 text-slate-800'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800 sticky top-0 bg-inherit z-10">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-amber-500 text-white flex items-center justify-center shadow-lg shadow-amber-500/20">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold">دليل لوحة الحركات والمدود والتحليل الصوتي</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">تطبيق تعليمي تفاعلي للسبورة الذكية والتعليم الفردي</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="py-5 space-y-6 text-sm leading-relaxed">
          {/* About section */}
          <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50">
            <div className="flex items-center gap-2 text-amber-800 dark:text-amber-300 font-bold mb-1.5">
              <Sparkles className="w-4 h-4" />
              <span>نبذة عن التطبيق والفكرة التعليمية</span>
            </div>
            <p className="text-slate-700 dark:text-slate-300">
              صُمم هذا التطبيق التفاعلي خصيصاً لمساعدة طلاب الصفوف الأولى (رياض الأطفال والابتدائي) على إتقان القراءة والتهجئة العربية من خلال الجمع المرئي والصوتي بين الحركات القصيرة (الفتحة، الضمة، الكسرة)، والمدود الطويلة (الألف، الواو، الياء)، والتنوين، بالإضافة إلى تقنية التقطيع والتحليل الصوتي والتركيب.
            </p>
          </div>

          {/* Core pedagogical blocks */}
          <div>
            <h3 className="font-bold text-base mb-3 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-500" />
              <span>الأركان التعليمية للوحة التفاعلية:</span>
            </h3>
            <div className="grid sm:grid-cols-2 gap-3">
              <div className="p-3.5 rounded-2xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50/50 dark:bg-emerald-950/20">
                <span className="font-bold text-emerald-800 dark:text-emerald-300 block mb-1">🌱 الحركات القصيرة:</span>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  تتميز بصوت زمني قصير دون إشباع (مَ - مُ - مِ)، موضحة بلون مميز لتعويد الطالب على الفرق بين الحركة والحرف.
                </p>
              </div>

              <div className="p-3.5 rounded-2xl border border-amber-200 dark:border-amber-900 bg-amber-50/50 dark:bg-amber-950/20">
                <span className="font-bold text-amber-800 dark:text-amber-300 block mb-1">📖 المدود الطويلة:</span>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  إشباع الصوت بمد حرف العلة المناسب (الألف، الواو، الياء) بمقدار حركتين صوتيتين (مَا - مُو - مِي).
                </p>
              </div>

              <div className="p-3.5 rounded-2xl border border-sky-200 dark:border-sky-900 bg-sky-50/50 dark:bg-sky-950/20">
                <span className="font-bold text-sky-800 dark:text-sky-300 block mb-1">❄️ أصوات التنوين:</span>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  نون ساكنة تلحق آخر الاسم لفظاً لا خطاً (تنوين الفتح، تنوين الضم، تنوين الكسر: مًـا، مٌ، مٍ).
                </p>
              </div>

              <div className="p-3.5 rounded-2xl border border-purple-200 dark:border-purple-900 bg-purple-50/50 dark:bg-purple-950/20">
                <span className="font-bold text-purple-800 dark:text-purple-300 block mb-1">🧩 التحليل الصوتي والتركيب:</span>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  تقسيم الكلمة إلى مقاطع صوتية علمية (الساكن مع ما قبله، المد مع الممدود) ثم دمجها بنقرة واحدة لتكوين الكلمة كاملة مع الصورة.
                </p>
              </div>
            </div>
          </div>

          {/* Interactive Whiteboard & Classroom Tips */}
          <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
            <h4 className="font-bold flex items-center gap-2 mb-2">
              <Laptop className="w-4 h-4 text-indigo-500" />
              <span>نصائح لاستخدام التطبيق في الفصل الدراسي:</span>
            </h4>
            <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-1.5 list-disc list-inside">
              <li>استخدم زر <strong>تكبير الشاشة (Fullscreen)</strong> لعرض البطاقة بوضوح تام على البروجكتر أو السبورة التفاعلية.</li>
              <li>انقر على أي بطاقة حرف لسماع صوتها الواضح فوراً، مع تكرار الطالب وراء الصوت.</li>
              <li>انقر على <strong>«قراءة الكل بالترتيب»</strong> لمراجعة جماعية ممتعة وشاملة للحرف.</li>
              <li>استخدم زر <strong>«تركيب الكلمة»</strong> لتشويق الطلاب بمؤثرات الاحتفال وقصاصات البهجة عند اكتمال الكلمة!</li>
              <li>يمكن طباعة اللوحة عبر زر <strong>الطباعة</strong> لتوزيعها كأوراق عمل وتلوين ونسخ للطلاب في منازلهم.</li>
            </ul>
          </div>

          {/* Keyboard shortcuts */}
          <div className="p-4 rounded-2xl bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-200 dark:border-indigo-900">
            <h4 className="font-bold text-indigo-900 dark:text-indigo-300 flex items-center gap-2 mb-2">
              <Keyboard className="w-4 h-4" />
              <span>اختصارات لوحة المفاتيح المفيدة للمعلم:</span>
            </h4>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="flex items-center justify-between p-2 rounded-xl bg-white/70 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                <span className="text-slate-500">مسطرة المسافة (Space)</span>
                <span className="font-bold">نطق الكلمة كاملة</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-xl bg-white/70 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                <span className="text-slate-500">الأسهم (← / →)</span>
                <span className="font-bold">التنقل بين الحروف</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-xl bg-white/70 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                <span className="text-slate-500">المفتاح F</span>
                <span className="font-bold">ملء الشاشة</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-xl bg-white/70 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                <span className="text-slate-500">الأرقام 1, 2, 3</span>
                <span className="font-bold">نطق المقاطع الصوتية</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="py-2.5 px-6 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-bold transition shadow-md"
          >
            فهمت، شكراً لك!
          </button>
        </div>
      </div>
    </div>
  );
};
