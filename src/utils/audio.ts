// Recorded human pronunciation player + Web Audio Sound Effects

export interface SoundSettings {
  rate: number;         // 0.6 to 1.3
  volume: number;       // 0 to 1
  pitch: number;        // 0.8 to 1.2 (kept for settings compatibility)
  voiceURI: string;     // 'recorded' or legacy TTS voice URI
  effectsEnabled: boolean;
  autoCelebrate: boolean;
}

export const DEFAULT_SOUND_SETTINGS: SoundSettings = {
  rate: 1.0,
  volume: 1.0,
  pitch: 1.0,
  voiceURI: 'recorded',
  effectsEnabled: true,
  autoCelebrate: true,
};

let audioCtx: AudioContext | null = null;
let currentAudio: HTMLAudioElement | null = null;
let currentResolve: (() => void) | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

// Synthesize gentle, child-friendly sound effects
export function playSoundEffect(type: 'click' | 'chime' | 'success' | 'cheer' | 'wrong') {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    if (type === 'click') {
      // Soft, gentle childish water-drop / marimba tap (low volume, smooth envelope)
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(740, now + 0.045);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.045, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.08);
    } else if (type === 'chime') {
      [523.25, 659.25, 783.99].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const start = now + i * 0.065;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.linearRampToValueAtTime(0.06, start + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.22);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.24);
      });
    } else if (type === 'success' || type === 'cheer') {
      const notes = [523.25, 659.25, 783.99, 1046.50];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const start = now + idx * 0.085;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.linearRampToValueAtTime(0.08, start + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.34);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.36);
      });
    } else if (type === 'wrong') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(160, now + 0.22);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.07, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.23);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.24);
    }
  } catch (err) {
    console.warn('Audio effect error:', err);
  }
}

export function getArabicVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !window.speechSynthesis) return [];
  return window.speechSynthesis.getVoices().filter(v => v.lang.startsWith('ar'));
}

export function getAllVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !window.speechSynthesis) return [];
  return window.speechSynthesis.getVoices();
}

// Stop any currently playing recorded audio or speech synthesis
export function stopSpeech() {
  if (currentAudio) {
    try {
      currentAudio.pause();
      currentAudio.currentTime = 0;
    } catch {}
    currentAudio = null;
  }
  if (currentResolve) {
    const res = currentResolve;
    currentResolve = null;
    res();
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

// Play a recorded MP3 clip from /public/audio/...
export function playRecordedAudio(
  audioUrl: string,
  settings: SoundSettings = DEFAULT_SOUND_SETTINGS
): Promise<void> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !audioUrl) {
      resolve();
      return;
    }

    stopSpeech();

    try {
      const audio = new Audio(audioUrl);
      audio.volume = Math.max(0, Math.min(1, settings.volume ?? 1));
      audio.playbackRate = Math.max(0.5, Math.min(1.5, settings.rate ?? 1));

      currentAudio = audio;
      currentResolve = resolve;

      const finish = () => {
        if (currentAudio === audio) {
          currentAudio = null;
        }
        if (currentResolve === resolve) {
          currentResolve = null;
        }
        resolve();
      };

      audio.addEventListener('ended', finish, { once: true });
      audio.addEventListener('error', finish, { once: true });

      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => finish());
      }
    } catch {
      resolve();
    }
  });
}

// Play recorded audio when given an /audio/ path, or fall back to Arabic SpeechSynthesis for arbitrary text
export function speakArabic(
  textOrAudioUrl: string,
  settings: SoundSettings = DEFAULT_SOUND_SETTINGS
): Promise<void> {
  if (!textOrAudioUrl) return Promise.resolve();

  if (textOrAudioUrl.startsWith('/audio/') || textOrAudioUrl.endsWith('.mp3')) {
    return playRecordedAudio(textOrAudioUrl, settings);
  }

  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      resolve();
      return;
    }

    try {
      stopSpeech();

      const utterance = new SpeechSynthesisUtterance(textOrAudioUrl);
      utterance.rate = settings.rate;
      utterance.pitch = settings.pitch;
      utterance.volume = settings.volume;
      utterance.lang = 'ar-SA';

      const voices = window.speechSynthesis.getVoices();
      if (settings.voiceURI && settings.voiceURI !== 'auto' && settings.voiceURI !== 'recorded') {
        const matching = voices.find(v => v.voiceURI === settings.voiceURI);
        if (matching) utterance.voice = matching;
      } else {
        const arVoice = voices.find(v => v.lang === 'ar-SA' || v.lang.startsWith('ar'));
        if (arVoice) utterance.voice = arVoice;
      }

      utterance.onend = () => resolve();
      utterance.onerror = () => resolve();

      window.speechSynthesis.speak(utterance);
    } catch {
      resolve();
    }
  });
}
