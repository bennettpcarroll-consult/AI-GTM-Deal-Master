'use client';

/**
 * Shared segmented progress bar used across /path and /skills so all
 * progress meters share one visual grammar.
 */
export function SegmentedProgressBar({
  total,
  completed,
  variant = 'green',
  className = ''
}: {
  total: number;
  completed: number;
  variant?: 'green' | 'black' | 'white' | 'gold' | 'accent';
  className?: string;
}) {
  const count = Math.max(1, total);
  const filled = Math.max(0, Math.min(count, completed));
  const fillClass =
    variant === 'gold'
      ? 'bg-award-vault-gold'
      : variant === 'accent'
        ? 'bg-scale-ink'
        : variant === 'green'
          ? 'bg-profit'
          : variant === 'black'
            ? 'bg-ink'
            : 'bg-white';
  const trackClass =
    variant === 'white' ? 'bg-white/25' : variant === 'gold' ? 'bg-award-vault-gold-soft/50' : 'bg-deep';

  return (
    <div
      className={`flex items-center gap-1 ${className}`}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={count}
      aria-valuenow={filled}
    >
      {Array.from({ length: count }).map((_, i) => (
        <span
          key={i}
          className={`h-1.5 flex-1 rounded-full transition-colors ${
            i < filled ? fillClass : trackClass
          }`}
        />
      ))}
    </div>
  );
}
