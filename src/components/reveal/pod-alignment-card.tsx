'use client';

/**
 * Compact right-rail card for Stage 3 Internal Strategy Breakout (`POD ALIGNMENT`).
 * Displays internal pod credibility (`0..100`) and thin progress bar directly under `DEAL LEDGER`.
 */
export function PodAlignmentCard({
  score,
  label
}: {
  score: number;
  label: 'High conviction' | 'Aligned' | 'Under scrutiny';
}) {
  const tone =
    score >= 85
      ? { badge: 'bg-profit-soft text-profit-ink', bar: 'bg-profit' }
      : score >= 70
        ? { badge: 'bg-deep text-ink', bar: 'bg-scale' }
        : { badge: 'bg-leak-soft text-leak-ink', bar: 'bg-leak' };

  return (
    <section
      aria-label="Pod alignment"
      className="rounded-panel border border-hairline bg-paper p-4 shadow-sm"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="t-label">Pod alignment</span>
        <span className={`rounded-full px-2 py-0.5 t-chip font-medium ${tone.badge}`}>
          {label}
        </span>
      </div>
      <div className="mt-3 flex items-baseline justify-between gap-2">
        <span className="t-figure font-medium tabular-nums text-ink">{score}%</span>
        <span className="t-chip text-slate">Internal credibility</span>
      </div>
      <div
        className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-deep"
        role="progressbar"
        aria-valuenow={score}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Pod alignment score"
      >
        <div className={`h-full rounded-full ${tone.bar}`} style={{ width: `${score}%` }} />
      </div>
    </section>
  );
}
