import { seatMatchesSpeaker } from './role-archetypes';

type Seat = { key: string; name: string; role: string };

/** Beside the speaker, the people last heard from. Everyone else waits in the stack. */
export const IN_PLAY = 2;

/**
 * Who matters right now (Benney, 2026-12-06: eight seats overflowed the header). The speaker gets the one lit card
 * with name and role; the people last heard from sit beside it as faces; everyone else folds into one stack that
 * opens to the full table. A committee of any size fits one row at every width.
 */
export function focusSeats<T extends Seat>(seats: T[], active: string | undefined, spoken: string[]): { lit: T | null; inPlay: T[]; rest: T[] } {
  const lit = (active && seats.find((seat) => seatMatchesSpeaker(seat, active))) || null;
  const lastHeard = (seat: T) => {
    for (let index = spoken.length - 1; index >= 0; index -= 1) if (seatMatchesSpeaker(seat, spoken[index])) return index;
    return -1;
  };
  const others = seats.filter((seat) => seat !== lit);
  const heard = others.filter((seat) => lastHeard(seat) >= 0).sort((a, b) => lastHeard(b) - lastHeard(a));
  // Before anyone speaks (the briefing), the first faces of the committee stand in for who is in play.
  const room = lit ? IN_PLAY : IN_PLAY + 1;
  const inPlay = (heard.length > 0 ? heard : others).slice(0, room);
  // A table this small never needs a stack.
  if (seats.length <= room + 2) return { lit, inPlay: others, rest: [] };
  return { lit, inPlay, rest: others.filter((seat) => !inPlay.includes(seat)) };
}
