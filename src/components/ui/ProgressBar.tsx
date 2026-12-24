interface ProgressBarProps {
  value: number;
  max?: number;
  color?: string;
  trackColor?: string;
  heightClass?: string;
  label?: string;
}

export function ProgressBar({
  value,
  max = 100,
  color = '#2563EB',
  trackColor = '#E7D8C3',
  heightClass = 'h-3.5',
  label,
}: ProgressBarProps) {
  const ratio = max <= 0 ? 0 : Math.max(0, Math.min(1, value / max));

  return (
    <div
      className={[
        'w-full overflow-hidden rounded-full shadow-[inset_0_2px_4px_rgba(15,23,42,0.12)]',
        heightClass,
      ].join(' ')}
      style={{ backgroundColor: trackColor }}
      role="progressbar"
      aria-valuenow={Math.round(ratio * 100)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
    >
      <div
        className="progress-fill-gpu h-full w-full rounded-full"
        style={{
          backgroundColor: color,
          transform: `scaleX(${ratio})`,
        }}
      />
    </div>
  );
}
