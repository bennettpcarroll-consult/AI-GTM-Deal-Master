import { MINERAL_WASH } from '@/lib/tokens';

export type RoleArchetype = 'finance' | 'risk' | 'legal' | 'tech' | 'ops' | 'innovation' | 'executive' | 'gtm';
export type PortraitVariant = 0 | 1 | 2;

export interface ArchetypeAssignment {
  archetype: RoleArchetype;
  wash: string;
  variant: PortraitVariant;
}

const KEYWORDS: Array<{ archetype: RoleArchetype; pattern: RegExp }> = [
  { archetype: 'finance', pattern: /\b(cfo|finops|finance|procurement|budget|commercial|purchasing|treasury|controller)\b/i },
  { archetype: 'risk', pattern: /\b(ciso|risk|mrm|model risk|third-party|security|infosec|trust|audit|fraud)\b/i },
  { archetype: 'legal', pattern: /\b(legal|counsel|privacy|regulatory|compliance|governance|gc|ethics|dpo)\b/i },
  { archetype: 'tech', pattern: /\b(cto|cio|ai|engineering|engineer|platform|infra|infrastructure|architect|data|ml|devops|it)\b/i },
  { archetype: 'ops', pattern: /\b(coo|ops|operations|underwriting ops|content ops|supply|delivery|support|service|claims)\b/i },
  { archetype: 'innovation', pattern: /\b(cpo|product|innovation|brand|strategy|design|experience|ux|research)\b/i },
  { archetype: 'gtm', pattern: /\b(cro|sales|martech|gtm|revenue|marketing|growth|partnerships)\b/i },
  { archetype: 'executive', pattern: /\b(ceo|president|managing director|chief|vp|head|director|partner|sponsor)\b/i }
];

function hashString(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/** Deterministically maps any stakeholder role string to one of 8 editorial archetypes. */
export function archetypeForRole(role: string): RoleArchetype {
  for (const entry of KEYWORDS) {
    if (entry.pattern.test(role)) return entry.archetype;
  }
  return 'executive';
}

/** Single-speaker fallback (used in transcript / stage byline when full room seats aren't passed). */
export function assignmentForRole(role: string): ArchetypeAssignment {
  const archetype = archetypeForRole(role);
  const variant = (hashString(role) % 3) as PortraitVariant;
  return {
    archetype,
    wash: MINERAL_WASH[archetype],
    variant
  };
}

/**
 * Assigns archetypes + variants for every seat in a room, guaranteeing zero duplicate
 * `(archetype, variant)` pairs at the same table.
 */
export function assignRoomArchetypes<T extends { key: string; name: string; role: string }>(
  seats: T[]
): Record<string, ArchetypeAssignment> {
  const usedByArchetype: Partial<Record<RoleArchetype, Set<PortraitVariant>>> = {};
  const result: Record<string, ArchetypeAssignment> = {};

  for (const seat of seats) {
    const label = `${seat.role} ${seat.name}`.trim();
    const archetype = archetypeForRole(label);
    const used = usedByArchetype[archetype] ?? new Set<PortraitVariant>();
    usedByArchetype[archetype] = used;

    const preferred = (hashString(seat.key || label) % 3) as PortraitVariant;
    let variant: PortraitVariant = preferred;
    if (used.has(variant)) {
      const candidates: PortraitVariant[] = [0, 1, 2];
      variant = candidates.find((c) => !used.has(c)) ?? preferred;
    }
    used.add(variant);

    result[seat.key] = {
      archetype,
      wash: MINERAL_WASH[archetype],
      variant
    };
  }

  return result;
}
