'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { BuyerQuote } from '@/components/ui';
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
  /** The one person speaking: the veto holder. The rest of the committee waits in the room itself (2026-12-21 cleanup). */
  speaker: HeroSeat;
  line: string;
  moves: HeroMove[];
  posture: { open: string; guarded: string; leaning_in: string };
  /** The painted room this deal plays in, and the shared table in front of it, resolved on the server (2026-12-21). */
  scene: { bg: string; bgSet: string; table: string; tableSet: string };
  /** The headline, set over the room's ceiling on desktop and above it on a phone. */
  intro: ReactNode;
}

type Mood = 'open' | 'guarded' | 'leaning_in';
/** 4-beat 800ms reaction choreography: waiting -> commit (0ms) -> thinking (220ms) -> reply (600ms) -> settled (800ms). */
type Phase = 'waiting' | 'commit' | 'thinking' | 'reply' | 'settled';

export function HeroSandbox({ speaker, line, moves, posture, scene, intro }: HeroRoomProps) {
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
  const settledProven = Boolean(move?.optimal && settled);

  // The veto holder starts guarded; a strong move brings them in, a weak one leaves them guarded.
  const mood: Mood = !reacted || !move ? 'guarded' : move.optimal ? 'leaning_in' : 'guarded';
  const status = phase === 'thinking' ? 'Weighing…' : mood === 'guarded' ? 'Veto' : posture[mood];
  const ring = mood === 'guarded' ? 'ring-2 ring-leak' : 'ring-2 ring-profit';
  const quoteText = reacted && move ? move.reply : line;

  // The Living Boardroom, pared back (2026-12-21, Benney: "way too overcrowded ... far more direct and salient"): the
  // painted room, the headline in its light, one person's line on the table and the two moves in front of you. No
  // committee row, no set-up line, no deal ticket: the question and the answer are the whole hero.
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
          <div className="absolute inset-x-0 top-0 hidden h-1/2 bg-gradient-to-b from-deep via-deep/60 to-transparent lg:block" />
        </div>

        <div className="relative z-10 flex flex-col gap-3 lg:absolute lg:inset-x-0 lg:bottom-0 lg:px-8 lg:pb-6">
          {/* One person, one line: the veto holder and what they just said, on the table. */}
          <div data-hero-line="" className="lit-set mx-auto flex w-full max-w-options flex-col gap-3 rounded-panel border border-tableHairline px-5 py-4 shadow-card">
            <div className="flex items-center gap-3">
              <RolePortrait assignment={speaker.assignment} size="md" posture={mood} ringClass={ring} />
              <p className="t-meta text-slate">
                <span className="font-medium text-ink">{speaker.firstName}</span> · {speaker.short} ·{' '}
                <span className={mood === 'guarded' ? 'text-leak-ink' : 'text-profit-ink'}>{status}</span>
              </p>
            </div>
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

    </div>
  );
}
