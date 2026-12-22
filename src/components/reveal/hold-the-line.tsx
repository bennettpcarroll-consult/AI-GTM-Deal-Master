'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ShieldCheck, AlertTriangle } from 'lucide-react';
import type { PushbackBeat, PushbackChoice } from '@/lib/anti-quiz';
import { loadCurriculum } from '@/lib/curriculum/load';

const HOLD_MS = 600;

function shuffleBySeed<T extends { choice: string }>(list: T[], seed: string): T[] {
  const rank = (text: string) => {
    let hash = 2166136261;
    for (const char of text) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
    return (hash ^ (hash >>> 15)) >>> 0;
  };
  return [...list].sort((a, b) => rank(`${seed}:${a.choice}`) - rank(`${seed}:${b.choice}`));
}

/**
 * "Hold the Line" 1-beat conviction pushback (Anti-Quiz Step 4B, zero-timer / G07 compliant).
 * Compact 2-column binary decision grid (`lg:grid-cols-2`, P0-2) with speaker attribution
 * and explicit 1-line commercial consequence banner (Lens 5).
 *
 * Wave 2 Embodied Tension: defending margin (Hold / Trade) requires a deliberate 600ms press-and-hold
 * (pointer or key hold), while conceding past band stays an effortless 1-tap — collapsing to instant
 * activation under `prefers-reduced-motion: reduce` or assistive click (`detail === 0`).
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
  // Shuffled per beat, the same on every render: the right answer is read, never found by its place.
  const answers: { choice: PushbackChoice; label: string; requireHold: boolean; hint: string }[] = [
    { choice: 'held', label: pushback.holdLineLabel, requireHold: true, hint: 'Hold to defend' },
    { choice: 'traded', label: pushback.tradeLabel, requireHold: true, hint: 'Hold to trade' },
    { choice: 'conceded', label: pushback.concedeLabel, requireHold: false, hint: 'Tap to give' }
  ];
  const options = shuffleBySeed(answers, pushback.beatId).map((option, index) => ({ ...option, key: String(index + 1) }));

  const [holding, setHolding] = useState<PushbackChoice | null>(null);
  const timerRef = useRef<number | null>(null);
  const resolvedByHoldRef = useRef(false);

  const isReducedMotion = () =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const cancelHold = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setHolding(null);
  }, []);

  const startHold = useCallback(
    (decision: PushbackChoice, requireHold: boolean) => {
      if (choice !== null) return;
      if (!requireHold || isReducedMotion()) {
        cancelHold();
        resolvedByHoldRef.current = true;
        onResolve(decision);
        return;
      }
      if (timerRef.current !== null && holding === decision) return;
      cancelHold();
      resolvedByHoldRef.current = false;
      setHolding(decision);
      timerRef.current = window.setTimeout(() => {
        timerRef.current = null;
        resolvedByHoldRef.current = true;
        setHolding(null);
        onResolve(decision);
      }, HOLD_MS);
    },
    [cancelHold, choice, holding, onResolve]
  );

  useEffect(() => cancelHold, [cancelHold]);

  useEffect(() => {
    if (choice !== null) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return;
      if (document.querySelector('[role="dialog"]')) return;
      const option = options.find((candidate) => candidate.key === event.key);
      if (!option) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      if (event.repeat) return;
      startHold(option.choice, option.requireHold);
    };
    const onKeyUp = (event: KeyboardEvent) => {
      const option = options.find((candidate) => candidate.key === event.key);
      if (option && option.requireHold) cancelHold();
    };
    window.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('keyup', onKeyUp, true);
    window.addEventListener('blur', cancelHold);
    return () => {
      window.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('keyup', onKeyUp, true);
      window.removeEventListener('blur', cancelHold);
    };
  }, [cancelHold, choice, startHold]);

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
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <span className="inline-flex shrink-0 items-center rounded-full bg-leak-soft px-2 py-0.5 t-small font-medium text-leak-ink">
            {speakerName ? `${speakerName} · Buyer squeeze` : 'Hold the line · Buyer squeeze'}
          </span>
          <p className="t-small italic text-ink">“{pushback.buyerChallenge}”</p>
        </div>
      </div>
      <p className="px-1 text-small text-slate">{fill(words.band)}</p>
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-3" role="group" aria-label="Respond to squeeze">
        {options.map((option) => {
          const isHolding = holding === option.choice;
          return (
            <button
              key={option.key}
              type="button"
              data-choice-card=""
              data-hold-commit={option.requireHold ? 'true' : undefined}
              data-holding={isHolding ? 'true' : undefined}
              onPointerDown={(event) => {
                if (event.button !== 0 && event.pointerType === 'mouse') return;
                startHold(option.choice, option.requireHold);
              }}
              onPointerUp={cancelHold}
              onPointerLeave={cancelHold}
              onPointerCancel={cancelHold}
              onClick={(event) => {
                // Assistive/programmatic clicks (detail === 0) or reduced-motion resolve cleanly without requiring a pointer hold.
                if (resolvedByHoldRef.current) {
                  resolvedByHoldRef.current = false;
                  return;
                }
                if (!option.requireHold || isReducedMotion() || event.detail === 0) {
                  cancelHold();
                  onResolve(option.choice);
                }
              }}
              className="choice relative min-h-14 items-center gap-3 overflow-hidden px-4 py-2"
            >
              {option.requireHold && <span aria-hidden="true" className="hold-fill-bar" />}
              <span className="keycap relative z-10" aria-hidden="true">{option.key}</span>
              <span className="relative z-10 flex min-w-0 flex-1 flex-col gap-0.5 text-left">
                <span className="t-small leading-snug text-ink">{option.label}</span>
                <span className="text-small font-medium text-slate">
                  {isHolding ? 'Holding…' : option.hint}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
