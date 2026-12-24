import { BookOpen, Flame, Shield } from 'lucide-react';
import { getPresetAvatar } from '../../data/avatars';
import { CHARACTER_MAP } from '../../data/characters';
import type { AvatarConfig } from '../../types/profile';

interface AvatarViewProps {
  avatar: AvatarConfig;
  name?: string;
  size?: number;
  ringColor?: string;
  className?: string;
}

function PresetIllustration({ motif, accent }: { motif: string; accent: string }) {
  switch (motif) {
    case 'lamb':
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
          <defs>
            <radialGradient id="woolGrad" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#E2E8F0" />
            </radialGradient>
          </defs>
          {/* Wool puffs */}
          <circle cx="22" cy="24" r="10" fill="url(#woolGrad)" />
          <circle cx="32" cy="19" r="11" fill="url(#woolGrad)" />
          <circle cx="42" cy="24" r="10" fill="url(#woolGrad)" />
          <circle cx="19" cy="34" r="8" fill="url(#woolGrad)" />
          <circle cx="45" cy="34" r="8" fill="url(#woolGrad)" />
          {/* Ears */}
          <ellipse cx="16" cy="33" rx="6" ry="3.5" transform="rotate(-18 16 33)" fill="#F1F5F9" />
          <ellipse cx="48" cy="33" rx="6" ry="3.5" transform="rotate(18 48 33)" fill="#F1F5F9" />
          {/* Face */}
          <ellipse cx="32" cy="35" rx="13" ry="12" fill="#FFF7ED" />
          {/* Scarf */}
          <path d="M19 46 Q32 53 45 46 L47 54 Q32 61 17 54 Z" fill={accent} />
          {/* Eyes & smile */}
          <circle cx="27" cy="34" r="2.2" fill="#1E293B" />
          <circle cx="37" cy="34" r="2.2" fill="#1E293B" />
          <circle cx="26.3" cy="33.2" r="0.7" fill="#FFFFFF" />
          <circle cx="36.3" cy="33.2" r="0.7" fill="#FFFFFF" />
          <ellipse cx="23.5" cy="38.5" rx="2.5" ry="1.4" fill="#FDA4AF" opacity="0.65" />
          <ellipse cx="40.5" cy="38.5" rx="2.5" ry="1.4" fill="#FDA4AF" opacity="0.65" />
          <path d="M29 39.5 Q32 42.5 35 39.5" stroke="#9A3412" strokeWidth="1.8" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'lion':
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
          <defs>
            <radialGradient id="maneGrad" cx="35%" cy="30%" r="75%">
              <stop offset="0%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#B45309" />
            </radialGradient>
            <radialGradient id="lionFace" cx="40%" cy="32%" r="70%">
              <stop offset="0%" stopColor="#FDE68A" />
              <stop offset="100%" stopColor="#FBBF24" />
            </radialGradient>
          </defs>
          <circle cx="32" cy="35" r="20" fill="url(#maneGrad)" />
          <circle cx="20" cy="21" r="6" fill="#FBBF24" />
          <circle cx="44" cy="21" r="6" fill="#FBBF24" />
          <circle cx="20" cy="21" r="3" fill="#B45309" opacity="0.45" />
          <circle cx="44" cy="21" r="3" fill="#B45309" opacity="0.45" />
          <ellipse cx="32" cy="36" rx="14" ry="13" fill="url(#lionFace)" />
          {/* Tiny crown */}
          <path d="M24 18 L26 11 L32 15 L38 11 L40 18 Z" fill="#FCD34D" stroke="#B45309" strokeWidth="1.2" strokeLinejoin="round" />
          <circle cx="27" cy="34" r="2.2" fill="#451A03" />
          <circle cx="37" cy="34" r="2.2" fill="#451A03" />
          <circle cx="26.3" cy="33.2" r="0.7" fill="#FFFFFF" />
          <circle cx="36.3" cy="33.2" r="0.7" fill="#FFFFFF" />
          <path d="M29.5 39 L32 41 L34.5 39 Z" fill="#92400E" />
          <path d="M28 42.5 Q32 45 36 42.5" stroke="#78350F" strokeWidth="1.8" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'dove':
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
          <defs>
            <radialGradient id="doveGrad" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#CBD5E1" />
            </radialGradient>
          </defs>
          <path d="M16 42 C16 26, 28 18, 40 22 C47 24, 49 32, 46 39 C43 46, 30 50, 18 48 Z" fill="url(#doveGrad)" />
          <path d="M15 41 C22 33, 31 32, 37 36 C32 42, 23 45, 15 41 Z" fill="#E2E8F0" />
          <circle cx="40" cy="27" r="2.2" fill="#1E293B" />
          <circle cx="39.3" cy="26.2" r="0.7" fill="#FFFFFF" />
          <path d="M46 27 L53 30 L46 32 Z" fill="#F97316" />
          {/* Olive sprig */}
          <path d="M49 31 Q54 38 47 44" stroke="#047857" strokeWidth="2" fill="none" strokeLinecap="round" />
          <ellipse cx="52" cy="36" rx="4" ry="2.1" transform="rotate(-35 52 36)" fill="#10B981" />
          <ellipse cx="48" cy="40" rx="3.8" ry="2" transform="rotate(20 48 40)" fill="#34D399" />
        </svg>
      );
    case 'scroll':
      return (
        <div className="flex h-full w-full items-center justify-center" style={{ color: accent }}>
          <BookOpen className="h-[52%] w-[52%]" strokeWidth={2.4} />
        </div>
      );
    case 'shield':
      return (
        <div className="flex h-full w-full items-center justify-center" style={{ color: accent }}>
          <Shield className="h-[52%] w-[52%]" strokeWidth={2.4} />
        </div>
      );
    default:
      return (
        <div className="flex h-full w-full items-center justify-center" style={{ color: accent }}>
          <Flame className="h-[52%] w-[52%]" strokeWidth={2.4} />
        </div>
      );
  }
}

export function AvatarView({
  avatar,
  name = 'Perfil',
  size = 64,
  ringColor = '#FFFFFF',
  className = '',
}: AvatarViewProps) {
  const baseStyle = {
    width: `${size}px`,
    height: `${size}px`,
    boxShadow: `0 6px 14px -6px rgba(15, 23, 42, 0.25), 0 0 0 3px ${ringColor}`,
  };

  if (avatar.type === 'custom') {
    return (
      <div
        style={baseStyle}
        className={['shrink-0 overflow-hidden rounded-full bg-[#FFF8EE]', className].filter(Boolean).join(' ')}
      >
        <img src={avatar.dataUrl} alt={name} decoding="async" className="h-full w-full object-cover" />
      </div>
    );
  }

  const preset = getPresetAvatar(avatar.id);
  const charMeta = preset.characterId ? CHARACTER_MAP[preset.characterId] : null;

  return (
    <div
      style={{ ...baseStyle, backgroundColor: preset.bgColor }}
      className={[
        'shrink-0 overflow-hidden rounded-full flex items-center justify-center',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {charMeta ? (
        <img
          src={charMeta.imageSrc}
          alt={charMeta.shortName}
          decoding="async"
          className="h-[88%] w-[88%] object-contain"
        />
      ) : (
        <PresetIllustration motif={preset.motif} accent={preset.accentColor} />
      )}
    </div>
  );
}
