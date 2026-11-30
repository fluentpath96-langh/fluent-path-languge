/**
 * Web Speech API wrapper for German pronunciation.
 * Gracefully detects support and handles German voice selection.
 */

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
}

let cachedGermanVoice: SpeechSynthesisVoice | null = null;

function getGermanVoice(): SpeechSynthesisVoice | null {
  if (!isSpeechSupported()) return null;
  if (cachedGermanVoice) return cachedGermanVoice;

  const voices = window.speechSynthesis.getVoices();
  // Prioritize de-DE, then any German voice
  const deDE = voices.find((v) => v.lang === 'de-DE' || v.lang === 'de_DE');
  if (deDE) {
    cachedGermanVoice = deDE;
    return deDE;
  }
  const anyDe = voices.find((v) => v.lang.startsWith('de'));
  if (anyDe) {
    cachedGermanVoice = anyDe;
    return anyDe;
  }
  return null;
}

// Ensure voices are loaded (browser async event)
if (isSpeechSupported()) {
  window.speechSynthesis.onvoiceschanged = () => {
    cachedGermanVoice = null;
    getGermanVoice();
  };
}

export interface SpeakOptions {
  rate?: number;
  pitch?: number;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (err: unknown) => void;
}

export function speakGerman(text: string, options: SpeakOptions = {}): void {
  if (!isSpeechSupported() || !text.trim()) {
    options.onEnd?.();
    return;
  }

  try {
    // Cancel any active speech to avoid overlaps
    window.speechSynthesis.cancel();

    // Clean text of parenthetical notes (e.g. "Wie heißt du? (informell)" -> "Wie heißt du?")
    const cleanText = text.replace(/\([^)]*\)/g, '').trim();
    if (!cleanText) {
      options.onEnd?.();
      return;
    }

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = 'de-DE';
    utterance.rate = options.rate ?? 0.88; // Slightly slower for language learners
    utterance.pitch = options.pitch ?? 1.0;

    const voice = getGermanVoice();
    if (voice) {
      utterance.voice = voice;
    }

    if (options.onStart) utterance.onstart = () => options.onStart?.();
    if (options.onEnd) utterance.onend = () => options.onEnd?.();
    if (options.onError) utterance.onerror = (e) => options.onError?.(e);

    window.speechSynthesis.speak(utterance);
  } catch (err) {
    console.warn('[SpeechSynthesis] Failed to play speech:', err);
    options.onEnd?.();
  }
}

export function stopSpeaking(): void {
  if (isSpeechSupported()) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore
    }
  }
}
