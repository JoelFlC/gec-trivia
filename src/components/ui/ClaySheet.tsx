import type { ReactNode } from 'react';

interface ClaySheetProps {
  open: boolean;
  children: ReactNode;
  ariaLabel: string;
}

export function ClaySheet({ open, children, ariaLabel }: ClaySheetProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center"
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel}
    >
      <div className="animate-backdrop-in fixed inset-0 bg-[#0F172A]/50" />
      <div className="animate-sheet-in relative z-10 w-full max-w-xl rounded-t-[30px] bg-[#FFFDF9] border-t-4 border-x-2 border-white shadow-[0_-16px_40px_-10px_rgba(15,23,42,0.28)] max-h-[85dvh] overflow-y-auto px-5 pt-5 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-[#E2D1B9]" aria-hidden="true" />
        {children}
      </div>
    </div>
  );
}
