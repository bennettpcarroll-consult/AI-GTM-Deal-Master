'use client';

import type { Beat } from '@/lib/deal-room';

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
        <span className="t-small font-medium text-slate">MSA redline · Paper process</span>
        <span className="text-small font-medium hidden text-slate lg:inline">Keys 1–{beat.moves.length}</span>
      </div>

      {/* No stock clause (Round 7, B-016): one hard-coded inference-data redline showed on every path, whatever its deal.
          The beat's own buyer line carries the clause; the moves answer it. */}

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
