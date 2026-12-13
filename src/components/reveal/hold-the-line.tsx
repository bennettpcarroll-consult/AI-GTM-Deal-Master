'use client';

import { useEffect } from 'react';
import { ShieldCheck, AlertTriangle } from 'lucide-react';
import type { PushbackBeat } from '@/lib/anti-quiz';

/**
 * "Hold the Line" 1-beat conviction pushback (Anti-Quiz Step 4B, zero-timer / G07 compliant).
 * Compact 2-column binary decision grid (`lg:grid-cols-2`, P0-2) with speaker attribution
 * and explicit 1-line commercial consequence banner (Lens 5).
 */
export function HoldTheLineInline({
  pushback,
  speakerName,
  choice,
  onResolve
}: {
  pushback: PushbackBeat;
  speakerName?: string | null;
  choice: 'held' | 'conceded' | null;
  onResolve: (decision: 'held' | 'conceded') => void;
}) {
  useEffect(() => {
    if (choice !== null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return;
      if (document.querySelector('[role="dialog"]')) return;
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

  const pct = Math.round(pushback.acvConcessionPct * 100);
  const floorAfter = Math.max(0, 100 - pct);

  if (choice !== null) {
    const held = choice === 'held';
    return (
      <div
        aria-label="Hold the line outcome"
        className={`flex animate-pop items-center justify-between gap-3 rounded-panel border px-4 py-2 ${
          held
            ? 'border-profit/30 bg-profit-soft/60 text-profit-ink'
            : 'border-leak/30 bg-leak-soft/60 text-leak-ink'
        }`}
      >
        <span className="inline-flex items-center gap-2 t-small font-medium">
          {held ? (
            <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
          )}
          {held
            ? `Floor held · ${speakerName ? `${speakerName} accepts` : 'Buyer accepts'} commercial terms`
            : `${pct}% conceded · ACV floor drops to ${floorAfter}%`}
        </span>
        <span className="shrink-0 text-small font-medium tabular-nums">
          {held ? '100% floor preserved' : `-${pct}% margin`}
        </span>
      </div>
    );
  }

  return (
    <section
      aria-label="Hold the line pushback"
      className="flex flex-col gap-2"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="flex min-w-0 items-center gap-2">
          <span className="inline-flex shrink-0 items-center rounded-full bg-leak-soft px-2 py-0.5 t-small font-medium text-leak-ink">
            {speakerName ? `${speakerName} · Buyer squeeze` : 'Hold the line · Buyer squeeze'}
          </span>
          <p className="truncate t-small italic text-ink">“{pushback.buyerChallenge}”</p>
        </div>
        <span className="text-small font-medium hidden shrink-0 text-slate lg:inline">Keys 1–2</span>
      </div>
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2" role="group" aria-label="Respond to squeeze">
        <button
          type="button"
          data-choice-card=""
          onClick={() => onResolve('held')}
          className="choice min-h-14 items-center gap-3 px-4 py-2"
        >
          <span className="keycap" aria-hidden="true">1</span>
          <span className="t-small leading-snug text-ink">{pushback.holdLineLabel}</span>
        </button>
        <button
          type="button"
          data-choice-card=""
          onClick={() => onResolve('conceded')}
          className="choice min-h-14 items-center gap-3 px-4 py-2"
        >
          <span className="keycap" aria-hidden="true">2</span>
          <span className="t-small leading-snug text-ink">{pushback.concedeLabel}</span>
        </button>
      </div>
    </section>
  );
}
