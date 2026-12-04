import React, { useState, useEffect } from 'react';
import { Volume2, Sliders, X, Check, VolumeX, Play, Sparkles, Type } from 'lucide-react';
import { SoundSettings, speakArabic, playSoundEffect } from '../utils/audio';

export type SupportedFont = 'font-kid' | 'font-cairo' | 'font-amiri' | 'font-tajawal' | 'font-noto' | 'font-readex';

export interface FontOption {
  id: SupportedFont;
  name: string;
  preview: string;
}

export const FONT_OPTIONS: FontOption[] = [
  { id: 'font-kid', name: 'خط بالو (مرح للأطفال - الافتراضي)', preview: 'أ ب ت' },
  { id: 'font-noto', name: 'خط نوتو نسخ (كتابي رسمي - معتمد)', preview: 'أ ب ت' },
  { id: 'font-cairo', name: 'خط كايرو (عصري ومدرسي)', preview: 'أ ب ت' },
  { id: 'font-amiri', name: 'خط أميري (نسخ أصيل)', preview: 'أ ب ت' },
  { id: 'font-tajawal', name: 'خط تجوال (واضح ومريح)', preview: 'أ ب ت' },
  { id: 'font-readex', name: 'خط ريدكس (هندسي مبسط)', preview: 'أ ب ت' },
];

interface SoundSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: SoundSettings;
  onSaveSettings: (settings: SoundSettings) => void;
  currentFont: SupportedFont;
  onChangeFont: (font: SupportedFont) => void;
  isDark: boolean;
}

export const SoundSettingsModal: React.FC<SoundSettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onSaveSettings,
  currentFont,
  onChangeFont,
  isDark,
}) => {
  const [localSettings, setLocalSettings] = useState<SoundSettings>(settings);
  const [localFont, setLocalFont] = useState<SupportedFont>(currentFont);
  const [isPlayingTest, setIsPlayingTest] = useState(false);

  useEffect(() => {
    setLocalSettings(settings);
  }, [settings]);

  useEffect(() => {
    setLocalFont(currentFont);
  }, [currentFont]);

  if (!isOpen) return null;

  const handleTestVoice = async () => {
    setIsPlayingTest(true);
    playSoundEffect('chime');
    await speakArabic('/audio/vowels/baa_fatha.mp3', localSettings);
    await speakArabic('/audio/words/baa.mp3', localSettings);
    setIsPlayingTest(false);
  };

  const handleSave = () => {
    playSoundEffect('click');
    onSaveSettings(localSettings);
    onChangeFont(localFont);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div 
        className={`w-full max-w-lg rounded-3xl p-6 shadow-2xl transition-all border ${
          isDark 
            ? 'bg-slate-900 border-slate-700 text-slate-100' 
            : 'bg-white border-amber-200 text-slate-800'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-500 text-white flex items-center justify-center shadow-md">
              <Sliders className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold">الإعدادات العامة والصوت</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">ضبط نوع الخط وسرعة القراءة والصوت والمؤثرات</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="py-5 space-y-5">
          {/* Font selection (moved from TopNav) */}
          <div>
            <label className="block text-sm font-bold mb-2 flex items-center gap-2">
              <Type className="w-4 h-4 text-amber-600" />
              <span>نوع الخط العربي</span>
            </label>
            <select
              value={localFont}
              onChange={(e) => {
                playSoundEffect('click');
                const nextFont = e.target.value as SupportedFont;
                setLocalFont(nextFont);
                onChangeFont(nextFont);
              }}
              className="w-full px-4 py-3 rounded-2xl border text-sm font-bold transition focus:outline-none focus:ring-2 focus:ring-amber-500 bg-slate-50 border-slate-300 text-slate-900 cursor-pointer"
            >
              {FONT_OPTIONS.map((font) => (
                <option key={font.id} value={font.id}>
                  {font.name}
                </option>
              ))}
            </select>
          </div>

          {/* Recorded voice indicator */}
          <div className="p-3.5 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Volume2 className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <div>
                <p className="text-sm font-bold text-slate-800 dark:text-slate-100">الصوت البشري المسجل</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">نطق واضح وسليم لجميع الحروف والحركات والكلمات</p>
              </div>
            </div>
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300">
              مفعّل
            </span>
          </div>

          {/* Reading Speed Slider */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-bold">سرعة النطق والقراءة</label>
              <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300">
                {localSettings.rate <= 0.75 ? 'بطيء جداً (تمهيدي للأطفال)' : localSettings.rate <= 0.9 ? 'هادئ ومناسب للتهجئة' : 'عادي'} ({localSettings.rate}x)
              </span>
            </div>
            <input
              type="range"
              min="0.5"
              max="1.2"
              step="0.05"
              value={localSettings.rate}
              onChange={(e) => setLocalSettings({ ...localSettings, rate: parseFloat(e.target.value) })}
              className="w-full h-2.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-600"
            />
            <div className="flex justify-between text-[11px] text-slate-400 mt-1">
              <span>بطيء للمبتدئين</span>
              <span>معتدل</span>
              <span>سريع</span>
            </div>
          </div>

          {/* Volume Slider */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-bold flex items-center gap-2">
                {localSettings.volume === 0 ? <VolumeX className="w-4 h-4 text-rose-500" /> : <Volume2 className="w-4 h-4 text-indigo-500" />}
                <span>مستوى الصوت العام</span>
              </label>
              <span className="text-xs font-bold text-slate-500">{Math.round(localSettings.volume * 100)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={localSettings.volume}
              onChange={(e) => setLocalSettings({ ...localSettings, volume: parseFloat(e.target.value) })}
              className="w-full h-2.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-600"
            />
          </div>

          {/* Sound Effects Toggle */}
          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold">مؤثرات التشجيع والتصفيق</p>
                <p className="text-xs text-slate-500">أصوات نغمية مبهجة عند الضغط والتركيب الصحيح</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                const nextState = !localSettings.effectsEnabled;
                setLocalSettings({ ...localSettings, effectsEnabled: nextState });
                if (nextState) playSoundEffect('success');
              }}
              className={`w-12 h-6 rounded-full transition-colors relative ${
                localSettings.effectsEnabled ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <div 
                className={`w-5 h-5 rounded-full bg-white transition-transform transform shadow-md ${
                  localSettings.effectsEnabled ? 'translate-x-1' : '-translate-x-6'
                }`}
              />
            </button>
          </div>

          {/* Test Voice Button */}
          <button
            type="button"
            onClick={handleTestVoice}
            disabled={isPlayingTest}
            className="w-full py-2.5 px-4 rounded-2xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 font-bold text-sm hover:bg-indigo-100 transition flex items-center justify-center gap-2"
          >
            <Play className={`w-4 h-4 ${isPlayingTest ? 'animate-spin' : ''}`} />
            <span>{isPlayingTest ? 'جاري الاستماع...' : 'تجربة نطق الحرف والكلمة الآن'}</span>
          </button>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
          <button
            onClick={handleSave}
            className="flex-1 py-3 px-5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-bold shadow-lg shadow-indigo-600/25 transition flex items-center justify-center gap-2"
          >
            <Check className="w-5 h-5" />
            <span>تطبيق الإعدادات</span>
          </button>
          <button
            onClick={onClose}
            className="py-3 px-5 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 font-semibold transition"
          >
            إلغاء
          </button>
        </div>
      </div>
    </div>
  );
};
