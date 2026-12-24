import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { sfx } from '../../audio/sfx';

type Variant = 'primary' | 'secondary' | 'gold' | 'success' | 'danger' | 'ghost';

interface ClayButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  fullWidth?: boolean;
  size?: 'md' | 'lg';
  silent?: boolean;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<Variant, string> = {
  primary: 'bg-[#2563EB] text-white clay-btn-shadow border-2 border-[#60A5FA]/50',
  secondary: 'bg-[#FFFDF9] text-[#1E293B] clay-btn-shadow-light border-2 border-[#E7D8C3]',
  gold: 'bg-[#F59E0B] text-[#451A03] clay-btn-shadow border-2 border-[#FDE68A]/70',
  success: 'bg-[#047857] text-white clay-btn-shadow border-2 border-[#6EE7B7]/45',
  danger: 'bg-[#DC2626] text-white clay-btn-shadow border-2 border-[#FCA5A5]/50',
  ghost: 'bg-transparent text-[#334155] border-2 border-transparent clay-ghost-hover',
};

export function ClayButton({
  variant = 'primary',
  fullWidth = false,
  size = 'md',
  silent = false,
  className = '',
  onClick,
  disabled,
  children,
  type = 'button',
  ...rest
}: ClayButtonProps) {
  const heightClass = size === 'lg' ? 'min-h-[60px] px-6 text-lg' : 'min-h-[56px] px-5 text-base';

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={(e) => {
        if (!silent && !disabled) sfx.playTap();
        onClick?.(e);
      }}
      className={[
        'clay-interactive inline-flex items-center justify-center gap-2.5 rounded-[20px] font-display font-semibold tracking-tight select-none cursor-pointer',
        heightClass,
        VARIANT_CLASSES[variant],
        fullWidth ? 'w-full' : '',
        disabled ? 'opacity-50 cursor-not-allowed' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {children}
    </button>
  );
}
