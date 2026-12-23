'use client';

import { useState } from 'react';
import { loadCurriculum } from '@/lib/curriculum/load';
import type { Posture } from '@/lib/deal-room';
import { presencePosture } from '@/lib/presence';
import { castLookup, type ArchetypeAssignment } from '@/lib/role-archetypes';
import { RolePortrait } from './role-portrait';
import type { RoomState } from '@/lib/deal-room';

function initials(label: string): string {
  const parts = label.split(/[\s,]+/).filter((word) => word && !/^(of|the|and)$/i.test(word) && /[A-Za-z]/.test(word));
  const letter = (word: string) => word.match(/[A-Za-z]/)?.[0] ?? '';
  if (parts.length === 0) return '';
  if (parts.length === 1) return parts[0]!.replace(/[^A-Za-z]/g, '').slice(0, 2).toUpperCase();
  return `${letter(parts[0]!)}${letter(parts[parts.length - 1]!)}`.toUpperCase();
}

const RING: Record<Posture, string> = {
  leaning_in: 'ring-2 ring-slate',
  open: 'ring-2 ring-slate',
  guarded: 'ring-2 ring-leak',
  checking_out: 'ring-2 ring-leak',
  gone: 'ring-2 ring-leak'
};

function shiftFor(mood: Posture): string {
  if (mood === 'leaning_in') return '-translate-y-1';
  if (mood === 'guarded' || mood === 'checking_out' || mood === 'gone') return 'translate-y-1 opacity-65';
  return '';
}

import { SeatTag, type SeatTagInfo } from './seat-tag';

export function Presences({
  seats,
  active,
  youLit,
  youLeft = false,
  state,
  spoken,
  accountSeed,
  tags = {}
}: {
  seats: { key: string; name: string; role: string; away?: boolean }[];
  /** The account's cast seed, so the strip names people as the table does (UX-12: first names, not initials). */
  accountSeed?: string;
  active?: string;
  youLit: boolean;
  /** The scene after you leave: your seat is gone from the strip. */
  youLeft?: boolean;
  state: RoomState;
  spoken: string[];
  tags?: Record<string, SeatTagInfo>;
}) {
  const roomCopy = loadCurriculum().room;
  const words = roomCopy.posture;
  const newLabel = roomCopy.huddle.seat_new;
  const litKey = youLit ? null : active;
  const castOf = accountSeed ? castLookup(seats, accountSeed) : null;
  return (
    <ul className="seat-row max-w-full overflow-x-auto pb-1 pt-1 lg:hidden" aria-label="At the table">
      {seats.filter((seat) => !seat.away).map((seat) => {
        const hasSpoken = spoken.some((role) => role === seat.key || role === seat.role || (seat.role && role.endsWith(`, ${seat.role}`)) || (seat.name && role.startsWith(`${seat.name},`)));
        const mood = presencePosture(state, seat.key, hasSpoken);
        const lit = Boolean(!youLit && litKey && (seat.key === litKey || litKey === seat.role || (seat.role && litKey.endsWith(`, ${seat.role}`)) || (seat.name && litKey.startsWith(`${seat.name},`))));
        return (
          <li key={seat.key} className="flex shrink-0 flex-col items-center sm:min-w-0 sm:flex-1">
            <Presence
              name={seat.name}
              cast={castOf?.(seat.key)}
              firstName={castOf?.(seat.key)?.firstName}
              role={seat.role}
              mood={mood}
              word={words[mood]}
              lit={lit}
              tag={tags[seat.key]}
              newLabel={newLabel}
            />
          </li>
        );
      })}
      {!youLeft && (
        <li className="ml-auto flex shrink-0 flex-col items-center pr-1">
          <Presence name="You" role="" mood="open" word="" lit={youLit} you />
        </li>
      )}
    </ul>
  );
}

function Presence({
  name,
  cast,
  firstName,
  role,
  mood,
  word,
  lit,
  you = false,
  tag,
  newLabel = 'New'
}: {
  name: string;
  /** The seat's face (art direction 2026-12-13): people, not letters, on every width. */
  cast?: ArchetypeAssignment;
  firstName?: string;
  role: string;
  mood: Posture;
  word: string;
  lit: boolean;
  you?: boolean;
  tag?: SeatTagInfo;
  newLabel?: string;
}) {
  const [open, setOpen] = useState(false);
  const label = [firstName, name, role && role !== name ? role : ''].filter(Boolean).join(', ');
  return (
    <div className="flex w-full flex-col items-center text-center">
      <button
        type="button"
        data-no-skip
        className={`flex min-h-tap w-full flex-col items-center gap-1 border-b-2 pb-1 transition-transform duration-pop ease-settle ${shiftFor(you ? 'open' : mood)} ${lit ? 'border-ink' : 'border-transparent'}`}
        aria-pressed={lit}
        aria-label={word ? `${label}, ${word}` : label}
        onClick={() => setOpen((value) => !value)}
      >
        {cast && !you ? (
          <span className={`rounded-tile ${lit ? 'shadow-lit' : 'opacity-90'}`}>
            <RolePortrait assignment={cast} size="md" ringClass={lit ? 'ring-2 ring-ink' : mood === 'open' || mood === 'leaning_in' ? 'ring-1 ring-rule-strong' : RING[mood]} />
          </span>
        ) : (
          <span className={`grid h-10 w-10 place-items-center rounded-full text-small font-medium lg:h-presence lg:w-presence ${you ? 'ring-2 ring-slate' : RING[mood]} ${lit ? 'bg-ink text-white' : 'bg-deep text-ink'}`} aria-hidden="true">
            {you ? 'You' : firstName ? firstName.charAt(0) : initials(name)}
          </span>
        )}
        {/* The tag sits on the foot of the portrait, so a tagged seat adds no row to a phone's sticky header. */}
        {!you && tag && (
          <span className="relative -mt-3 inline-flex">
            <SeatTag tag={tag} newLabel={newLabel} />
          </span>
        )}
        {firstName && !you ? (
          <span className="text-small font-medium text-ink">{firstName}</span>
        ) : (
          word && <span className="text-small font-medium text-ink">{word}</span>
        )}
        {!you && <span className="hidden w-full sm:block">
          <span className={`block t-small font-medium ${lit ? 'text-ink' : 'text-slate'}`}>{name}</span>
          {role && role !== name ? <span className="block text-small font-medium text-slate">{role}</span> : null}
        </span>}
        {lit && <span className="floor-pointer" aria-hidden="true" />}
      </button>
      {open && (
        <span className="t-small text-ink sm:hidden">
          {name}
          {role && role !== name ? <span className="text-slate"> · {role}</span> : null}
          {word ? <span className="text-slate"> · {word}</span> : null}
        </span>
      )}
    </div>
  );
}
