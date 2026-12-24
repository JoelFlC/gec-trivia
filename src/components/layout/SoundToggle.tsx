import { Volume2, VolumeX } from 'lucide-react';
import { sfx } from '../../audio/sfx';
import { useAppStore } from '../../store/useAppStore';

export function SoundToggle() {
  const soundMuted = useAppStore((s) => s.soundMuted);
  const toggleSoundMuted = useAppStore((s) => s.toggleSoundMuted);

  return (
    <button
      type="button"
      onClick={() => {
        const willBeMuted = !soundMuted;
        toggleSoundMuted();
        if (!willBeMuted) {
          sfx.playTap();
        }
      }}
      aria-label={soundMuted ? 'Activar sonido' : 'Silenciar sonido'}
      title={soundMuted ? 'Activar sonido' : 'Silenciar sonido'}
      className="clay-interactive inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#FFFDF9] text-[#1E293B] border-2 border-[#E7D8C3] clay-pill cursor-pointer"
    >
      {soundMuted ? (
        <VolumeX className="h-5 w-5 text-[#DC2626]" />
      ) : (
        <Volume2 className="h-5 w-5 text-[#2563EB]" />
      )}
    </button>
  );
}
