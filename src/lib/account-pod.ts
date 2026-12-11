import { PORTRAIT_MANIFEST, type CastMember } from '@/data/cast/cast-registry';
import type { SignalId, Tier } from './curriculum/schema';
import { assignRoomArchetypes, type ArchetypeAssignment, type CastSeat } from './role-archetypes';
import type { SessionRecord } from './store';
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
export type PreCallFocusTag = 'economic_buyer' | 'model_risk' | 'consumption' | 'security';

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

export interface PreCallPlay {
  id: string;
  label: string;
  focusTag: PreCallFocusTag;
  openingBackchannelHint: string;
  preCallNote: string;
  /** Keywords matched against ProofChip labels to highlight the aligned chip on entry. */
  chipKeywords: string[];
}

export interface DelegationOption {
  id: string;
  title: string;
  effectSummary: string;
  assignedTo: PodRole;
  unlocksProofChip: {
    id: string;
    label: string;
    isTargetProof: true;
  };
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
  arcCast,
  tier,
  preCallNote
}: {
  accountSeed: string;
  buyerSeats: CastSeat[];
  arcCast?: Array<{ id: string; name: string; role: string }>;
  tier: Tier;
  preCallNote?: string;
}): AccountPod {
  const blockedIds = new Set<string>();
  const blockedFirstNames = new Set<string>();

  // Block every portrait and first name drawn for the active Buying Committee.
  const assignedBuyers = assignRoomArchetypes(buyerSeats, accountSeed);
  for (const buyer of Object.values(assignedBuyers)) {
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
  for (const seat of buyerSeats) {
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

/**
 * Derives 2 mutually exclusive Pre-Call Plays from the current drill's target signals and deal value.
 * Selecting a play customizes the SE's Pre-Call Alignment Note, opening `#call-backchannel` cue,
 * and Proof Chip focus inside the call.
 */
export function derivePreCallPlays({
  signals,
  dealValueLabel,
  tier,
  seName,
  rvpName
}: {
  signals: SignalId[];
  dealValueLabel: string;
  tier: Tier;
  seName: string;
  rvpName: string;
}): [PreCallPlay, PreCallPlay] {
  const cleanValue = dealValueLabel.replace(/^Sim\s*·\s*/i, '');
  const hasEconomic = signals.includes('economic_buyer') || signals.includes('metrics');
  const hasPaperOrComp = signals.includes('paper_process') || signals.includes('competition');

  const commercialPlay: PreCallPlay = hasEconomic
    ? {
        id: `play-commercial-t${tier}`,
        label: `Qualify signing cap & protect ${cleanValue}`,
        focusTag: 'economic_buyer',
        openingBackchannelHint: `Opening play locked: push for the exact signing threshold and protect ${cleanValue} before offering pilot concessions.`,
        preCallNote: `I've prepped the ROI & payback math. Push early on who signs above the cap — ${rvpName} is watching the floor with you.`,
        chipKeywords: ['CFO', 'payback', 'cap', 'baseline', 'ACV', 'P&L', 'budget']
      }
    : {
        id: `play-consumption-t${tier}`,
        label: `Anchor usage ramp & protect ${cleanValue}`,
        focusTag: 'consumption',
        openingBackchannelHint: `Opening play locked: tie production volume directly to measurable throughput so Finance approves the ${cleanValue} commitment.`,
        preCallNote: `Let's pin a hard workload baseline in the first two turns. Once they name the volume, ${rvpName} and I have the pricing frame ready.`,
        chipKeywords: ['baseline', 'volume', 'payback', 'throughput', 'cost', 'CFO', 'metric']
      };

  const technicalPlay: PreCallPlay = hasPaperOrComp
    ? {
        id: `play-security-t${tier}`,
        label: 'Lead with zero-retention & audit architecture',
        focusTag: 'security',
        openingBackchannelHint: `Opening play locked: neutralize InfoSec and incumbent FUD early with zero-data-retention and sovereign deployment proof.`,
        preCallNote: `I've staged the zero-retention and VPC deployment brief. Put compliance on the table early so Legal doesn't ambush us at close.`,
        chipKeywords: ['SOC2', 'VPC', 'retention', 'audit', 'InfoSec', 'security', 'self-hosted']
      }
    : {
        id: `play-model-risk-t${tier}`,
        label: 'Lead with production accuracy & Model Risk proof',
        focusTag: 'model_risk',
        openingBackchannelHint: `Opening play locked: ground evaluation criteria in audited production accuracy and frozen version governance, not demo polish.`,
        preCallNote: `${seName} here — I've staged the Model Risk and production accuracy brief. Anchor them on audit gates before they compare list prices.`,
        chipKeywords: ['accuracy', 'audit', 'benchmark', 'eval', 'latency', 'VPC', 'production']
      };

  return [commercialPlay, technicalPlay];
}

/**
 * Generates 2 side-by-side Delegation Options for the Internal Strategy Breakout Room
 * between Drill 1->2 and Drill 2->3. The chosen option persists per trajectory+drill and
 * unlocks a target Proof Chip inside the next drill's `ProofChipBar`.
 */
export function deriveDelegationOptions({
  nextSignals,
  dealValueLabel,
  tier,
  nextDrillNumber
}: {
  nextSignals: SignalId[];
  dealValueLabel: string;
  tier: Tier;
  nextDrillNumber: number;
}): [DelegationOption, DelegationOption] {
  const cleanValue = dealValueLabel.replace(/^Sim\s*·\s*/i, '');
  const hasSecurity = nextSignals.includes('paper_process') || nextSignals.includes('decision_criteria');

  const first: DelegationOption = hasSecurity
    ? {
        id: `del-vpc-t${tier}-d${nextDrillNumber}`,
        title: 'Self-Hosted Model Risk Brief',
        effectSummary: `Unlocks an “Audited VPC & zero-retention proof” chip in Drill ${nextDrillNumber}.`,
        assignedTo: 'se',
        unlocksProofChip: {
          id: `delegated-vpc-t${tier}-d${nextDrillNumber}`,
          label: 'Audited VPC & zero-retention proof',
          isTargetProof: true
        }
      }
    : {
        id: `del-eval-t${tier}-d${nextDrillNumber}`,
        title: 'Production Eval & Latency Dossier',
        effectSummary: `Unlocks a “Production accuracy & SLA proof” chip in Drill ${nextDrillNumber}.`,
        assignedTo: 'se',
        unlocksProofChip: {
          id: `delegated-eval-t${tier}-d${nextDrillNumber}`,
          label: 'Production accuracy & SLA proof',
          isTargetProof: true
        }
      };

  const second: DelegationOption = {
    id: `del-roi-t${tier}-d${nextDrillNumber}`,
    title: `${cleanValue} Payback & Cap Model`,
    effectSummary: `Unlocks a “${cleanValue} CFO payback sheet” chip in Drill ${nextDrillNumber}.`,
    assignedTo: 'se',
    unlocksProofChip: {
      id: `delegated-roi-t${tier}-d${nextDrillNumber}`,
      label: `${cleanValue} CFO payback sheet`,
      isTargetProof: true
    }
  };

  return [first, second];
}

/**
 * Computes internal Pod Alignment (`0..100`) from trajectory session discipline.
 * Clean passes and verified signals lift alignment; failed rooms and red flags compress it.
 */
export function computePodAlignment(sessions: SessionRecord[], bonus = 0): {
  score: number;
  label: 'High conviction' | 'Aligned' | 'Under scrutiny';
} {
  let score = 84 + bonus;
  for (const session of sessions) {
    if (session.passed && session.score >= 90) score += 4;
    else if (session.passed) score += 2;
    else score -= 6;
    if (session.autoFailIds.length > 0) score -= 5;
  }
  const clamped = Math.max(45, Math.min(100, Math.round(score)));
  const label =
    clamped >= 85 ? 'High conviction' : clamped >= 70 ? 'Aligned' : 'Under scrutiny';
  return { score: clamped, label };
}
