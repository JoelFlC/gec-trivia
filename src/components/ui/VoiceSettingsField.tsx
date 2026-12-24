import { Square, Volume2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { tts, type RankedVoice } from '../../audio/tts';
import type { TtsRateMode } from '../../types/profile';

interface VoiceSettingsFieldProps {
  preferredVoiceURI: string;
  ttsRate: TtsRateMode;
  onChangeVoiceURI: (uri: string) => void;
  onChangeRate: (rate: TtsRateMode) => void;
}

const TEST_PHRASE = '«Yo y mi casa serviremos a Jehová». Así suena tu voz de lectura.';

export function VoiceSettingsField({
  preferredVoiceURI,
  ttsRate,
  onChangeVoiceURI,
  onChangeRate,
}: VoiceSettingsFieldProps) {
  const [voices, setVoices] = useState<RankedVoice[]>(() => tts.getRankedSpanishVoices());
  const [testing, setTesting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const testingRef = useRef(false);

  useEffect(() => {
    testingRef.current = testing;
  }, [testing]);

  useEffect(() => {
    const unsub = tts.subscribeVoices(() => {
      setVoices(tts.getRankedSpanishVoices());
    });
    return () => {
      unsub();
      if (testingRef.current) {
        tts.stop();
      }
    };
  }, []);

  const handleTest = () => {
    if (testing) {
      tts.stop();
      setTesting(false);
      return;
    }
    setErrorMsg(null);
    // Intencionalmente no reproducimos SFX aquí para no competir con el foco de audio móvil
    // y asegurar que "Probar voz" siempre suene aunque SFX esté silenciado.
    tts.speak(
      TEST_PHRASE,
      {
        onStart: () => setTesting(true),
        onEnd: () => setTesting(false),
        onError: (msg) => {
          setTesting(false);
          setErrorMsg(msg ?? 'No se pudo probar la voz en este dispositivo.');
        },
      },
      { preferredVoiceURI, rateMode: ttsRate },
    );
  };

  if (!tts.isSupported()) {
    return (
      <p className="rounded-[16px] bg-[#FEF3C7] px-3.5 py-2.5 text-sm font-semibold text-[#78350F]">
        Tu navegador no admite lectura en voz alta.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      <div>
        <label htmlFor="tts-voice-select" className="mb-1.5 block text-sm font-bold text-[#334155]">
          Voz de lectura en español
        </label>
        <select
          id="tts-voice-select"
          value={preferredVoiceURI}
          onChange={(e) => onChangeVoiceURI(e.target.value)}
          className="w-full min-h-[52px] rounded-[18px] border-2 border-[#CBD5E1] bg-white px-3.5 text-sm font-bold text-[#1E293B] focus:border-[#2563EB] focus:outline-none"
        >
          <option value="">
            Automática ({voices[0] ? `mejor: ${voices[0].voice.name}` : 'español del sistema'})
          </option>
          {voices.map((item) => (
            <option key={item.voice.voiceURI} value={item.voice.voiceURI}>
              {item.label}
            </option>
          ))}
        </select>
        {voices.length === 0 && (
          <p className="mt-1.5 rounded-xl bg-[#FEF3C7] px-3 py-2 text-xs font-semibold text-[#78350F]">
            Tu navegador móvil no reporta voces instaladas; se intentará usar la voz predeterminada en español del sistema.
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="grid flex-1 min-w-[200px] grid-cols-2 gap-1.5 rounded-[18px] bg-[#F4E9D8] p-1">
          {([
            { value: 'normal' as const, label: 'Normal (1.0×)' },
            { value: 'slow' as const, label: 'Pausada (0.88×)' },
          ]).map((opt) => {
            const active = ttsRate === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => onChangeRate(opt.value)}
                className={[
                  'clay-interactive min-h-[44px] rounded-[14px] px-2 text-xs sm:text-sm font-bold cursor-pointer',
                  active ? 'bg-white text-[#1E3A8A]' : 'text-[#475569]',
                ].join(' ')}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleTest}
          className={[
            'clay-interactive inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-[16px] px-4 text-sm font-bold border-2 cursor-pointer',
            testing
              ? 'bg-[#2563EB] text-white border-[#1E40AF]'
              : 'bg-[#DBEAFE] text-[#1E3A8A] border-[#93C5FD]',
          ].join(' ')}
        >
          {testing ? (
            <>
              <Square className="h-4 w-4 fill-current" />
              Reproduciendo...
            </>
          ) : (
            <>
              <Volume2 className="h-4 w-4" />
              Probar voz
            </>
          )}
        </button>
      </div>

      {errorMsg && (
        <p role="alert" className="rounded-xl bg-[#FEE2E2] px-3 py-2 text-xs font-bold text-[#991B1B]">
          {errorMsg}
        </p>
      )}
    </div>
  );
}
