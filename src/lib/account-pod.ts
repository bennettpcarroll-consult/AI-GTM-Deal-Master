import { PORTRAIT_MANIFEST, type CastMember } from '@/data/cast/cast-registry';
import type { Tier } from './curriculum/schema';
import { assignRoomArchetypes, type ArchetypeAssignment, type CastSeat } from './role-archetypes';
import { MINERAL_WASH } from './tokens';

/**
 * Account Pod (`SellerTeam`) System Model & Deterministic Collision-Free Allocator.
 *
 * Symmetrical to the customer Buying Committee: every deal path deterministically binds
 * 3 persistent internal teammates (`se`, `rvp`, `deal_desk`) from unused `PORTRAIT_MANIFEST`
 * entries so there are zero portrait or first-name collisions with the path's buyers across
 * all 4 pillars. Zero edits to root curriculum JSON files.
 */

export type PodRole = 'se' | 'rvp' | 'deal_desk';
export type PodPresence = 'on_call' | 'listening' | 'on_standby';

export interface PodMember {
  id: string;
  role: PodRole;
  displayName: string;
  shortName: string;
  title: string;
  roleTag: 'SE' | 'RVP' | 'Legal';
  portraitId: string;
  src: string;
  assignment: ArchetypeAssignment;
  presence: PodPresence;
  statusChip: string;
  preCallNote?: string;
}

export interface AccountPod {
  pathId: string;
  members: Record<PodRole, PodMember>;
  ordered: [PodMember, PodMember, PodMember];
  activeCount: number;
}

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function firstWord(name: string): string {
  return name.trim().split(/[ ,]/)[0]?.toLowerCase() ?? '';
}

function toArchetypeAssignment(member: CastMember, role: PodRole): ArchetypeAssignment {
  const avatarIndex = Number(member.id.replace('cast-', '')) || 49;
  const archetype = role === 'se' ? 'tech' : role === 'rvp' ? 'executive' : 'legal';
  return {
    archetype,
    wash: MINERAL_WASH[archetype],
    variant: 0,
    avatarIndex,
    src: member.src
  };
}

/**
 * Preferred canonical `PORTRAIT_MANIFEST` IDs per pod role (checked first for consistency
 * across paths; if the path's Buying Committee already claims that portrait or first name,
 * the allocator deterministically selects the next unused matching member from the manifest).
 */
const PREFERRED_IDS: Record<PodRole, readonly string[]> = {
  se: ['cast-49', 'cast-19', 'cast-81', 'cast-55', 'cast-13'],
  rvp: ['cast-16', 'cast-54', 'cast-30', 'cast-42', 'cast-36'],
  deal_desk: ['cast-39', 'cast-51', 'cast-33', 'cast-21', 'cast-63']
};

const ROLE_META: Record<
  PodRole,
  {
    title: string;
    roleTag: 'SE' | 'RVP' | 'Legal';
    archetypeFilter: CastMember['roleArchetypes'][number][];
  }
> = {
  se: {
    title: 'Principal SE',
    roleTag: 'SE',
    archetypeFilter: ['technical_champion', 'ops_owner']
  },
  rvp: {
    title: 'RVP, Enterprise',
    roleTag: 'RVP',
    archetypeFilter: ['economic_buyer', 'ops_owner']
  },
  deal_desk: {
    title: 'Deal Desk & Legal',
    roleTag: 'Legal',
    archetypeFilter: ['finops_procurement', 'security_risk_veto']
  }
};

function pickUnusedMember(
  role: PodRole,
  accountSeed: string,
  blockedIds: Set<string>,
  blockedFirstNames: Set<string>
): CastMember {
  const isAvailable = (m: CastMember) =>
    !blockedIds.has(m.id) && !blockedFirstNames.has(m.firstName.toLowerCase());

  // 1. Prefer canonical role portraits when completely collision-free on this path.
  for (const id of PREFERRED_IDS[role]) {
    const candidate = PORTRAIT_MANIFEST.find((m) => m.id === id);
    if (candidate && isAvailable(candidate)) return candidate;
  }

  // 2. Deterministic fallback matching role archetypes.
  const matched = PORTRAIT_MANIFEST.filter(
    (m) => isAvailable(m) && m.roleArchetypes.some((a) => ROLE_META[role].archetypeFilter.includes(a))
  );
  if (matched.length > 0) {
    return matched[hashSeed(`${accountSeed}::pod::${role}`) % matched.length]!;
  }

  // 3. Final fallback across any unused portrait in the manifest.
  const remaining = PORTRAIT_MANIFEST.filter(isAvailable);
  return remaining[hashSeed(`${accountSeed}::pod::fallback::${role}`) % remaining.length] ?? PORTRAIT_MANIFEST[0]!;
}

/**
 * Deterministically binds a 3-person internal Account Pod (`se`, `rvp`, `deal_desk`) for a path,
 * strictly avoiding any portrait ID or first name already claimed by the customer Buying Committee.
 */
export function allocateAccountPod({
  accountSeed,
  buyerSeats,
  otherTables = [],
  arcCast,
  tier,
  preCallNote
}: {
  accountSeed: string;
  buyerSeats: CastSeat[];
  /** The deal's other meetings, so a teammate never changes face because of who sits in one of them (deal-team.ts). */
  otherTables?: CastSeat[][];
  arcCast?: Array<{ id: string; name: string; role: string }>;
  tier: Tier;
  preCallNote?: string;
}): AccountPod {
  const blockedIds = new Set<string>();
  const blockedFirstNames = new Set<string>();

  // Block every portrait and first name drawn for the Buying Committee, table by table: each meeting draws its own.
  const tables = [buyerSeats, ...otherTables];
  for (const buyer of tables.flatMap((seats) => Object.values(assignRoomArchetypes(seats, accountSeed)))) {
    if (buyer.src) {
      const match = buyer.src.match(/(cast-\d+)/);
      if (match?.[1]) blockedIds.add(match[1]);
    }
    if (buyer.firstName) blockedFirstNames.add(buyer.firstName.toLowerCase());
  }

  // Also block every buyer name across all 4 pillars of an authored arc so pod identities stay stable.
  for (const member of arcCast ?? []) {
    const fw = firstWord(member.name);
    if (fw) {
      blockedFirstNames.add(fw);
      const manifestMatch = PORTRAIT_MANIFEST.find((p) => p.firstName.toLowerCase() === fw);
      if (manifestMatch) blockedIds.add(manifestMatch.id);
    }
  }
  for (const seat of tables.flat()) {
    const fw = firstWord(seat.name);
    if (fw) blockedFirstNames.add(fw);
  }

  const roles: PodRole[] = ['se', 'rvp', 'deal_desk'];
  const members = {} as Record<PodRole, PodMember>;

  for (const role of roles) {
    const chosen = pickUnusedMember(role, accountSeed, blockedIds, blockedFirstNames);
    blockedIds.add(chosen.id);
    blockedFirstNames.add(chosen.firstName.toLowerCase());

    const presence: PodPresence =
      role === 'se'
        ? 'on_call'
        : role === 'rvp'
          ? tier >= 2
            ? 'on_call'
            : 'listening'
          : tier >= 3
            ? 'on_call'
            : 'on_standby';

    const statusChip =
      role === 'se'
        ? 'Ready to prep'
        : role === 'rvp'
          ? 'Reviewing floor'
          : tier >= 3
            ? 'Redlines active'
            : 'On standby';

    members[role] = {
      id: `pod-${role}-${chosen.id}`,
      role,
      displayName: `${chosen.firstName} ${chosen.lastName}`,
      shortName: chosen.firstName,
      title: ROLE_META[role].title,
      roleTag: ROLE_META[role].roleTag,
      portraitId: chosen.id,
      src: chosen.src,
      assignment: toArchetypeAssignment(chosen, role),
      presence,
      statusChip,
      ...(role === 'se' && preCallNote ? { preCallNote } : {})
    };
  }

  const ordered: [PodMember, PodMember, PodMember] = [members.se, members.rvp, members.deal_desk];
  const activeCount = ordered.filter((m) => m.presence !== 'on_standby').length;

  return {
    pathId: accountSeed,
    members,
    ordered,
    activeCount
  };
}
