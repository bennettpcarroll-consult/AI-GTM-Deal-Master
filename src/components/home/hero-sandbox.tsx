'use client';

import { useEffect, useRef, useState } from 'react';
import { RolePortrait } from '@/components/reveal/role-portrait';
import type { ArchetypeAssignment } from '@/lib/role-archetypes';

/**
 * The front door's live room (rebuild 2026-12-09, from the Grok homepage teardown). The room is the hero: the
 * CISO's line and all three moves sit above the fold at 390 and 1440, the line lands a beat after paint (the
 * `.cascade` vocabulary, so reduced motion drops it), and the first strong move lights the first rung of the
 * career ladder before any setup. The one gradient, "Start a live deal →", sits beside the room on the page. Everything arrives as plain props from the page, resolved at build time:
 * this island ships no curriculum, so the page paints without a "Loading…" frame.
 */
export interface HeroSeat {
  role: string;
  short: string;
  firstName: string;
  assignment: ArchetypeAssignment;
}

export interface HeroMove {
  text: string;
  optimal: boolean;
  cooled: string[];
  reply: string;
  hears: string;
}

export interface HeroRoomProps {
  label: string;
  seats: HeroSeat[];
  speaker: string;
  setUp: { role: string; line: string };
  line: string;
  moves: HeroMove[];
  posture: { open: string; guarded: string; leaning_in: string };
  /** The first plate and its role title, then the rung after it (rubrics + trophy plates). */
  plate: { label: string; title: string; next: string };
  /** The deal ledger: MEDDPICC rows before and after the strong move, and the forecast stage it moves to. */
  ledger: { label: string; before: string; after: string; done: boolean }[];
  forecast: { before: string; after: string };
}

type Posture = 'open' | 'guarded' | 'leaning_in';

export function HeroSandbox({ label, seats, speaker, setUp, line, moves, posture, plate, ledger, forecast }: HeroRoomProps) {
  const [picked, setPicked] = useState<number | null>(null);
  const result = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return;
      const n = Number(event.key);
      if (n >= 1 && n <= moves.length) {
        event.preventDefault();
        setPicked(n - 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [moves.length]);

  // On a phone the buyer's reply lands under the moves: bring it into view, never past the room.
  useEffect(() => {
    if (picked !== null) result.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [picked]);

  const move = picked !== null ? moves[picked]! : null;
  const verified = Boolean(move?.optimal);
  const cold = move ? move.cooled : [speaker, seats[1]?.role ?? ''];
  // The CRO has spoken (the set-up line); the CISO cut in. A strong move brings both forward, while VP Business
  // Systems (on call for every agent at quarter close) stays Guarded: a taste of the people the full room makes you win.
  const spoken = verified ? [setUp.role, speaker] : [setUp.role];
  const postureOf = (role: string): Posture => (cold.includes(role) ? 'guarded' : spoken.includes(role) ? 'leaning_in' : 'open');
  const nameOf = (role: string) => seats.find((seat) => seat.role === role);
  const cisoSeat = nameOf(speaker);
  const setUpSeat = nameOf(setUp.role);

  return (
    <div className="lit-set overflow-hidden rounded-card border border-tableHairline text-left shadow-card">
      <div className="flex items-center justify-between gap-3 border-b border-hairline px-4 py-3 lg:px-6">
        <span className="truncate t-small font-medium text-slate">{label}</span>
        {verified ? (
          <span className="signal-settled shrink-0 rounded-full border border-profit bg-profit-soft px-3 py-1 text-small font-medium text-profit-ink">Veto · path agreed ✓</span>
        ) : move ? (
          <span className="animate-guarded-shake shrink-0 rounded-full border border-leak bg-leak-soft px-3 py-1 text-small font-medium text-leak-ink">Veto · holding</span>
        ) : (
          <span className="inline-flex shrink-0 items-center gap-2 rounded-full border border-leak bg-leak-soft px-3 py-1 text-small font-medium text-leak-ink">
            <span className="live-dot h-2 w-2 rounded-full bg-leak" aria-hidden="true" />
            Veto · {cisoSeat?.short}
          </span>
        )}
      </div>

      <ul className="grid grid-cols-4 gap-1 border-b border-hairline px-2 py-2 lg:gap-3 lg:px-6 lg:py-3" aria-label="At the table">
        {seats.map((seat) => {
          const mood = postureOf(seat.role);
          const lit = seat.role === speaker;
          const ring = mood === 'guarded' ? 'ring-2 ring-leak' : mood === 'leaning_in' ? 'ring-2 ring-profit' : 'ring-1 ring-rule-strong';
          return (
            <li
              key={seat.role}
              className={`flex min-w-0 flex-col items-center gap-1 rounded-panel border px-1 py-2 text-center lg:p-2 transition-colors duration-rise lg:flex-row lg:items-center lg:gap-3 lg:text-left ${
                lit ? 'seat-card-active border-transparent' : 'border-transparent'
              }`}
            >
              <RolePortrait assignment={seat.assignment} size="md" posture={mood} ringClass={ring} />
              <span className="flex w-full min-w-0 flex-col">
                <span className="truncate text-small font-medium text-ink">{seat.firstName}</span>
                <span className="hidden truncate text-small font-medium font-normal text-slate lg:block">{seat.short}</span>
                <span className={`truncate text-small font-medium ${mood === 'guarded' ? '' : mood === 'leaning_in' ? '' : 'font-normal text-slate'}`}>
                  {posture[mood]}
                </span>
              </span>
            </li>
          );
        })}
      </ul>

      <div className="cascade flex flex-col gap-3 px-4 py-4 lg:gap-4 lg:px-6 lg:py-6">
        <p className="t-small text-slate">
          <span className="font-medium text-charcoal">{setUpSeat?.firstName} · {setUpSeat?.short}</span> “{setUp.line}”
        </p>

        <div className="flex flex-col gap-2">
          <p className="flex flex-wrap items-center gap-2 t-small text-slate">
            <span className="rounded-sm bg-ink px-2 text-small font-medium text-paper">Cuts in</span>
            {cisoSeat?.firstName} · {cisoSeat?.short} · holds the veto
          </p>
          <blockquote className="border-l-2 border-ink pl-4 t-stage text-ink">“{line}”</blockquote>
        </div>

        <p className="flex items-center justify-between gap-2 t-small font-medium text-ink">
          <span>
            <span className="font-normal text-slate">You’re the seller.</span> Your move?
          </span>
          <span className="hidden items-center gap-1 text-small font-medium font-normal text-slate lg:inline-flex">
            Press <span className="keycap h-6 w-6">1</span><span className="keycap h-6 w-6">2</span><span className="keycap h-6 w-6">3</span>
          </span>
        </p>

        <div className="flex flex-col gap-2">
          {moves.map((m, idx) => {
            const selected = picked === idx;
            return (
              <button
                key={m.text}
                type="button"
                aria-pressed={selected}
                data-state={selected ? (m.optimal ? 'right' : 'wrong') : undefined}
                onClick={() => setPicked(idx)}
                className="choice min-h-tap py-2 lg:py-3"
              >
                <span className="keycap">{idx + 1}</span>
                <span className="t-body text-ink">{m.text}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div ref={result} aria-live="polite">
        {move && (
          <div
            key={picked}
            className={`flex animate-rise flex-col gap-3 border-t px-4 py-4 lg:px-6 lg:py-5 ${verified ? 'border-profit bg-provenPaper' : 'border-leak bg-leak-soft'}`}
          >
            <p className="t-body font-medium text-ink">
              <span className="font-normal text-slate">{cisoSeat?.firstName}:</span> “{move.reply}”
            </p>
            <p className="t-small text-charcoal">{move.hears}</p>
            {verified ? (
              <div className="flex items-center gap-3">
                <span className="animate-pop grid h-9 w-9 shrink-0 place-items-center rounded-full bg-profit t-small text-white" aria-hidden="true">✓</span>
                <span className="flex flex-col">
                  <span className="t-small font-medium text-ink">{plate.label} · {plate.title}</span>
                  <span className="text-small font-medium font-normal text-slate">Next rung: {plate.next}</span>
                </span>
              </div>
            ) : (
              <button type="button" onClick={() => setPicked(null)} className="btn-quiet btn-small self-start">
                Try another move
              </button>
            )}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t border-tableHairline bg-warmPaper px-4 py-3 lg:px-6" aria-label="Deal ledger">
        <span className="t-small font-medium text-slate">{verified ? forecast.after : forecast.before}</span>
        {ledger.map((row) => {
          const done = row.done || verified;
          return (
            <span
              key={`${row.label}-${done}`}
              className={`rounded-full border px-3 py-1 text-small font-medium ${done ? 'signal-settled border-profit bg-provenPaper text-profit-ink' : 'border-hairline bg-paper text-slate'}`}
            >
              {row.label} · {done ? `✓ ${verified ? row.after : row.before}` : row.before}
            </span>
          );
        })}
      </div>
    </div>
  );
}
