import crownImg from '../../assets/brand/crown-3d.webp';
import { CHARACTERS } from '../../data/characters';
import type { CharacterId } from '../../types/quiz';
import { ClayModal } from '../ui/ClayModal';

interface CrownPickerModalProps {
  open: boolean;
  ownedCrowns: readonly CharacterId[];
  onSelect: (characterId: CharacterId) => void;
  title?: string;
}

export function CrownPickerModal({
  open,
  ownedCrowns,
  onSelect,
  title = '¡Reto de Corona! Elige un personaje',
}: CrownPickerModalProps) {
  const ownedSet = new Set(ownedCrowns);

  return (
    <ClayModal open={open} title={title} hideCloseButton maxWidthClass="max-w-lg">
      <div className="space-y-4">
        <div className="flex items-center gap-3 rounded-[20px] bg-[#FEF3C7] p-3 border border-[#F59E0B]/30">
          <img src={crownImg} alt="Corona" decoding="async" className="h-12 w-12 shrink-0 object-contain" />
          <p className="text-sm font-bold text-[#78350F] leading-snug">
            Responde correctamente para conquistar una nueva corona.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {CHARACTERS.map((char) => {
            const owned = ownedSet.has(char.id);
            return (
              <button
                key={char.id}
                type="button"
                disabled={owned}
                onClick={() => onSelect(char.id)}
                className={[
                  'clay-interactive flex flex-col items-center gap-2 rounded-[22px] p-3 text-center border-2 cursor-pointer min-h-[120px] justify-center',
                  owned
                    ? 'opacity-45 cursor-not-allowed bg-[#F1F5F9] border-[#CBD5E1]'
                    : 'clay-btn-shadow-light border-white',
                ].join(' ')}
                style={!owned ? { backgroundColor: char.colors.soft } : undefined}
              >
                <img
                  src={char.imageSrc}
                  alt={char.shortName}
                  decoding="async"
                  className="h-14 w-14 object-contain"
                />
                <span
                  className="font-display text-base font-bold leading-tight"
                  style={{ color: owned ? '#64748B' : char.colors.textOnSoft }}
                >
                  {char.shortName}
                </span>
                {owned && (
                  <span className="text-xs font-bold text-[#475569]">Conquistada</span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </ClayModal>
  );
}
