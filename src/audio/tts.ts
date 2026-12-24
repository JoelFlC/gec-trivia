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
 * - Resiliente en Android/iOS/Chrome:
 *   * Reanuda el motor si `speechSynthesis.paused` está activo.
 *   * Si estaba hablando/pendiente, llama `cancel()` y espera 60ms antes de encolar.
 *   * Mantiene referencias a los `SpeechSynthesisUtterance` activos para evitar GC prematuro.
 *   * Consulta `getVoices()` en tiempo real por `voiceURI` (con fallback por `name` y mejor `es-*`).
 *   * Independiente de `soundMuted` (SFX): la lectura en voz alta siempre responde.
 */
class TtsEngine {
  private initialized = false;
  private speaking = false;
  private safetyTimer: number | null = null;
  private pendingStartTimer: number | null = null;
  private activeSessionToken = 0;
  private activeUtterances: SpeechSynthesisUtterance[] = [];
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

  private clearTimers(): void {
    if (this.safetyTimer !== null) {
      window.clearTimeout(this.safetyTimer);
      this.safetyTimer = null;
    }
    if (this.pendingStartTimer !== null) {
      window.clearTimeout(this.pendingStartTimer);
      this.pendingStartTimer = null;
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
      try {
        window.speechSynthesis.addEventListener('voiceschanged', this.refreshVoices);
      } catch {
        // Fallback para motores antiguos sin addEventListener en speechSynthesis
      }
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
    const liveVoices = window.speechSynthesis.getVoices();
    if (liveVoices.length > 0) {
      const rankedLive = liveVoices
        .map((voice) => ({
          voice,
          score: scoreSpanishVoice(voice),
          label: `${voice.name} (${voice.lang})`,
        }))
        .filter((item) => item.score > 0)
        .sort((a, b) => b.score - a.score || a.voice.name.localeCompare(b.voice.name, 'es'));
      if (rankedLive.length > 0) {
        this.cachedVoices = rankedLive;
      }
    }

    const uri = (preferredVoiceURI !== undefined ? preferredVoiceURI : this.preferences.preferredVoiceURI) || '';
    if (uri) {
      const byUri = liveVoices.find((v) => v.voiceURI === uri)
        ?? this.cachedVoices.find((item) => item.voice.voiceURI === uri)?.voice;
      if (byUri) return byUri;

      const byName = liveVoices.find((v) => v.name === uri)
        ?? this.cachedVoices.find((item) => item.voice.name === uri)?.voice;
      if (byName) return byName;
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

    const chunks = rawChunks.map((c) => c.replace(/\s+/g, ' ').trim()).filter(Boolean);
    if (chunks.length === 0) {
      this.stop();
      callbacks?.onEnd?.();
      return;
    }

    const synth = window.speechSynthesis;
    const wasBusy = this.speaking || synth.speaking || synth.pending;

    // Invalidar sesión anterior y liberar referencias previas
    this.activeSessionToken += 1;
    const token = this.activeSessionToken;
    this.clearTimers();
    this.activeUtterances = [];

    if (synth.paused) {
      try {
        synth.resume();
      } catch {
        // noop
      }
    }

    const chosenVoice = this.resolveVoice(overridePrefs?.preferredVoiceURI);
    const rate = resolveNumericRate(overridePrefs?.rateMode ?? this.preferences.rateMode);

    let finished = false;
    let notifiedStart = false;
    const finish = (isError = false, reason?: string) => {
      if (finished || this.activeSessionToken !== token) return;
      finished = true;
      this.speaking = false;
      this.clearTimers();
      this.activeUtterances = [];
      if (isError) {
        callbacks?.onError?.(reason);
      } else {
        callbacks?.onEnd?.();
      }
    };

    const enqueue = () => {
      if (finished || this.activeSessionToken !== token) return;

      const totalChars = chunks.reduce((acc, c) => acc + c.length, 0);
      const approxMs = Math.min(50_000, Math.max(5_000, totalChars * (rate < 1 ? 120 : 100) + 3_500));
      this.safetyTimer = window.setTimeout(() => {
        finish(false);
      }, approxMs);

      try {
        if (synth.paused) {
          synth.resume();
        }

        this.speaking = true;
        if (!notifiedStart) {
          notifiedStart = true;
          callbacks?.onStart?.();
        }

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
            this.speaking = true;
            if (!notifiedStart) {
              notifiedStart = true;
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

          // Retener referencia fuerte mientras se reproduce (evita GC en Chrome móvil)
          this.activeUtterances.push(utterance);
          if (synth.paused) {
            synth.resume();
          }
          synth.speak(utterance);
        });
      } catch {
        finish(true, 'No se pudo iniciar la lectura en voz alta.');
      }
    };

    if (wasBusy) {
      try {
        synth.cancel();
      } catch {
        // noop
      }
      // Pequeño respiro para evitar el bug de Chromium Android que descarta el utterance inmediato tras cancel()
      this.pendingStartTimer = window.setTimeout(() => {
        this.pendingStartTimer = null;
        enqueue();
      }, 60);
    } else {
      // Ejecutar de forma síncrona dentro del gesto del usuario (requerido por iOS Safari)
      enqueue();
    }
  }

  public speak(text: string, callbacks?: SpeakCallbacks, overridePrefs?: TtsPreferences): void {
    this.speakChunks([text], callbacks, overridePrefs);
  }

  public stop(): void {
    this.activeSessionToken += 1;
    this.clearTimers();
    const wasSpeaking = this.speaking;
    this.speaking = false;
    this.activeUtterances = [];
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
