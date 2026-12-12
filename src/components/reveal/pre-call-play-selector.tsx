'use client';

import { Check } from 'lucide-react';
import type { PreCallPlay } from '@/lib/account-pod';

/**
 * Stage 1 Drill Briefing tactical selector (`PRE-CALL PLAY`).
 * Renders 2 mutually exclusive strategy pills derived from the drill's target signals.
 * Selecting a play updates the SE's Pre-Call Alignment Note, opening `#call-backchannel` cue,
 * and Proof Chip focus inside the live call. Selection is a 2px ink border with ink text (UX-09: the old ink fill left the label at slate, under 4.5:1).
 */
export function PreCallPlaySelector({
  plays,
  selectedId,
  onSelect
}: {
  plays: [PreCallPlay, PreCallPlay];
  selectedId: string;
  onSelect: (playId: string) => void;
}) {
  return (
    <section aria-label="Pre-call play" className="border-t border-hairline pt-4">
      <div className="flex items-center justify-between gap-2 pb-2">
        <h2 className="t-label">Pre-call play</h2>
        <span className="t-chip text-slate">Aligns your pod</span>
      </div>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2" role="radiogroup" aria-label="Choose opening play">
        {plays.map((play) => {
          const active = play.id === selectedId;
          return (
            <button
              key={play.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onSelect(play.id)}
              className={`flex items-center justify-between gap-2 rounded-tile border-2 px-4 py-3 text-left transition-colors duration-pop ${
                active ? 'border-ink bg-paper' : 'border-hairline bg-paper hover:border-rule-strong'
              }`}
            >
              <span className={`t-small font-medium leading-snug ${active ? 'text-ink' : 'text-charcoal'}`}>{play.label}</span>
              {active && (
                <Check className="h-4 w-4 shrink-0 text-ink" strokeWidth={2.25} aria-hidden="true" />
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}
