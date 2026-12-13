'use client';

import { ALL_SKILL_AXES, SKILL_AXIS_LABELS, type SixAxisSummary } from '@/lib/forensics';

/**
 * 6-Axis Commercial Diagnostic (PR C).
 * Aggregates mastery across the 24 curriculum skills into six executive enterprise
 * selling dimensions and highlights Signature Strength and #1 Leak.
 */
export function SixAxisDiagnostic({
  summary,
  hasActivity
}: {
  summary: SixAxisSummary;
  hasActivity: boolean;
}) {
  return (
    <section
      aria-label="Commercial diagnostic"
      className="flex flex-col gap-4 rounded-card border border-hairline bg-paper p-5 shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="t-small font-medium text-slate">6-axis commercial diagnostic</p>
        {hasActivity && (
          <div className="flex flex-wrap items-center gap-3 text-small font-medium">
            <span className="text-profit-ink">
              Strength: <span className="font-medium">{SKILL_AXIS_LABELS[summary.signatureStrength]}</span>
            </span>
            <span className="text-leak-ink">
              Primary leak: <span className="font-medium">{SKILL_AXIS_LABELS[summary.primaryLeak]}</span>
            </span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {ALL_SKILL_AXES.map((axis) => {
          const pct = summary.scores[axis];
          const isStrength = hasActivity && axis === summary.signatureStrength && pct > 0;
          const isLeak = hasActivity && axis === summary.primaryLeak && pct < 75;
          return (
            <div key={axis} className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="t-small font-medium text-ink">{SKILL_AXIS_LABELS[axis]}</span>
                <span
                  className={`text-small font-medium tabular-nums ${
                    isStrength ? '' : isLeak ? '' : 'text-slate'
                  }`}
                >
                  {pct}%
                </span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-deep">
                <div
                  className={`h-full rounded-full transition-[width] duration-bar ease-out ${
                    pct >= 75 ? 'bg-profit' : isLeak ? 'bg-leak' : 'bg-scale-ink'
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
