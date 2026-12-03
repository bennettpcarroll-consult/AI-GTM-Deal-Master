'use client';

import { COLOR } from '@/lib/tokens';

export interface RadarAxis {
  label: string;
  provenPct: number; // 0..100
}

/**
 * 4-Axis Mastery Radar SVG plotting Proven mastery across the 4 skill families.
 */
export function MasteryRadar({ axes }: { axes: RadarAxis[] }) {
  const cx = 110;
  const cy = 110;
  const r = 72;

  const pointAt = (index: number, pct: number) => {
    const angle = -Math.PI / 2 + (index * 2 * Math.PI) / 4;
    const dist = (Math.max(8, Math.min(100, pct)) / 100) * r;
    return `${cx + dist * Math.cos(angle)},${cy + dist * Math.sin(angle)}`;
  };

  const rings = [25, 50, 75, 100];
  const polygon = axes.map((a, i) => pointAt(i, a.provenPct)).join(' ');

  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 220 220" className="h-44 w-44" role="img" aria-label="4-Axis Mastery Radar">
        {rings.map((ring) => (
          <polygon
            key={ring}
            points={[0, 1, 2, 3].map((i) => pointAt(i, ring)).join(' ')}
            fill="none"
            stroke={COLOR.rule}
            strokeWidth="1"
          />
        ))}
        {[0, 1, 2, 3].map((i) => {
          const [x, y] = pointAt(i, 100).split(',');
          return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke={COLOR.rule} strokeWidth="1" />;
        })}
        <polygon
          points={polygon}
          fill={COLOR.profit.soft}
          fillOpacity="0.7"
          stroke={COLOR.profit.DEFAULT}
          strokeWidth="2"
        />
      </svg>
      <div className="mt-2 grid w-full grid-cols-2 gap-x-4 gap-y-1 text-center">
        {axes.map((a) => (
          <span key={a.label} className="t-chip text-slate">
            {a.label}: <strong className="text-ink">{a.provenPct}%</strong>
          </span>
        ))}
      </div>
    </div>
  );
}
