import type { CSSProperties, ReactNode } from 'react';

interface ClayCardProps {
  children: ReactNode;
  className?: string;
  soft?: boolean;
  style?: CSSProperties;
}

export function ClayCard({ children, className = '', soft = false, style }: ClayCardProps) {
  return (
    <div
      style={style}
      className={[
        soft ? 'clay-surface-flat' : 'clay-surface',
        'rounded-[24px]',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {children}
    </div>
  );
}
