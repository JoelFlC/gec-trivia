import type { TtsRateMode } from '../types/profile';
import type { ShuffledOption } from '../types/quiz';

interface SpeakCallbacks {
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (reason?: string) => void;
}

export interface TtsPreferences {
  preferredVoiceURI?: string;
  rateMode?: TtsRateMode;
}

export interface RankedVoice {
  voice: SpeechSynthesisVoice;
  score: number;
  label: string;
}

function scoreSpanishVoice(v: SpeechSynthesisVoice): number {
  const lang = v.lang.toLowerCase();
  if (!lang.startsWith('es')) return -1;

  const name = v.name.toLowerCase();
  let score = 10;

  if (/natural/.test(name)) score += 120;
  if (/enhanced|premium|neural/.test(name)) score += 100;
  if (/google/.test(name)) score += 85;
  if (/paulina|m[oó]nica|sabina|luc[ií]a|dalia|elena|jorge|paloma|tom[aá]s/.test(name)) {
    score += 65;
  }

  if (lang === 'es-419') score += 40;
  else if (lang === 'es-mx') score += 36;
  else if (lang === 'es-us') score += 34;
  else if (lang === 'es-co' || lang === 'es-ar' || lang === 'es-cl') score += 28;
  else if (lang === 'es-es') score += 22;

  if (/espeak|compact|festival|mbrola/.test(name)) score -= 25;

  return score;
}

function resolveNumericRate(mode: TtsRateMode | undefined): number {
  return mode === 'slow' ? 0.88 : 1.0;
}

/**
 * Wrapper resiliente y de baja latencia sobre `window.speechSynthesis` (100% offline).
 * - Prioriza voces españolas naturales (Natural, Enhanced, Google, Paulina, Mónica, etc.).
 * - Pre-inicializa voces al montar la app.
 * - Solo llama `cancel()` cuando realmente está hablando o pendiente.
 * - Encola la pregunta y cada opción en utterances cortos para arrancar más rápido
 *   sin romper la pausa de reloj (onStart al primer bloque, onEnd al último).
 */
class TtsEngine {
  private initialized = false;
  private speaking = false;
  private safetyTimer: number | null = null;
  private activeSessionToken = 0;
  private cachedVoices: RankedVoice[] = [];
  private listeners = new Set<() => void>();
  private preferences: TtsPreferences = {
    preferredVoiceURI: '',
    rateMode: 'normal',
  };

  public isSupported(): boolean {
    return typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
  }

  public isSpeaking(): boolean {
    return this.speaking;
  }

  private clearSafetyTimer(): void {
    if (this.safetyTimer !== null) {
      window.clearTimeout(this.safetyTimer);
      this.safetyTimer = null;
    }
  }

  private refreshVoices = (): void => {
    if (!this.isSupported()) {
      this.cachedVoices = [];
      return;
    }
    const raw = window.speechSynthesis.getVoices();
    const ranked = raw
      .map((voice) => ({
        voice,
        score: scoreSpanishVoice(voice),
        label: `${voice.name} (${voice.lang})`,
      }))
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score || a.voice.name.localeCompare(b.voice.name, 'es'));

    this.cachedVoices = ranked;
    for (const listener of this.listeners) {
      listener();
    }
  };

  public init(): void {
    if (!this.isSupported()) return;
    if (!this.initialized) {
      this.initialized = true;
      window.speechSynthesis.addEventListener('voiceschanged', this.refreshVoices);
    }
    this.refreshVoices();
  }

  public subscribeVoices(listener: () => void): () => void {
    this.init();
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  public getRankedSpanishVoices(): RankedVoice[] {
    this.init();
    return this.cachedVoices;
  }

  public setPreferences(prefs: TtsPreferences): void {
    this.preferences = {
      preferredVoiceURI: prefs.preferredVoiceURI ?? '',
      rateMode: prefs.rateMode ?? 'normal',
    };
  }

  public getPreferences(): TtsPreferences {
    return this.preferences;
  }

  private resolveVoice(preferredVoiceURI?: string): SpeechSynthesisVoice | null {
    this.init();
    const uri = (preferredVoiceURI !== undefined ? preferredVoiceURI : this.preferences.preferredVoiceURI) || '';
    if (uri) {
      const exact = this.cachedVoices.find((item) => item.voice.voiceURI === uri);
      if (exact) return exact.voice;
    }
    return this.cachedVoices[0]?.voice ?? null;
  }

  public buildQuestionSpeechChunks(question: string, options?: readonly ShuffledOption[]): string[] {
    const cleanQ = question.replace(/\s+/g, ' ').trim();
    const chunks: string[] = cleanQ ? [cleanQ] : [];
    if (options && options.length > 0) {
      for (const opt of options) {
        const cleanOpt = opt.text.replace(/\s+/g, ' ').trim();
        if (cleanOpt) {
          chunks.push(`Opción ${opt.label}: ${cleanOpt}`);
        }
      }
    }
    return chunks;
  }

  public speakChunks(
    rawChunks: readonly string[],
    callbacks?: SpeakCallbacks,
    overridePrefs?: TtsPreferences,
  ): void {
    if (!this.isSupported()) {
      callbacks?.onError?.('Tu navegador no admite lectura en voz alta.');
      return;
    }

    this.init();
    this.stop();

    const chunks = rawChunks.map((c) => c.replace(/\s+/g, ' ').trim()).filter(Boolean);
    if (chunks.length === 0) {
      callbacks?.onEnd?.();
      return;
    }

    const token = this.activeSessionToken + 1;
    this.activeSessionToken = token;

    const chosenVoice = this.resolveVoice(overridePrefs?.preferredVoiceURI);
    const rate = resolveNumericRate(overridePrefs?.rateMode ?? this.preferences.rateMode);

    let finished = false;
    let started = false;
    const finish = (isError = false, reason?: string) => {
      if (finished || this.activeSessionToken !== token) return;
      finished = true;
      this.speaking = false;
      this.clearSafetyTimer();
      if (isError) {
        callbacks?.onError?.(reason);
      } else {
        callbacks?.onEnd?.();
      }
    };

    const totalChars = chunks.reduce((acc, c) => acc + c.length, 0);
    const approxMs = Math.min(50_000, Math.max(4_500, totalChars * (rate < 1 ? 115 : 95) + 3_000));
    this.safetyTimer = window.setTimeout(() => {
      finish(false);
    }, approxMs);

    try {
      this.speaking = true;
      callbacks?.onStart?.();
      started = true;

      chunks.forEach((chunk, idx) => {
        const isLast = idx === chunks.length - 1;
        const utterance = new SpeechSynthesisUtterance(chunk);
        utterance.lang = chosenVoice?.lang || 'es-ES';
        if (chosenVoice) {
          utterance.voice = chosenVoice;
        }
        utterance.rate = rate;
        utterance.pitch = 1.0;

        utterance.onstart = () => {
          if (this.activeSessionToken !== token) return;
          if (!started) {
            started = true;
            this.speaking = true;
            callbacks?.onStart?.();
          }
        };

        utterance.onend = () => {
          if (isLast) finish(false);
        };

        utterance.onerror = (evt) => {
          if (evt.error === 'canceled' || evt.error === 'interrupted') {
            finish(false);
          } else {
            finish(true, 'No se pudo reproducir el audio en este dispositivo.');
          }
        };

        window.speechSynthesis.speak(utterance);
      });
    } catch {
      finish(true, 'No se pudo iniciar la lectura en voz alta.');
    }
  }

  public speak(text: string, callbacks?: SpeakCallbacks, overridePrefs?: TtsPreferences): void {
    this.speakChunks([text], callbacks, overridePrefs);
  }

  public stop(): void {
    this.activeSessionToken += 1;
    this.clearSafetyTimer();
    const wasSpeaking = this.speaking;
    this.speaking = false;
    if (!this.isSupported()) return;

    try {
      if (wasSpeaking || window.speechSynthesis.speaking || window.speechSynthesis.pending) {
        window.speechSynthesis.cancel();
      }
    } catch {
      // Ignorar errores de cancelación en motores antiguos
    }
  }
}

export const tts = new TtsEngine();
