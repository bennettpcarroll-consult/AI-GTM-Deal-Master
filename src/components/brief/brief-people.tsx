import { RolePortrait } from '@/components/reveal/role-portrait';
import { VetoBadge } from '@/components/veto-badge';
import type { BriefPerson } from '@/lib/brief';
import { loadCurriculum } from '@/lib/curriculum/load';
import { briefFaces, type Face } from '@/lib/brief-faces';

export { briefFaces, type Face };

/** One person: face, name, full role (never truncated), the veto badge, and who they listen to, answer to or can block. */
export function PersonRow({ person, face, detail = false, nameOf }: { person: BriefPerson; face?: Face; detail?: boolean; nameOf?: (role: string) => string }) {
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
        {person.link && nameOf && (
          <span data-influence={person.link.kind} className="text-small font-medium text-charcoal">
            {loadCurriculum().room.influence[person.link.kind].replace('{name}', nameOf(person.link.to))}. {person.link.why}
          </span>
        )}
        {detail && person.fear && <span className="text-small font-medium italic text-charcoal">“{person.fear}”</span>}
      </span>
    </li>
  );
}
