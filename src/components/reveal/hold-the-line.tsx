'use client';

import { useEffect } from 'react';
import { ShieldCheck, AlertTriangle } from 'lucide-react';
import type { PushbackBeat, PushbackChoice } from '@/lib/anti-quiz';
import { loadCurriculum } from '@/lib/curriculum/load';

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
  choice: PushbackChoice | null;
  onResolve: (decision: PushbackChoice) => void;
}) {
  const words = loadCurriculum().room.pushback;
  const fill = (template: string) =>
    template
      .replace('{ask}', String(Math.round(pushback.acvConcessionPct * 100)))
      .replace('{band}', String(pushback.bandTermPct))
      .replace('{own}', String(pushback.bandOwnPct))
      .replace('{name}', speakerName ?? 'The buyer');
  // Three answers to the squeeze (Round 14, T9): hold, trade a term inside the desk's band, or concede past it.
  const options: { key: string; choice: PushbackChoice; label: string }[] = [
    { key: '1', choice: 'held', label: pushback.holdLineLabel },
    { key: '2', choice: 'traded', label: pushback.tradeLabel },
    { key: '3', choice: 'conceded', label: pushback.concedeLabel }
  ];
  useEffect(() => {
    if (choice !== null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return;
      if (document.querySelector('[role="dialog"]')) return;
      const option = options.find((candidate) => candidate.key === event.key);
      if (option) {
        event.preventDefault();
        event.stopImmediatePropagation();
        onResolve(option.choice);
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [choice, onResolve]);

  if (choice !== null) {
    const held = choice !== 'conceded';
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
          {fill(words[choice])}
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
        <span className="text-small font-medium hidden shrink-0 text-slate lg:inline">Keys 1–3</span>
      </div>
      <p className="px-1 text-small text-slate">{fill(words.band)}</p>
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-3" role="group" aria-label="Respond to squeeze">
        {options.map((option) => (
          <button
            key={option.key}
            type="button"
            data-choice-card=""
            onClick={() => onResolve(option.choice)}
            className="choice min-h-14 items-center gap-3 px-4 py-2"
          >
            <span className="keycap" aria-hidden="true">{option.key}</span>
            <span className="t-small leading-snug text-ink">{option.label}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
