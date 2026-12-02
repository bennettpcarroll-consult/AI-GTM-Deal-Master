'use client';

import { loadCurriculum } from '@/lib/curriculum/load';
import type { Posture, RoomState } from '@/lib/deal-room';
import { presencePosture } from '@/lib/presence';
import type { TableSeat } from './deal-sheet';

function initials(label: string): string {
  const parts = label.split(/[\s,]+/).filter((word) => word && !/^(of|the|and)$/i.test(word) && /[A-Za-z]/.test(word));
  const letter = (word: string) => word.match(/[A-Za-z]/)?.[0] ?? '';
  if (parts.length === 0) return '';
  if (parts.length === 1) return parts[0]!.replace(/[^A-Za-z]/g, '').slice(0, 2).toUpperCase();
  return `${letter(parts[0]!)}${letter(parts[parts.length - 1]!)}`.toUpperCase();
}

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
 * Calm, single-row desktop AT THE TABLE strip above the active Deal Room stage (U9).
 * Only one stakeholder is lit at a time (inverted ink avatar, crisp border, downward pointer
 * connecting the floor seat to the quote card below). Inactive seats dim to opacity-55.
 * Calm colour system: default Open and baseline Leaning in stay neutral slate; Guarded uses leak.
 */
export function TableStrip({
  seats,
  active,
  state,
  spoken,
  pulsedSpeaker
}: {
  seats: TableSeat[];
  active?: string;
  state: RoomState;
  spoken: string[];
  pulsedSpeaker?: string | null;
}) {
  if (seats.length === 0) return null;
  const words = loadCurriculum().room.posture;

  return (
    <section aria-label="At the table" className="hidden lg:block">
      <ul className="table-strip grid gap-3">
        {seats.map((seat) => {
          const hasSpoken = spoken.some((role) => matchesSpeaker(seat, role));
          const mood: Posture = presencePosture(state, seat.key, hasSpoken);
          const lit = Boolean(active && matchesSpeaker(seat, active));
          const guarded = mood === 'guarded' || mood === 'checking_out' || mood === 'gone';
          const pulsed = Boolean(pulsedSpeaker && mood === 'leaning_in' && matchesSpeaker(seat, pulsedSpeaker));

          const ring = guarded ? 'ring-2 ring-leak' : lit ? 'ring-2 ring-ink' : 'ring-1 ring-rule-strong';
          const postureTone = guarded
            ? 'text-leak-ink'
            : pulsed
              ? 'text-profit-ink'
              : 'text-slate';

          return (
            <li
              key={seat.key}
              data-seat-active={lit ? 'true' : undefined}
              className={`relative flex items-start gap-3 rounded-panel border px-3 py-3 transition-all duration-rise ease-out ${
                lit
                  ? 'border-ink bg-paper opacity-100 shadow-sm'
                  : 'border-hairline bg-paper opacity-55'
              }`}
            >
              <span
                className={`mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full t-chip font-bold transition-colors duration-rise ${ring} ${
                  lit ? 'bg-ink text-white' : 'bg-deep text-ink'
                }`}
                aria-hidden="true"
              >
                {initials(seat.name)}
              </span>
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className={`t-small leading-snug ${lit ? 'font-bold text-ink' : 'font-semibold text-charcoal'}`}>
                  {seat.name}
                </span>
                {seat.role && seat.role !== seat.name && (
                  <span className="t-chip leading-snug text-slate">{seat.role}</span>
                )}
                <span className={`mt-0.5 t-chip font-semibold ${postureTone}`}>
                  {words[mood]}
                </span>
              </div>
              {lit && (
                <span
                  className="floor-pointer absolute -bottom-1.5 left-1/2 -translate-x-1/2"
                  aria-hidden="true"
                />
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
