'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  MOVE_GRADE_META,
  type DealCurvePoint,
  type MoveGrade,
  type PersonalBestSnapshot
} from '@/lib/forensics';
import { COLOR } from '@/lib/tokens';

const GRADE_STYLE: Record<MoveGrade, { fill: string; stroke: string; badge: string }> = {
  brilliant: { fill: COLOR.profit.DEFAULT, stroke: COLOR.profit.DEFAULT, badge: 'bg-profit-soft text-profit-ink' },
  strong: { fill: COLOR.ink, stroke: COLOR.ink, badge: 'bg-deep text-ink' },
  inaccuracy: { fill: COLOR.paper, stroke: COLOR.slate, badge: 'bg-deep text-slate' },
  blunder: { fill: COLOR.leak.DEFAULT, stroke: COLOR.leak.DEFAULT, badge: 'bg-leak-soft text-leak-ink' }
};

/**
 * Editorial hairline SVG Post-Deal Forensics curve (PR C).
 * Plots simulated ACV protection (%) across completed meetings, with clickable
 * move-grade inflection markers (`!!`, `!`, `?!`, `??`) and an optional dashed
 * Personal Best Ghost Run overlay. Zero charting libraries, token colors only.
 */
export function DealEquityChart({
  curve,
  ghost,
  pathLabel
}: {
  curve: DealCurvePoint[];
  ghost?: PersonalBestSnapshot;
  pathLabel: string;
}) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(
    curve.length > 0 ? curve.length - 1 : null
  );

  if (curve.length === 0) return null;

  const width = 640;
  const height = 144;
  const padX = 24;
  const padY = 20;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const xFor = (idx: number, total: number) =>
    total <= 1 ? padX + innerW / 2 : padX + (idx / (total - 1)) * innerW;
  const yFor = (pct: number) => {
    const clamped = Math.max(50, Math.min(100, pct));
    return padY + ((100 - clamped) / 50) * innerH;
  };

  const mainPath = curve
    .map((point, idx) => `${idx === 0 ? 'M' : 'L'} ${xFor(idx, curve.length).toFixed(1)} ${yFor(point.acvProtectedPct).toFixed(1)}`)
    .join(' ');

  const ghostCurve = ghost && ghost.curve.length > 1 ? ghost.curve : null;
  const ghostPath = ghostCurve
    ? ghostCurve
        .map((pct, idx) => `${idx === 0 ? 'M' : 'L'} ${xFor(idx, ghostCurve.length).toFixed(1)} ${yFor(pct).toFixed(1)}`)
        .join(' ')
    : null;

  const activePoint =
    selectedIndex !== null && curve[selectedIndex]
      ? curve[selectedIndex]!
      : curve[curve.length - 1]!;
  const activeMeta = MOVE_GRADE_META[activePoint.grade];
  const latestPct = curve[curve.length - 1]!.acvProtectedPct;
  const ghostDelta = ghost ? latestPct - ghost.bestAcvProtectedPct : null;

  return (
    <section
      aria-label="Deal forensics"
      className="flex flex-col gap-3 rounded-card border border-hairline bg-paper p-5 shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <p className="t-small font-medium text-slate">Deal forensics · {pathLabel}</p>
        </div>
        <div className="flex items-center gap-3">
          {ghostDelta !== null && (
            <span className="text-small font-medium tabular-nums text-slate">
              Ghost: {ghostDelta >= 0 ? `+${ghostDelta}%` : `${ghostDelta}%`}
            </span>
          )}
          <span
            className={`text-small font-medium tabular-nums ${
              latestPct < 85 ? '' : latestPct === 100 ? '' : 'text-ink'
            }`}
          >
            {latestPct}% ACV protected
          </span>
        </div>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={`ACV protection across ${curve.length} sessions`}
        className="h-36 w-full overflow-visible"
      >
        {[100, 75, 50].map((mark) => (
          <g key={mark}>
            <line
              x1={padX}
              x2={width - padX}
              y1={yFor(mark)}
              y2={yFor(mark)}
              stroke={COLOR.hairline}
              strokeWidth={1}
              strokeDasharray={mark === 75 ? '3 4' : undefined}
            />
          </g>
        ))}

        {ghostPath && (
          <path
            d={ghostPath}
            fill="none"
            stroke={COLOR.slate}
            strokeWidth={1.5}
            strokeDasharray="4 4"
            opacity={0.55}
          />
        )}

        <path
          d={mainPath}
          fill="none"
          stroke={COLOR.ink}
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {curve.map((point, idx) => {
          const cx = xFor(idx, curve.length);
          const cy = yFor(point.acvProtectedPct);
          const style = GRADE_STYLE[point.grade];
          const isSelected = activePoint.index === point.index;
          return (
            <g key={point.sessionId}>
              {isSelected && (
                <circle
                  cx={cx}
                  cy={cy}
                  r={10}
                  fill="none"
                  stroke={COLOR.ink}
                  strokeWidth={1.5}
                  opacity={0.35}
                />
              )}
              <circle
                cx={cx}
                cy={cy}
                r={5.5}
                fill={style.fill}
                stroke={style.stroke}
                strokeWidth={2}
                className="cursor-pointer"
                onClick={() => setSelectedIndex(idx)}
              />
            </g>
          );
        })}
      </svg>

      {/* Clickable step strip for keyboard & touch parity */}
      <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Session turns">
        {curve.map((point, idx) => {
          const isSelected = activePoint.index === point.index;
          const meta = MOVE_GRADE_META[point.grade];
          return (
            <button
              key={point.sessionId}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setSelectedIndex(idx)}
              className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-small font-medium tabular-nums transition duration-quick ease-settle active:scale-press ${
                isSelected
                  ? 'border-ink bg-ink text-white'
                  : 'border-hairline bg-paper text-slate hover:border-rule-strong hover:text-ink'
              }`}
            >
              <span>{point.label}</span>
              <span>{meta.symbol}</span>
            </button>
          );
        })}
      </div>

      {/* Forensic Turn Card */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-panel border border-hairline bg-deep/40 px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className={`rounded-full px-2 py-0.5 text-small font-medium ${GRADE_STYLE[activePoint.grade].badge}`}>
            {activeMeta.symbol} {activeMeta.label}
          </span>
          <span className="t-small font-medium text-ink">{activePoint.label}</span>
          <span className="text-small font-medium tabular-nums text-slate">
            Score {activePoint.score}% · {activePoint.verifiedCount} verified · {activePoint.acvProtectedPct}% ACV
          </span>
        </div>
        {activePoint.missedCount > 0 && (
          <Link href="/reps" className="text-small font-medium hover:underline">
            Repair in reps →
          </Link>
        )}
      </div>
    </section>
  );
}
