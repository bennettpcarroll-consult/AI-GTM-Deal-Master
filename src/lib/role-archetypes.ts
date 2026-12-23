import { MINERAL_WASH } from '@/lib/tokens';
import { allocateDealRoomCast, PORTRAIT_MANIFEST as CANONICAL_PORTRAITS } from '@/data/cast/cast-registry';

export type RoleArchetype = 'finance' | 'risk' | 'legal' | 'tech' | 'ops' | 'innovation' | 'executive' | 'gtm';
export type PortraitVariant = 0 | 1 | 2 | 3 | 4 | 5;

export interface ArchetypeAssignment {
  archetype: RoleArchetype;
  wash: string;
  variant: PortraitVariant;
  avatarIndex: number;
  src?: string;
}

/**
 * Deep, culturally diverse pool of 48 first names so different accounts/companies
 * never feel like they share the same handful of names.
 */
export type GenderPresentation = 'feminine' | 'masculine' | 'neutral';

export const PORTRAIT_MANIFEST: Array<{ index: number; gender: 'feminine' | 'masculine' }> = [
  { index: 1, gender: 'feminine' },
  { index: 2, gender: 'masculine' },
  { index: 3, gender: 'feminine' },
  { index: 4, gender: 'masculine' },
  { index: 5, gender: 'feminine' },
  { index: 6, gender: 'masculine' },
  { index: 7, gender: 'feminine' },
  { index: 8, gender: 'masculine' },
  { index: 9, gender: 'feminine' },
  { index: 10, gender: 'masculine' },
  { index: 11, gender: 'feminine' },
  { index: 12, gender: 'masculine' }
];

const NAME_ENTRIES: Array<{ name: string; gender: GenderPresentation }> = [
  { name: 'Alex', gender: 'neutral' }, { name: 'Priya', gender: 'feminine' },
  { name: 'Soren', gender: 'masculine' }, { name: 'Maya', gender: 'feminine' },
  { name: 'Tariq', gender: 'masculine' }, { name: 'Elena', gender: 'feminine' },
  { name: 'Kenji', gender: 'masculine' }, { name: 'Nadia', gender: 'feminine' },
  { name: 'Jordan', gender: 'neutral' }, { name: 'Ananya', gender: 'feminine' },
  { name: 'Mateo', gender: 'masculine' }, { name: 'Clara', gender: 'feminine' },
  { name: 'Idris', gender: 'masculine' }, { name: 'Yuki', gender: 'neutral' },
  { name: 'Henrik', gender: 'masculine' }, { name: 'Zara', gender: 'feminine' },
  { name: 'Sam', gender: 'neutral' }, { name: 'Rohan', gender: 'masculine' },
  { name: 'Camille', gender: 'feminine' }, { name: 'Omar', gender: 'masculine' },
  { name: 'Tessa', gender: 'feminine' }, { name: 'Arjun', gender: 'masculine' },
  { name: 'Lin', gender: 'neutral' }, { name: 'Rafael', gender: 'masculine' },
  { name: 'Morgan', gender: 'neutral' }, { name: 'Leila', gender: 'feminine' },
  { name: 'Viktor', gender: 'masculine' }, { name: 'Asha', gender: 'feminine' },
  { name: 'Lucas', gender: 'masculine' }, { name: 'Mei', gender: 'feminine' },
  { name: 'Samir', gender: 'masculine' }, { name: 'Ingrid', gender: 'feminine' },
  { name: 'Devon', gender: 'neutral' }, { name: 'Farah', gender: 'feminine' },
  { name: 'Julian', gender: 'masculine' }, { name: 'Noor', gender: 'feminine' },
  { name: 'Gabe', gender: 'masculine' }, { name: 'Hannah', gender: 'feminine' },
  { name: 'Kai', gender: 'masculine' }, { name: 'Amara', gender: 'feminine' },
  { name: 'Rowan', gender: 'neutral' }, { name: 'Chloe', gender: 'feminine' },
  { name: 'Noah', gender: 'masculine' }, { name: 'Bina', gender: 'feminine' },
  { name: 'Theo', gender: 'masculine' }, { name: 'Sana', gender: 'feminine' },
  { name: 'Felix', gender: 'masculine' }, { name: 'Mira', gender: 'feminine' }
];

const FIRST_NAMES = NAME_ENTRIES.map((e) => e.name);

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

export function portraitForGender(seed: string, gender: GenderPresentation): number {
  const pool =
    gender === 'neutral'
      ? PORTRAIT_MANIFEST
      : PORTRAIT_MANIFEST.filter((p) => p.gender === gender);
  return pool[hashString(seed) % pool.length]!.index;
}

/** Single-speaker fallback (used in transcript / stage byline when full room seats aren't passed). */
export function assignmentForRole(role: string): ArchetypeAssignment {
  const archetype = archetypeForRole(role);
  const variant = (hashString(role) % 6) as PortraitVariant;
  const entry = NAME_ENTRIES[hashString(`default::${role}`) % NAME_ENTRIES.length]!;
  return {
    archetype,
    wash: MINERAL_WASH[archetype],
    variant,
    ...guestPortrait(role, entry.gender)
  };
}

/**
 * An unseated speaker (a cut-in, a dialled-in guest) draws from the one cast manifest, so no face comes from outside the
 * cast registry (UX teardown R1, reconciled T7: legacy indices cast-01..12 sat outside PORTRAIT_MANIFEST).
 */
function guestPortrait(role: string, gender: GenderPresentation): { avatarIndex: number; src: string } {
  const matching = CANONICAL_PORTRAITS.filter((portrait) => gender === 'neutral' || portrait.gender === gender);
  const pool = matching.length > 0 ? matching : CANONICAL_PORTRAITS;
  const member = pool[hashString(`avatar::${role}`) % pool.length]!;
  return { avatarIndex: Number(member.id.replace('cast-', '')), src: member.src };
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

  // Seats drawn beside the committee (someone who only speaks, such as a joiner) take faces after it, so the committee's
  // faces never change when they are seated (Round 11, A-013): the Deal page, the huddle and the room agree.
  const beside = (seat: T) => Number(Boolean((seat as { beside?: boolean }).beside));
  const orderedSeats = [...seats].sort((a, b) => beside(a) - beside(b) || (a.role || a.key).localeCompare(b.role || b.key));
  const firstWord = (name: string) => name.split(/[ ,]/)[0];
  // Portrait names an authored cast claims; drawn seats never take them first.
  const claimed = new Set(seats.map((seat) => firstWord(seat.name)).filter((name) => CANONICAL_PORTRAITS.some((portrait) => portrait.firstName === name)));
  for (const seat of orderedSeats) {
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

    // An authored arc names its people (Mistral ANZ, 2026-12-05): a buyer whose first name is a portrait's keeps that
    // portrait, so the face, the name on the table strip and the name other buyers use in their lines all agree.
    const named = CANONICAL_PORTRAITS.findIndex((portrait) => portrait.firstName === firstWord(seat.name) && !usedNames.has(portrait.firstName));
    let idx = named >= 0 ? named : hashString(`${accountSeed}::${seat.key || seat.role}`) % CANONICAL_PORTRAITS.length;
    let attempts = 0;
    while (
      ((named < 0 && claimed.has(CANONICAL_PORTRAITS[idx]!.firstName)) ||
        usedNames.has(CANONICAL_PORTRAITS[idx]!.firstName) ||
        usedAvatars.has(Number(CANONICAL_PORTRAITS[idx]!.id.replace('cast-', '')) || idx + 13)) &&
      attempts < CANONICAL_PORTRAITS.length
    ) {
      idx = (idx + 1) % CANONICAL_PORTRAITS.length;
      attempts += 1;
    }
    const chosen = CANONICAL_PORTRAITS[idx]!;
    usedNames.add(chosen.firstName);
    const avatarIndex = Number(chosen.id.replace('cast-', '')) || (idx + 13);
    usedAvatars.add(avatarIndex);

    result[seat.key] = {
      archetype,
      wash: MINERAL_WASH[archetype],
      variant,
      avatarIndex,
      src: chosen.src,
      firstName: chosen.firstName
    };
  }

  return result;
}

/** A seat at the table, as the room's table strip draws it. */
/** `away`: on the committee, not in this meeting. They keep their name and face and are not drawn (deal-room.ts, seated). */
export type CastSeat = { key: string; name: string; role: string; away?: boolean };

/** True when a transcript speaker ("Eleni, Head of …" or a bare role) sits in this seat. */
export function seatMatchesSpeaker(seat: CastSeat, speaker?: string | null): boolean {
  if (!speaker) return false;
  return (
    seat.key === speaker ||
    speaker === seat.role ||
    Boolean(seat.role && speaker.endsWith(`, ${seat.role}`)) ||
    Boolean(seat.name && speaker.startsWith(`${seat.name},`))
  );
}

/**
 * One cast per room (audit 2026-12-05, P0: the debrief named Henrik and Noor for buyers the room drew as Eleni
 * and Tariq). Every surface that names or draws a buyer (table strip, debrief, buyer proof) looks the speaker up
 * here, over the same seats and seed, so a person keeps one face and one name from setup to debrief.
 */
export function castLookup(seats: CastSeat[], accountSeed: string) {
  const assigned = assignRoomArchetypes(seats, accountSeed);
  return (speaker?: string | null): (ArchetypeAssignment & { firstName: string }) | undefined => {
    const seat = seats.find((candidate) => seatMatchesSpeaker(candidate, speaker));
    return seat ? assigned[seat.key] : undefined;
  };
}

export type VerticalCompletionStage = 'prewin' | 'complete';
export type TerritorySlotStatus = 'complete' | 'active' | 'locked';

export function resolveVerticalStage(
  verifiedSignals: number,
  totalSignals: number
): VerticalCompletionStage {
  return totalSignals > 0 && verifiedSignals >= totalSignals ? 'complete' : 'prewin';
}

export function resolveVerticalAwardPair(vertical: import('./tokens').AiVerticalSlug) {
  return {
    prewin: `/awards/vertical-${vertical}-prewin.webp`,
    complete: `/awards/vertical-${vertical}-complete.webp`
  } as const;
}

export function resolveVerticalAwardAsset(
  vertical: import('./tokens').AiVerticalSlug,
  verifiedSignals: number,
  totalSignals: number,
  isLocked = false
): string {
  if (isLocked) return '/awards/award-territory-locked.webp';
  const stage = resolveVerticalStage(verifiedSignals, totalSignals);
  return `/awards/vertical-${vertical}-${stage}.webp`;
}

export function resolvePresidentsClubAsset(closedWonCount: number): {
  src: string;
  stage: 'blueprint' | 'progress' | 'qualified';
  remaining: number;
} {
  if (closedWonCount >= 3) {
    return {
      src: '/awards/presidents-club-qualified.webp',
      stage: 'qualified',
      remaining: 0
    };
  }
  if (closedWonCount >= 1) {
    return {
      src: '/awards/presidents-club-stage-progress.webp',
      stage: 'progress',
      remaining: 3 - closedWonCount
    };
  }
  return {
    src: '/awards/presidents-club-stage-0.webp',
    stage: 'blueprint',
    remaining: 3
  };
}

export function resolvePresidentsClubLadder(wonCount: number, totalVerticals = 5) {
  const target = 3;
  const clamped = Math.min(wonCount, target);
  const remaining = Math.max(target - clamped, 0);
  const isFullMastery = wonCount >= totalVerticals;

  return {
    wonCount,
    target,
    filledSegments: clamped,
    qualified: wonCount >= target,
    isFullMastery,
    statusLine: isFullMastery
      ? 'Full-Stack AI Deal Master'
      : remaining === 0
        ? 'Qualified'
        : `${remaining} ${remaining === 1 ? 'win' : 'wins'} to qualify`
  } as const;
}
