'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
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
}

type Mood = 'open' | 'guarded' | 'leaning_in';
/** 4-beat 800ms reaction choreography: waiting -> commit (0ms) -> thinking (220ms) -> reply (600ms) -> settled (800ms). */
type Phase = 'waiting' | 'commit' | 'thinking' | 'reply' | 'settled';

const TABLE_TOP = 'M 120,8 L 880,8 Q 906,8 914,32 L 986,210 Q 994,232 968,232 L 32,232 Q 6,232 14,210 L 86,32 Q 94,8 120,8 Z';
const TABLE_EDGE = 'M 32,228 L 968,228 Q 992,228 991,238 Q 990,246 966,246 L 34,246 Q 10,246 9,238 Q 8,228 32,228 Z';
const TABLE_PEDESTAL = 'M 210,246 L 790,246 L 790,270 Q 790,276 780,276 L 220,276 Q 210,276 210,270 Z';
const TABLE_INLAY = 'M 132,18 L 868,18 Q 890,18 898,38 L 966,204 Q 972,220 950,220 L 50,220 Q 28,220 34,204 L 102,38 Q 110,18 132,18 Z';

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
  signalTotal
}: HeroRoomProps) {
  const [picked, setPicked] = useState<number | null>(null);
  const [hovered, setHovered] = useState<number | null>(null);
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

  return (
    <div
      className="lit-set overflow-hidden rounded-card border border-tableHairline bg-stagePaper text-left shadow-card"
      data-outcome={settled && move ? (settledProven ? 'proven' : 'at-risk') : 'waiting'}
      data-phase={phase}
    >
      {/* Top Deal Room Spine */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline bg-paper px-4 py-3 lg:px-6">
        <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
          <span className="t-meta font-medium text-ink">{label}</span>
          <span className="hidden t-meta text-slate sm:inline" aria-hidden="true">·</span>
          <span className="t-meta text-slate">{rival}</span>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span className="hidden rounded-full border border-hairline bg-coolPaper px-3 py-1 t-eyebrow tabular-nums text-slate sm:inline-flex">
            {settledProven ? forecast.after : forecast.before}
          </span>
          {settledProven ? (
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
          )}
        </div>
      </div>

      {/* Wide-Table 3D Extruded POV Stage */}
      <div className="relative flex flex-col gap-3 bg-stagePaper px-4 py-4 sm:px-6 sm:py-5">
        {/* Committee Row Seated Along the Far Table Rim — aligned to the table's width */}
        <div
          className="mx-auto flex w-full max-w-options flex-col gap-2 lg:flex-row lg:items-center lg:justify-between"
          aria-label="Buying committee at the table"
        >
          <Seat
            seat={active}
            mood={activeMood}
            label={phase === 'thinking' ? 'Thinking…' : activeMood === 'guarded' ? 'Veto' : posture[activeMood]}
            thinking={phase === 'thinking'}
            active
          />
          <ul className="flex flex-wrap gap-2 lg:flex-nowrap lg:items-center">
            {rest.map((seat) => (
              <li key={seat.role} className="min-w-0">
                <Seat seat={seat} mood={moodOf(seat.role)} label={posture[moodOf(seat.role)]} />
              </li>
            ))}
          </ul>
        </div>

        {/* 3D Extruded Perspective Tabletop + Floating DialogueCard scaled cleanly inside the tabletop surface */}
        <div className="relative mx-auto w-full">
          <svg
            viewBox="0 0 1000 280"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 hidden h-full w-full sm:block"
          >
            <path d={TABLE_PEDESTAL} className="fill-tableEdge" opacity="0.45" />
            <path d={TABLE_EDGE} className="fill-tableBevel stroke-tableEdge" strokeWidth="1" strokeLinejoin="round" />
            <path d={TABLE_TOP} className="fill-tableSurface stroke-tableEdge" strokeWidth="1.2" strokeLinejoin="round" />
            <path d={TABLE_INLAY} className="fill-none stroke-grain" strokeWidth="1" opacity="0.65" />
          </svg>

          {/* Compact DialogueCard seated completely inside the tabletop inlay above the front bevel */}
          <div className="relative z-10 mx-auto max-w-stage px-0 pb-2 pt-1 sm:px-8 sm:pb-16 sm:pt-8">
            <div className="rounded-panel border border-tableHairline bg-paper px-5 py-3 shadow-card transition-opacity duration-morph ease-settle">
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
          </div>
        </div>

        {/* Neutral YOUR TURN Pill + TurnHandoffTether */}
        <div className="flex flex-col items-center">
          <span
            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 t-eyebrow transition-colors duration-quick ${
              phase === 'commit' || phase === 'thinking'
                ? 'border-tableInkBorder bg-ink text-paper'
                : 'border-tableHairline bg-paper text-charcoal shadow-sm'
            }`}
          >
            {phase === 'thinking'
              ? `${active.firstName} is weighing your move`
              : move && phase === 'commit'
                ? 'Committed'
                : 'Your turn'}
          </span>
          <span
            aria-hidden="true"
            className={`h-3 w-px transition-colors duration-quick ${hovered !== null || picked !== null ? 'bg-ink' : 'bg-tableBorder'}`}
          />
        </div>

        {/* Move Tray (Keys 1-2 or single-click commit) */}
        <div className="mx-auto flex w-full max-w-options flex-col gap-3">
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2" role="group" aria-label="Your move">
            {moves.map((item, index) => {
              const selected = picked === index;
              const dimmed = picked !== null && !selected;
              return (
                <button
                  key={item.text}
                  type="button"
                  aria-pressed={selected}
                  data-outcome={settled && selected ? (item.optimal ? 'proven' : 'at-risk') : undefined}
                  onMouseEnter={() => setHovered(index)}
                  onMouseLeave={() => setHovered(null)}
                  onFocus={() => setHovered(index)}
                  onBlur={() => setHovered(null)}
                  onClick={() => commitMove(index)}
                  className={`choice min-h-tap items-start py-3 text-left transition duration-quick ease-settle ${dimmed ? 'opacity-60 hover:opacity-100' : ''}`}
                >
                  <span className="keycap mt-0.5 shrink-0">{index + 1}</span>
                  <span className="t-body text-ink">{item.text}</span>
                </button>
              );
            })}
          </div>

          {/* Post-Reaction Outcome Bar */}
          {settled && move && !move.optimal && (
            <div className="animate-rise flex flex-wrap items-center justify-between gap-3 rounded-panel border border-caution/40 bg-caution-soft/50 px-4 py-3">
              <p className="t-meta text-charcoal">{HERO_WHISPER}</p>
              <button type="button" className="btn-quiet btn-small shrink-0" onClick={() => commitMove(strong)}>
                Play move {strong + 1}
              </button>
            </div>
          )}

          {settledProven && move && (
            <div className="animate-rise flex flex-wrap items-center justify-between gap-3 rounded-panel border border-profit/40 bg-profit-soft/50 px-4 py-3">
              <p className="t-meta font-medium text-profit-ink">{move.hears}</p>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={reset}
                  className="inline-flex min-h-tap items-center gap-1.5 t-meta text-slate hover:text-ink"
                >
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
        </div>
      </div>

      {/* Live MEDDPICC Proof Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-tableHairline bg-paper px-4 py-3 lg:px-6" aria-label="MEDDPICC proof">
        <ProofMeter label={`${provenCount} of ${signalTotal} proven`} signals={signals} />
        <span className="hidden items-center gap-1.5 t-meta text-slate lg:inline-flex">
          Keys <span className="keycap h-6 w-6">1</span>
          <span className="keycap h-6 w-6">2</span>
        </span>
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
        active ? 'seat-card-active' : 'border border-tableHairline bg-paper/80'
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
