import type { Move } from './deal-room';
import type { CastSeat } from './role-archetypes';

/**
 * The people a move names, by name or by role, as seat keys in this room. A move that names nobody has no target: a guess
 * would tell the player something the line does not say.
 */
export function targetStakeholdersForMove(
  move: Pick<Move, 'text'>,
  seats: Pick<CastSeat, 'key' | 'name' | 'role'>[]
): string[] {
  if (seats.length === 0) return [];
  const lower = move.text.toLowerCase();
  const matched: string[] = [];

  for (const seat of seats) {
    const firstName = seat.name.split(' ')[0]?.toLowerCase() ?? '';
    const roleWords = (seat.role || seat.name)
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length >= 4 && !['head', 'chief', 'officer', 'vice', 'president', 'director', 'group', 'lead'].includes(w));

    const nameHit = firstName.length >= 3 && new RegExp(`\\b${firstName}\\b`, 'i').test(lower);
    const roleHit = roleWords.some((w) => new RegExp(`\\b${w}\\b`, 'i').test(lower));
    if (nameHit || roleHit) {
      matched.push(seat.key);
    }
  }

  return matched.slice(0, 2);
}
