'use client';

import { useState } from 'react';
import { ArrowRight, SlidersHorizontal } from 'lucide-react';
import type { Beat } from '@/lib/deal-room';

/**
 * Wave 2 Tactile Deal-Table Mechanic: Live Term-Sheet & Ramp Slider.
 * Replaces static text MCQ on Ramp & Commit beats with an interactive Year-1 Commit %
 * slider + On-Demand Burst toggle, mapping the chosen structure to the beat's moves.
 */
export function RampSliderBeat({
  beat,
  onCommit
}: {
  beat: Beat;
  onCommit: (moveIndex: number) => void;
}) {
  const [commitPct, setCommitPct] = useState(70);
  const [burst, setBurst] = useState(true);

  const shelfwareRisk = commitPct >= 85 ? 'High' : commitPct >= 65 ? 'Moderate' : 'Low';
  const unitCost = burst && commitPct <= 75 ? 'Protected' : 'Exposed';

  const handleCommit = () => {
    // Map the chosen term structure to the matching move kind (elite = balanced ramp + burst, weak = middle, trap = rigid 100%)
    const targetKind =
      commitPct <= 75 && burst ? 'elite' : commitPct >= 85 && !burst ? 'trap' : 'weak';
    const idx = beat.moves.findIndex((m) => m.kind === targetKind);
    onCommit(idx >= 0 ? idx : 0);
  };

  return (
    <div
      data-anchor="options"
      className="flex w-full flex-col gap-4 rounded-card border border-hairline bg-paper p-5 shadow-sm lg:p-6"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-2 t-label">
          <SlidersHorizontal className="h-3.5 w-3.5 text-slate" aria-hidden="true" />
          Term-sheet ramp
        </span>
        <span className="t-chip font-semibold tabular-nums text-ink">{commitPct}% Year-1 commit</span>
      </div>

      <input
        type="range"
        min={40}
        max={100}
        step={5}
        value={commitPct}
        onChange={(e) => setCommitPct(Number(e.target.value))}
        aria-label="Year-1 commit percentage"
        className="w-full accent-ink"
      />

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-3">
        <button
          type="button"
          role="switch"
          aria-checked={burst}
          onClick={() => setBurst((b) => !b)}
          className="inline-flex items-center gap-2 rounded-full border border-hairline bg-deep px-3 py-1.5 t-chip font-semibold text-ink transition hover:border-rule-strong"
        >
          <span className={`h-2 w-2 rounded-full ${burst ? 'bg-profit' : 'bg-slate'}`} aria-hidden="true" />
          On-demand burst: {burst ? 'Included' : 'Off'}
        </button>

        <div className="flex items-center gap-4 t-chip">
          <span className={shelfwareRisk === 'High' ? 'font-semibold text-leak-ink' : 'text-slate'}>
            Shelfware risk: {shelfwareRisk}
          </span>
          <span className={unitCost === 'Protected' ? 'font-semibold text-profit-ink' : 'text-slate'}>
            Unit cost: {unitCost}
          </span>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleCommit}
          className="inline-flex min-h-tap items-center justify-center gap-2 rounded-full bg-ink px-6 py-3 t-body font-semibold text-white transition hover:bg-charcoal"
        >
          Propose terms <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
