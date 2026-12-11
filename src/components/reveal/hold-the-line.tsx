'use client';

import { useEffect } from 'react';
import { ShieldCheck } from 'lucide-react';
import type { PushbackBeat } from '@/lib/anti-quiz';

/**
 * "Hold the Line" 1-beat conviction pushback (Anti-Quiz Step 4B, zero-timer / G07 compliant).
 * Fires inline on pivotal Pillar 2–4 elite moves before locking the turn: buyer squeezes for a
 * discount; seller holds the floor (`!! Brilliant`) or concedes ACV (`-15% floor`).
 */
export function HoldTheLineInline({
  pushback,
  choice,
  onResolve
}: {
  pushback: PushbackBeat;
  choice: 'held' | 'conceded' | null;
  onResolve: (decision: 'held' | 'conceded') => void;
}) {
  useEffect(() => {
    if (choice !== null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return;
      if (event.key === '1') {
        event.preventDefault();
        event.stopImmediatePropagation();
        onResolve('held');
      } else if (event.key === '2') {
        event.preventDefault();
        event.stopImmediatePropagation();
        onResolve('conceded');
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [choice, onResolve]);

  if (choice !== null) {
    const held = choice === 'held';
    return (
      <div
        aria-label="Hold the line outcome"
        className={`flex animate-pop items-center justify-between gap-3 rounded-panel border px-4 py-3 ${
          held
            ? 'border-profit/30 bg-profit-soft/60 text-profit-ink'
            : 'border-leak/30 bg-leak-soft/60 text-leak-ink'
        }`}
      >
        <span className="inline-flex items-center gap-2 t-small font-medium">
          <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
          {held ? '!! Brilliant · Floor held' : `-${Math.round(pushback.acvConcessionPct * 100)}% ACV conceded`}
        </span>
        <span className="t-chip font-medium">
          {held ? '100% floor preserved' : 'Floor compressed'}
        </span>
      </div>
    );
  }

  return (
    <section
      aria-label="Hold the line pushback"
      className="flex animate-rise flex-col gap-3 rounded-card border border-ink bg-paper p-5 shadow-sm"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="t-label text-leak-ink">Hold the line · Buyer squeeze</span>
        <span className="t-chip hidden text-slate lg:inline">Keys 1–2</span>
      </div>
      <p className="t-body italic text-ink">“{pushback.buyerChallenge}”</p>
      <div className="flex flex-col gap-2" role="group" aria-label="Respond to squeeze">
        <button type="button" onClick={() => onResolve('held')} className="choice">
          <span className="keycap" aria-hidden="true">1</span>
          <span className="t-body">{pushback.holdLineLabel}</span>
        </button>
        <button type="button" onClick={() => onResolve('conceded')} className="choice">
          <span className="keycap" aria-hidden="true">2</span>
          <span className="t-body">{pushback.concedeLabel}</span>
        </button>
      </div>
    </section>
  );
}
