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

/** The people a screen is about, by face: name, role and one fact each. Two to a row on a phone, one row on a desktop. */
export function FaceStrip({ people, label }: { people: FaceItem[]; label: string }) {
  if (people.length === 0) return null;
  return (
    <ul data-face-strip="" aria-label={label} className="grid grid-cols-2 gap-x-4 gap-y-4 sm:flex sm:flex-wrap sm:gap-x-8">
      {people.map((person) => (
        <li key={person.key} data-face={person.key} className="flex min-w-0 items-start gap-3">
          {person.face && <RolePortrait assignment={person.face} size="lg" posture={person.posture ?? 'open'} />}
          <span className="flex min-w-0 flex-col">
            <span className="t-small font-medium text-ink">{person.name}</span>
            {person.role !== person.name && <span className="text-small text-slate">{person.role}</span>}
            {person.note && <span className={`text-small font-medium ${TONE[person.tone ?? 'slate']}`}>{person.note}</span>}
          </span>
        </li>
      ))}
    </ul>
  );
}
