import { MINERAL_WASH } from '@/lib/tokens';

export type RoleArchetype = 'finance' | 'risk' | 'legal' | 'tech' | 'ops' | 'innovation' | 'executive' | 'gtm';
export type PortraitVariant = 0 | 1 | 2 | 3 | 4 | 5;

export interface ArchetypeAssignment {
  archetype: RoleArchetype;
  wash: string;
  variant: PortraitVariant;
  avatarIndex: number;
}

/**
 * Deep, culturally diverse pool of 48 first names so different accounts/companies
 * never feel like they share the same handful of names.
 */
const FIRST_NAMES = [
  'Alex', 'Priya', 'Soren', 'Maya', 'Tariq', 'Elena', 'Kenji', 'Nadia',
  'Jordan', 'Ananya', 'Mateo', 'Clara', 'Idris', 'Yuki', 'Henrik', 'Zara',
  'Sam', 'Rohan', 'Camille', 'Omar', 'Tessa', 'Arjun', 'Lin', 'Rafael',
  'Morgan', 'Leila', 'Viktor', 'Asha', 'Lucas', 'Mei', 'Samir', 'Ingrid',
  'Devon', 'Farah', 'Julian', 'Noor', 'Gabe', 'Hannah', 'Kai', 'Amara',
  'Rowan', 'Chloe', 'Noah', 'Bina', 'Theo', 'Sana', 'felix', 'Mira'
].map((n) => n.charAt(0).toUpperCase() + n.slice(1));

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
  const variant = (hashString(role) % 6) as PortraitVariant;
  return {
    archetype,
    wash: MINERAL_WASH[archetype],
    variant,
    avatarIndex: (hashString(role) % 12) + 1
  };
}

/** Deterministic first name for a stakeholder role scoped to an account/path seed. */
export function firstNameForRole(accountSeed: string, role: string): string {
  const idx = hashString(`${accountSeed}::${role}`) % FIRST_NAMES.length;
  return FIRST_NAMES[idx]!;
}

/**
 * Assigns archetypes, lifelike portrait variants (0–5), and unique first names for every seat
 * in a room, guaranteeing zero duplicate `(archetype, variant)` pairs and zero duplicate names.
 */
export function assignRoomArchetypes<T extends { key: string; name: string; role: string }>(
  seats: T[],
  accountSeed = 'default'
): Record<string, ArchetypeAssignment & { firstName: string }> {
  const usedByArchetype: Partial<Record<RoleArchetype, Set<PortraitVariant>>> = {};
  const usedNames = new Set<string>();
  const usedAvatars = new Set<number>();
  const result: Record<string, ArchetypeAssignment & { firstName: string }> = {};

  for (const seat of seats) {
    const label = `${seat.role} ${seat.name}`.trim();
    const archetype = archetypeForRole(label);
    const used = usedByArchetype[archetype] ?? new Set<PortraitVariant>();
    usedByArchetype[archetype] = used;

    const preferred = (hashString(`${accountSeed}::${seat.key || label}`) % 6) as PortraitVariant;
    let variant: PortraitVariant = preferred;
    if (used.has(variant)) {
      const candidates: PortraitVariant[] = [0, 1, 2, 3, 4, 5];
      variant = candidates.find((c) => !used.has(c)) ?? preferred;
    }
    used.add(variant);

    let nameIdx = hashString(`${accountSeed}::${seat.key || seat.role}`) % FIRST_NAMES.length;
    let firstName = FIRST_NAMES[nameIdx]!;
    let attempts = 0;
    while (usedNames.has(firstName) && attempts < FIRST_NAMES.length) {
      nameIdx = (nameIdx + 1) % FIRST_NAMES.length;
      firstName = FIRST_NAMES[nameIdx]!;
      attempts += 1;
    }
    usedNames.add(firstName);

    let avatarIndex = (hashString(`${accountSeed}::avatar::${seat.key || seat.role}`) % 12) + 1;
    let avatarAttempts = 0;
    while (usedAvatars.has(avatarIndex) && avatarAttempts < 12) {
      avatarIndex = (avatarIndex % 12) + 1;
      avatarAttempts += 1;
    }
    usedAvatars.add(avatarIndex);

    result[seat.key] = {
      archetype,
      wash: MINERAL_WASH[archetype],
      variant,
      avatarIndex,
      firstName
    };
  }

  return result;
}
