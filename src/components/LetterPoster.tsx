import React, { useState } from 'react';
import { 
  Sprout, 
  BookOpen, 
  Sparkles, 
  Volume2, 
  ArrowLeft, 
  Flower2,
  ChevronRight,
  ChevronLeft,
  Eye
} from 'lucide-react';
import { LetterItem } from '../data/lettersData';
import { playSoundEffect, speakArabic, SoundSettings } from '../utils/audio';

interface LetterPosterProps {
  letterData: LetterItem;
  soundSettings: SoundSettings;
  isDark: boolean;
  onAwardStar: () => void;
  onPrevLetter: () => void;
  onNextLetter: () => void;
  showTopNav?: boolean;
  onShowTopNav?: () => void;
}

export const LetterPoster: React.FC<LetterPosterProps> = ({
  letterData,
  soundSettings,
  isDark,
  onPrevLetter,
  onNextLetter,
  showTopNav = true,
  onShowTopNav,
}) => {
  const [activeHighlight, setActiveHighlight] = useState<string | null>(null);

  // Play ONLY the exact letter sound, syllable, or word directly with no explanation
  const handleItemClick = async (id: string, textToSpeak: string, chimeType: 'click' | 'chime' | 'success' | 'cheer' = 'chime') => {
    if (!textToSpeak || textToSpeak === 'ـ') return;
    setActiveHighlight(id);
    if (soundSettings.effectsEnabled) {
      playSoundEffect(chimeType);
    }
    await speakArabic(textToSpeak, soundSettings);
    setActiveHighlight(null);
  };

  return (
    <div className="w-full max-w-4xl lg:max-w-[980px] mx-auto my-0.5 sm:my-1">
      
      {/* Educational Poster Outer Frame - صغر الإطار البرتقالي ونسقت أبعاده لملائمة شاشة الحاسوب كاملة */}
      <div 
        className={`print-page rounded-2xl sm:rounded-3xl p-2 sm:p-3.5 lg:p-4 transition-all duration-300 border-2 sm:border-4 shadow-xl relative ${
          isDark 
            ? 'bg-[#FCF9F2] border-amber-400 text-slate-800 shadow-amber-900/10' 
            : 'bg-[#FFFDF9] border-amber-400 text-slate-800 shadow-amber-900/10'
        }`}
      >
        
        {/* Top Decorative App Header Ribbon */}
        <div className="relative mb-2 sm:mb-2.5">
          <div className="flex flex-wrap items-center justify-between gap-1.5 sm:gap-2">
            
            {/* Target Letter Frame & Letter Shapes Beside It (مثلاً: ف وبجانبها إطارات: فـ  ـفـ  ـف) */}
            <div className="flex items-center gap-1 sm:gap-1.5 bg-amber-500/10 dark:bg-amber-500/15 p-1 rounded-xl sm:rounded-2xl border border-amber-300/80 dark:border-amber-600/50 shadow-xs">
              {/* Main Target Studied Letter Frame */}
              <button
                onClick={() => handleItemClick('studied-letter-badge', letterData.letterAudioUrl, 'click')}
                className="flex items-center justify-center p-1 rounded-lg sm:rounded-xl bg-gradient-to-tr from-amber-400 via-amber-500 to-orange-500 text-white shadow-md shadow-amber-500/20 border border-amber-300 hover:scale-105 active:scale-95 transition-all group cursor-pointer w-8 h-8 sm:w-10 sm:h-10 shrink-0"
                title={`الحرف المدروس: حرف ${letterData.name}`}
              >
                <span className="text-xl sm:text-2xl font-black drop-shadow group-hover:scale-110 transition-transform">
                  {letterData.letter}
                </span>
              </button>

              {/* Separator Colon */}
              <span className="text-amber-600 dark:text-amber-400 font-black text-xs sm:text-sm px-0.5">:</span>

              {/* Shapes of the letter: أول الكلمة (فـ) - وسط الكلمة (ـفـ) - آخر الكلمة (ـف) — عرض بصري صامت */}
              <div className="flex items-center gap-1 select-none">
                {/* 1. أول الكلمة (مثلاً: فـ) */}
                <div
                  className="flex flex-col items-center justify-center px-1.5 py-0.5 rounded-lg border border-amber-200 dark:border-slate-700 bg-white/90 dark:bg-slate-800/90 min-w-[32px] sm:min-w-[38px] h-8 sm:h-10"
                  title={`أول الكلمة: ${letterData.shapes.initial.text}`}
                >
                  <span className="text-[8px] sm:text-[9px] font-bold text-amber-700 dark:text-amber-300 leading-none">أول</span>
                  <span className="text-base sm:text-lg font-black text-slate-900 dark:text-white leading-tight">
                    {letterData.shapes.initial.text}
                  </span>
                </div>

                {/* 2. وسط الكلمة (مثلاً: ـفـ) */}
                <div
                  className="flex flex-col items-center justify-center px-1.5 py-0.5 rounded-lg border border-amber-200 dark:border-slate-700 bg-white/90 dark:bg-slate-800/90 min-w-[32px] sm:min-w-[38px] h-8 sm:h-10"
                  title={`وسط الكلمة: ${letterData.shapes.medial.text}`}
                >
                  <span className="text-[8px] sm:text-[9px] font-bold text-amber-700 dark:text-amber-300 leading-none">وسط</span>
                  <span className="text-base sm:text-lg font-black text-slate-900 dark:text-white leading-tight">
                    {letterData.shapes.medial.text}
                  </span>
                </div>

                {/* 3. آخر الكلمة (مثلاً: ـف أو ـت مبسوطة) */}
                <div
                  className="flex flex-col items-center justify-center px-1.5 py-0.5 rounded-lg border border-amber-200 dark:border-slate-700 bg-white/90 dark:bg-slate-800/90 min-w-[32px] sm:min-w-[38px] h-8 sm:h-10"
                  title={`${letterData.shapes.final.title}: ${letterData.shapes.final.text}`}
                >
                  <span className="text-[8px] sm:text-[9px] font-bold text-amber-700 dark:text-amber-300 leading-none">
                    {letterData.letter === 'ت' ? 'مبسوطة' : 'آخر'}
                  </span>
                  <span className="text-base sm:text-lg font-black text-slate-900 dark:text-white leading-tight">
                    {letterData.shapes.final.text}
                  </span>
                </div>

                {/* 4. تاء مربوطة في آخر الكلمة: ـة (خاصة بحرف التاء) */}
                {letterData.shapes.finalMarbuta && (
                  <div
                    className="flex flex-col items-center justify-center px-1.5 py-0.5 rounded-lg border border-amber-200 dark:border-slate-700 bg-white/90 dark:bg-slate-800/90 min-w-[32px] sm:min-w-[38px] h-8 sm:h-10"
                    title="تاء مربوطة: ـة"
                  >
                    <span className="text-[8px] sm:text-[9px] font-bold text-amber-700 dark:text-amber-300 leading-none">مربوطة</span>
                    <span className="text-base sm:text-lg font-black text-slate-900 dark:text-white leading-tight">
                      {letterData.shapes.finalMarbuta.text}
                    </span>
                  </div>
                )}
              </div>

              {/* Divider + Two Letter Navigation Buttons: الحرف السابق & الحرف اللاحق */}
              <div className="w-px h-6 bg-amber-300/70 dark:bg-amber-600/50 mx-0.5 shrink-0" />
              <div className="flex items-center gap-1 no-print">
                <button
                  onClick={() => {
                    if (soundSettings.effectsEnabled) playSoundEffect('click');
                    onPrevLetter();
                  }}
                  className="flex items-center gap-0.5 px-1.5 sm:px-2 py-0.5 rounded-lg border border-amber-300 dark:border-slate-700 bg-white/95 dark:bg-slate-800/95 hover:border-amber-500 hover:bg-amber-100 dark:hover:bg-slate-700 text-amber-800 dark:text-amber-200 font-bold text-[10px] sm:text-xs transition-all cursor-pointer active:scale-95 h-8 sm:h-10 shrink-0"
                  title="الحرف السابق"
                >
                  <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  <span>السابق</span>
                </button>
                <button
                  onClick={() => {
                    if (soundSettings.effectsEnabled) playSoundEffect('click');
                    onNextLetter();
                  }}
                  className="flex items-center gap-0.5 px-1.5 sm:px-2 py-0.5 rounded-lg border border-amber-300 dark:border-slate-700 bg-white/95 dark:bg-slate-800/95 hover:border-amber-500 hover:bg-amber-100 dark:hover:bg-slate-700 text-amber-800 dark:text-amber-200 font-bold text-[10px] sm:text-xs transition-all cursor-pointer active:scale-95 h-8 sm:h-10 shrink-0"
                  title="الحرف اللاحق"
                >
                  <span>اللاحق</span>
                  <ChevronLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </button>
              </div>
            </div>

            {/* Central Curved Ribbon Banner (Compact) */}
            <div className="mx-auto sm:mx-1 shrink-0">
              <div 
                key={letterData.letter}
                className="relative py-1 sm:py-1.5 px-2.5 sm:px-4 rounded-full bg-gradient-to-r from-blue-700 via-indigo-600 to-blue-700 text-white shadow-sm text-center border border-amber-300 transform hover:scale-[1.01] transition-all duration-300 flex items-center justify-center gap-1 sm:gap-1.5"
              >
                {/* Decorative flowers left */}
                <div className="flex items-center gap-0.5 text-amber-300">
                  <Flower2 className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-amber-300 text-amber-200" />
                  <span className="text-emerald-400 text-[10px] hidden sm:inline">🌿</span>
                </div>

                <h2 className="text-[11px] sm:text-xs lg:text-sm font-black tracking-wide drop-shadow-sm whitespace-nowrap">
                  حرف {letterData.name} مع الحركات والمدود
                </h2>

                {/* Decorative flowers right */}
                <div className="flex items-center gap-0.5 text-amber-300">
                  <span className="text-emerald-400 text-[10px] hidden sm:inline">🌿</span>
                  <Flower2 className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-amber-300 text-amber-200" />
                </div>
              </div>
            </div>

            {/* Top Left (in RTL): Eye icon to restore toolbar when hidden */}
            {!showTopNav && onShowTopNav && (
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  onClick={() => {
                    if (soundSettings.effectsEnabled) playSoundEffect('click');
                    onShowTopNav();
                  }}
                  className="no-print p-1.5 sm:p-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-700 transition cursor-pointer"
                  title="إظهار شريط الأدوات"
                  aria-label="إظهار شريط الأدوات"
                >
                  <Eye className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* SECTION 1: Top Row (الحركات القصيرة + المدود) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-2 sm:gap-2.5 mb-2">
          
          {/* RIGHT PART: الحركات القصيرة (Short Vowels) - أخضر فاتح ذو شفافية منخفضة */}
          <div className="flex rounded-xl sm:rounded-2xl border-2 border-emerald-500/60 overflow-hidden shadow-xs bg-emerald-500/10 dark:bg-emerald-500/15 backdrop-blur-xs">
            {/* Green Vertical Badge */}
            <div className="w-8 sm:w-10 bg-gradient-to-b from-emerald-500 to-green-600 text-white flex flex-col items-center justify-center py-2 px-0.5 text-center font-black select-none border-l-2 border-emerald-600 shadow-inner">
              <Sprout className="w-4 h-4 mb-1 text-emerald-100" />
              <span className="text-[10px] sm:text-xs leading-tight [writing-mode:vertical-rl] tracking-wider">
                الحركات القصيرة
              </span>
            </div>

            {/* 3 Columns: الفتحة - الضمة - الكسرة (مع السطر المتقطع المرتفع مناسباً مع الحروف) */}
            <div className="flex-1 grid grid-cols-3 divide-x divide-x-reverse divide-emerald-200/80 dark:divide-emerald-800/80 p-1.5 sm:p-2 gap-1.5">
              
              {/* الفتحة (Fat-ha) */}
              <div 
                onClick={() => handleItemClick('fatha', letterData.shortVowels.fatha.audioUrl)}
                className={`flex flex-col rounded-xl border transition-all cursor-pointer group p-1 ${
                  activeHighlight === 'fatha' 
                    ? 'border-emerald-500 bg-emerald-100 dark:bg-emerald-900/60 ring-2 ring-emerald-300/70 scale-105 shadow-md' 
                    : 'border-emerald-300/80 dark:border-emerald-700/60 bg-white/80 dark:bg-slate-800/80 hover:border-emerald-400 hover:shadow-xs'
                }`}
              >
                <div className="py-0.5 px-1 rounded-lg bg-gradient-to-r from-emerald-500 to-green-600 text-white font-black text-center text-[10px] sm:text-xs shadow-xs mb-1">
                  {letterData.shortVowels.fatha.title}
                </div>
                <div className="flex-1 flex items-center justify-center min-h-[58px] sm:min-h-[66px] lg:min-h-[70px] relative px-1">
                  {/* Raised School Notebook Writing Baseline */}
                  <div className="absolute inset-x-2 sm:inset-x-3 top-1/2 translate-y-[5px] sm:translate-y-[6px] lg:translate-y-[7px] border-b-2 border-dashed border-slate-400/90 dark:border-slate-500/90 pointer-events-none z-0"></div>
                  <div className="relative z-10 text-3xl sm:text-4xl lg:text-[42px] leading-none font-bold text-slate-900 dark:text-white transition-transform group-hover:scale-110 select-none">
                    {letterData.shortVowels.fatha.text}
                  </div>
                </div>
              </div>

              {/* الضمة (Damma) */}
              <div 
                onClick={() => handleItemClick('damma', letterData.shortVowels.damma.audioUrl)}
                className={`flex flex-col rounded-xl border transition-all cursor-pointer group p-1 ${
                  activeHighlight === 'damma' 
                    ? 'border-emerald-500 bg-emerald-100 dark:bg-emerald-900/60 ring-2 ring-emerald-300/70 scale-105 shadow-md' 
                    : 'border-emerald-300/80 dark:border-emerald-700/60 bg-white/80 dark:bg-slate-800/80 hover:border-emerald-400 hover:shadow-xs'
                }`}
              >
                <div className="py-0.5 px-1 rounded-lg bg-gradient-to-r from-emerald-500 to-green-600 text-white font-black text-center text-[10px] sm:text-xs shadow-xs mb-1">
                  {letterData.shortVowels.damma.title}
                </div>
                <div className="flex-1 flex items-center justify-center min-h-[58px] sm:min-h-[66px] lg:min-h-[70px] relative px-1">
                  {/* Raised School Notebook Writing Baseline */}
                  <div className="absolute inset-x-2 sm:inset-x-3 top-1/2 translate-y-[5px] sm:translate-y-[6px] lg:translate-y-[7px] border-b-2 border-dashed border-slate-400/90 dark:border-slate-500/90 pointer-events-none z-0"></div>
                  <div className="relative z-10 text-3xl sm:text-4xl lg:text-[42px] leading-none font-bold text-slate-900 dark:text-white transition-transform group-hover:scale-110 select-none">
                    {letterData.shortVowels.damma.text}
                  </div>
                </div>
              </div>

              {/* الكسرة (Kasra) */}
              <div 
                onClick={() => handleItemClick('kasra', letterData.shortVowels.kasra.audioUrl)}
                className={`flex flex-col rounded-xl border transition-all cursor-pointer group p-1 ${
                  activeHighlight === 'kasra' 
                    ? 'border-emerald-500 bg-emerald-100 dark:bg-emerald-900/60 ring-2 ring-emerald-300/70 scale-105 shadow-md' 
                    : 'border-emerald-300/80 dark:border-emerald-700/60 bg-white/80 dark:bg-slate-800/80 hover:border-emerald-400 hover:shadow-xs'
                }`}
              >
                <div className="py-0.5 px-1 rounded-lg bg-gradient-to-r from-emerald-500 to-green-600 text-white font-black text-center text-[10px] sm:text-xs shadow-xs mb-1">
                  {letterData.shortVowels.kasra.title}
                </div>
                <div className="flex-1 flex items-center justify-center min-h-[58px] sm:min-h-[66px] lg:min-h-[70px] relative px-1">
                  {/* Raised School Notebook Writing Baseline */}
                  <div className="absolute inset-x-2 sm:inset-x-3 top-1/2 translate-y-[5px] sm:translate-y-[6px] lg:translate-y-[7px] border-b-2 border-dashed border-slate-400/90 dark:border-slate-500/90 pointer-events-none z-0"></div>
                  <div className="relative z-10 text-3xl sm:text-4xl lg:text-[42px] leading-none font-bold text-slate-900 dark:text-white transition-transform group-hover:scale-110 select-none">
                    {letterData.shortVowels.kasra.text}
                  </div>
                </div>
              </div>

            </div>
          </div>

          {/* LEFT PART: المدود (Long Vowels) - برتقالي فاتح شفاف */}
          <div className="flex rounded-xl sm:rounded-2xl border-2 border-orange-500/60 overflow-hidden shadow-xs bg-orange-500/10 dark:bg-orange-500/15 backdrop-blur-xs">
            {/* Orange Vertical Badge */}
            <div className="w-8 sm:w-10 bg-gradient-to-b from-orange-500 to-amber-600 text-white flex flex-col items-center justify-center py-2 px-0.5 text-center font-black select-none border-l-2 border-orange-600 shadow-inner">
              <BookOpen className="w-4 h-4 mb-1 text-orange-100" />
              <span className="text-[10px] sm:text-xs leading-tight [writing-mode:vertical-rl] tracking-wider">
                المدود
              </span>
            </div>

            {/* 3 Columns: الألف المدية - الواو المدية - الياء المدية */}
            <div className="flex-1 grid grid-cols-3 divide-x divide-x-reverse divide-orange-200/80 dark:divide-orange-800/80 p-1.5 sm:p-2 gap-1.5">
              
              {/* الألف المدية */}
              <div 
                onClick={() => handleItemClick('alif', letterData.longVowels.alif.audioUrl)}
                className={`flex flex-col rounded-xl border transition-all cursor-pointer group p-1 ${
                  activeHighlight === 'alif' 
                    ? 'border-orange-500 bg-orange-100 dark:bg-orange-900/60 ring-2 ring-orange-300/70 scale-105 shadow-md' 
                    : 'border-orange-300/80 dark:border-orange-700/60 bg-white/80 dark:bg-slate-800/80 hover:border-orange-400 hover:shadow-xs'
                }`}
              >
                <div className="py-0.5 px-1 rounded-lg bg-gradient-to-r from-orange-500 to-amber-600 text-white font-black text-center text-[10px] sm:text-xs shadow-xs mb-1">
                  {letterData.longVowels.alif.title}
                </div>
                <div className="flex-1 flex items-center justify-center min-h-[58px] sm:min-h-[66px] lg:min-h-[70px] relative px-1">
                  {/* Raised School Notebook Writing Baseline */}
                  <div className="absolute inset-x-2 sm:inset-x-3 top-1/2 translate-y-[5px] sm:translate-y-[6px] lg:translate-y-[7px] border-b-2 border-dashed border-slate-400/90 dark:border-slate-500/90 pointer-events-none z-0"></div>
                  <div className="relative z-10 text-3xl sm:text-4xl lg:text-[42px] leading-none font-bold text-slate-900 dark:text-white transition-transform group-hover:scale-110 select-none">
                    {letterData.longVowels.alif.text}
                  </div>
                </div>
              </div>

              {/* الواو المدية */}
              <div 
                onClick={() => handleItemClick('waw', letterData.longVowels.waw.audioUrl)}
                className={`flex flex-col rounded-xl border transition-all cursor-pointer group p-1 ${
                  activeHighlight === 'waw' 
                    ? 'border-orange-500 bg-orange-100 dark:bg-orange-900/60 ring-2 ring-orange-300/70 scale-105 shadow-md' 
                    : 'border-orange-300/80 dark:border-orange-700/60 bg-white/80 dark:bg-slate-800/80 hover:border-orange-400 hover:shadow-xs'
                }`}
              >
                <div className="py-0.5 px-1 rounded-lg bg-gradient-to-r from-orange-500 to-amber-600 text-white font-black text-center text-[10px] sm:text-xs shadow-xs mb-1">
                  {letterData.longVowels.waw.title}
                </div>
                <div className="flex-1 flex items-center justify-center min-h-[58px] sm:min-h-[66px] lg:min-h-[70px] relative px-1">
                  {/* Raised School Notebook Writing Baseline */}
                  <div className="absolute inset-x-2 sm:inset-x-3 top-1/2 translate-y-[5px] sm:translate-y-[6px] lg:translate-y-[7px] border-b-2 border-dashed border-slate-400/90 dark:border-slate-500/90 pointer-events-none z-0"></div>
                  <div className="relative z-10 text-3xl sm:text-4xl lg:text-[42px] leading-none font-bold text-slate-900 dark:text-white transition-transform group-hover:scale-110 select-none">
                    {letterData.longVowels.waw.text}
                  </div>
                </div>
              </div>

              {/* الياء المدية */}
              <div 
                onClick={() => handleItemClick('yaa', letterData.longVowels.yaa.audioUrl)}
                className={`flex flex-col rounded-xl border transition-all cursor-pointer group p-1 ${
                  activeHighlight === 'yaa' 
                    ? 'border-orange-500 bg-orange-100 dark:bg-orange-900/60 ring-2 ring-orange-300/70 scale-105 shadow-md' 
                    : 'border-orange-300/80 dark:border-orange-700/60 bg-white/80 dark:bg-slate-800/80 hover:border-orange-400 hover:shadow-xs'
                }`}
              >
                <div className="py-0.5 px-1 rounded-lg bg-gradient-to-r from-orange-500 to-amber-600 text-white font-black text-center text-[10px] sm:text-xs shadow-xs mb-1">
                  {letterData.longVowels.yaa.title}
                </div>
                <div className="flex-1 flex items-center justify-center min-h-[58px] sm:min-h-[66px] lg:min-h-[70px] relative px-1">
                  {/* Raised School Notebook Writing Baseline */}
                  <div className="absolute inset-x-2 sm:inset-x-3 top-1/2 translate-y-[5px] sm:translate-y-[6px] lg:translate-y-[7px] border-b-2 border-dashed border-slate-400/90 dark:border-slate-500/90 pointer-events-none z-0"></div>
                  <div className="relative z-10 text-3xl sm:text-4xl lg:text-[42px] leading-none font-bold text-slate-900 dark:text-white transition-transform group-hover:scale-110 select-none">
                    {letterData.longVowels.yaa.text}
                  </div>
                </div>
              </div>

            </div>
          </div>

        </div>

        {/* SECTION 2: Middle Row - التنوين (Tanwin) - أزرق فاتح ذو شفافية منخفضة */}
        <div className="mb-2">
          <div className="flex rounded-xl sm:rounded-2xl border-2 border-sky-500/60 overflow-hidden shadow-xs bg-sky-500/10 dark:bg-sky-500/15 backdrop-blur-xs">
            {/* Blue Vertical Badge */}
            <div className="w-8 sm:w-10 bg-gradient-to-b from-sky-500 to-blue-600 text-white flex flex-col items-center justify-center py-2 px-0.5 text-center font-black select-none border-l-2 border-sky-600 shadow-inner">
              <Sparkles className="w-4 h-4 mb-1 text-sky-100" />
              <span className="text-[10px] sm:text-xs leading-tight [writing-mode:vertical-rl] tracking-wider">
                التنوين
              </span>
            </div>

            {/* 3 Columns: تنوين الفتح - تنوين الضم - تنوين الكسر */}
            <div className="flex-1 grid grid-cols-3 divide-x divide-x-reverse divide-sky-200/80 dark:divide-sky-800/80 p-1.5 sm:p-2 gap-1.5 sm:gap-2">
              
              {/* تنوين الفتح */}
              <div 
                onClick={() => handleItemClick('tanwin-fath', letterData.tanwin.fath.audioUrl)}
                className={`flex flex-col rounded-xl border transition-all cursor-pointer group p-1 ${
                  activeHighlight === 'tanwin-fath' 
                    ? 'border-sky-500 bg-sky-100 dark:bg-sky-900/60 ring-2 ring-sky-300/70 scale-105 shadow-md' 
                    : 'border-sky-300/80 dark:border-sky-700/60 bg-white/80 dark:bg-slate-800/80 hover:border-sky-400 hover:shadow-xs'
                }`}
              >
                <div className="py-0.5 px-1 rounded-lg bg-gradient-to-r from-sky-500 to-blue-600 text-white font-black text-center text-[10px] sm:text-xs shadow-xs mb-1">
                  {letterData.tanwin.fath.title}
                </div>
                <div className="flex-1 flex items-center justify-center min-h-[54px] sm:min-h-[60px] lg:min-h-[64px] relative px-1">
                  {/* Raised School Notebook Writing Baseline */}
                  <div className="absolute inset-x-2 sm:inset-x-3 top-1/2 translate-y-[5px] sm:translate-y-[6px] lg:translate-y-[7px] border-b-2 border-dashed border-slate-400/90 dark:border-slate-500/90 pointer-events-none z-0"></div>
                  <div className="relative z-10 text-3xl sm:text-4xl lg:text-[42px] leading-none font-bold text-slate-900 dark:text-white transition-transform group-hover:scale-110 select-none">
                    {letterData.tanwin.fath.text}
                  </div>
                </div>
              </div>

              {/* تنوين الضم */}
              <div 
                onClick={() => handleItemClick('tanwin-damm', letterData.tanwin.damm.audioUrl)}
                className={`flex flex-col rounded-xl border transition-all cursor-pointer group p-1 ${
                  activeHighlight === 'tanwin-damm' 
                    ? 'border-sky-500 bg-sky-100 dark:bg-sky-900/60 ring-2 ring-sky-300/70 scale-105 shadow-md' 
                    : 'border-sky-300/80 dark:border-sky-700/60 bg-white/80 dark:bg-slate-800/80 hover:border-sky-400 hover:shadow-xs'
                }`}
              >
                <div className="py-0.5 px-1 rounded-lg bg-gradient-to-r from-sky-500 to-blue-600 text-white font-black text-center text-[10px] sm:text-xs shadow-xs mb-1">
                  {letterData.tanwin.damm.title}
                </div>
                <div className="flex-1 flex items-center justify-center min-h-[54px] sm:min-h-[60px] lg:min-h-[64px] relative px-1">
                  {/* Raised School Notebook Writing Baseline */}
                  <div className="absolute inset-x-2 sm:inset-x-3 top-1/2 translate-y-[5px] sm:translate-y-[6px] lg:translate-y-[7px] border-b-2 border-dashed border-slate-400/90 dark:border-slate-500/90 pointer-events-none z-0"></div>
                  <div className="relative z-10 text-3xl sm:text-4xl lg:text-[42px] leading-none font-bold text-slate-900 dark:text-white transition-transform group-hover:scale-110 select-none">
                    {letterData.tanwin.damm.text}
                  </div>
                </div>
              </div>

              {/* تنوين الكسر */}
              <div 
                onClick={() => handleItemClick('tanwin-kasr', letterData.tanwin.kasr.audioUrl)}
                className={`flex flex-col rounded-xl border transition-all cursor-pointer group p-1 ${
                  activeHighlight === 'tanwin-kasr' 
                    ? 'border-sky-500 bg-sky-100 dark:bg-sky-900/60 ring-2 ring-sky-300/70 scale-105 shadow-md' 
                    : 'border-sky-300/80 dark:border-sky-700/60 bg-white/80 dark:bg-slate-800/80 hover:border-sky-400 hover:shadow-xs'
                }`}
              >
                <div className="py-0.5 px-1 rounded-lg bg-gradient-to-r from-sky-500 to-blue-600 text-white font-black text-center text-[10px] sm:text-xs shadow-xs mb-1">
                  {letterData.tanwin.kasr.title}
                </div>
                <div className="flex-1 flex items-center justify-center min-h-[54px] sm:min-h-[60px] lg:min-h-[64px] relative px-1">
                  {/* Raised School Notebook Writing Baseline */}
                  <div className="absolute inset-x-2 sm:inset-x-3 top-1/2 translate-y-[5px] sm:translate-y-[6px] lg:translate-y-[7px] border-b-2 border-dashed border-slate-400/90 dark:border-slate-500/90 pointer-events-none z-0"></div>
                  <div className="relative z-10 text-3xl sm:text-4xl lg:text-[42px] leading-none font-bold text-slate-900 dark:text-white transition-transform group-hover:scale-110 select-none">
                    {letterData.tanwin.kasr.text}
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>

        {/* SECTION 3: Bottom Row - تركيب الكلمات (Word Assembly & Syllables) */}
        <div className="relative pt-1 border-t border-dotted border-purple-300 dark:border-purple-800">
          
          {/* Centered Purple Ribbon Banner: تركيب الكلمات */}
          <div className="flex justify-center -mt-3.5 sm:-mt-4 mb-1">
            <div className="px-3 sm:px-5 py-0.5 rounded-full bg-gradient-to-r from-purple-700 via-indigo-600 to-purple-700 text-white font-black text-[10px] sm:text-xs border border-amber-300 shadow-xs flex items-center gap-1.5">
              <span className="text-amber-300 text-xs">✨</span>
              <span>تركيب الكلمات</span>
              <span className="text-amber-300 text-xs">✨</span>
            </div>
          </div>

          {/* Grid: Left = Picture (الصورة), Right = Syllables + Full Word (التحليل الصوتي + الكلمة كاملة) */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-1.5 sm:gap-2 items-stretch">
            
            {/* RIGHT SIDE (cols 1-8 on md): التحليل الصوتي (Syllables) + الكلمة كاملة (Full Word) */}
            <div className="md:col-span-8 lg:col-span-8 flex flex-col gap-1.5 justify-between">
              
              {/* Row 1: التحليل الصوتي (Syllables) - بنفسجي فاتح شفافية منخفضة */}
              <div className="flex rounded-xl sm:rounded-2xl border-2 border-purple-500/60 overflow-hidden shadow-xs bg-purple-500/10 dark:bg-purple-500/15 backdrop-blur-xs">
                {/* Purple Vertical Badge: التحليل الصوتي */}
                <div className="w-7 sm:w-8.5 bg-gradient-to-b from-purple-600 to-indigo-700 text-white flex flex-col items-center justify-center py-1 px-0.5 text-center font-black select-none border-l-2 border-purple-500 shadow-inner shrink-0">
                  <Volume2 className="w-3.5 h-3.5 mb-0.5 text-purple-200" />
                  <span className="text-[9px] sm:text-[11px] leading-tight [writing-mode:vertical-rl] tracking-wider">
                    التحليل الصوتي
                  </span>
                </div>

                {/* 3 or 4 Syllable Boxes with RTL Arrows (المقطع الأول -> الثاني -> الثالث -> الرابع) */}
                <div className="flex-1 p-1 sm:p-1.5 flex items-center justify-between gap-0.5 sm:gap-1.5">
                  {letterData.wordAssembly.syllables.map((syllable, idx) => {
                    const isFourSyllables = letterData.wordAssembly.syllables.length >= 4;
                    const themeStyles = [
                      {
                        active: 'border-rose-500 bg-rose-100 dark:bg-rose-950/70 ring-2 ring-rose-400/50 scale-105 shadow-xs',
                        idle: 'border-rose-300/80 dark:border-rose-800 bg-white/85 dark:bg-slate-800/85 hover:border-rose-400 hover:shadow-xs',
                        header: 'from-rose-500 to-pink-600',
                      },
                      {
                        active: 'border-sky-500 bg-sky-100 dark:bg-sky-950/70 ring-2 ring-sky-400/50 scale-105 shadow-xs',
                        idle: 'border-sky-300/80 dark:border-sky-800 bg-white/85 dark:bg-slate-800/85 hover:border-sky-400 hover:shadow-xs',
                        header: 'from-sky-500 to-blue-600',
                      },
                      {
                        active: 'border-emerald-500 bg-emerald-100 dark:bg-emerald-950/70 ring-2 ring-emerald-400/50 scale-105 shadow-xs',
                        idle: 'border-emerald-300/80 dark:border-emerald-800 bg-white/85 dark:bg-slate-800/85 hover:border-emerald-400 hover:shadow-xs',
                        header: 'from-emerald-500 to-green-600',
                      },
                      {
                        active: 'border-amber-500 bg-amber-100 dark:bg-amber-950/70 ring-2 ring-amber-400/50 scale-105 shadow-xs',
                        idle: 'border-amber-300/80 dark:border-amber-800 bg-white/85 dark:bg-slate-800/85 hover:border-amber-400 hover:shadow-xs',
                        header: 'from-amber-500 to-orange-600',
                      },
                    ][idx] || {
                      active: 'border-purple-500 bg-purple-100 ring-2 ring-purple-400/50 scale-105 shadow-xs',
                      idle: 'border-purple-300/80 bg-white/85 hover:border-purple-400 hover:shadow-xs',
                      header: 'from-purple-500 to-indigo-600',
                    };

                    const highlightKey = `syllable-${syllable.order}`;

                    return (
                      <React.Fragment key={highlightKey}>
                        {idx > 0 && (
                          <div className="flex items-center justify-center text-purple-600 dark:text-purple-400 font-black px-0 sm:px-0.5 shrink-0">
                            <ArrowLeft className={`${isFourSyllables ? 'w-3 h-3 sm:w-3.5 sm:h-3.5' : 'w-3.5 h-3.5 sm:w-4 sm:h-4'} stroke-[2.5]`} />
                          </div>
                        )}
                        <div
                          onClick={() => handleItemClick(highlightKey, syllable.audioUrl || syllable.text)}
                          className={`flex-1 min-w-0 flex flex-col rounded-lg sm:rounded-xl border p-0.5 sm:p-1 cursor-pointer transition-all duration-200 group ${
                            activeHighlight === highlightKey ? themeStyles.active : themeStyles.idle
                          }`}
                        >
                          <div className={`py-0.5 px-1 rounded-md bg-gradient-to-r ${themeStyles.header} text-white font-black text-center ${isFourSyllables ? 'text-[8px] sm:text-[9.5px]' : 'text-[9px] sm:text-[10px]'} shadow-xs mb-0.5 truncate`}>
                            {syllable.title}
                          </div>
                          <div className="flex-1 flex items-center justify-center min-h-[34px] sm:min-h-[40px] lg:min-h-[44px]">
                            <span className={`${isFourSyllables ? 'text-lg sm:text-xl lg:text-2xl' : 'text-xl sm:text-2xl lg:text-3xl'} leading-none font-black text-slate-900 dark:text-white group-hover:scale-110 transition-transform`}>
                              {syllable.text}
                            </span>
                          </div>
                        </div>
                      </React.Fragment>
                    );
                  })}
                </div>
              </div>

              {/* Row 2: الكلمة كاملة (Full Word) - أحمر فاتح شفافية منخفضة */}
              <div className="flex rounded-xl sm:rounded-2xl border-2 border-rose-500/60 overflow-hidden shadow-xs bg-rose-500/10 dark:bg-rose-500/15 backdrop-blur-xs">
                {/* Vertical Badge: الكلمة كاملة (أحمر) */}
                <div className="w-7 sm:w-8.5 bg-gradient-to-b from-rose-500 to-red-600 text-white flex flex-col items-center justify-center py-1 px-0.5 text-center font-black select-none border-l-2 border-rose-500 shadow-inner shrink-0">
                  <BookOpen className="w-3.5 h-3.5 mb-0.5 text-rose-100" />
                  <span className="text-[9px] sm:text-[11px] leading-tight [writing-mode:vertical-rl] tracking-wider">
                    الكلمة كاملة
                  </span>
                </div>

                {/* Large Word Display Card (فقط الكلمة دون أي شرح) */}
                <div 
                  onClick={() => handleItemClick('full-word', letterData.wordAssembly.wordAudioUrl, 'success')}
                  className={`flex-1 flex items-center justify-center p-1.5 sm:p-2 cursor-pointer transition-all duration-300 relative group min-h-[44px] sm:min-h-[50px] lg:min-h-[54px] ${
                    activeHighlight === 'full-word'
                      ? 'bg-rose-100 dark:bg-rose-900/60 ring-2 ring-rose-400 scale-[1.01] shadow-xs'
                      : 'bg-white/85 dark:bg-slate-800/85 hover:bg-rose-50/50'
                  }`}
                  title="انقر لسماع الكلمة"
                >
                  <span className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 dark:text-white tracking-wider block transition-transform group-hover:scale-105 leading-none">
                    {letterData.wordAssembly.word}
                  </span>
                </div>
              </div>

            </div>

            {/* LEFT SIDE (cols 9-12 on md): Picture of the Word ONLY */}
            <div className="md:col-span-4 lg:col-span-4 flex items-center justify-center">
              <div 
                onClick={() => handleItemClick('image-sound', letterData.wordAssembly.wordAudioUrl, 'chime')}
                className="w-full max-w-[215px] sm:max-w-[235px] lg:max-w-[250px] aspect-[5/4] rounded-xl sm:rounded-2xl border-2 border-rose-400/80 overflow-hidden shadow-xs relative group cursor-pointer mx-auto"
                title="انقر لسماع الكلمة"
              >
                <img 
                  src={letterData.wordAssembly.imageUrl} 
                  alt={letterData.wordAssembly.imageAlt}
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                />
                {/* Subtle bottom gradient overlay showing diacritized word gracefully */}
                <div className="absolute inset-x-0 bottom-0 py-0.5 px-2.5 bg-gradient-to-t from-slate-900/75 via-slate-900/35 to-transparent flex items-center justify-center">
                  <span className="text-white text-xs sm:text-sm font-black drop-shadow tracking-wider">
                    {letterData.wordAssembly.word}
                  </span>
                </div>
              </div>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
};
