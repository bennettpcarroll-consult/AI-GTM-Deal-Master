import { dayKey } from './engagement';
import { arcFor, type Curriculum } from './curriculum/load';
import { TIERS, type Tier } from './curriculum/ids';
import type { Rubric, Scenario, Skill } from './curriculum/schema';
import type { SkillProbe } from './simulator';
import { drillKey, type AppState, type Trajectory } from './store';

/** Mastery levels shown as the 4-bar indicator. */
export type Mastery = 1 | 2 | 3 | 4;
export const MASTERY_LABELS: Record<Mastery, string> = {
  1: 'Not started',
  2: 'Practiced',
  3: 'Proven',
  4: 'Certified'
};

/** Skills a drill builds: its MEDDPICC targets plus the skills it practices. */
export function drillSkillIds(curriculum: Curriculum, rubric: Rubric, drillIndex: number): string[] {
  const drill = rubric.drills[drillIndex];
  if (!drill) return [];
  const fromSignals = drill.target_signals
    .map((signal) => curriculum.skills.find((skill) => skill.signal === signal)?.id)
    .filter((id): id is string => Boolean(id));
  return [...new Set([...fromSignals, ...drill.practices_skills])];
}

/** Every skill a pillar teaches. Its boss fight tests all of them. */
export function tierSkillIds(curriculum: Curriculum, rubric: Rubric): string[] {
  return [...new Set(rubric.drills.flatMap((_, index) => drillSkillIds(curriculum, rubric, index)))];
}

/** The cluster and vertical a learner sells into. Enough to find an authored arc. */
export type SkillPath = Pick<Trajectory, 'clusterId' | 'verticalId' | 'seatId'>;

/**
 * Skills a drill builds on this path. An authored arc teaches the skills its scenes play, so a
 * debrief or recap never credits a skill the learner did not practise. Generated rooms follow the rubric.
 */
export function pathDrillSkillIds(curriculum: Curriculum, path: SkillPath | undefined, tier: Tier, drillIndex: number): string[] {
  const arcDrill = path ? arcFor(curriculum, path.clusterId, path.verticalId, path.seatId)?.pillars.find((pillar) => pillar.tier === tier)?.drills[drillIndex] : undefined;
  if (arcDrill) return [...new Set(arcDrill.beats.map((beat) => beat.skill))];
  return drillSkillIds(curriculum, curriculum.rubrics[tier], drillIndex);
}

/** Every skill a pillar teaches on this path. */
export function pathTierSkillIds(curriculum: Curriculum, path: SkillPath | undefined, tier: Tier): string[] {
  return [...new Set(curriculum.rubrics[tier].drills.flatMap((_, index) => pathDrillSkillIds(curriculum, path, tier, index)))];
}

/** Where a skill is taught: the pillar and drill numbers, on the learner's path when one is given. */
export function whereTaught(curriculum: Curriculum, skillId: string, path?: SkillPath): { tier: Tier; drillIndex: number }[] {
  const out: { tier: Tier; drillIndex: number }[] = [];
  for (const tier of TIERS) {
    curriculum.rubrics[tier].drills.forEach((_, drillIndex) => {
      if (pathDrillSkillIds(curriculum, path, tier, drillIndex).includes(skillId)) out.push({ tier, drillIndex });
    });
  }
  return out;
}

/**
 * Mastery for one skill in one trajectory.
 * Certified: proven, then answered right again in daily reps on a later day (QA round 5, LU-11: spaced retrieval proves
 *   learning; one good meeting does not. "Certified 17" after one run read as inflated, A-435).
 * Proven: a drill that builds it was passed with the skill's own beat answered right first time (QA 2026-11-30, B-009).
 *   A pass with that beat missed proves the other skills, not this one.
 * Practiced: attempted in a drill or boss fight, answered correctly in the diagnostic, or done as a rep.
 */
export function skillMastery(curriculum: Curriculum, state: AppState, trajectory: Trajectory | undefined, skillId: string): Mastery {
  const places = whereTaught(curriculum, skillId, trajectory);
  if (trajectory) {
    // The first day this skill was proven: a drill pass with the skill's own beat answered right first time.
    const provenDays = places.flatMap(({ tier, drillIndex }) => {
      const drillId = curriculum.rubrics[tier].drills[drillIndex]?.id ?? '';
      if (!trajectory.drills[drillKey(tier, drillId)]?.passed) return [];
      const passes = trajectory.sessions.filter((session) => session.mode === 'drill' && session.tier === tier && session.drillId === drillId && session.passed);
      // A pass recorded without its session (an old save) keeps the credit it had, dated to the path's start.
      if (passes.length === 0) return [dayKey(new Date(trajectory.createdAt))];
      return passes.filter((session) => !(session.missedSkills ?? []).includes(skillId)).map((session) => dayKey(new Date(session.createdAt)));
    });
    if (provenDays.length > 0) {
      const recalled = state.engagement?.recalls?.[skillId];
      return recalled && recalled > [...provenDays].sort()[0]! ? 4 : 3;
    }
    const attempted = trajectory.sessions.some((session) => {
      if (session.mode === 'boss') return pathTierSkillIds(curriculum, trajectory, session.tier).includes(skillId);
      // A meeting that ended before this skill's beat did not practise it (R2/A-208). Older saves keep their credit.
      if (session.playedSkills) return session.playedSkills.includes(skillId);
      const index = curriculum.rubrics[session.tier].drills.findIndex((drill) => drill.id === session.drillId);
      return pathDrillSkillIds(curriculum, trajectory, session.tier, index).includes(skillId);
    });
    if (attempted) return 2;
  }
  if (state.diagnostic?.answers[skillId]) return 2;
  if (state.engagement?.repSkills.includes(skillId)) return 2;
  return 1;
}

export function masteryMap(curriculum: Curriculum, state: AppState, trajectory: Trajectory | undefined): Record<string, Mastery> {
  return Object.fromEntries(curriculum.skills.map((skill) => [skill.id, skillMastery(curriculum, state, trajectory, skill.id)]));
}

export function familyOf(curriculum: Curriculum, skillId: string): string {
  return curriculum.families.find((family) => family.skills.some((skill) => skill.id === skillId))?.id ?? '';
}

export type RepKind = 'elite' | 'weak' | 'trap';

export interface RepQuestion {
  skill: Skill;
  prompt: string;
  options: string[];
  answer: number;
  /** The move behind each option, so a miss can cost the buyer's trust. */
  kinds: RepKind[];
  /** Who says the prompt. Curveballs come from a named executive. */
  speaker?: string;
}

/** Buyer trust lost by a weak or trap reply in a rep. A trap costs more: it is a red flag, not a missed chance. */
export const REP_TRUST_COST: Record<RepKind, number> = { elite: 0, weak: 10, trap: 25 };

function order3(seed: string, id: string): number[] {
  return [0, 1, 2].sort((a, b) => hash(`${seed}:${id}:${a}`) - hash(`${seed}:${id}:${b}`));
}

/** Small deterministic hash so the same seed always shuffles the same way. */
function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** One quick rep: the buyer's line and three replies, only one of them strong. */
export function buildRep(skill: Skill, seed: string): RepQuestion {
  const replies = [skill.talk_track.strong, skill.talk_track.weak, skill.rep.off_move];
  const order = order3(seed, skill.id);
  const kinds: RepKind[] = ['elite', 'weak', 'trap'];
  return {
    skill,
    prompt: skill.rep.buyer_line,
    options: order.map((index) => replies[index] as string),
    answer: order.indexOf(0),
    kinds: order.map((index) => kinds[index]!)
  };
}

/**
 * One executive curveball: a situation no drill plays, so reps never repeat a deal-room line.
 * The copy is written to hold on every path, so no vertical's facts leak into another.
 */
export function buildCurveball(skill: Skill, seed: string): RepQuestion {
  const { speaker, line, elite, weak, trap } = skill.curveball;
  const replies = [elite, weak, trap];
  const kinds: RepKind[] = ['elite', 'weak', 'trap'];
  const order = order3(seed, skill.id);
  return {
    skill,
    speaker,
    prompt: line,
    options: order.map((index) => replies[index]!),
    answer: order.indexOf(0),
    kinds: order.map((index) => kinds[index]!)
  };
}

export function diagnosticQuestions(curriculum: Curriculum): RepQuestion[] {
  return curriculum.diagnostic.items.map((item) => {
    const skill = curriculum.skills.find((candidate) => candidate.id === item.skill_id);
    if (!skill) throw new Error(`Unknown diagnostic skill ${item.skill_id}`);
    return buildRep(skill, 'diagnostic');
  });
}

/** Today's reps: executive curveballs on the weakest skills first, rotated by day so the set changes daily. */
export function dailyReps(curriculum: Curriculum, mastery: Record<string, Mastery>, day: string, count = 5): RepQuestion[] {
  const ranked = [...curriculum.skills].sort((a, b) => {
    const byMastery = (mastery[a.id] ?? 1) - (mastery[b.id] ?? 1);
    return byMastery !== 0 ? byMastery : hash(`${day}:${a.id}`) - hash(`${day}:${b.id}`);
  });
  return ranked.slice(0, count).map((skill) => buildCurveball(skill, day));
}

/** Family score for the diagnostic result: correct answers out of the family's items. */
export function diagnosticByFamily(curriculum: Curriculum, answers: Record<string, boolean>): { familyId: string; label: string; correct: number; total: number }[] {
  return curriculum.families.map((family) => {
    const items = curriculum.diagnostic.items.filter((item) => family.skills.some((skill) => skill.id === item.skill_id));
    return {
      familyId: family.id,
      label: family.display_name,
      correct: items.filter((item) => answers[item.skill_id]).length,
      total: items.length
    };
  });
}

/** Points earned in a session: one per verified signal or consumption skill, all backed by buyer turns. */
export function proofCount(session: { bindings: Record<string, { bars: number }>; skillEvidence?: Record<string, { level: string }> }): number {
  const signals = Object.values(session.bindings).filter((binding) => binding.bars === 4).length;
  const skills = Object.values(session.skillEvidence ?? {}).filter((item) => item.level === 'verbatim').length;
  return signals + skills;
}


/** Consumption probes for the buyer simulator, with the buyer's lines taken from the scenario. */
export function buildSkillProbes(curriculum: Curriculum, scenario: Scenario): SkillProbe[] {
  return curriculum.skills.flatMap((skill) => {
    if (!skill.probes || !skill.scenario_reveal) return [];
    return [{ skill: skill.id, probes: skill.probes, reveal: scenario.consumption_profile.reveals[skill.scenario_reveal] }];
  });
}
