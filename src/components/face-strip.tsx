import { RolePortrait } from './reveal/role-portrait';
import type { ArchetypeAssignment } from '@/lib/role-archetypes';

export interface FaceItem {
  key: string;
  name: string;
  role: string;
  face: ArchetypeAssignment | null;
  /** One short fact about them, in the tone it lands in. */
  note?: string;
  tone?: 'profit' | 'caution' | 'leak' | 'slate';
  posture?: 'open' | 'leaning_in' | 'guarded';
}

const TONE = { profit: 'text-profit-ink', caution: 'text-caution-ink', leak: 'text-leak-ink', slate: 'text-slate' } as const;

/**
 * The people a screen is about, by face: name, role and one fact each. Always on a grid, so names line up down the page
 * and no row ends on a person left over: two and two for four, threes otherwise, and one
 * to a line on a phone, where a job title needs the width (Benney, 2026-12-26).
 */
export function FaceStrip({ people, label, compact = false }: { people: FaceItem[]; label: string; /** Face over name on a phone, several to a row, for a screen that has more to say. */ compact?: boolean }) {
  if (people.length === 0) return null;
  return (
    <ul data-face-strip="" aria-label={label} className={`grid gap-x-4 gap-y-5 ${compact ? `${people.length === 4 ? 'grid-cols-2' : 'grid-cols-3'} lg:grid-cols-5` : people.length === 2 || people.length === 4 ? 'sm:grid-cols-2' : 'sm:grid-cols-3'}`}>
      {people.map((person) => (
        <li key={person.key} data-face={person.key} className={`flex min-w-0 items-start gap-3 ${compact ? 'max-sm:flex-col max-sm:gap-1' : ''}`}>
          {person.face && <RolePortrait assignment={person.face} size="lg" posture={person.posture ?? 'open'} />}
          <span className="flex min-w-0 flex-col">
            <span className="t-small font-medium text-ink">{person.name}</span>
            {person.role !== person.name && <span className={`text-small text-slate ${compact ? 'max-sm:hidden' : ''}`}>{person.role}</span>}
            {person.note && <span className={`text-small font-medium ${TONE[person.tone ?? 'slate']}`}>{person.note}</span>}
          </span>
        </li>
      ))}
    </ul>
  );
}
