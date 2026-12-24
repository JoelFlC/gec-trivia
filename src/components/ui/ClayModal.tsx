import { useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';

interface ClayModalProps {
  open: boolean;
  onClose?: () => void;
  title: string;
  children: ReactNode;
  hideCloseButton?: boolean;
  maxWidthClass?: string;
}

export function ClayModal({
  open,
  onClose,
  title,
  children,
  hideCloseButton = false,
  maxWidthClass = 'max-w-md',
}: ClayModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && onClose && !hideCloseButton) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose, hideCloseButton]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className="animate-backdrop-in fixed inset-0 bg-[#0F172A]/55"
        onClick={hideCloseButton ? undefined : onClose}
      />
      <div
        className={[
          'animate-modal-in clay-surface relative z-10 w-full rounded-[28px] p-5 sm:p-6 max-h-[90dvh] overflow-y-auto',
          maxWidthClass,
        ].join(' ')}
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#1E293B] leading-tight">
            {title}
          </h2>
          {!hideCloseButton && onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar ventana"
              className="clay-interactive inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#F4E9D8] text-[#334155] cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>
        {children}
      </div>
    </div>
  );
}
