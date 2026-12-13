import type { Curriculum } from './curriculum/load';
import type { Tier } from './curriculum/schema';
import { acvProtectedPct, deriveDealDebts, type DifficultyMode } from './deal-debt';
import type { Pick } from './deal-room';
import { forecastFor } from './forecast';
import { masteryMap } from './skills';
import type { AppState, SessionRecord, Trajectory } from './store';

/**
 * Post-Deal Forensics, 6-Axis Commercial Diagnostic, Ghost Run Snapshots,
 * and Proof-of-Work Dossier Verification Digest (Sprint A).
 */

export type MoveGrade = 'brilliant' | 'strong' | 'inaccuracy' | 'blunder';

export const MOVE_GRADE_META: Record<MoveGrade, { symbol: string; label: string }> = {
  brilliant: { symbol: '!!', label: 'Brilliant' },
  strong: { symbol: '!', label: 'Strong' },
  inaccuracy: { symbol: '?!', label: 'Inaccuracy' },
  blunder: { symbol: '??', label: 'Blunder' }
};

export type SkillAxis =
  | 'discovery_depth'
  | 'multi_threading'
  | 'economic_quantification'
  | 'security_legal'
  | 'consumption_architecture'
  | 'competitive_displacement';

export const SKILL_AXIS_LABELS: Record<SkillAxis, string> = {
  discovery_depth: 'Discovery Depth',
  multi_threading: 'Multi-Threading',
  economic_quantification: 'Economic Quantification',
  security_legal: 'Security & Legal',
  consumption_architecture: 'Consumption Architecture',
  competitive_displacement: 'Competitive Displacement'
};

export const ALL_SKILL_AXES: readonly SkillAxis[] = [
  'discovery_depth',
  'multi_threading',
  'economic_quantification',
  'security_legal',
  'consumption_architecture',
  'competitive_displacement'
] as const;

export interface DealCurvePoint {
  index: number;
  sessionId: string;
  tier: Tier;
  label: string;
  score: number;
  passed: boolean;
  verifiedCount: number;
  acvProtectedPct: number;
  grade: MoveGrade;
  missedCount: number;
}

export interface SixAxisSummary {
  scores: Record<SkillAxis, number>;
  signatureStrength: SkillAxis;
  primaryLeak: SkillAxis;
}

export interface PersonalBestSnapshot {
  trajectoryId: string;
  recordedAt: string;
  bestAcvProtectedPct: number;
  bestVerifiedSignals: number;
  totalSlots: number;
  avgScore: number;
  curve: number[];
}

/** Classifies a single deal-room pick into Chess.com-style move grades. */
export function classifyPick(pick: Pick): MoveGrade {
  if (pick.kind === 'trap') return 'blunder';
  if (pick.kind === 'weak') return 'inaccuracy';
  // Elite on an interrupt, objection, or pin (converting partial proof into verbatim proof) is a brilliant move.
  if (pick.beatKind === 'interrupt' || pick.beatKind === 'objection' || pick.beatKind === 'pin') {
    return 'brilliant';
  }
  return 'strong';
}

/** Classifies an entire saved session into its dominant move grade for the deal curve. */
export function classifySession(session: SessionRecord): MoveGrade {
  if (!session.passed || session.autoFailIds.length > 0 || session.score < 60) return 'blunder';
  const misses = session.misses?.length ?? session.missedSkills?.length ?? 0;
  if (misses === 0 && session.score >= 95) return 'brilliant';
  if (misses <= 1 && session.score >= 80) return 'strong';
  return 'inaccuracy';
}

/**
 * Builds the chronological Deal Curve across a trajectory's completed sessions.
 * Plots verified proof accumulation and simulated ACV protection % step-by-step.
 */
export function buildDealCurve(
  curriculum: Curriculum,
  trajectory: Trajectory,
  difficulty: DifficultyMode = 'standard'
): DealCurvePoint[] {
  const points: DealCurvePoint[] = [];
  const cumulative: SessionRecord[] = [];
  const verifiedKeys = new Set<string>();

  for (let i = 0; i < trajectory.sessions.length; i += 1) {
    const session = trajectory.sessions[i]!;
    cumulative.push(session);
    for (const [sig, binding] of Object.entries(session.bindings)) {
      if (binding.bars === 4 && binding.transcript_turn_id) {
        verifiedKeys.add(`${session.tier}:${sig}`);
      }
    }
    const debts = deriveDealDebts(curriculum, cumulative, session.tier);
    const acvPct = acvProtectedPct(debts, difficulty);
    const missedCount = session.misses?.length ?? session.missedSkills?.length ?? 0;
    const drillLabel = session.drillId
      ? `P0${session.tier} · ${session.drillId.replace('_', ' ')}`
      : `P0${session.tier} · Review`;

    points.push({
      index: i + 1,
      sessionId: session.id,
      tier: session.tier,
      label: drillLabel,
      score: session.score,
      passed: session.passed,
      verifiedCount: verifiedKeys.size,
      acvProtectedPct: acvPct,
      grade: classifySession(session),
      missedCount
    });
  }

  return points;
}

/** Maps a curriculum skill id into one of the 6 commercial diagnostic axes. */
export function axisForSkill(curriculum: Curriculum, skillId: string): SkillAxis {
  const skill = curriculum.skills.find((candidate) => candidate.id === skillId);
  const signal = skill?.signal;
  if (signal === 'metrics' || signal === 'identify_pain') return 'economic_quantification';
  if (signal === 'economic_buyer' || signal === 'champion') return 'multi_threading';
  if (signal === 'paper_process' || signal === 'decision_criteria') return 'security_legal';
  if (signal === 'competition') return 'competitive_displacement';
  if (signal === 'decision_process') return 'discovery_depth';

  const familyId = curriculum.families.find((f) => f.skills.some((s) => s.id === skillId))?.id;
  if (familyId === 'consumption') return 'consumption_architecture';
  if (familyId === 'executive') return 'multi_threading';
  return 'discovery_depth';
}

/**
 * Computes the 6-Axis Commercial Diagnostic across all 24 curriculum skills for a trajectory
 * (or globally across all trajectories when `trajectory` is omitted).
 */
export function computeSixAxis(
  curriculum: Curriculum,
  state: AppState,
  trajectory?: Trajectory
): SixAxisSummary {
  const mastery = masteryMap(curriculum, state, trajectory);
  const buckets: Record<SkillAxis, number[]> = {
    discovery_depth: [],
    multi_threading: [],
    economic_quantification: [],
    security_legal: [],
    consumption_architecture: [],
    competitive_displacement: []
  };

  for (const skill of curriculum.skills) {
    const axis = axisForSkill(curriculum, skill.id);
    const level = mastery[skill.id] ?? 1;
    // Map Mastery 1..4 -> 0, 35, 75, 100
    const pct = level === 4 ? 100 : level === 3 ? 75 : level === 2 ? 35 : 0;
    buckets[axis].push(pct);
  }

  const scores = {} as Record<SkillAxis, number>;
  for (const axis of ALL_SKILL_AXES) {
    const vals = buckets[axis];
    scores[axis] = vals.length > 0 ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : 0;
  }

  let signatureStrength: SkillAxis = ALL_SKILL_AXES[0]!;
  let primaryLeak: SkillAxis = ALL_SKILL_AXES[0]!;
  for (const axis of ALL_SKILL_AXES) {
    if (scores[axis] > scores[signatureStrength]) signatureStrength = axis;
  }
  // The leak is the weakest axis you have played: an axis at 0 has no evidence yet, so it is not called a leak (Round 7, B-015).
  const played = ALL_SKILL_AXES.filter((axis) => scores[axis] > 0);
  const leakPool = played.length > 0 ? played : ALL_SKILL_AXES;
  primaryLeak = leakPool[0]!;
  for (const axis of leakPool) {
    if (scores[axis] < scores[primaryLeak]) primaryLeak = axis;
  }

  return { scores, signatureStrength, primaryLeak };
}

/** Captures a Personal Best Ghost Run snapshot from a trajectory before reset or after a run. */
export function snapshotPersonalBest(
  curriculum: Curriculum,
  trajectory: Trajectory,
  difficulty: DifficultyMode = 'standard',
  now: string = new Date().toISOString()
): PersonalBestSnapshot {
  const curve = buildDealCurve(curriculum, trajectory, difficulty);
  const forecast = forecastFor(curriculum, trajectory);
  const avgScore =
    trajectory.sessions.length > 0
      ? Math.round(trajectory.sessions.reduce((sum, s) => sum + s.score, 0) / trajectory.sessions.length)
      : 0;
  const bestAcv = curve.length > 0 ? curve[curve.length - 1]!.acvProtectedPct : 100;

  return {
    trajectoryId: trajectory.id,
    recordedAt: now,
    bestAcvProtectedPct: bestAcv,
    bestVerifiedSignals: forecast.verified,
    totalSlots: forecast.slots,
    avgScore,
    curve: curve.map((point) => point.acvProtectedPct)
  };
}

/** Deterministic local verification digest (FNV-1a 32-bit hex) for Proof-of-Work Dossiers. */
export function dossierDigest(state: AppState): string {
  const payload = JSON.stringify({
    v: state.version,
    paths: state.trajectories
      .map((t) => ({
        id: t.id,
        sessions: t.sessions.length,
        passedDrills: Object.values(t.drills).filter((d) => d.passed).length,
        finalReview: Boolean(t.finalReview?.passed)
      }))
      .sort((a, b) => a.id.localeCompare(b.id)),
    meddpicc: state.globalCompetencies.meddpicc
  });
  let h = 2166136261;
  for (let i = 0; i < payload.length; i += 1) {
    h ^= payload.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `DM-${(h >>> 0).toString(16).toUpperCase().padStart(8, '0')}`;
}
