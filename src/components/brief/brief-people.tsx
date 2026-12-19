import { RolePortrait } from '@/components/reveal/role-portrait';
import { VetoBadge } from '@/components/veto-badge';
import type { BriefPerson } from '@/lib/brief';
import { briefFaces, type Face } from '@/lib/brief-faces';

export { briefFaces, type Face };

/** One person: face, name, full role (never truncated), the veto badge, and for a generated deal what they are measured on. */
export function PersonRow({ person, face, detail = false }: { person: BriefPerson; face?: Face; detail?: boolean }) {
  // A generated committee is seated by role, so the face's first name is the person's name.
  const name = person.name === person.role ? (face?.firstName ?? person.role) : person.name;
  return (
    <li className="flex items-start gap-3">
      {face && <RolePortrait assignment={face} size="md" />}
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="flex flex-wrap items-center gap-2 t-small font-medium text-ink">
          {name}
          {person.veto && <VetoBadge />}
        </span>
        <span className="text-small font-medium text-slate">{person.role}</span>
        {detail && person.kpis && person.kpis.length > 0 && <span className="text-small font-medium text-charcoal">Measured on {person.kpis.join(', ').toLowerCase()}</span>}
        {detail && person.fear && <span className="text-small font-medium italic text-charcoal">“{person.fear}”</span>}
      </span>
    </li>
  );
}
