import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Sparkles,
  Volume2,
  RotateCcw,
  X,
  CheckCircle,
  AlertCircle,
  Trophy,
  RefreshCw,
  MinusCircle,
  PlusCircle,
  Layers,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { LetterItem } from '../data/lettersData';
import {
  ADDITION_BANK,
  BLENDING_BANK,
  DELETION_BANK,
  PhonologicalExercise,
  PhonologicalSkill,
  pickExerciseForLetter,
  pickExercisesForSkill,
  SKILL_LABELS,
  SUBSTITUTION_BANK,
} from '../data/phonologicalData';
import { playSoundEffect, speakArabic, stopSpeech, SoundSettings } from '../utils/audio';

interface QuizModalProps {
  isOpen: boolean;
  onClose: () => void;
  letterItem: LetterItem;
  soundSettings: SoundSettings;
  isDark: boolean;
  onAwardStar: () => void;
  /** true when shown inside the first app: no own dark backdrop (the parent dims), click outside closes */
  embedded?: boolean;
}

type QuizMode = 'all' | 'core' | PhonologicalSkill;

interface Question {
  id: string;
  promptAudio: string;
  promptSequence?: string[];
  answerAudio?: string;
  questionText: string;
  correctAnswer: string;
  category: string;
  skill?: PhonologicalSkill;
  visual?: {
    baseWord?: string;
    syllables: string[];
    targetSyllable?: string;
    newSyllable?: string;
    positionHint?: 'start' | 'end';
  };
  options: { text: string; sub: string }[];
}

function buildCoreQuestions(l: LetterItem): Question[] {
  return [
    {
      id: `core-fatha-${l.letter}`,
      questionText: `استمع واختر الصوت المطابق (${l.shortVowels.fatha.title}):`,
      promptAudio: l.shortVowels.fatha.audioUrl,
      promptSequence: [
        '/audio/prompts/listen_and_choose.mp3',
        l.shortVowels.fatha.audioUrl,
      ].filter(Boolean),
      answerAudio: l.shortVowels.fatha.audioUrl,
      correctAnswer: l.shortVowels.fatha.text,
      category: 'الحركات القصيرة',
      options: [
        { text: l.shortVowels.fatha.text, sub: 'فتحة' },
        { text: l.shortVowels.damma.text, sub: 'ضمة' },
        { text: l.shortVowels.kasra.text, sub: 'كسرة' },
      ].sort(() => Math.random() - 0.5),
    },
    {
      id: `core-waw-${l.letter}`,
      questionText: `استمع واختر الصوت المطابق (${l.longVowels.waw.title}):`,
      promptAudio: l.longVowels.waw.audioUrl,
      promptSequence: [
        '/audio/prompts/listen_and_choose.mp3',
        l.longVowels.waw.audioUrl,
      ].filter(Boolean),
      answerAudio: l.longVowels.waw.audioUrl,
      correctAnswer: l.longVowels.waw.text,
      category: 'المدود الطويلة',
      options: [
        { text: l.longVowels.alif.text, sub: 'مد بالألف' },
        { text: l.longVowels.waw.text, sub: 'مد بالواو' },
        { text: l.longVowels.yaa.text, sub: 'مد بالياء' },
      ].sort(() => Math.random() - 0.5),
    },
    {
      id: `core-tanwin-${l.letter}`,
      questionText: `استمع واختر الصوت المطابق (${l.tanwin.damm.title}):`,
      promptAudio: l.tanwin.damm.audioUrl,
      promptSequence: [
        '/audio/prompts/listen_and_choose.mp3',
        l.tanwin.damm.audioUrl,
      ].filter(Boolean),
      answerAudio: l.tanwin.damm.audioUrl,
      correctAnswer: l.tanwin.damm.text,
      category: 'التنوين',
      options: [
        { text: l.tanwin.fath.text, sub: 'تنوين فتح' },
        { text: l.tanwin.damm.text, sub: 'تنوين ضم' },
        { text: l.tanwin.kasr.text, sub: 'تنوين كسر' },
      ].sort(() => Math.random() - 0.5),
    },
    {
      id: `core-syllable-${l.letter}`,
      questionText: `ما هو «${l.wordAssembly.syllables[0]?.title}» لكلمة (${l.wordAssembly.cleanWord})؟`,
      promptAudio: l.wordAssembly.syllables[0]?.audioUrl || l.wordAssembly.wordAudioUrl,
      promptSequence: [
        '/audio/prompts/first_syllable_of_word.mp3',
        l.wordAssembly.wordAudioUrl,
      ].filter(Boolean),
      answerAudio: l.wordAssembly.syllables[0]?.audioUrl || l.wordAssembly.wordAudioUrl,
      correctAnswer: l.wordAssembly.syllables[0]?.text || '',
      category: 'التحليل الصوتي',
      options: l.wordAssembly.syllables
        .map((s) => ({
          text: s.text,
          sub: s.title,
        }))
        .sort(() => Math.random() - 0.5),
    },
  ];
}

function mapExerciseToQuestion(ex: PhonologicalExercise): Question {
  return {
    id: ex.id,
    questionText: ex.questionText,
    promptAudio: ex.promptSpeech,
    answerAudio: ex.answerSpeech,
    correctAnswer: ex.correctAnswer,
    category: `الوعي الصوتي: ${ex.skillTitle}`,
    skill: ex.skill,
    visual: {
      baseWord: ex.baseWord,
      syllables: ex.syllables,
      targetSyllable: ex.targetSyllable,
      newSyllable: ex.newSyllable,
      positionHint: ex.positionHint,
    },
    options: [...ex.options].sort(() => Math.random() - 0.5),
  };
}

function buildQuestionsForMode(l: LetterItem, mode: QuizMode): Question[] {
  if (mode === 'core') {
    return buildCoreQuestions(l);
  }
  if (mode === 'substitution') {
    return pickExercisesForSkill(SUBSTITUTION_BANK, l.letter, 4).map(
      mapExerciseToQuestion
    );
  }
  if (mode === 'deletion') {
    return pickExercisesForSkill(DELETION_BANK, l.letter, 4).map(
      mapExerciseToQuestion
    );
  }
  if (mode === 'addition') {
    return pickExercisesForSkill(ADDITION_BANK, l.letter, 4).map(
      mapExerciseToQuestion
    );
  }
  if (mode === 'blending') {
    return pickExercisesForSkill(BLENDING_BANK, l.letter, 4).map(
      mapExerciseToQuestion
    );
  }

  // 'all': 4 core + 4 phonological awareness skills (التعويض، الحذف، الإضافة، الدمج)
  const subQ = mapExerciseToQuestion(pickExerciseForLetter(SUBSTITUTION_BANK, l.letter));
  const delQ = mapExerciseToQuestion(pickExerciseForLetter(DELETION_BANK, l.letter));
  const addQ = mapExerciseToQuestion(pickExerciseForLetter(ADDITION_BANK, l.letter));
  const blendQ = mapExerciseToQuestion(pickExerciseForLetter(BLENDING_BANK, l.letter));

  return [...buildCoreQuestions(l), subQ, delQ, addQ, blendQ];
}

export const QuizModal: React.FC<QuizModalProps> = ({
  isOpen,
  onClose,
  letterItem,
  soundSettings,
  isDark,
  onAwardStar,
  embedded = false,
}) => {
  const [mode, setMode] = useState<QuizMode>('all');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [questions, setQuestions] = useState<Question[]>([]);
  const playbackRunIdRef = useRef(0);

  const playQuestionAudio = useCallback(
    async (q: Question | undefined) => {
      if (!q) return;
      const runId = ++playbackRunIdRef.current;
      stopSpeech();

      if (q.promptSequence && q.promptSequence.length > 0) {
        for (let i = 0; i < q.promptSequence.length; i++) {
          if (playbackRunIdRef.current !== runId) return;
          await speakArabic(q.promptSequence[i], soundSettings);
          if (playbackRunIdRef.current !== runId) return;
          if (i < q.promptSequence.length - 1) {
            await new Promise((r) => setTimeout(r, 240));
          }
        }
        return;
      }

      if (q.promptAudio) {
        await speakArabic(q.promptAudio, soundSettings);
      }
    },
    [soundSettings]
  );

  const startQuiz = useCallback(
    (targetMode: QuizMode) => {
      const qList = buildQuestionsForMode(letterItem, targetMode);
      setQuestions(qList);
      setCurrentIdx(0);
      setScore(0);
      setSelectedOption(null);
      setIsAnswered(false);
      setTimeout(() => {
        void playQuestionAudio(qList[0]);
      }, 280);
    },
    [letterItem, playQuestionAudio]
  );

  useEffect(() => {
    if (isOpen) {
      startQuiz(mode);
    } else {
      playbackRunIdRef.current++;
      stopSpeech();
    }
  }, [isOpen, letterItem]);

  if (!isOpen) return null;

  const currentQ = questions[currentIdx];

  const handleChangeMode = (nextMode: QuizMode) => {
    if (soundSettings.effectsEnabled) playSoundEffect('click');
    setMode(nextMode);
    startQuiz(nextMode);
  };

  const handleSelect = (optText: string) => {
    if (isAnswered || !currentQ) return;
    playbackRunIdRef.current++;
    setSelectedOption(optText);
    setIsAnswered(true);

    const correct = optText === currentQ.correctAnswer;
    setIsCorrect(correct);

    if (correct) {
      setScore((prev) => prev + 1);
      if (soundSettings.effectsEnabled) playSoundEffect('success');
      onAwardStar();
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.6 },
      });
      void speakArabic(currentQ.answerAudio || currentQ.promptAudio, soundSettings);
    } else {
      if (soundSettings.effectsEnabled) playSoundEffect('wrong');
      void speakArabic(currentQ.answerAudio || currentQ.promptAudio, soundSettings);
    }
  };

  const handleNext = () => {
    if (soundSettings.effectsEnabled) playSoundEffect('click');
    setSelectedOption(null);
    setIsAnswered(false);
    if (currentIdx + 1 < questions.length) {
      const nextIdx = currentIdx + 1;
      setCurrentIdx(nextIdx);
      setTimeout(() => {
        void playQuestionAudio(questions[nextIdx]);
      }, 180);
    } else {
      playbackRunIdRef.current++;
      stopSpeech();
      setCurrentIdx(questions.length);
    }
  };

  const handleReplayPrompt = () => {
    if (currentQ) {
      if (soundSettings.effectsEnabled) playSoundEffect('click');
      void playQuestionAudio(currentQ);
    }
  };

  const modeButtons: { id: QuizMode; label: string; icon?: React.ReactNode }[] = [
    { id: 'all', label: 'تحدي شامل' },
    { id: 'core', label: 'الحركات والمدود' },
    { id: 'substitution', label: 'التعويض', icon: <RefreshCw className="w-3 h-3" /> },
    { id: 'deletion', label: 'الحذف', icon: <MinusCircle className="w-3 h-3" /> },
    { id: 'addition', label: 'الإضافة', icon: <PlusCircle className="w-3 h-3" /> },
    { id: 'blending', label: 'الدمج', icon: <Layers className="w-3 h-3" /> },
  ];

  const renderPhonologicalVisual = (q: Question) => {
    if (!q.skill || !q.visual) return null;
    const { syllables, targetSyllable, newSyllable, positionHint, baseWord } = q.visual;

    if (q.skill === 'substitution') {
      return (
        <div className="mb-3 flex flex-col items-center gap-2">
          <div className="flex flex-wrap items-center justify-center gap-1.5" dir="rtl">
            {syllables.map((syl, i) => {
              const isTarget = syl === targetSyllable;
              return (
                <span
                  key={`${syl}-${i}`}
                  className={`px-3 py-1 rounded-xl text-base sm:text-lg font-black border ${
                    isTarget
                      ? 'bg-purple-100 border-purple-400 text-purple-800 line-through decoration-rose-500 decoration-2'
                      : 'bg-white border-amber-200 text-slate-800'
                  }`}
                >
                  {syl}
                </span>
              );
            })}
          </div>
          <div className="flex items-center gap-2 text-xs sm:text-sm font-black">
            <span className="px-2.5 py-1 rounded-lg bg-rose-50 border border-rose-200 text-rose-700">
              {targetSyllable}
            </span>
            <span className="text-purple-600">← نعوّضه بـ ←</span>
            <span className="px-2.5 py-1 rounded-lg bg-purple-600 text-white shadow-xs">
              {newSyllable}
            </span>
          </div>
        </div>
      );
    }

    if (q.skill === 'deletion') {
      return (
        <div className="mb-3 flex flex-col items-center gap-2">
          <div className="flex flex-wrap items-center justify-center gap-1.5" dir="rtl">
            {syllables.map((syl, i) => {
              const isDeleted = syl === targetSyllable;
              return (
                <span
                  key={`${syl}-${i}`}
                  className={`px-3 py-1 rounded-xl text-base sm:text-lg font-black border ${
                    isDeleted
                      ? 'bg-rose-100 border-rose-400 text-rose-700 line-through decoration-2'
                      : 'bg-white border-amber-200 text-slate-800'
                  }`}
                >
                  {syl}
                </span>
              );
            })}
          </div>
          <span className="px-3 py-1 rounded-full bg-rose-100 border border-rose-300 text-rose-800 text-xs font-black">
            حذف المقطع: ({targetSyllable})
          </span>
        </div>
      );
    }

    if (q.skill === 'addition') {
      return (
        <div className="mb-3 flex flex-col items-center gap-2">
          <div className="flex flex-wrap items-center justify-center gap-1.5" dir="rtl">
            {positionHint === 'start' && (
              <>
                <span className="px-3 py-1 rounded-xl text-base sm:text-lg font-black bg-emerald-600 text-white shadow-xs">
                  + {newSyllable}
                </span>
              </>
            )}
            {syllables.map((syl, i) => (
              <span
                key={`${syl}-${i}`}
                className="px-3 py-1 rounded-xl text-base sm:text-lg font-black bg-white border border-amber-200 text-slate-800"
              >
                {syl}
              </span>
            ))}
            {positionHint === 'end' && (
              <span className="px-3 py-1 rounded-xl text-base sm:text-lg font-black bg-emerald-600 text-white shadow-xs">
                + {newSyllable}
              </span>
            )}
          </div>
          {baseWord && (
            <span className="text-xs font-bold text-emerald-800">
              الكلمة الأصلية: ({baseWord}) ➕ المقطع المضاف: ({newSyllable})
            </span>
          )}
        </div>
      );
    }

    // blending
    return (
      <div className="mb-3 flex flex-wrap items-center justify-center gap-1.5" dir="rtl">
        {syllables.map((syl, i) => (
          <React.Fragment key={`${syl}-${i}`}>
            {i > 0 && <span className="text-sky-600 font-black text-base">+</span>}
            <span className="px-3 py-1 rounded-xl text-base sm:text-lg font-black bg-white border border-sky-300 text-sky-900 shadow-xs">
              {syl}
            </span>
          </React.Fragment>
        ))}
        <span className="text-sky-700 font-black text-base mx-1">= ؟</span>
      </div>
    );
  };

  return (
    <div
      dir="rtl"
      className={`fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto ${
        embedded ? '' : 'bg-black/60 backdrop-blur-sm animate-fadeIn'
      }`}
      onClick={
        embedded
          ? (e) => {
              if (e.target === e.currentTarget) {
                playbackRunIdRef.current++;
                stopSpeech();
                onClose();
              }
            }
          : undefined
      }
    >
      <div
        className={`w-full max-w-2xl rounded-3xl p-4 sm:p-6 shadow-2xl transition-all border my-auto max-h-[92vh] overflow-y-auto ${
          isDark
            ? 'bg-slate-900 border-slate-700 text-slate-100'
            : 'bg-white border-amber-200 text-slate-800'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500 text-white flex items-center justify-center shadow-md shrink-0">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold">تحدي القارئ الذكي والوعي الصوتي</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                الحركات والمدود + مهارات التعويض والحذف والإضافة والدمج
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              playbackRunIdRef.current++;
              stopSpeech();
              onClose();
            }}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode / Skill Selector Strip */}
        <div className="mt-3 pb-3 border-b border-slate-100 flex items-center gap-1.5 flex-wrap">
          {modeButtons.map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => handleChangeMode(btn.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition cursor-pointer ${
                mode === btn.id
                  ? 'bg-amber-500 text-white border-amber-500 shadow-xs'
                  : 'bg-amber-50/60 hover:bg-amber-100 text-slate-700 border-amber-200'
              }`}
            >
              {btn.icon}
              <span>{btn.label}</span>
            </button>
          ))}
        </div>

        {currentIdx < questions.length && currentQ ? (
          <div className="py-4">
            {/* Progress */}
            <div className="flex items-center justify-between text-xs font-bold text-slate-500 mb-3">
              <span>
                السؤال {currentIdx + 1} من {questions.length}
              </span>
              <span
                className={`px-2.5 py-1 rounded-full border ${
                  currentQ.skill
                    ? SKILL_LABELS[currentQ.skill].badgeClass
                    : 'bg-amber-100 border-amber-200 text-amber-800'
                }`}
              >
                {currentQ.category}
              </span>
            </div>

            {/* Question card */}
            <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-amber-500/10 via-amber-400/5 to-amber-500/10 border border-amber-300 text-center mb-5">
              {currentQ.skill && (
                <p className="text-[11px] font-bold text-slate-500 mb-2">
                  {SKILL_LABELS[currentQ.skill].subtitle}
                </p>
              )}

              {renderPhonologicalVisual(currentQ)}

              <h3 className="text-base sm:text-lg font-black mb-3 text-slate-800 dark:text-slate-100">
                {currentQ.questionText}
              </h3>

              <button
                type="button"
                onClick={handleReplayPrompt}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-500 text-white font-bold text-xs shadow hover:bg-amber-600 transition cursor-pointer"
              >
                <Volume2 className="w-4 h-4" />
                <span>إعادة الاستماع للصوت</span>
              </button>
            </div>

            {/* Options grid */}
            <div
              className={`grid gap-3 mb-5 ${
                currentQ.options.length === 4
                  ? 'grid-cols-2 sm:grid-cols-4'
                  : currentQ.options.length === 2
                  ? 'grid-cols-2'
                  : 'grid-cols-1 sm:grid-cols-3'
              }`}
            >
              {currentQ.options.map((opt) => {
                const isThisSelected = selectedOption === opt.text;
                const isThisCorrect = opt.text === currentQ.correctAnswer;
                let cardStyle =
                  'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-amber-400';

                if (isAnswered) {
                  if (isThisCorrect) {
                    cardStyle =
                      'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 ring-2 ring-emerald-500';
                  } else if (isThisSelected && !isCorrect) {
                    cardStyle =
                      'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-700 ring-2 ring-rose-500';
                  } else {
                    cardStyle = 'opacity-40 border-slate-200 dark:border-slate-800';
                  }
                }

                return (
                  <button
                    key={opt.text}
                    disabled={isAnswered}
                    onClick={() => handleSelect(opt.text)}
                    className={`p-3.5 sm:p-4 rounded-2xl border text-center transition-all duration-200 flex flex-col items-center justify-center min-h-[96px] cursor-pointer ${cardStyle}`}
                  >
                    <span className="text-2xl sm:text-3xl font-black mb-1">{opt.text}</span>
                    <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                      {opt.sub}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Feedback Bar */}
            {isAnswered && (
              <div className="flex items-center justify-between gap-2 flex-wrap p-4 rounded-2xl bg-slate-100 dark:bg-slate-800 animate-fadeIn">
                <div className="flex items-center gap-2">
                  {isCorrect ? (
                    <>
                      <CheckCircle className="w-6 h-6 text-emerald-500" />
                      <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                        ممتاز! إجابة صحيحة ⭐
                      </span>
                    </>
                  ) : (
                    <>
                      <AlertCircle className="w-6 h-6 text-rose-500" />
                      <span className="text-sm font-bold text-rose-600 dark:text-rose-400">
                        الإجابة الصحيحة هي: ({currentQ.correctAnswer})
                      </span>
                    </>
                  )}
                </div>
                <button
                  onClick={handleNext}
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm shadow transition cursor-pointer"
                >
                  {currentIdx + 1 < questions.length
                    ? 'السؤال التالي ←'
                    : 'عرض النتيجة 🏆'}
                </button>
              </div>
            )}
          </div>
        ) : (
          /* Finished screen */
          <div className="py-8 text-center space-y-4">
            <div className="w-20 h-20 mx-auto rounded-3xl bg-amber-500 text-white flex items-center justify-center shadow-xl animate-bounce">
              <Trophy className="w-10 h-10" />
            </div>
            <h3 className="text-2xl font-black text-slate-800 dark:text-slate-100">
              تهانينا يا بطل القراءة! 🎉
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              لقد أجبت على{' '}
              <span className="font-bold text-amber-500">{score}</span> من أصل{' '}
              <span className="font-bold">{questions.length}</span> أسئلة بنجاح!
            </p>
            <div className="pt-4 flex items-center justify-center gap-3">
              <button
                onClick={() => startQuiz(mode)}
                className="px-5 py-3 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm flex items-center gap-2 shadow cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>إعادة التحدي</span>
              </button>
              <button
                onClick={() => {
                  playbackRunIdRef.current++;
                  stopSpeech();
                  onClose();
                }}
                className="px-5 py-3 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-sm hover:bg-slate-200 cursor-pointer"
              >
                العودة للوحة
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
