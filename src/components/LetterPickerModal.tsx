import React, { useState } from 'react';
import { Search, X, Sparkles, Check, Lock } from 'lucide-react';
import { ALL_ARABIC_ALPHABET, getLetterData } from '../data/lettersData';
import { isLetterFreeTrial } from '../firebase';
import { playSoundEffect, speakArabic, SoundSettings } from '../utils/audio';

interface LetterPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentLetter: string;
  onSelectLetter: (letter: string) => void;
  isDark: boolean;
  soundSettings: SoundSettings;
  hasFullAccess: boolean;
}

export const LetterPickerModal: React.FC<LetterPickerModalProps> = ({
  isOpen,
  onClose,
  currentLetter,
  onSelectLetter,
  isDark,
  soundSettings,
  hasFullAccess,
}) => {
  const [searchTerm, setSearchTerm] = useState('');

  if (!isOpen) return null;

  const filteredLetters = ALL_ARABIC_ALPHABET.filter((char) => {
    if (!searchTerm) return true;
    const letterData = getLetterData(char);
    return (
      char.includes(searchTerm) ||
      letterData.name.includes(searchTerm) ||
      letterData.wordAssembly.cleanWord.includes(searchTerm)
    );
  });

  const handlePick = (char: string) => {
    playSoundEffect('click');
    const unlocked = hasFullAccess || isLetterFreeTrial(char);
    if (unlocked) {
      const data = getLetterData(char);
      speakArabic(data.letterAudioUrl, soundSettings);
    }
    onSelectLetter(char);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div 
        className={`w-full max-w-2xl max-h-[85vh] flex flex-col rounded-3xl p-6 shadow-2xl transition-all border ${
          isDark 
            ? 'bg-slate-900 border-slate-700 text-slate-100' 
            : 'bg-white border-amber-200 text-slate-800'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-400 text-white flex items-center justify-center shadow-lg shadow-amber-500/20 text-xl font-black">
              أ ب
            </div>
            <div>
              <h2 className="text-xl font-bold">اختيار الحرف المستهدف</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {hasFullAccess
                  ? 'انقر على أي حرف للانتقال إليه وتحديث اللوحة بالكامل'
                  : 'حرف الألف (أ) وحرف الباء (ب) مفتوحان مجاناً للتجربة'}
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search Input */}
        <div className="py-4">
          <div className="relative">
            <Search className="w-5 h-5 absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="ابحث بالحرف أو الاسم أو الكلمة (مثلاً: م، الميم، مكتب)..."
              className={`w-full pr-12 pl-4 py-3 rounded-2xl border text-sm font-medium transition focus:outline-none focus:ring-2 focus:ring-amber-500 ${
                isDark 
                  ? 'bg-slate-800 border-slate-700 text-white placeholder-slate-500' 
                  : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400'
              }`}
            />
            {searchTerm && (
              <button 
                onClick={() => setSearchTerm('')}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600"
              >
                مسح
              </button>
            )}
          </div>
        </div>

        {/* Alphabet Grid */}
        <div className="flex-1 overflow-y-auto py-2 pr-1">
          <div className="grid grid-cols-4 sm:grid-cols-7 gap-3">
            {filteredLetters.map((char) => {
              const data = getLetterData(char);
              const isSelected = char === currentLetter || data.letter === currentLetter;
              const isFree = isLetterFreeTrial(char);
              const isLocked = !hasFullAccess && !isFree;
              return (
                <button
                  key={char}
                  onClick={() => handlePick(char)}
                  className={`group relative p-3 rounded-2xl border flex flex-col items-center justify-center transition-all duration-150 transform hover:-translate-y-1 hover:shadow-lg cursor-pointer ${
                    isSelected
                      ? 'bg-gradient-to-b from-amber-400 to-amber-500 border-amber-600 text-white shadow-md shadow-amber-500/30 scale-105'
                      : isLocked
                      ? 'bg-slate-100/80 border-slate-200 text-slate-500 hover:border-amber-300'
                      : isDark
                      ? 'bg-slate-800/80 hover:bg-slate-750 border-slate-700 text-slate-200 hover:border-amber-400/50'
                      : 'bg-gradient-to-b from-amber-50/60 to-white hover:bg-amber-100/50 border-amber-200 text-slate-800 hover:border-amber-400'
                  }`}
                >
                  <span className="text-3xl font-black mb-1 group-hover:scale-110 transition-transform">
                    {char}
                  </span>
                  <span className={`text-[11px] font-bold ${isSelected ? 'text-white' : 'text-slate-500 dark:text-slate-400'}`}>
                    {data.name}
                  </span>
                  <span className={`text-[9px] mt-0.5 truncate max-w-full ${isSelected ? 'text-amber-100' : 'text-slate-400'}`}>
                    {data.wordAssembly.cleanWord}
                  </span>

                  {isSelected && (
                    <div className="absolute -top-1.5 -left-1.5 w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-md">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </div>
                  )}

                  {!isSelected && isLocked && (
                    <div className="absolute -top-1.5 -left-1.5 w-5 h-5 rounded-full bg-slate-500 text-white flex items-center justify-center shadow-sm">
                      <Lock className="w-3 h-3" />
                    </div>
                  )}

                  {!hasFullAccess && isFree && !isSelected && (
                    <div className="absolute -top-1.5 -right-1.5 px-1.5 py-0.5 rounded-full bg-emerald-500 text-white text-[8px] font-black shadow-xs">
                      مجاني
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {filteredLetters.length === 0 && (
            <div className="py-12 text-center text-slate-400">
              <Sparkles className="w-8 h-8 mx-auto mb-2 opacity-40" />
              <p>لم يتم العثور على حرف يطابق بحثك</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
          <span>إجمالي الحروف: ٢٨ حرفاً هجائياً</span>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 font-bold transition"
          >
            إغلاق
          </button>
        </div>
      </div>
    </div>
  );
};
