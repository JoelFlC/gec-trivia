import { ChevronLeft } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import logoGec from '../../assets/brand/logo-gec.webp';
import { selectActiveProfile, useAppStore } from '../../store/useAppStore';
import { AvatarView } from '../ui/AvatarView';
import { SoundToggle } from './SoundToggle';

interface TopBarProps {
  title?: string;
  backTo?: string;
  showProfile?: boolean;
  rightSlot?: React.ReactNode;
}

export function TopBar({ title, backTo, showProfile = true, rightSlot }: TopBarProps) {
  const navigate = useNavigate();
  const activeProfile = useAppStore(selectActiveProfile);

  return (
    <header className="sticky top-0 z-30 px-3 pt-[max(0.75rem,env(safe-area-inset-top))] pb-2">
      <div className="mx-auto flex max-w-4xl items-center justify-between gap-2 rounded-[22px] bg-[#FFFBF5] px-2.5 py-2 border-2 border-[#EFE4D3] shadow-[0_3px_0_#E5D6C0]">
        <div className="flex min-w-0 items-center gap-2">
          {backTo ? (
            <button
              type="button"
              onClick={() => navigate(backTo)}
              aria-label="Volver"
              className="clay-interactive inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#F4E9D8] text-[#1E293B] cursor-pointer"
            >
              <ChevronLeft className="h-6 w-6" strokeWidth={2.5} />
            </button>
          ) : (
            <Link
              to="/"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl"
              aria-label="Inicio GEC"
            >
              <img src={logoGec} alt="GEC" decoding="async" className="h-10 w-10 object-contain" />
            </Link>
          )}
          {title ? (
            <h1 className="truncate font-display text-lg sm:text-xl font-bold text-[#1E293B]">
              {title}
            </h1>
          ) : (
            <span className="truncate font-display text-lg sm:text-xl font-bold text-[#1E40AF]">
              GEC Trivia
            </span>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {rightSlot}
          <SoundToggle />
          {showProfile && activeProfile && (
            <Link
              to="/perfil"
              aria-label={`Perfil de ${activeProfile.name}`}
              className="clay-interactive rounded-full"
            >
              <AvatarView
                avatar={activeProfile.avatar}
                name={activeProfile.name}
                size={42}
                ringColor="#F59E0B"
              />
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
