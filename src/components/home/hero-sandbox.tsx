'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { ArrowRight, Check } from 'lucide-react';
import { BuyerQuote, ProofMeter, StakeholderBadge } from '@/components/ui';
import { RolePortrait } from '@/components/reveal/role-portrait';
import type { ArchetypeAssignment } from '@/lib/role-archetypes';
import { HERO_PATH, HERO_WHISPER } from '@/components/home/hero-script';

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
  rival: string;
  seats: HeroSeat[];
  speaker: string;
  setUp: { role: string; line: string };
  line: string;
  moves: HeroMove[];
  posture: { open: string; guarded: string; leaning_in: string };
  ledger: { id: string; label: string; before: string; after: string; done: boolean }[];
  forecast: { before: string; after: string };
  signalTotal: number;
  /** The painted room this deal plays in, and the shared table in front of it, resolved on the server (2026-12-21). */
  scene: { bg: string; bgSet: string; table: string; tableSet: string };
  /** The headline, set over the room's ceiling on desktop and above it on a phone. */
  intro: ReactNode;
}

type Mood = 'open' | 'guarded' | 'leaning_in';
/** 4-beat 800ms reaction choreography: waiting -> commit (0ms) -> thinking (220ms) -> reply (600ms) -> settled (800ms). */
type Phase = 'waiting' | 'commit' | 'thinking' | 'reply' | 'settled';

export function HeroSandbox({
  label,
  rival,
  seats,
  speaker,
  setUp,
  line,
  moves,
  posture,
  ledger,
  forecast,
  signalTotal,
  scene,
  intro
}: HeroRoomProps) {
  const [picked, setPicked] = useState<number | null>(null);
  const [phase, setPhase] = useState<Phase>('waiting');
  const timers = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    for (const id of timers.current) window.clearTimeout(id);
    timers.current = [];
  }, []);

  const commitMove = useCallback(
    (index: number) => {
      clearTimers();
      setPicked(index);
      const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced) {
        setPhase('settled');
        return;
      }
      setPhase('commit');
      timers.current.push(window.setTimeout(() => setPhase('thinking'), 220));
      timers.current.push(window.setTimeout(() => setPhase('reply'), 600));
      timers.current.push(window.setTimeout(() => setPhase('settled'), 800));
    },
    [clearTimers]
  );

  const reset = useCallback(() => {
    clearTimers();
    setPicked(null);
    setPhase('waiting');
  }, [clearTimers]);

  useEffect(() => () => clearTimers(), [clearTimers]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return;
      const n = Number(event.key);
      if (n >= 1 && n <= moves.length) {
        event.preventDefault();
        commitMove(n - 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [commitMove, moves.length]);

  const strong = Math.max(0, moves.findIndex((item) => item.optimal));
  const move = picked !== null ? moves[picked]! : null;
  const reacted = phase === 'reply' || phase === 'settled';
  const settled = phase === 'settled';
  const proven = Boolean(move?.optimal && reacted);
  const settledProven = Boolean(move?.optimal && settled);

  const cold = reacted && move ? move.cooled : [speaker, seats[1]?.role ?? ''];
  const spoken = proven ? [setUp.role, speaker] : [setUp.role];
  const moodOf = (role: string): Mood => (cold.includes(role) ? 'guarded' : spoken.includes(role) ? 'leaning_in' : 'open');

  const active = seats.find((seat) => seat.role === speaker) ?? seats[0]!;
  const rest = seats.filter((seat) => seat.role !== active.role);
  const cro = seats.find((seat) => seat.role === setUp.role);
  const provenCount = ledger.filter((row) => row.done || settledProven).length;

  const signals = ledger.map((row) => {
    const held = row.done || settledProven;
    return {
      id: row.id,
      dimension: row.label,
      value: held ? (settledProven && !row.done ? row.after : row.before) : row.before,
      state: (held ? 'proven' : 'at-risk') as 'open' | 'at-risk' | 'proven'
    };
  });

  const activeMood = moodOf(active.role);
  const quoteText = reacted && move ? move.reply : line;

  const verdictPill = settledProven ? (
    <span className="signal-settled inline-flex shrink-0 items-center gap-1.5 rounded-full border border-profit bg-profit-soft px-3 py-1 t-meta font-medium text-profit-ink">
      <Check className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
      Veto cleared
    </span>
  ) : reacted && move && !move.optimal ? (
    <span className="animate-guarded-shake shrink-0 rounded-full border border-leak bg-leak-soft px-3 py-1 t-meta font-medium text-leak-ink">
      Veto holding
    </span>
  ) : (
    <span className="inline-flex shrink-0 items-center gap-2 rounded-full border border-leak bg-leak-soft px-3 py-1 t-meta font-medium text-leak-ink">
      <span className="live-dot h-2 w-2 rounded-full bg-leak" aria-hidden="true" />
      Veto · {active.short}
    </span>
  );

  // The Living Boardroom (2026-12-21, Concept A): the hero is the deal's own painted room and the shared table, the
  // committee seated at the far rim, the line on the table and the two moves in front of you. On desktop the headline
  // sits in the ceiling's light under an ivory veil; on a phone the room is a plate between the headline and the play.
  return (
    <div
      className="flex flex-col gap-4 text-left"
      data-outcome={settled && move ? (settledProven ? 'proven' : 'at-risk') : 'waiting'}
      data-phase={phase}
    >
      <div data-hero-room="" className="relative flex flex-col gap-4 lg:block lg:aspect-video lg:overflow-hidden lg:rounded-card lg:border lg:border-tableHairline lg:shadow-card">
        <div className="relative z-10 lg:absolute lg:inset-x-0 lg:top-0 lg:pt-10">{intro}</div>

        <div aria-hidden="true" className="relative aspect-video overflow-hidden rounded-card border border-tableHairline lg:absolute lg:inset-0 lg:aspect-auto lg:rounded-none lg:border-0">
          <img src={scene.bg} srcSet={scene.bgSet} sizes="(min-width: 1024px) 72rem, 100vw" alt="" fetchPriority="high" decoding="async" draggable={false} data-hero-bg="" className="absolute inset-0 h-full w-full object-cover" />
          <img src={scene.table} srcSet={scene.tableSet} sizes="(min-width: 1024px) 72rem, 100vw" alt="" decoding="async" draggable={false} data-hero-table="" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-x-0 top-0 hidden h-1/2 bg-gradient-to-b from-deep via-deep/80 to-transparent lg:block" />
        </div>

        <div className="relative z-10 flex flex-col gap-3 lg:absolute lg:inset-x-0 lg:bottom-0 lg:px-8 lg:pb-6">
          {/* The buying committee, seated along the far rim */}
          <div className="flex flex-col gap-2 lg:flex-row lg:items-end lg:justify-center" aria-label="Buying committee at the table">
            <Seat
              seat={active}
              mood={activeMood}
              label={phase === 'thinking' ? 'Thinking…' : activeMood === 'guarded' ? 'Veto' : posture[activeMood]}
              thinking={phase === 'thinking'}
              active
            />
            <ul className="flex flex-wrap gap-2 lg:flex-nowrap lg:items-end">
              {rest.map((seat) => (
                <li key={seat.role} className="min-w-0">
                  <Seat seat={seat} mood={moodOf(seat.role)} label={posture[moodOf(seat.role)]} />
                </li>
              ))}
            </ul>
          </div>

          {/* The line on the table */}
          <div className="mx-auto w-full max-w-stage rounded-panel border border-tableHairline bg-paper/95 px-5 py-3 shadow-card backdrop-blur-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
              <span className="t-eyebrow text-slate">
                {reacted ? `${active.firstName} · ${active.short}` : `Cuts in · ${active.firstName} · ${active.short}`}
              </span>
              {settledProven && (
                <span
                  data-discovery-stamp=""
                  className="animate-rise inline-flex items-center gap-1.5 rounded-full border border-profit bg-profit-soft px-3 py-0.5 t-eyebrow text-profit-ink"
                >
                  <Check className="h-3 w-3" strokeWidth={2.75} aria-hidden="true" />
                  Discovery Captured · Decision criteria
                </span>
              )}
            </div>
            {!settledProven && cro && (
              <p className="mb-1 border-l-2 border-tableHairline pl-3 t-meta text-slate">
                {cro.firstName} ({cro.short}): “{setUp.line}”
              </p>
            )}
            <div key={quoteText} className="animate-rise">
              <BuyerQuote embedded>{quoteText}</BuyerQuote>
            </div>
          </div>

          {/* Your move, in front of you on the table (keys 1-2 or one click) */}
          <div className="mx-auto grid w-full max-w-options grid-cols-1 gap-3 lg:grid-cols-2" role="group" aria-label="Your move">
            {moves.map((item, index) => {
              const selected = picked === index;
              const dimmed = picked !== null && !selected;
              return (
                <button
                  key={item.text}
                  type="button"
                  aria-pressed={selected}
                  data-outcome={settled && selected ? (item.optimal ? 'proven' : 'at-risk') : undefined}
                  onClick={() => commitMove(index)}
                  className={`choice min-h-tap items-start py-3 text-left backdrop-blur-sm transition duration-quick ease-settle ${dimmed ? 'opacity-60 hover:opacity-100' : ''}`}
                >
                  <span className="keycap mt-0.5 shrink-0">{index + 1}</span>
                  <span className="t-body text-ink">{item.text}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* What the move did, under the room */}
      {settled && move && !move.optimal && (
        <div className="animate-rise mx-auto flex w-full max-w-options flex-wrap items-center justify-between gap-3 rounded-panel border border-caution/40 bg-caution-soft/50 px-4 py-3">
          <p className="t-meta text-charcoal">{HERO_WHISPER}</p>
          <button type="button" className="btn-quiet btn-small shrink-0" onClick={() => commitMove(strong)}>
            Play move {strong + 1}
          </button>
        </div>
      )}
      {settledProven && move && (
        <div className="animate-rise mx-auto flex w-full max-w-options flex-wrap items-center justify-between gap-3 rounded-panel border border-profit/40 bg-profit-soft/50 px-4 py-3">
          <p className="t-meta font-medium text-profit-ink">{move.hears}</p>
          <div className="flex items-center gap-3">
            <button type="button" onClick={reset} className="inline-flex min-h-tap items-center gap-1.5 t-meta text-slate hover:text-ink">
              Replay
            </button>
            <Link
              href={HERO_PATH}
              className="inline-flex min-h-tap items-center gap-1.5 rounded-full bg-forest px-4 t-meta font-medium text-paper transition hover:bg-forest-hover"
            >
              Continue this deal
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      )}

      {/* The deal ticket: who, against whom, where the veto stands, and the live MEDDPICC proof */}
      <div className="lit-set flex flex-wrap items-center justify-between gap-3 rounded-card border border-tableHairline px-4 py-3 lg:px-6" aria-label="MEDDPICC proof">
        <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2">
          <span className="t-meta font-medium text-ink">{label}</span>
          <span className="t-meta text-slate">{rival}</span>
          <span className="rounded-full border border-hairline bg-coolPaper px-3 py-1 t-eyebrow tabular-nums text-slate">
            {settledProven ? forecast.after : forecast.before}
          </span>
          {verdictPill}
        </div>
        <ProofMeter label={`${provenCount} of ${signalTotal} proven`} signals={signals} />
      </div>
    </div>
  );
}

function Seat({
  seat,
  mood,
  label,
  active = false,
  thinking = false
}: {
  seat: HeroSeat;
  mood: Mood;
  label: string;
  active?: boolean;
  thinking?: boolean;
}) {
  const ring = mood === 'guarded' ? 'ring-2 ring-leak' : mood === 'leaning_in' ? 'ring-2 ring-profit' : 'ring-1 ring-rule-strong';
  return (
    <div
      className={`flex min-w-0 items-center gap-2 rounded-panel px-3 py-2 transition-colors duration-rise ${
        active ? 'seat-card-active' : 'border border-tableHairline bg-paper/95 backdrop-blur-sm'
      }`}
    >
      <RolePortrait assignment={seat.assignment} size={active ? 'lg' : 'sm'} posture={mood} ringClass={ring} />
      <StakeholderBadge
        variant={active ? 'seat-active' : 'seat-compact'}
        name={seat.firstName}
        role={active ? `${seat.short} · ${thinking ? 'Weighing…' : label}` : seat.short}
      />
    </div>
  );
}
