'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { BuyerQuote, ProofMeter, StakeholderBadge } from '@/components/ui';
import { RolePortrait } from '@/components/reveal/role-portrait';
import type { ArchetypeAssignment } from '@/lib/role-archetypes';
import { HERO_PATH, HERO_WHISPER } from '@/components/home/hero-script';

/**
 * The front door's live room. Two moves, reversible. A miss leaves the veto at risk. The strong move
 * pins decision criteria. Names and faces arrive from the page, resolved at build time.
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

export function HeroSandbox({ label, rival, seats, speaker, setUp, line, moves, posture, ledger, forecast, signalTotal }: HeroRoomProps) {
  const [picked, setPicked] = useState<number | null>(null);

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

  const strong = Math.max(0, moves.findIndex((item) => item.optimal));
  const move = picked !== null ? moves[picked]! : null;
  const proven = Boolean(move?.optimal);
  const cold = move ? move.cooled : [speaker, seats[1]?.role ?? ''];
  const spoken = proven ? [setUp.role, speaker] : [setUp.role];
  const moodOf = (role: string): Mood => (cold.includes(role) ? 'guarded' : spoken.includes(role) ? 'leaning_in' : 'open');
  const nameOf = (role: string) => seats.find((seat) => seat.role === role);
  const ciso = nameOf(speaker);
  const cro = nameOf(setUp.role);
  const active = seats.find((seat) => seat.role === speaker) ?? seats[0]!;
  const rest = seats.filter((seat) => seat.role !== active.role);
  const provenCount = ledger.filter((row) => row.done || proven).length;

  const signals = ledger.map((row) => {
    const held = row.done || proven;
    return {
      id: row.id,
      dimension: row.label,
      value: held ? (proven && !row.done ? row.after : row.before) : row.before,
      state: (held ? 'proven' : 'at-risk') as 'open' | 'at-risk' | 'proven'
    };
  });

  return (
    <div className="lit-set overflow-hidden rounded-card border border-tableHairline text-left shadow-card" data-outcome={move ? (proven ? 'proven' : 'at-risk') : 'waiting'}>
      <div className="flex items-center justify-between gap-3 border-b border-hairline px-4 py-3 lg:px-6">
        <span className="min-w-0">
          <span className="block t-meta font-medium text-ink">{label}</span>
          <span className="block t-meta text-slate">{rival}</span>
        </span>
        {proven ? (
          <span className="signal-settled shrink-0 rounded-full border border-profit bg-profit-soft px-3 py-1 t-meta font-medium text-profit-ink">Veto cleared</span>
        ) : move ? (
          <span className="animate-guarded-shake shrink-0 rounded-full border border-leak bg-leak-soft px-3 py-1 t-meta font-medium text-leak-ink">Veto holding</span>
        ) : (
          <span className="inline-flex shrink-0 items-center gap-2 rounded-full border border-leak bg-leak-soft px-3 py-1 t-meta font-medium text-leak-ink">
            <span className="live-dot h-2 w-2 rounded-full bg-leak" aria-hidden="true" />
            Veto · {ciso?.short}
          </span>
        )}
      </div>

      <div className="flex flex-col gap-2 border-b border-hairline px-3 py-3 lg:flex-row lg:px-6" aria-label="At the table">
        <Seat seat={active} mood={moodOf(active.role)} label={moodOf(active.role) === 'guarded' ? 'Veto' : posture[moodOf(active.role)]} active />
        <ul className="grid grid-cols-3 gap-2 lg:flex lg:flex-1">
          {rest.map((seat) => (
            <li key={seat.role} className="min-w-0">
              <Seat seat={seat} mood={moodOf(seat.role)} label={posture[moodOf(seat.role)]} />
            </li>
          ))}
        </ul>
      </div>

      <div className="cascade flex flex-col gap-4 px-4 py-4 lg:px-6 lg:py-6">
        <p className="t-meta text-slate">
          <span className="font-medium text-ink">{cro?.firstName} · {cro?.short}:</span> “{setUp.line}”
        </p>
        <div className="flex flex-col gap-2">
          <p className="t-eyebrow text-ink">Cuts in · {ciso?.firstName} · holds the veto</p>
          {move ? <BuyerQuote embedded>{move.reply}</BuyerQuote> : <BuyerQuote embedded>{line}</BuyerQuote>}
        </div>

        <p className="flex items-center justify-between gap-2 t-meta font-medium text-ink">
          <span>{ciso?.firstName} holds the veto. Choose your move:</span>
          <span className="hidden items-center gap-1 t-meta text-slate lg:inline-flex">
            Press <span className="keycap h-6 w-6">1</span>
            <span className="keycap h-6 w-6">2</span>
          </span>
        </p>

        <div className="flex flex-col gap-2" role="group" aria-label="Your move">
          {moves.map((item, index) => {
            const selected = picked === index;
            return (
              <button
                key={item.text}
                type="button"
                aria-pressed={selected}
                data-outcome={selected ? (item.optimal ? 'proven' : 'at-risk') : undefined}
                onClick={() => setPicked(index)}
                className="choice min-h-tap py-2 lg:py-3"
              >
                <span className="keycap">{index + 1}</span>
                <span className="t-body text-ink">{item.text}</span>
              </button>
            );
          })}
        </div>

        {move && !proven && (
          <div className="flex flex-col gap-3">
            <p className="t-meta text-charcoal">{HERO_WHISPER}</p>
            <button type="button" className="btn-quiet btn-small self-start" onClick={() => setPicked(strong)}>
              Test move {strong + 1}
            </button>
          </div>
        )}
        {proven && (
          <div className="flex flex-col gap-2">
            <p className="t-meta text-charcoal">{move?.hears}</p>
            <Link href={HERO_PATH} className="inline-flex min-h-tap items-center self-start t-meta font-medium text-ink hover:underline">
              Continue this deal in the room
            </Link>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-3 border-t border-tableHairline px-4 py-3 lg:px-6" aria-label="Proof">
        <span className="t-meta font-medium text-slate">{proven ? forecast.after : forecast.before}</span>
        <ProofMeter label={`${provenCount} of ${signalTotal} proven`} signals={signals} />
      </div>
    </div>
  );
}

function Seat({ seat, mood, label, active = false }: { seat: HeroSeat; mood: Mood; label: string; active?: boolean }) {
  const ring = mood === 'guarded' ? 'ring-2 ring-leak' : mood === 'leaning_in' ? 'ring-2 ring-profit' : 'ring-1 ring-rule-strong';
  return (
    <div className={`flex min-w-0 items-center gap-2 rounded-panel px-2 py-2 ${active ? 'seat-card-active' : ''}`}>
      <RolePortrait assignment={seat.assignment} size={active ? 'lg' : 'md'} posture={mood === 'guarded' ? 'guarded' : mood} ringClass={ring} />
      <StakeholderBadge variant={active ? 'seat-active' : 'seat-compact'} name={seat.firstName} role={active ? `${seat.short} · ${label}` : undefined} />
    </div>
  );
}
