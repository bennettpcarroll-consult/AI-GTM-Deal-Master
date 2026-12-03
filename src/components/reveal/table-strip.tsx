'use client';

import { loadCurriculum } from '@/lib/curriculum/load';
import type { Posture, RoomState } from '@/lib/deal-room';
import { presencePosture } from '@/lib/presence';
import { assignRoomArchetypes } from '@/lib/role-archetypes';
import { COLOR } from '@/lib/tokens';
import type { TableSeat } from './deal-sheet';
import { RolePortrait } from './role-portrait';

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
  pulsedSpeaker,
  preview = false,
  accountSeed
}: {
  seats: TableSeat[];
  active?: string;
  state: RoomState;
  spoken: string[];
  pulsedSpeaker?: string | null;
  preview?: boolean;
  accountSeed?: string;
}) {
  if (seats.length === 0) return null;
  const words = loadCurriculum().room.posture;
  const archetypes = assignRoomArchetypes(seats, accountSeed);

  return (
    <section aria-label="At the table" className="hidden lg:block">
      <ul className="table-strip grid gap-3">
        {seats.map((seat) => {
          const hasSpoken = spoken.some((role) => matchesSpeaker(seat, role));
          const mood: Posture = presencePosture(state, seat.key, hasSpoken);
          const lit = !preview && Boolean(active && matchesSpeaker(seat, active));
          const guarded = !preview && (mood === 'guarded' || mood === 'checking_out' || mood === 'gone');
          const pulsed = !preview && Boolean(pulsedSpeaker && mood === 'leaning_in' && matchesSpeaker(seat, pulsedSpeaker));
          const portraitPosture = guarded ? 'guarded' : mood === 'leaning_in' && !preview ? 'leaning_in' : 'open';

          const ring = guarded
            ? 'ring-2 ring-leak'
            : mood === 'leaning_in' && !preview
              ? 'ring-2 ring-profit'
              : lit
                ? 'ring-2 ring-ink'
                : 'ring-1 ring-rule-strong';
          const postureTone = guarded
            ? 'text-leak-ink'
            : pulsed
              ? 'text-profit-ink'
              : 'text-slate';

          return (
            <li
              key={seat.key}
              data-seat-active={lit ? 'true' : undefined}
              style={{ background: lit ? COLOR.warmPaper : preview ? COLOR.paper : COLOR.coolPaper }}
              className={`relative flex min-h-24 items-start gap-3 rounded-panel border px-3 py-3 transition-all duration-rise ease-out ${
                mood === 'guarded' ? 'animate-guarded-shake ' : ''
              }${
                lit
                  ? '-translate-y-0.5 border-ink opacity-100 shadow-sm'
                  : preview
                    ? 'border-hairline opacity-100'
                    : 'border-hairline opacity-55'
              }`}
            >
              <RolePortrait
                assignment={archetypes[seat.key]!}
                size="lg"
                posture={portraitPosture}
                ringClass={ring}
              />
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className={`t-small leading-snug ${lit ? 'font-bold text-ink' : 'font-semibold text-charcoal'}`}>
                  {archetypes[seat.key]!.firstName}
                </span>
                <span
                  title={seat.role && seat.role !== seat.name ? `${seat.name}, ${seat.role}` : seat.name}
                  className="line-clamp-2 t-chip leading-snug text-slate"
                >
                  {seat.role && seat.role !== seat.name ? `${seat.name}, ${seat.role}` : seat.name}
                </span>
                {mood !== 'open' && (
                  <span className={`mt-0.5 t-chip font-semibold ${postureTone}`}>
                    {words[mood]}
                  </span>
                )}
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
