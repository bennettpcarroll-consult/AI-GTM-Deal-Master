'use client';

import { Check, Circle, CircleCheck, CircleDot } from 'lucide-react';
import { SignalIcon } from '@/components/glyph';
import { loadCurriculum } from '@/lib/curriculum/load';
import type { SignalId } from '@/lib/curriculum/schema';
import type { Posture, RoomState } from '@/lib/deal-room';
import { presencePosture } from '@/lib/presence';
import type { Turn } from '@/lib/simulator';

export interface TableSeat {
  key: string;
  name: string;
  role: string;
}

function initials(label: string): string {
  const parts = label.split(/[\s,]+/).filter((word) => word && !/^(of|the|and)$/i.test(word) && /[A-Za-z]/.test(word));
  const letter = (word: string) => word.match(/[A-Za-z]/)?.[0] ?? '';
  if (parts.length === 0) return '';
  if (parts.length === 1) return parts[0]!.replace(/[^A-Za-z]/g, '').slice(0, 2).toUpperCase();
  return `${letter(parts[0]!)}${letter(parts[parts.length - 1]!)}`.toUpperCase();
}

const POSTURE_RING: Record<Posture, string> = {
  leaning_in: 'ring-2 ring-profit',
  open: 'ring-1 ring-rule-strong',
  guarded: 'ring-2 ring-leak',
  checking_out: 'ring-2 ring-leak',
  gone: 'ring-2 ring-leak'
};

const POSTURE_BADGE: Record<Posture, string> = {
  leaning_in: 'bg-profit-soft text-profit-ink',
  open: 'bg-deep text-slate',
  guarded: 'bg-leak-soft text-leak-ink',
  checking_out: 'bg-leak-soft text-leak-ink',
  gone: 'bg-leak-soft text-leak-ink'
};

function matchesSpeaker(seat: TableSeat, speaker?: string | null): boolean {
  if (!speaker) return false;
  return (
    seat.key === speaker ||
    speaker === seat.role ||
    Boolean(seat.role && speaker.endsWith(`, ${seat.role}`)) ||
    Boolean(seat.name && speaker.startsWith(`${seat.name},`))
  );
}

/**
 * The Live Deal Sheet: sticky right rail in the desktop Deal Room (U1).
 * Populated from Turn 1 so there is never an empty right void or cryptic shorthand.
 * Shows (1) At the table (buying committee + live posture + floor light),
 * (2) Signals to win (live MEDDPICC proof with verbatim buyer quotes docked in place),
 * and (3) Carried in (previous meeting proof / guarded stakeholders, if any).
 */
export function DealSheet({
  seats,
  active,
  youLit,
  state,
  spoken,
  signals,
  bindings,
  turns,
  signalLabel,
  stage,
  carryQuote
}: {
  seats: TableSeat[];
  active?: string;
  youLit: boolean;
  state: RoomState;
  spoken: string[];
  signals: SignalId[];
  bindings: RoomState['sim']['bindings'];
  turns: Turn[];
  signalLabel: (signal: SignalId) => string;
  stage?: string;
  carryQuote?: { content: string; speakerRole: string } | null;
}) {
  const words = loadCurriculum().room.posture;
  const litSpeaker = active;
  const verifiedCount = signals.filter((signal) => bindings[signal].bars === 4).length;

  return (
    <aside aria-label="Deal sheet" className="flex flex-col gap-4 lg:sticky lg:top-20">
      <section aria-label="At the table" className="rounded-panel border border-hairline bg-paper p-4 shadow-sm">
        <div className="flex items-center justify-between gap-2 pb-3">
          <h2 className="t-label">At the table</h2>
          {stage && <span className="t-chip font-semibold text-slate">{stage}</span>}
        </div>
        <ul className="flex flex-col gap-1.5">
          {seats.map((seat) => {
            const hasSpoken = spoken.some((role) => matchesSpeaker(seat, role));
            const mood = presencePosture(state, seat.key, hasSpoken);
            const lit = Boolean(litSpeaker && matchesSpeaker(seat, litSpeaker));
            return (
              <li
                key={seat.key}
                data-seat-active={lit ? 'true' : undefined}
                className={`flex items-center gap-3 rounded-tile px-3 py-2 transition-colors duration-quick ${
                  lit ? 'bg-deep' : ''
                }`}
              >
                <span
                  className={`grid h-9 w-9 shrink-0 place-items-center rounded-full t-chip font-bold transition-colors duration-pop ${
                    POSTURE_RING[mood]
                  } ${lit ? 'bg-ink text-white' : 'bg-paper text-ink'}`}
                  aria-hidden="true"
                >
                  {initials(seat.name)}
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className={`t-small leading-snug ${lit ? 'font-bold text-ink' : 'font-semibold text-charcoal'}`}>
                    {seat.name}
                  </span>
                  {seat.role && seat.role !== seat.name && (
                    <span className="t-chip leading-snug text-slate">{seat.role}</span>
                  )}
                </span>
                <span className={`shrink-0 rounded-full px-2 py-0.5 t-chip font-semibold ${POSTURE_BADGE[mood]}`}>
                  {words[mood]}
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      {signals.length > 0 && (
        <section aria-label="Signals to win" className="rounded-panel border border-hairline bg-paper p-4 shadow-sm">
          <div className="flex items-center justify-between gap-2 pb-3">
            <h2 className="t-label">Signals to win</h2>
            <span className={`t-chip font-bold tabular-nums ${verifiedCount === signals.length ? 'text-profit-ink' : 'text-slate'}`}>
              {verifiedCount}/{signals.length}
            </span>
          </div>
          <ul className="flex flex-col divide-y divide-hairline">
            {signals.map((signal) => {
              const binding = bindings[signal];
              const verified = binding.bars === 4;
              const partial = binding.bars === 3;
              const quoteTurn =
                binding.bars >= 3
                  ? turns.find((turn) => turn.signal === signal && turn.reveal === (verified ? 'verbatim' : 'partial'))
                  : undefined;
              const StatusIcon = verified ? CircleCheck : partial ? CircleDot : Circle;
              return (
                <li key={signal} data-signal-pill={signal} className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0">
                  <div className="flex items-center gap-2">
                    <SignalIcon signal={signal} className={`h-4 w-4 shrink-0 ${verified ? 'text-profit-ink' : 'text-slate'}`} />
                    <span className={`flex-1 t-small font-semibold ${verified ? 'text-profit-ink' : partial ? 'text-ink' : 'text-charcoal'}`}>
                      {signalLabel(signal)}
                    </span>
                    <span className={`inline-flex shrink-0 items-center gap-1 t-chip font-semibold ${verified ? 'text-profit-ink' : partial ? 'text-ink' : 'text-slate'}`}>
                      <StatusIcon className="h-3.5 w-3.5" strokeWidth={2.25} aria-hidden="true" />
                      {verified ? 'Verified' : partial ? 'Opened' : 'Open'}
                    </span>
                  </div>
                  {quoteTurn && (
                    <blockquote
                      className={`rounded-r-sm border-l-2 px-3 py-2 t-small leading-snug ${
                        verified ? 'border-profit bg-profit-soft text-charcoal' : 'border-rule-strong bg-deep text-slate'
                      }`}
                    >
                      “{quoteTurn.content}”
                    </blockquote>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {carryQuote && (
        <section aria-label="From the last meeting" className="rounded-panel border border-hairline bg-paper p-4 shadow-sm">
          <p className="flex items-center gap-1.5 t-label text-profit-ink">
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            Last meeting · {carryQuote.speakerRole.split(',')[0]}
          </p>
          <blockquote className="mt-2 t-small text-charcoal">“{carryQuote.content}”</blockquote>
        </section>
      )}
    </aside>
  );
}
