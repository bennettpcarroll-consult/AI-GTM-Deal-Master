'use client';

import { useEffect } from 'react';
import { Check, Pin } from 'lucide-react';
import type { ProofChip } from '@/lib/anti-quiz';

const HOTKEYS = ['Q', 'W', 'E', 'R'] as const;

/**
 * Interactive "Pin 2 Proof Chips" pre-answer mechanic (Anti-Quiz Step 3).
 * Compact single-row bar on desktop (`P0-3`) so it never squeezes choice cards into scrollbars.
 * Supports click and Q/W/E/R keyboard shortcuts while keeping `Keys 1–3` focus intact.
 */
export function ProofChipBar({
  chips,
  pinnedIds,
  onToggle
}: {
  chips: ProofChip[];
  pinnedIds: string[];
  onToggle: (chipId: string) => void;
}) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return;
      if (document.querySelector('[role="dialog"]')) return;
      const idx = HOTKEYS.indexOf(event.key.toUpperCase() as (typeof HOTKEYS)[number]);
      if (idx >= 0 && chips[idx]) {
        event.preventDefault();
        onToggle(chips[idx]!.id);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [chips, onToggle]);

  const count = pinnedIds.length;
  const bothTargets =
    count === 2 &&
    pinnedIds.every((id) => chips.find((c) => c.id === id)?.isTargetProof);

  return (
    <div
      aria-label="Pin 2 proof chips"
      className="flex flex-wrap items-center justify-between gap-2 rounded-panel border border-tableHairline bg-paper px-3 py-1.5"
    >
      <div className="flex min-w-0 flex-1 flex-nowrap items-center gap-2 lg:flex-wrap">
        <span className="inline-flex shrink-0 items-center gap-1.5 text-small font-medium tabular-nums text-ink">
          <Pin className="h-3.5 w-3.5 text-slate" strokeWidth={1.75} aria-hidden="true" />
          Pin 2 proofs ({count}/2)
        </span>
        <div className="-mx-1 flex max-w-full flex-nowrap items-center gap-1.5 overflow-x-auto px-1 lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0" role="group" aria-label="Proof chips">
          {chips.map((chip, idx) => {
            const selected = pinnedIds.includes(chip.id);
            return (
              <button
                key={chip.id}
                type="button"
                aria-pressed={selected}
                onClick={() => onToggle(chip.id)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-small font-medium transition duration-quick ease-settle active:scale-press ${
                  selected
                    ? 'border-ink bg-ink text-white'
                    : 'border-tableHairline bg-paper text-charcoal hover:border-ink hover:text-ink'
                }`}
              >
                <span
                  className={`hidden text-small font-medium lg:inline ${selected ? 'text-white/75' : 'text-slate'}`}
                  aria-hidden="true"
                >
                  {HOTKEYS[idx]}
                </span>
                <span className="whitespace-nowrap">{chip.label}</span>
                {chip.verifiedInMeeting && (
                  <span
                    data-chip-verified={chip.verifiedInMeeting}
                    className={`rounded-full px-1.5 py-0.5 text-small font-medium tabular-nums ${
                      selected ? 'bg-paper/20 text-white' : 'bg-profit-soft text-profit-ink'
                    }`}
                  >
                    M{chip.verifiedInMeeting} · Verified
                  </span>
                )}
                {chip.delegated && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-small font-medium ${
                      selected ? 'bg-paper/20 text-white' : 'bg-scale-soft text-scale-ink'
                    }`}
                  >
                    Pod
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {count === 2 ? (
        <span
          className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-small font-medium ${
            bothTargets ? 'bg-profit-soft text-profit-ink' : 'bg-leak-soft text-leak-ink'
          }`}
        >
          {bothTargets && <Check className="h-3 w-3" strokeWidth={2.25} aria-hidden="true" />}
          {bothTargets ? '+Proof aligned' : 'Off-target proof'}
        </span>
      ) : (
        <span className="text-small font-medium hidden shrink-0 text-slate lg:inline">Keys Q–R</span>
      )}
    </div>
  );
}
