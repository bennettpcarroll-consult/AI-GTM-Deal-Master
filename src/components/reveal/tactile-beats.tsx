'use client';

import { useState } from 'react';
import { ArrowRight, Pin, SlidersHorizontal, Target } from 'lucide-react';
import type { Beat } from '@/lib/deal-room';
import { firstNameForRole } from '@/lib/role-archetypes';
import type { TableSeat } from './deal-sheet';

/**
 * Wave 2 Tactile Deal-Table Mechanic 1: Live Term-Sheet & Ramp Slider (C4).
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
        <span className="t-chip font-medium tabular-nums text-ink">{commitPct}% Year-1 commit</span>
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
          className="inline-flex items-center gap-2 rounded-full border border-hairline bg-deep px-3 py-1.5 t-chip font-medium text-ink transition hover:border-rule-strong"
        >
          <span className={`h-2 w-2 rounded-full ${burst ? 'bg-profit' : 'bg-slate'}`} aria-hidden="true" />
          On-demand burst: {burst ? 'Included' : 'Off'}
        </button>

        <div className="flex items-center gap-4 t-chip">
          <span className={shelfwareRisk === 'High' ? 'font-medium text-leak-ink' : 'text-slate'}>
            Shelfware risk: {shelfwareRisk}
          </span>
          <span className={unitCost === 'Protected' ? 'font-medium text-profit-ink' : 'text-slate'}>
            Unit cost: {unitCost}
          </span>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleCommit}
          className="btn-primary sm:w-auto sm:px-10"
        >
          Propose terms <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

/**
 * Wave 2 Tactile Deal-Table Mechanic 2: Proof Pin-Drop (C3 / C5).
 * Tap a proof chip to pin it onto the buyer's blocker.
 */
export function ProofPinDropBeat({
  beat,
  onCommit
}: {
  beat: Beat;
  onCommit: (moveIndex: number) => void;
}) {
  return (
    <div
      data-anchor="options"
      className="flex w-full flex-col gap-3 rounded-card border border-hairline bg-paper p-5 shadow-sm lg:p-6"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-2 t-label">
          <Pin className="h-3.5 w-3.5 text-slate" aria-hidden="true" />
          Drop proof on the table
        </span>
        <span className="t-chip text-slate">Keys 1–{beat.moves.length}</span>
      </div>
      <div className="grid grid-cols-1 gap-2">
        {beat.moves.map((move, index) => (
          <button
            key={move.text}
            type="button"
            onClick={() => onCommit(index)}
            className="choice flex items-center gap-3 text-left"
          >
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-sm border border-hairline bg-deep t-chip font-medium text-slate">
              {index + 1}
            </span>
            <span className="t-body text-ink">{move.text}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/**
 * Wave 2 Tactile Deal-Table Mechanic 3: Two-Step Stance + Target Pivot (M7 / E3).
 * Pick who you address on the table, then pick your stance.
 */
export function StanceTargetBeat({
  beat,
  seats,
  onCommit
}: {
  beat: Beat;
  seats: TableSeat[];
  onCommit: (moveIndex: number) => void;
}) {
  const [targetKey, setTargetKey] = useState<string>(seats[0]?.key ?? '');
  const stances = [
    { id: 'quantify', label: 'Quantify', kind: 'elite' as const },
    { id: 'derisk', label: 'De-risk', kind: 'weak' as const },
    { id: 'challenge', label: 'Challenge', kind: 'trap' as const }
  ];

  const handleStance = (kind: 'elite' | 'weak' | 'trap') => {
    const idx = beat.moves.findIndex((m) => m.kind === kind);
    onCommit(idx >= 0 ? idx : 0);
  };

  return (
    <div
      data-anchor="options"
      className="flex w-full flex-col gap-4 rounded-card border border-hairline bg-paper p-5 shadow-sm lg:p-6"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-2 t-label">
          <Target className="h-3.5 w-3.5 text-slate" aria-hidden="true" />
          1. Address stakeholder
        </span>
      </div>
      <div className="flex flex-wrap gap-2">
        {seats.slice(0, 4).map((seat) => {
          const active = targetKey === seat.key;
          return (
            <button
              key={seat.key}
              type="button"
              onClick={() => setTargetKey(seat.key)}
              className={`rounded-full border px-3 py-1.5 t-chip font-medium transition ${
                active
                  ? 'border-ink bg-ink text-white'
                  : 'border-hairline bg-paper text-charcoal hover:border-rule-strong'
              }`}
            >
              {firstNameForRole('default', seat.role)} · {seat.name}
            </button>
          );
        })}
      </div>

      <div className="border-t border-hairline pt-3">
        <p className="mb-2 t-label">2. Choose stance</p>
        <div className="grid grid-cols-3 gap-2">
          {stances.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => handleStance(s.kind)}
              className="rounded-tile border border-hairline bg-paper px-3 py-2 t-small font-medium text-ink transition duration-quick ease-settle hover:border-ink hover:bg-deep active:scale-press"
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * Tactile Deal-Table Mechanic 4: MSA Paper-Process Redline Clause Card (Pillar 04).
 * Surfaces the redlined contract boundary visually above the exact shuffled `beat.moves`
 * so zero cheat tells are introduced and every selection runs through `chooseMove()`.
 */
export function RedlineClauseBeat({
  beat,
  onCommit
}: {
  beat: Beat;
  onCommit: (moveIndex: number) => void;
}) {
  return (
    <div
      data-anchor="options"
      className="flex w-full flex-col gap-4 rounded-card border border-hairline bg-paper p-5 shadow-sm lg:p-6"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="t-label text-leak-ink">MSA redline · Paper process</span>
        <span className="t-chip hidden text-slate lg:inline">Keys 1–{beat.moves.length}</span>
      </div>

      <div className="rounded-panel border border-hairline bg-deep/40 px-4 py-3 t-small leading-relaxed text-charcoal">
        <p>
          § 9.2 Data &amp; Liability — Vendor shall retain{' '}
          <span className="text-leak-ink line-through">standard operational logs for 90 days</span>{' '}
          <span className="font-medium text-ink">zero inference data</span> and provide{' '}
          <span className="text-leak-ink line-through">uncapped IP indemnity</span>{' '}
          <span className="font-medium text-ink">conditioned output indemnity</span>.
        </p>
      </div>

      <div className="flex flex-col gap-2" role="group" aria-label="Resolve redline">
        {beat.moves.map((move, index) => (
          <button
            key={move.text}
            type="button"
            onClick={() => onCommit(index)}
            className="choice"
          >
            <span className="keycap" aria-hidden="true">
              {index + 1}
            </span>
            <span className="t-body">{move.text}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
