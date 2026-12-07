import React, { useState, useEffect, useCallback } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { Lock } from 'lucide-react';
import { ALL_ARABIC_ALPHABET, getLetterData, LetterItem } from './data/lettersData';
import { TopNav } from './components/TopNav';
import { LetterPoster } from './components/LetterPoster';
import { UserModal, UserProfile } from './components/UserModal';
import { SoundSettingsModal, SupportedFont } from './components/SoundSettingsModal';
import { InfoModal } from './components/InfoModal';
import { QuizModal } from './components/QuizModal';
import { LetterPickerModal } from './components/LetterPickerModal';
import { AccessModal } from './components/AccessModal';
import { SupervisorModal } from './components/SupervisorModal';
import { auth, isLetterFreeTrial } from './firebase';
import {
  isSupervisorUser,
  RegistrationRequestDoc,
  SecretCodeDoc,
  subscribeToAllRequests,
  subscribeToAllSecretCodes,
  subscribeToMyRequest,
} from './services/accessService';
import { SoundSettings, DEFAULT_SOUND_SETTINGS, speakArabic, playSoundEffect } from './utils/audio';

const STORAGE_KEY_PROFILE = 'arabic_board_profile';
const STORAGE_KEY_LEARNERS = 'arabic_board_learners';
const STORAGE_KEY_ACTIVE_LEARNER = 'arabic_board_active_learner';
const STORAGE_KEY_THEME = 'arabic_board_dark';
const STORAGE_KEY_FONT = 'arabic_board_font';
const STORAGE_KEY_SOUND = 'arabic_board_sound';

// Embed mode: when the page is opened as /?embed=1 (inside the first app), the top bar is hidden
// and only the letter board + the letters strip are shown.
const EMBED_PARAMS =
  typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : new URLSearchParams();
const IS_EMBED = EMBED_PARAMS.get('embed') === '1';

// Quiz embed mode: /?embed=quiz&letter=ب  -> only the challenge window is shown, on a transparent page,
// so the first app can show it as a medium window over its own (dimmed) interface.
const IS_QUIZ_EMBED = EMBED_PARAMS.get('embed') === 'quiz';
function getEmbedStartLetter(): string {
  const raw = (EMBED_PARAMS.get('letter') || '').trim();
  const fixed = raw === 'ه' ? 'هـ' : raw;
  return ALL_ARABIC_ALPHABET.includes(fixed) ? fixed : 'أ';
}
const START_LETTER = IS_QUIZ_EMBED ? getEmbedStartLetter() : 'أ';

// Single sign-in: when this app is shown inside the first app (alifba.onrender.com), the first app tells us
// whether the signed-in user has full access, so the user does not have to sign in a second time.
const IS_ANY_EMBED = IS_EMBED || IS_QUIZ_EMBED;
const PARENT_ORIGIN = 'https://alifba.onrender.com';
const HAS_PARENT = typeof window !== 'undefined' && window.parent !== window;

function postCloseToParent() {
  try {
    window.parent.postMessage({ type: 'close-quiz' }, '*');
  } catch {
    // ignore
  }
}

const DEFAULT_LEARNER: UserProfile = {
  id: 'learner-default-1',
  name: 'بطل القراءة',
  level: 'المستوى الأول',
  notes: '',
  role: 'student_boy',
  avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=AhmadHero&backgroundColor=b6e3f4',
  starsCount: 12,
};

export default function App() {
  // Current letter (default to 'أ' so free trial is immediately accessible)
  const [currentLetter, setCurrentLetter] = useState<string>(START_LETTER);
  const [letterData, setLetterData] = useState<LetterItem>(() => getLetterData(START_LETTER));
  const [showTopNav, setShowTopNav] = useState(!IS_EMBED);

  // Firebase Auth & Access Control
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [myRequest, setMyRequest] = useState<RegistrationRequestDoc | null>(null);
  const [allRequests, setAllRequests] = useState<RegistrationRequestDoc[]>([]);
  const [allSecretCodes, setAllSecretCodes] = useState<SecretCodeDoc[]>([]);
  const [isAccessModalOpen, setIsAccessModalOpen] = useState(false);
  const [isSupervisorModalOpen, setIsSupervisorModalOpen] = useState(false);
  const [lockedLetterPrompt, setLockedLetterPrompt] = useState<string | null>(null);

  const [parentAccess, setParentAccess] = useState<'pending' | 'full' | 'none'>(
    IS_ANY_EMBED && HAS_PARENT ? 'pending' : 'none'
  );

  const isAdmin = isSupervisorUser(firebaseUser);
  const hasFullAccess = isAdmin || myRequest?.status === 'approved' || parentAccess === 'full';
  const pendingRequestsCount = allRequests.filter((r) => r.status === 'pending').length;

  // Learners Roster (supports large number of learners)
  const [learners, setLearners] = useState<UserProfile[]>(() => {
    try {
      const savedList = localStorage.getItem(STORAGE_KEY_LEARNERS);
      if (savedList) {
        const parsed = JSON.parse(savedList);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
      const legacy = localStorage.getItem(STORAGE_KEY_PROFILE);
      if (legacy) {
        const parsedLegacy = JSON.parse(legacy);
        if (parsedLegacy && parsedLegacy.name) {
          return [{ ...DEFAULT_LEARNER, ...parsedLegacy, id: parsedLegacy.id || 'learner-default-1' }];
        }
      }
    } catch {}
    return [DEFAULT_LEARNER];
  });

  const [activeLearnerId, setActiveLearnerId] = useState<string>(() => {
    try {
      const savedId = localStorage.getItem(STORAGE_KEY_ACTIVE_LEARNER);
      if (savedId) return savedId;
    } catch {}
    return 'learner-default-1';
  });

  const userProfile = learners.find((l) => l.id === activeLearnerId) || learners[0] || DEFAULT_LEARNER;

  // Dark / Light Theme
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_THEME);
      if (saved !== null) return saved === 'true';
    } catch {}
    return false;
  });

  // Font Selection - Default and unified to Noto Naskh Arabic (خط نوتو نسخ كتابي رسمي)
  const [currentFont, setCurrentFont] = useState<SupportedFont>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_FONT);
      if (saved && saved === 'font-kid') return saved as SupportedFont;
    } catch {}
    return 'font-kid';
  });

  // Sound Settings
  const [soundSettings, setSoundSettings] = useState<SoundSettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_SOUND);
      if (saved) return JSON.parse(saved);
    } catch {}
    return DEFAULT_SOUND_SETTINGS;
  });

  // Fullscreen state
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Modals
  const [isLetterPickerOpen, setIsLetterPickerOpen] = useState(false);
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [isSoundSettingsOpen, setIsSoundSettingsOpen] = useState(false);
  const [isInfoModalOpen, setIsInfoModalOpen] = useState(false);
  const [isQuizModalOpen, setIsQuizModalOpen] = useState(false);

  // Only ONE window can be open at a time: opening one closes all the others
  const closeAllModals = useCallback(() => {
    setIsLetterPickerOpen(false);
    setIsUserModalOpen(false);
    setIsSoundSettingsOpen(false);
    setIsInfoModalOpen(false);
    setIsQuizModalOpen(false);
    setIsAccessModalOpen(false);
    setIsSupervisorModalOpen(false);
  }, []);

  const openOnly = useCallback(
    (open: () => void) => {
      closeAllModals();
      open();
    },
    [closeAllModals]
  );

  // Update letterData whenever currentLetter changes
  useEffect(() => {
    setLetterData((prev) => (prev.letter === currentLetter ? prev : getLetterData(currentLetter)));
  }, [currentLetter]);

  // Quiz embed: transparent page + Escape closes the window in the parent app
  useEffect(() => {
    if (!IS_QUIZ_EMBED) return;
    document.documentElement.style.background = 'transparent';
    document.body.style.background = 'transparent';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') postCloseToParent();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Escape closes whichever window is open
  useEffect(() => {
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeAllModals();
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [closeAllModals]);

  // Listen for Firebase Auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthLoading(false);
      if (!user) {
        setMyRequest(null);
        setAllRequests([]);
        setAllSecretCodes([]);
        setIsSupervisorModalOpen(false);
      }
    });
    return () => unsubscribe();
  }, []);

  // Listen to current user's registration request or admin collections
  useEffect(() => {
    if (!firebaseUser) return;

    if (isSupervisorUser(firebaseUser)) {
      const unsubReq = subscribeToAllRequests(setAllRequests);
      const unsubCodes = subscribeToAllSecretCodes(setAllSecretCodes);
      return () => {
        unsubReq();
        unsubCodes();
      };
    } else {
      const unsubMyReq = subscribeToMyRequest(firebaseUser.uid, setMyRequest);
      return () => {
        unsubMyReq();
      };
    }
  }, [firebaseUser]);

  // Ask the first app (parent) whether the user has full access, and listen for its answer
  useEffect(() => {
    if (!IS_ANY_EMBED || !HAS_PARENT) return;
    const ask = () => {
      try {
        window.parent.postMessage({ type: 'embed-ready' }, PARENT_ORIGIN);
      } catch {
        // ignore
      }
    };
    const timer = window.setInterval(ask, 600);
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== PARENT_ORIGIN || e.source !== window.parent) return;
      if (e.data && e.data.type === 'access') {
        window.clearInterval(timer);
        setParentAccess(e.data.fullAccess === true ? 'full' : 'none');
      }
    };
    window.addEventListener('message', onMessage);
    ask();
    const giveUp = window.setTimeout(() => {
      window.clearInterval(timer);
      setParentAccess((p) => (p === 'pending' ? 'none' : p));
    }, 3000);
    return () => {
      window.clearInterval(timer);
      window.clearTimeout(giveUp);
      window.removeEventListener('message', onMessage);
    };
  }, []);

  // Ensure guests / unapproved users stay on a free-trial letter ('أ' or 'ب')
  useEffect(() => {
    if (parentAccess === 'pending') return; // wait for the first app's answer before locking
    if (!hasFullAccess && !isLetterFreeTrial(currentLetter)) {
      setCurrentLetter('أ');
    }
  }, [hasFullAccess, currentLetter, parentAccess]);

  // Persist theme preference without enabling dark black mode
  useEffect(() => {
    document.documentElement.classList.remove('dark');
    try {
      localStorage.setItem(STORAGE_KEY_THEME, String(isDark));
    } catch {}
    // Inside the first app the mode comes from it (?theme=...), so only sync when opened on its own
    if (!IS_ANY_EMBED) {
      (window as unknown as { TetouanBG?: { setDark: (v: boolean) => void } }).TetouanBG?.setDark(isDark);
    }
  }, [isDark]);

  // Persist learners list & active learner ID
  const persistLearners = useCallback((nextList: UserProfile[], nextActiveId?: string) => {
    try {
      localStorage.setItem(STORAGE_KEY_LEARNERS, JSON.stringify(nextList));
      if (nextActiveId) {
        localStorage.setItem(STORAGE_KEY_ACTIVE_LEARNER, nextActiveId);
      }
    } catch {}
  }, []);

  const handleSelectLearner = (id: string) => {
    setActiveLearnerId(id);
    try {
      localStorage.setItem(STORAGE_KEY_ACTIVE_LEARNER, id);
    } catch {}
  };

  const handleAddLearner = (newLearnerData: Omit<UserProfile, 'id'>) => {
    const newId = `learner-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const newLearner: UserProfile = { ...newLearnerData, id: newId };
    const nextList = [newLearner, ...learners];
    setLearners(nextList);
    setActiveLearnerId(newId);
    persistLearners(nextList, newId);
  };

  const handleUpdateLearner = (updatedLearner: UserProfile) => {
    const nextList = learners.map((l) => (l.id === updatedLearner.id ? updatedLearner : l));
    setLearners(nextList);
    persistLearners(nextList);
  };

  const handleDeleteLearner = (id: string) => {
    if (learners.length <= 1) return;
    const nextList = learners.filter((l) => l.id !== id);
    const nextActiveId = activeLearnerId === id ? nextList[0].id : activeLearnerId;
    setLearners(nextList);
    setActiveLearnerId(nextActiveId);
    persistLearners(nextList, nextActiveId);
  };

  // Award stars to the active learner
  const handleAwardStar = useCallback(() => {
    setLearners((prev) => {
      const targetId = prev.some((l) => l.id === activeLearnerId) ? activeLearnerId : prev[0]?.id;
      const updated = prev.map((l) =>
        l.id === targetId ? { ...l, starsCount: l.starsCount + 1 } : l
      );
      persistLearners(updated);
      return updated;
    });
  }, [activeLearnerId, persistLearners]);

  // Persist font
  const handleChangeFont = (font: SupportedFont) => {
    setCurrentFont(font);
    try {
      localStorage.setItem(STORAGE_KEY_FONT, font);
    } catch {}
  };

  // Persist sound settings
  const handleSaveSoundSettings = (newSettings: SoundSettings) => {
    setSoundSettings(newSettings);
    try {
      localStorage.setItem(STORAGE_KEY_SOUND, JSON.stringify(newSettings));
    } catch {}
  };

  // Fullscreen toggle
  const handleToggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    }
  };

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  const tryOpenLetter = useCallback(
    (char: string) => {
      if (hasFullAccess || isLetterFreeTrial(char)) {
        setCurrentLetter(char);
      } else {
        setLockedLetterPrompt(char);
        openOnly(() => setIsAccessModalOpen(true));
      }
    },
    [hasFullAccess, openOnly]
  );

  // Navigation: Next / Previous Letter
  const handleNextLetter = useCallback(() => {
    const idx = ALL_ARABIC_ALPHABET.indexOf(currentLetter);
    if (idx === -1) {
      tryOpenLetter(ALL_ARABIC_ALPHABET[0]);
    } else {
      const nextIdx = (idx + 1) % ALL_ARABIC_ALPHABET.length;
      tryOpenLetter(ALL_ARABIC_ALPHABET[nextIdx]);
    }
  }, [currentLetter, tryOpenLetter]);

  const handlePrevLetter = useCallback(() => {
    const idx = ALL_ARABIC_ALPHABET.indexOf(currentLetter);
    if (idx === -1) {
      tryOpenLetter(ALL_ARABIC_ALPHABET[ALL_ARABIC_ALPHABET.length - 1]);
    } else {
      const prevIdx = (idx - 1 + ALL_ARABIC_ALPHABET.length) % ALL_ARABIC_ALPHABET.length;
      tryOpenLetter(ALL_ARABIC_ALPHABET[prevIdx]);
    }
  }, [currentLetter, tryOpenLetter]);

  // Keyboard shortcuts (Space, Arrow keys, 1, 2, 3, F)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger if typing in an input
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement).tagName)) {
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        playSoundEffect('success');
        speakArabic(letterData.wordAssembly.wordAudioUrl, soundSettings);
      } else if (e.code === 'ArrowLeft') {
        handleNextLetter();
      } else if (e.code === 'ArrowRight') {
        handlePrevLetter();
      } else if (e.key === 'f' || e.key === 'F') {
        handleToggleFullscreen();
      } else if (e.key === '1') {
        if (letterData.wordAssembly.syllables[0]) {
          speakArabic(letterData.wordAssembly.syllables[0].audioUrl, soundSettings);
        }
      } else if (e.key === '2') {
        if (letterData.wordAssembly.syllables[1]) {
          speakArabic(letterData.wordAssembly.syllables[1].audioUrl, soundSettings);
        }
      } else if (e.key === '3') {
        if (letterData.wordAssembly.syllables[2] && letterData.wordAssembly.syllables[2].text !== 'ـ') {
          speakArabic(letterData.wordAssembly.syllables[2].audioUrl, soundSettings);
        }
      } else if (e.key === '4') {
        if (letterData.wordAssembly.syllables[3]) {
          speakArabic(letterData.wordAssembly.syllables[3].audioUrl, soundSettings);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [letterData, soundSettings, handleNextLetter, handlePrevLetter]);

  if (IS_QUIZ_EMBED) {
    return (
      <div className={currentFont}>
        <QuizModal
          isOpen
          embedded
          onClose={postCloseToParent}
          letterItem={letterData}
          soundSettings={soundSettings}
          isDark={false}
          onAwardStar={handleAwardStar}
        />
      </div>
    );
  }

  return (
    <div className={`sky-bg min-h-screen flex flex-col ${currentFont}`}>
      <span className="cloud top-[12%]" aria-hidden="true" />
      <span className="cloud top-[38%]" style={{ animationDelay: '-25s', animationDuration: '80s', transform: 'scale(.8)' }} aria-hidden="true" />
      <span className="float-letter text-5xl top-[18%] end-[6%]" aria-hidden="true">س</span>
      <span className="float-letter text-4xl top-[46%] start-[4%]" style={{ animationDelay: '-2s' }} aria-hidden="true">ق</span>
      <span className="float-letter text-5xl bottom-[22%] end-[10%]" style={{ animationDelay: '-4s' }} aria-hidden="true">ج</span>
      
      {/* Required Top Bar with all icons requested by user */}
      {showTopNav && (
        <TopNav
          userProfile={userProfile}
          onOpenUserModal={() => openOnly(() => setIsUserModalOpen(true))}
          isDark={isDark}
          onToggleTheme={() => setIsDark(!isDark)}
          isFullscreen={isFullscreen}
          onToggleFullscreen={handleToggleFullscreen}
          onOpenSoundSettings={() => openOnly(() => setIsSoundSettingsOpen(true))}
          onOpenInfoModal={() => openOnly(() => setIsInfoModalOpen(true))}
          onOpenQuiz={() => openOnly(() => setIsQuizModalOpen(true))}
          onPrint={() => window.print()}
          onToggleNav={() => setShowTopNav(false)}
          firebaseUser={firebaseUser}
          isAdmin={isAdmin}
          myRequest={myRequest}
          pendingRequestsCount={pendingRequestsCount}
          onOpenAccessModal={() =>
            openOnly(() => {
              setLockedLetterPrompt(null);
              setIsAccessModalOpen(true);
            })
          }
          onOpenSupervisorModal={() => openOnly(() => setIsSupervisorModalOpen(true))}
        />
      )}

      {/* Main Educational Poster Area */}
      <main className="flex-1 px-2 sm:px-3 py-1 sm:py-2 flex flex-col items-center justify-start">
        <LetterPoster
          letterData={letterData}
          soundSettings={soundSettings}
          isDark={isDark}
          onAwardStar={handleAwardStar}
          onPrevLetter={handlePrevLetter}
          onNextLetter={handleNextLetter}
          showTopNav={showTopNav}
          onShowTopNav={IS_EMBED ? undefined : () => setShowTopNav(true)}
        />

        {/* Quick Alphabet Horizontal Carousel Strip (at bottom for easy switching on laptops/tablets) */}
        <div className="no-print w-full max-w-4xl lg:max-w-[980px] mt-1 pb-2 sm:pb-3 px-1">
          <div className="card-kid py-2 px-3 flex items-center gap-2 overflow-x-auto scrollbar-none">
            <span className="text-xs sm:text-sm font-black text-[#17406b] whitespace-nowrap pl-2 border-l-2 border-sky-200">
              شريط الحروف:
            </span>
            <div className="flex items-center gap-1 min-w-max">
              {ALL_ARABIC_ALPHABET.map((char) => {
                const isSelected = char === currentLetter;
                const isFree = isLetterFreeTrial(char);
                const isLocked = !hasFullAccess && !isFree;
                return (
                  <button
                    key={char}
                    onClick={() => {
                      if (soundSettings.effectsEnabled) playSoundEffect('click');
                      if (!isLocked) {
                        const data = getLetterData(char);
                        void speakArabic(data.letterAudioUrl, soundSettings);
                      }
                      tryOpenLetter(char);
                    }}
                    title={
                      isLocked
                        ? `حرف ${char} يتطلب التفعيل بحساب جوجل`
                        : !hasFullAccess && isFree
                        ? `حرف ${char} مجاني للتجربة`
                        : `حرف ${char}`
                    }
                    data-state={isSelected ? 'selected' : isLocked ? 'locked' : !hasFullAccess && isFree ? 'free' : 'open'}
                    className="tile-letter relative w-9 h-9 sm:w-10 sm:h-10 text-base sm:text-lg flex items-center justify-center cursor-pointer"
                  >
                    {char}
                    {isLocked && (
                      <Lock className="w-2.5 h-2.5 absolute top-0.5 left-0.5 text-slate-400" />
                    )}
                    {!hasFullAccess && isFree && !isSelected && (
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 absolute top-0.5 right-0.5" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </main>

      {/* Modals */}
      <UserModal
        isOpen={isUserModalOpen}
        onClose={() => setIsUserModalOpen(false)}
        learners={learners}
        activeLearnerId={userProfile.id}
        onSelectLearner={handleSelectLearner}
        onAddLearner={handleAddLearner}
        onUpdateLearner={handleUpdateLearner}
        onDeleteLearner={handleDeleteLearner}
        isDark={false}
      />

      <SoundSettingsModal
        isOpen={isSoundSettingsOpen}
        onClose={() => setIsSoundSettingsOpen(false)}
        settings={soundSettings}
        onSaveSettings={handleSaveSoundSettings}
        currentFont={currentFont}
        onChangeFont={handleChangeFont}
        isDark={false}
      />

      <InfoModal
        isOpen={isInfoModalOpen}
        onClose={() => setIsInfoModalOpen(false)}
        isDark={false}
      />

      <QuizModal
        isOpen={isQuizModalOpen}
        onClose={() => setIsQuizModalOpen(false)}
        letterItem={letterData}
        soundSettings={soundSettings}
        isDark={false}
        onAwardStar={handleAwardStar}
      />

      <LetterPickerModal
        isOpen={isLetterPickerOpen}
        onClose={() => setIsLetterPickerOpen(false)}
        currentLetter={currentLetter}
        onSelectLetter={(char) => tryOpenLetter(char)}
        isDark={false}
        soundSettings={soundSettings}
        hasFullAccess={hasFullAccess}
      />

      <AccessModal
        isOpen={isAccessModalOpen}
        onClose={() => {
          setIsAccessModalOpen(false);
          setLockedLetterPrompt(null);
        }}
        firebaseUser={firebaseUser}
        authLoading={authLoading}
        isAdmin={isAdmin}
        myRequest={myRequest}
        lockedLetter={lockedLetterPrompt}
        onTryFreeLetter={(letter) => setCurrentLetter(letter)}
        onOpenSupervisorPanel={() => openOnly(() => setIsSupervisorModalOpen(true))}
      />

      {isAdmin && firebaseUser && (
        <SupervisorModal
          isOpen={isSupervisorModalOpen}
          onClose={() => setIsSupervisorModalOpen(false)}
          adminUser={firebaseUser}
          requests={allRequests}
          secretCodes={allSecretCodes}
        />
      )}

    </div>
  );
}
