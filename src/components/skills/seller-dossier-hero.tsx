'use client';

import Link from 'next/link';
import { BookOpen, ChevronRight, Dumbbell, Lock, Share2 } from 'lucide-react';
import { COLOR } from '@/lib/tokens';

export interface DisciplineAxis {
  id: string;
  label: string;
  done: number;
  total: number;
}

function sellerRank(provenPlusCertified: number, certified: number): { title: string; next: string } {
  if (provenPlusCertified >= 18 && certified >= 6) {
    return { title: 'Enterprise Closer', next: 'Top tier reached.' };
  }
  if (provenPlusCertified >= 10) {
    const need = Math.max(0, 18 - provenPlusCertified);
    const needCert = Math.max(0, 6 - certified);
    return {
      title: 'Deal Strategist',
      next: need > 0 ? `${need} more proven to reach Enterprise Closer.` : `Certify ${needCert} more in daily reps.`
    };
  }
  if (provenPlusCertified >= 4) {
    return {
      title: 'Discovery Builder',
      next: `${10 - provenPlusCertified} more proven to reach Deal Strategist.`
    };
  }
  return {
    title: 'Qualifier',
    next: `${4 - provenPlusCertified} more proven to reach Discovery Builder.`
  };
}

/** Pure-SVG 4-axis Competency Diamond Radar (zero external chart libraries). */
function CompetencyDiamond({
  axes,
  accent,
  activeCategoryId,
  onSelectCategory
}: {
  axes: DisciplineAxis[];
  accent: string;
  activeCategoryId?: string;
  onSelectCategory?: (id: string) => void;
}) {
  const cx = 160;
  const cy = 108;
  const r = 56;
  // Top (0), Right (1), Bottom (2), Left (3)
  const dirs: Array<[number, number]> = [
    [0, -1],
    [1, 0],
    [0, 1],
    [-1, 0]
  ];

  const ratio = (axis: DisciplineAxis | undefined) => {
    if (!axis || axis.total === 0) return 0.08;
    return Math.max(0.08, Math.min(1, axis.done / axis.total));
  };

  const polyPoints = dirs
    .map(([dx, dy], i) => {
      const len = r * ratio(axes[i]);
      return `${cx + dx * len},${cy + dy * len}`;
    })
    .join(' ');

  const ringPoints = (scale: number) =>
    dirs.map(([dx, dy]) => `${cx + dx * r * scale},${cy + dy * r * scale}`).join(' ');

  const labelPos = [
    { x: cx, y: 20, anchor: 'middle' as const },
    { x: cx + r + 10, y: cy + 4, anchor: 'start' as const },
    { x: cx, y: 196, anchor: 'middle' as const },
    { x: cx - r - 10, y: cy + 4, anchor: 'end' as const }
  ];

  return (
    <svg viewBox="0 0 320 212" className="mx-auto h-48 w-full select-none" role="img" aria-label="4-axis competency diamond">
      {/* Concentric diamond rings */}
      {[0.33, 0.66, 1].map((scale) => (
        <polygon
          key={scale}
          points={ringPoints(scale)}
          fill="none"
          stroke={COLOR.muted}
          strokeWidth="1"
        />
      ))}
      {/* Crosshair axes */}
      <line x1={cx} y1={cy - r} x2={cx} y2={cy + r} stroke={COLOR.muted} strokeWidth="1" />
      <line x1={cx - r} y1={cy} x2={cx + r} y2={cy} stroke={COLOR.muted} strokeWidth="1" />

      {/* Live mastery polygon */}
      <polygon
        points={polyPoints}
        fill={accent}
        fillOpacity="0.16"
        stroke={accent}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {dirs.map(([dx, dy], i) => {
        const axis = axes[i];
        const len = r * ratio(axis);
        const active = axis && activeCategoryId === axis.id;
        return (
          <circle
            key={i}
            cx={cx + dx * len}
            cy={cy + dy * len}
            r={active ? '4.5' : '3.5'}
            fill={accent}
            className={onSelectCategory ? 'cursor-pointer' : undefined}
            onClick={() => axis && onSelectCategory?.(axis.id)}
          />
        );
      })}

      {/* Clickable axis labels + tabular ratios */}
      {axes.slice(0, 4).map((axis, i) => {
        const pos = labelPos[i]!;
        const active = activeCategoryId === axis.id;
        return (
          <text
            key={axis.id}
            x={pos.x}
            y={pos.y}
            textAnchor={pos.anchor}
            fill={active ? COLOR.ink : COLOR.slate}
            fontSize="11"
            fontWeight={active ? '700' : '500'}
            className={onSelectCategory ? 'cursor-pointer' : undefined}
            onClick={() => onSelectCategory?.(axis.id)}
          >
            {axis.label} ({axis.done}/{axis.total})
          </text>
        );
      })}
    </svg>
  );
}

export function SellerDossierHero({
  pathLabel,
  axes,
  counts,
  accent,
  repsOpen,
  due,
  brief,
  activeCategoryId,
  onSelectCategory
}: {
  pathLabel: string;
  axes: DisciplineAxis[];
  counts: { certified: number; proven: number; practiced: number };
  accent: string;
  repsOpen: boolean;
  due: number;
  brief: { seatName: string; unlocked: number; total: number } | null;
  activeCategoryId?: string;
  onSelectCategory?: (id: string) => void;
}) {
  const rank = sellerRank(counts.proven + counts.certified, counts.certified);

  return (
    <section
      aria-label="Seller dossier"
      className="print-memo flex flex-col gap-5 rounded-card border border-hairline bg-paper p-5 shadow-sm lg:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <p className="t-label">Seller dossier</p>
          <h1 className="t-title truncate">{pathLabel}</h1>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex min-h-10 items-center gap-2 rounded-full border border-hairline bg-paper px-4 t-small font-semibold text-ink transition hover:border-rule-strong"
        >
          <Share2 className="h-4 w-4 text-slate" aria-hidden="true" />
          Export card
        </button>
      </div>

      <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-2">
        <div className="rounded-panel bg-deep/60 p-4">
          <CompetencyDiamond
            axes={axes}
            accent={accent}
            activeCategoryId={activeCategoryId}
            onSelectCategory={onSelectCategory}
          />
        </div>

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <p className="t-label">Rank</p>
            <p className="t-heading text-ink">{rank.title}</p>
            <p className="t-small text-slate">{rank.next}</p>
          </div>

          <div className="flex flex-wrap gap-2">
            <span className="rounded-full bg-ink px-3 py-1 t-chip font-semibold text-white tabular-nums">
              {counts.certified} Certified
            </span>
            <span className="rounded-full bg-profit-soft px-3 py-1 t-chip font-semibold text-profit-ink tabular-nums">
              {counts.proven} Proven
            </span>
            <span className="rounded-full bg-deep px-3 py-1 t-chip font-semibold text-charcoal tabular-nums">
              {counts.practiced} Practiced
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {repsOpen ? (
              <Link
                href="/reps"
                className="flex items-center gap-2 rounded-panel border border-hairline bg-paper px-3 py-2 transition hover:border-rule-strong"
                style={due > 0 ? { borderColor: accent } : undefined}
              >
                <Dumbbell className="h-4 w-4 shrink-0" style={{ color: accent }} aria-hidden="true" />
                <span className="min-w-0 flex-1">
                  <span className="block t-small font-semibold text-ink">Daily reps</span>
                  <span className="block t-chip text-slate tabular-nums">
                    {due > 0 ? `${due} to sharpen` : '5 reps · 1 min'}
                  </span>
                </span>
                <ChevronRight className="h-4 w-4 shrink-0 text-slate" aria-hidden="true" />
              </Link>
            ) : (
              <div className="flex items-center gap-2 rounded-panel border border-hairline bg-deep/60 px-3 py-2 text-slate" aria-disabled="true">
                <Dumbbell className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="min-w-0 flex-1">
                  <span className="block t-small font-semibold">Daily reps</span>
                  <span className="block t-chip">After 1st drill</span>
                </span>
                <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </div>
            )}

            {brief && (
              <Link
                href="/brief"
                className="flex items-center gap-2 rounded-panel border border-hairline bg-paper px-3 py-2 transition hover:border-rule-strong"
              >
                <BookOpen className="h-4 w-4 shrink-0 text-profit-ink" aria-hidden="true" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate t-small font-semibold text-ink">{brief.seatName} brief</span>
                  <span className="block t-chip text-slate tabular-nums">
                    {brief.unlocked}/{brief.total} unlocked
                  </span>
                </span>
                <ChevronRight className="h-4 w-4 shrink-0 text-slate" aria-hidden="true" />
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
