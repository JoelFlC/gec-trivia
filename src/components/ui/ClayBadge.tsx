import type { ReactNode } from 'react';

interface ClayBadgeProps {
  children: ReactNode;
  bgColor?: string;
  textColor?: string;
  className?: string;
}

export function ClayBadge({
  children,
  bgColor = '#DBEAFE',
  textColor = '#1E3A8A',
  className = '',
}: ClayBadgeProps) {
  return (
    <span
      style={{ backgroundColor: bgColor, color: textColor }}
      className={[
        'clay-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-bold leading-none whitespace-nowrap',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {children}
    </span>
  );
}
