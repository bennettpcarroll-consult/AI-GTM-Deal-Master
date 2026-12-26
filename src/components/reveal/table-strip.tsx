'use client';

import { loadCurriculum } from '@/lib/curriculum/load';
import type { Posture, RoomState } from '@/lib/deal-room';
import { presencePosture } from '@/lib/presence';
import { assignRoomArchetypes, seatMatchesSpeaker } from '@/lib/role-archetypes';
import { COLOR } from '@/lib/tokens';
import type { TableSeat } from './deal-sheet';
import { RolePortrait } from './role-portrait';
import { SeatTag, type SeatTagInfo } from './seat-tag';

const matchesSpeaker = (seat: TableSeat, speaker?: string | null) => seatMatchesSpeaker(seat, speaker);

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
  accountSeed,
  tags = {},
  leaned = []
}: {
  seats: TableSeat[];
  active?: string;
  state: RoomState;
  spoken: string[];
  pulsedSpeaker?: string | null;
  preview?: boolean;
  accountSeed?: string;
  /** Carried seat tags by seat key (2026-12-15): Veto and New, the same tags the room's seats wear. */
  tags?: Record<string, SeatTagInfo>;
  /** Who the last meeting won over, for the huddle: said in the past, because today they start Open. */
  leaned?: string[];
}) {
  if (seats.length === 0) return null;
  const words = { ...loadCurriculum().room.posture, new_label: loadCurriculum().room.huddle.seat_new };
  // How each person comes in to the meeting: guarded from last time, or won over last time.
  const comesIn = (seat: TableSeat): { text: string; tone: string } | null => {
    const mood = presencePosture(state, seat.key, false);
    if (mood !== 'open') return { text: words[mood], tone: 'text-leak-ink' };
    return preview && leaned.some((role) => matchesSpeaker(seat, role)) ? { text: loadCurriculum().room.after.leaned, tone: 'text-profit-ink' } : null;
  };
  const archetypes = assignRoomArchetypes(seats, accountSeed);

  return (
    <section aria-label="At the table" className={preview ? undefined : 'hidden lg:block'}>
      {/* Faces first on the phone too (Round 7, B-020): before the meeting, one compact row of who is in the room. */}
      {preview && (
        <ul data-brief-faces className="flex gap-3 overflow-x-auto pb-1 lg:hidden">
          {seats.filter((seat) => !seat.away).map((seat) => (
            <li key={seat.key} className="flex w-16 shrink-0 flex-col items-center gap-1 text-center">
              <RolePortrait assignment={archetypes[seat.key]!} size="md" posture="open" ringClass="ring-1 ring-rule-strong" />
              <span className="line-clamp-1 w-full text-small font-medium text-ink">{archetypes[seat.key]!.firstName}</span>
              {comesIn(seat) && <span data-comes-in="" className={`text-small font-medium ${comesIn(seat)!.tone}`}>{comesIn(seat)!.text}</span>}
              <SeatTag tag={tags[seat.key]} newLabel={words.new_label} />
            </li>
          ))}
        </ul>
      )}
      <ul className={`${preview && seats.filter((seat) => !seat.away).length > 5 ? 'lg:grid-cols-4' : 'table-strip'} hidden gap-3 lg:grid`}>
        {seats.filter((seat) => !seat.away).map((seat) => {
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
              : 'ring-1 ring-rule-strong'; // the lit seat's card border marks the speaker; a second ink ring on the face read as a double frame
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
                size={preview ? 'xl' : seats.length >= 5 ? 'md' : 'lg'}
                posture={portraitPosture}
                ringClass={ring}
              />
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="flex items-center gap-2">
                  <span className={preview ? 't-heading leading-tight text-ink' : `t-small leading-snug ${lit ? 'font-medium text-ink' : 'font-medium text-charcoal'}`}>
                    {archetypes[seat.key]!.firstName}
                  </span>
                  <SeatTag tag={tags[seat.key]} newLabel={words.new_label} />
                </span>
                <span
                  className="line-clamp-2 text-small font-medium leading-snug text-slate"
                >
                  {/* The first name sits above, so the line under it is the role alone. */}
                  {seat.role || seat.name}
                </span>
                {preview && comesIn(seat) && (
                  <span data-comes-in="" className={`mt-0.5 text-small font-medium ${comesIn(seat)!.tone}`}>{comesIn(seat)!.text}</span>
                )}
                {!preview && mood !== 'open' && (
                  <span className={`mt-0.5 text-small font-medium ${postureTone}`}>
                    {words[mood]}
                  </span>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
