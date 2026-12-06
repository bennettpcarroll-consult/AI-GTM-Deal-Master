'use client';

import { useEffect, useRef, useState } from 'react';
import { loadCurriculum } from '@/lib/curriculum/load';
import type { Posture, RoomState } from '@/lib/deal-room';
import { presencePosture } from '@/lib/presence';
import { focusSeats } from '@/lib/cast-focus';
import { assignRoomArchetypes, seatMatchesSpeaker } from '@/lib/role-archetypes';
import { COLOR } from '@/lib/tokens';
import type { TableSeat } from './deal-sheet';
import { RolePortrait } from './role-portrait';

export function TableStrip({
  seats,
  active,
  state,
  spoken,
  pulsedSpeaker,
  preview = false,
  accountSeed,
  className = 'hidden lg:block',
  compact = false
}: {
  seats: TableSeat[];
  active?: string;
  state: RoomState;
  spoken: string[];
  pulsedSpeaker?: string | null;
  preview?: boolean;
  accountSeed?: string;
  className?: string;
  /** The phone header's strip: smaller faces, so the sticky header stays short. */
  compact?: boolean;
}) {
  if (seats.length === 0) return null;
  const words = loadCurriculum().room.posture;
  const archetypes = assignRoomArchetypes(seats, accountSeed);
  const { lit, inPlay, rest } = focusSeats(seats, preview ? undefined : active, spoken);
  const moodOf = (seat: TableSeat): Posture => (preview ? 'open' : presencePosture(state, seat.key, spoken.some((role) => seatMatchesSpeaker(seat, role))));
  const cooled = (mood: Posture) => mood === 'guarded' || mood === 'checking_out' || mood === 'gone';
  const ringFor = (mood: Posture) => (cooled(mood) ? 'ring-2 ring-leak' : mood === 'leaning_in' ? 'ring-2 ring-profit' : 'ring-1 ring-rule-strong');
  const portraitPosture = (mood: Posture) => (cooled(mood) ? 'guarded' : mood === 'leaning_in' ? 'leaning_in' : 'open');
  const fullLabel = (seat: TableSeat) => (seat.role && seat.role !== seat.name ? `${seat.name}, ${seat.role}` : seat.name);

  return (
    <section aria-label="At the table" className={className}>
      <ul className={`cast-strip ${compact ? 'gap-2' : ''}`}>
        {lit && (
          <SpotlightSeat
            key={lit.key}
            seat={lit}
            firstName={archetypes[lit.key]!.firstName}
            portrait={<RolePortrait assignment={archetypes[lit.key]!} size={compact ? 'md' : 'lg'} posture={portraitPosture(moodOf(lit))} ringClass={ringFor(moodOf(lit))} />}
            word={moodOf(lit) === 'open' ? '' : words[moodOf(lit)]}
            tone={cooled(moodOf(lit)) ? 'text-leak-ink' : pulsedSpeaker && seatMatchesSpeaker(lit, pulsedSpeaker) ? 'text-profit-ink' : 'text-slate'}
            shake={moodOf(lit) === 'guarded'}
          />
        )}
        {inPlay.map((seat) => {
          const mood = moodOf(seat);
          return (
            <li
              key={seat.key}
              title={fullLabel(seat)}
              className={`flex min-w-0 shrink-0 flex-col items-center gap-1 text-center transition-opacity duration-rise ease-out lg:flex-row lg:items-center lg:gap-2 lg:text-left ${
                preview ? '' : 'opacity-55'
              }`}
            >
              <RolePortrait assignment={archetypes[seat.key]!} size="md" posture={portraitPosture(mood)} ringClass={ringFor(mood)} />
              <span className="flex flex-col">
                <span className="t-chip font-medium text-charcoal">{archetypes[seat.key]!.firstName}</span>
                {/* On a phone the ring carries the posture, so three faces and the stack fit one row at 375. */}
                {mood !== 'open' && <span className={`t-chip ${compact ? 'sr-only' : cooled(mood) ? 'text-leak-ink' : 'text-slate'}`}>{words[mood]}</span>}
                <span className="sr-only">{fullLabel(seat)}</span>
              </span>
            </li>
          );
        })}
        {rest.length > 0 && (
          <CastStack
            seats={rest}
            faces={compact ? 2 : 3}
            portrait={(seat) => {
              const mood = moodOf(seat);
              return <RolePortrait assignment={archetypes[seat.key]!} size="sm" posture={portraitPosture(mood)} ringClass={cooled(mood) ? 'ring-2 ring-leak' : 'ring-2 ring-paper'} />;
            }}
            row={(seat) => {
              const mood = moodOf(seat);
              return {
                name: archetypes[seat.key]!.firstName,
                role: seat.role && seat.role !== seat.name ? seat.role : '',
                word: mood === 'open' ? '' : words[mood],
                cooled: cooled(mood)
              };
            }}
          />
        )}
      </ul>
    </section>
  );
}

function SpotlightSeat({
  seat,
  firstName,
  portrait,
  word,
  tone,
  shake
}: {
  seat: TableSeat;
  firstName: string;
  portrait: React.ReactNode;
  word: string;
  tone: string;
  shake: boolean;
}) {
  return (
    <li
      data-seat-active="true"
      style={{ background: COLOR.warmPaper }}
      className={`flex shrink-0 animate-rise flex-col items-center gap-1 rounded-panel border border-ink px-2 py-1 text-center shadow-sm sm:min-w-0 sm:flex-row sm:gap-3 sm:pr-6 sm:px-3 sm:py-2 sm:text-left lg:max-w-sheet ${shake ? 'animate-guarded-shake' : ''}`}
    >
      {portrait}
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="t-small font-medium leading-snug text-ink">{firstName}</span>
        {/* The first name sits above, so the line under it is the role alone. A phone names the role under the quote. */}
        {seat.role && seat.role !== seat.name && <span className="hidden t-chip leading-snug text-slate sm:block">{seat.role}</span>}
        {word && <span className={`t-chip font-medium ${tone}`}>{word}</span>}
      </span>
    </li>
  );
}

function CastStack({
  seats,
  faces,
  portrait,
  row
}: {
  seats: TableSeat[];
  faces: number;
  portrait: (seat: TableSeat) => React.ReactNode;
  row: (seat: TableSeat) => { name: string; role: string; word: string; cooled: boolean };
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLLIElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);
  const shown = seats.slice(0, faces);

  return (
    <li ref={ref} className="relative ml-auto shrink-0">
      <button
        type="button"
        data-no-skip
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-label={`${seats.length} more at the table`}
        className="flex min-h-tap items-center gap-2 rounded-full border border-hairline bg-paper py-1 pl-1 pr-3 transition hover:border-rule-strong"
      >
        <span className="flex -space-x-2" aria-hidden="true">
          {shown.map((seat) => (
            <span key={seat.key} className="inline-flex">{portrait(seat)}</span>
          ))}
        </span>
        <span className="t-chip font-medium tabular-nums text-slate">+{seats.length}</span>
      </button>
      {open && (
        <div className="absolute right-0 top-full z-30 mt-2 w-popover-lg animate-drop rounded-panel border border-hairline bg-paper p-2 shadow-float">
          <ul className="flex flex-col" aria-label="Also at the table">
            {seats.map((seat) => {
              const info = row(seat);
              return (
                <li key={seat.key} className="flex items-center gap-3 rounded-tile px-2 py-2">
                  {portrait(seat)}
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="t-small font-medium text-ink">{info.name}</span>
                    {info.role && <span className="t-chip text-slate">{info.role}</span>}
                  </span>
                  {info.word && <span className={`shrink-0 t-chip font-medium ${info.cooled ? 'text-leak-ink' : 'text-slate'}`}>{info.word}</span>}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </li>
  );
}
