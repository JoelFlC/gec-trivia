import type { ReactNode } from 'react';
import { X } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { OfflineBanner } from './OfflineBanner';
import { TopBar } from './TopBar';

interface AppShellProps {
  title?: string;
  backTo?: string;
  showProfile?: boolean;
  hideTopBar?: boolean;
  rightSlot?: ReactNode;
  maxWidthClass?: string;
  children: ReactNode;
}

export function AppShell({
  title,
  backTo,
  showProfile = true,
  hideTopBar = false,
  rightSlot,
  maxWidthClass = 'max-w-4xl',
  children,
}: AppShellProps) {
  const storageError = useAppStore((s) => s.storageError);
  const clearStorageError = useAppStore((s) => s.clearStorageError);

  return (
    <div
      className={[
        'min-h-dvh flex flex-col bg-[#FFF8EE]',
        hideTopBar ? 'pt-[env(safe-area-inset-top)]' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {!hideTopBar && (
        <TopBar
          title={title}
          backTo={backTo}
          showProfile={showProfile}
          rightSlot={rightSlot}
        />
      )}

      <main
        className={[
          'scroll-surface mx-auto w-full flex-1 px-4 pt-2 pb-[max(2.5rem,calc(1.5rem+env(safe-area-inset-bottom)))]',
          maxWidthClass,
        ].join(' ')}
      >
        <OfflineBanner />

        {storageError && (
          <div
            role="alert"
            className="mb-4 flex items-start justify-between gap-3 rounded-[20px] bg-[#FEE2E2] p-4 text-sm font-semibold text-[#991B1B] border-2 border-[#FCA5A5]"
          >
            <span>{storageError}</span>
            <button
              type="button"
              onClick={clearStorageError}
              aria-label="Ocultar aviso"
              className="shrink-0 rounded-full p-1 hover:bg-[#FECACA] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {children}
      </main>
    </div>
  );
}
