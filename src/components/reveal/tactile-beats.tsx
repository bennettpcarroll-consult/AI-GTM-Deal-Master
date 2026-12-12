'use client';

import { Pin } from 'lucide-react';
import type { Beat } from '@/lib/deal-room';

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
