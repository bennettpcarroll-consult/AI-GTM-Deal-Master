import type { Curriculum } from './curriculum/load';
import type { SignalId, Tier } from './curriculum/schema';
import type { Mood } from './deal-room';
import type { SessionRecord } from './store';

/**
 * Non-linear Deal Debt & Delayed Consequence engine (Sprint A).
 *
 * Pure TypeScript adapter sitting on top of existing trajectories and sessions—zero root
 * curriculum rewrite. Weak or trap misses in Pillars 01–03 plant structured commercial debt
 * that persists across pillars and detonates in Pillars 03–04 unless resolved by verified
 * buyer proof or a clean pass on the governing skill.
 */

export type DifficultyMode = 'standard' | 'hostile_board';

export type DealDebtCategory =
  | 'roi_unproven'
  | 'security_gap'
  | 'single_threaded'
  | 'margin_leak'
  | 'incumbent_fud';

export interface DealDebt {
  id: string;
  originTier: Tier;
  originBeatId: string;
  category: DealDebtCategory;
  label: string;
  /** Simulated ACV compression fraction if left unresolved (e.g. 0.08 = 8%). */
  acvPenaltyPct: number;
  detonatesAtTier: 3 | 4;
  detonated: boolean;
  resolved: boolean;
}

export interface WarRoomPing {
  id: string;
  tier: Tier;
  fromRole: string;
  channel: string;
  body: string;
  severity: 'info' | 'warning' | 'critical';
  linkedDebtId: string;
}

interface DebtRule {
  label: string;
  acvPenaltyPct: number;
  detonatesAtTier: 3 | 4;
  gatekeeperRole: string;
  channel: string;
  /** Signal whose verbatim verification resolves this debt. */
  resolvesOnSignal?: SignalId;
  /** Internal committee leak shown when the debt plants or detonates. */
  pingBody: string;
  detonationBody: string;
}

const DEBT_RULES: Record<DealDebtCategory, DebtRule> = {
  roi_unproven: {
    label: 'Unproven business case',
    acvPenaltyPct: 0.1,
    detonatesAtTier: 3,
    gatekeeperRole: 'CFO',
    channel: '#deal-desk-review',
    resolvesOnSignal: 'metrics',
    pingBody: 'Finance noted the ROI baseline is still directional. Expect a commit haircut unless hard metrics land.',
    detonationBody: 'CFO paused Year-1 sign-off: without a verified baseline metric, Finance is modelling a 10% floor cut.'
  },
  security_gap: {
    label: 'Security & paper gap',
    acvPenaltyPct: 0.08,
    detonatesAtTier: 4,
    gatekeeperRole: 'CISO',
    channel: '#infosec-review',
    resolvesOnSignal: 'paper_process',
    pingBody: 'InfoSec flagged unverified retention and indemnity terms. Legal redlines will stack in Pillar 04.',
    detonationBody: 'CISO escalated a hold on production clearance until zero-retention and paper-process boundaries are locked.'
  },
  single_threaded: {
    label: 'Single-threaded committee',
    acvPenaltyPct: 0.08,
    detonatesAtTier: 3,
    gatekeeperRole: 'Economic Buyer',
    channel: '#ai-steering',
    resolvesOnSignal: 'economic_buyer',
    pingBody: 'Buying committee lacks verified executive alignment. A late veto can still stall the ramp.',
    detonationBody: 'Steering committee challenged sponsor authority: the economic buyer still has no direct sign-off path.'
  },
  margin_leak: {
    label: 'Unbounded ramp & margin risk',
    acvPenaltyPct: 0.12,
    detonatesAtTier: 4,
    gatekeeperRole: 'VP Finance',
    channel: '#procurement-desk',
    resolvesOnSignal: 'decision_process',
    pingBody: 'Commercial structure left shelfware and overage exposure open. Procurement will squeeze unit rates.',
    detonationBody: 'Procurement cited unbounded usage risk and requested a steep unit-rate concession before signature.'
  },
  incumbent_fud: {
    label: 'Unanswered rival FUD',
    acvPenaltyPct: 0.07,
    detonatesAtTier: 3,
    gatekeeperRole: 'Architecture Lead',
    channel: '#platform-eval',
    resolvesOnSignal: 'competition',
    pingBody: 'Rival narrative went unchallenged. Architecture is comparing your scope against a bundled incumbent.',
    detonationBody: 'Architecture circulated an incumbent comparison memo questioning why a separate vendor is needed.'
  }
};

/** Maps a MEDDPICC signal or curriculum skill id to its commercial Deal Debt category. */
export function debtCategoryFor(curriculum: Curriculum, skillId: string | null, signal?: SignalId | null): DealDebtCategory {
  const skill = skillId ? curriculum.skills.find((candidate) => candidate.id === skillId) : undefined;
  const resolvedSignal = signal ?? skill?.signal ?? null;

  if (resolvedSignal === 'metrics' || resolvedSignal === 'identify_pain') return 'roi_unproven';
  if (resolvedSignal === 'paper_process' || resolvedSignal === 'decision_criteria') return 'security_gap';
  if (resolvedSignal === 'economic_buyer' || resolvedSignal === 'champion') return 'single_threaded';
  if (resolvedSignal === 'competition') return 'incumbent_fud';
  if (resolvedSignal === 'decision_process') return 'margin_leak';

  const family = skillId
    ? curriculum.families.find((candidate) => candidate.skills.some((s) => s.id === skillId))?.id
    : undefined;
  if (family === 'consumption') return 'margin_leak';
  if (family === 'executive') return 'single_threaded';
  return 'roi_unproven';
}

/**
 * Deterministic fold over saved sessions on a trajectory to derive all planted, resolved,
 * and detonated Deal Debts. Pure function: zero side effects, works on v1 saves with no migration.
 */
export function deriveDealDebts(
  curriculum: Curriculum,
  sessions: SessionRecord[],
  activeTier: Tier = 1
): DealDebt[] {
  const byCategory = new Map<DealDebtCategory, DealDebt>();
  const verifiedSignals = new Set<SignalId>();

  for (const session of sessions) {
    // 1. Collect verified buyer proof (strictly 4-bar bindings backed by a buyer turn id).
    for (const [sig, binding] of Object.entries(session.bindings) as [SignalId, SessionRecord['bindings'][SignalId]][]) {
      if (binding.bars === 4 && binding.transcript_turn_id) {
        verifiedSignals.add(sig);
      }
    }

    // 2. Plant debts from misses or missedSkills recorded in this session.
    const missEntries: { beatId: string; skillId: string }[] =
      session.misses && session.misses.length > 0
        ? session.misses.map((m) => ({ beatId: m.beatId, skillId: m.skillId }))
        : (session.missedSkills ?? []).map((skillId) => ({
            beatId: `${session.tier}:${session.drillId ?? session.mode}:${skillId}`,
            skillId
          }));

    for (const miss of missEntries) {
      const category = debtCategoryFor(curriculum, miss.skillId);
      const rule = DEBT_RULES[category];
      const existing = byCategory.get(category);
      // Keep earliest origin per category so the debt ledger stays crisp and uncluttered.
      if (!existing) {
        byCategory.set(category, {
          id: `debt:${category}:${session.tier}`,
          originTier: session.tier,
          originBeatId: miss.beatId,
          category,
          label: rule.label,
          acvPenaltyPct: rule.acvPenaltyPct,
          detonatesAtTier: rule.detonatesAtTier,
          detonated: false,
          resolved: false
        });
      }
    }
  }

  // 3. Evaluate resolutions & delayed detonations at `activeTier`.
  const result: DealDebt[] = [];
  for (const debt of byCategory.values()) {
    const rule = DEBT_RULES[debt.category];
    const resolved = Boolean(rule.resolvesOnSignal && verifiedSignals.has(rule.resolvesOnSignal));
    const detonated = !resolved && activeTier >= debt.detonatesAtTier;
    result.push({ ...debt, resolved, detonated });
  }

  return result;
}

/** Filters debts that have actively detonated at the given pillar tier. */
export function evaluateDetonations(debts: DealDebt[], activeTier: Tier): DealDebt[] {
  return debts.filter((debt) => !debt.resolved && activeTier >= debt.detonatesAtTier);
}

/**
 * Simulated ACV protection percentage (50..100).
 * Starts at 100%; unresolved debts apply their penalty (half weight before detonation,
 * full weight once detonated; 1.5x under `hostile_board`).
 */
export function acvProtectedPct(debts: DealDebt[], difficulty: DifficultyMode = 'standard'): number {
  const multiplier = difficulty === 'hostile_board' ? 1.5 : 1;
  let totalPenalty = 0;
  for (const debt of debts) {
    if (debt.resolved) continue;
    const weight = debt.detonated ? 1 : 0.5;
    totalPenalty += debt.acvPenaltyPct * weight * multiplier;
  }
  return Math.max(50, Math.min(100, Math.round((1 - totalPenalty) * 100)));
}

/**
 * Deterministic internal buyer-committee War Room Comms feed derived from active & detonated debts.
 * Uses generic committee roles only (never real named executives — G10).
 */
export function buildWarRoomFeed(debts: DealDebt[], activeTier: Tier): WarRoomPing[] {
  return debts
    .filter((debt) => !debt.resolved)
    .map((debt) => {
      const rule = DEBT_RULES[debt.category];
      const detonated = activeTier >= debt.detonatesAtTier;
      return {
        id: `ping:${debt.id}:${detonated ? 'det' : 'warn'}`,
        tier: detonated ? debt.detonatesAtTier : debt.originTier,
        fromRole: rule.gatekeeperRole,
        channel: rule.channel,
        body: detonated ? rule.detonationBody : rule.pingBody,
        severity: detonated ? 'critical' : 'warning',
        linkedDebtId: debt.id
      };
    });
}

/** Applies Hostile Board opening pressure (-15 starting trust, +10 risk alarm). */
export function hostileInitialMood(start: Mood, difficulty: DifficultyMode = 'standard'): Mood {
  if (difficulty !== 'hostile_board') return { ...start };
  return {
    trust: Math.max(25, start.trust - 15),
    risk: Math.min(80, start.risk + 10),
    urgency: start.urgency
  };
}
