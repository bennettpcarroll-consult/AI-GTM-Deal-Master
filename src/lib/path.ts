import type { Curriculum } from './curriculum/load';
import { TIERS, type GlyphId, type Tier } from './curriculum/ids';
import type { ArcPillar } from './curriculum/schema';
import { arcPillar } from './deal-room';
import { pathDrillSkillIds } from './skills';
import { SIGNAL_IDS } from './curriculum/ids';
import { provenSignals } from './forecast';
import { testedSignals } from './meeting-result';
import { drillHeld, drillKey, drillsHeld, tierUnlocked, type AppState, type Trajectory } from './store';

/**
 * The learner's path. Each pillar runs: the big idea for
 * authored arcs, three drills, then a one-screen recap that moves the learner straight on.
 * There is no end-of-pillar replay. The course ends with one bigger final review.
 */
export type NodeState = 'done' | 'current' | 'open' | 'locked';

export interface PathNode {
  key: string;
  href: string;
  title: string;
  kind: PathNodeKind;
  state: NodeState;
  /** The topic icon. Drills show what they teach; other steps show what they are. */
  glyph: GlyphId;
  /** The meeting stands but was not won: its proof is still open. */
  soft?: boolean;
}

/**
 * One deal (Round 12, T3; Benney 2026-12-14: "not some artificial four stage plan"): meetings are numbered across the
 * whole deal, 1 to 12, never restarting at a pillar. Pillars stay the curriculum's unit underneath (unlocks, recaps).
 */
export { DEAL_MEETINGS } from './constants';
export const dealMeeting = (tier: number, drillIndex: number) => (tier - 1) * 3 + drillIndex + 1;

export type PathNodeKind = 'lesson' | 'concept' | 'drill' | 'recap' | 'review';

/** Icons for the steps that are not drills. Drills get a topic icon from `drillGlyph`. */
export const KIND_GLYPHS: Record<Exclude<PathNodeKind, 'drill'>, GlyphId> = {
  lesson: 'newspaper',
  concept: 'lightbulb',
  recap: 'flag',
  review: 'graduation-cap'
};

/**
 * A drill's topic icon, from metadata only: the authored scene's glyph, then the rubric drill's,
 * then the glyph of the first skill the drill plays on this path. Every skill has one, so a new
 * drill or arc always gets a fitting icon without UI work.
 */
export function drillGlyph(curriculum: Curriculum, trajectory: Pick<Trajectory, 'clusterId' | 'verticalId' | 'seatId'>, tier: Tier, drillIndex: number): GlyphId {
  const scene = arcPillar(curriculum, trajectory.clusterId, trajectory.verticalId, tier, trajectory.seatId)?.drills[drillIndex];
  if (scene?.glyph) return scene.glyph;
  const drill = curriculum.rubrics[tier].drills[drillIndex];
  if (!scene && drill?.glyph) return drill.glyph;
  const lead = pathDrillSkillIds(curriculum, trajectory, tier, drillIndex)[0];
  return curriculum.skills.find((skill) => skill.id === lead)?.glyph ?? 'target';
}

/** Course progress: steps done out of all steps, and which pillar the learner is in. */
export function courseProgress(pillars: PillarPath[]): { done: number; total: number; pillar: number } {
  const nodes = pillars.flatMap((pillar) => pillar.nodes);
  const active = pillars.find((pillar) => pillar.nodes.some((node) => node.state === 'current')) ?? pillars[pillars.length - 1];
  return { done: nodes.filter((node) => node.state === 'done').length, total: nodes.length, pillar: active?.tier ?? 1 };
}

export interface PillarPath {
  tier: Tier;
  pillar: ArcPillar | null;
  nodes: PathNode[];
}

/** The pass mark for the final review, as a share of questions right. */
export const FINAL_REVIEW_PASS = 0.75;

export function pathFor(curriculum: Curriculum, state: AppState, trajectory: Trajectory): PillarPath[] {
  const pillars = TIERS.map((tier) => {
    const rubric = curriculum.rubrics[tier];
    const pillar = arcPillar(curriculum, trajectory.clusterId, trajectory.verticalId, tier, trajectory.seatId);
    const unlocked = tierUnlocked(trajectory, tier, state.reviewer);
    const drills: PathNode[] = rubric.drills.map((drill, index) => ({
      key: drill.id,
      href: `/room/${tier}/drill-${index + 1}`,
      title: pillar?.drills[index]?.title ?? drill.title,
      kind: 'drill',
      glyph: drillGlyph(curriculum, trajectory, tier, index),
      state: !unlocked ? 'locked' : drillHeld(trajectory, tier, drill.id) ? 'done' : 'open',
      ...(drillHeld(trajectory, tier, drill.id) && !trajectory.drills[drillKey(tier, drill.id)]?.passed ? { soft: true } : {})
    }));
    const allDrills = drillsHeld(trajectory, tier) === rubric.drills.length;
    const complete = trajectory.boss[String(tier)]?.passed === true;
    const recap: PathNode = {
      key: 'recap',
      href: `/recap/${tier}`,
      title: 'Deal review',
      kind: 'recap',
      glyph: KIND_GLYPHS.recap,
      state: !unlocked ? 'locked' : complete ? 'done' : allDrills ? 'open' : 'locked'
    };
    // Concept cards remain accessible as reference (/concept/[tier]), never a blocking gate before Meeting 1 (Wave 2, A11).
    const review: PathNode[] =
      tier === 4
        ? [{ key: 'review', href: '/review', title: 'Final review', kind: 'review', glyph: KIND_GLYPHS.review, state: trajectory.finalReview?.passed ? 'done' : complete || state.reviewer ? 'open' : 'locked' }]
        : [];
    return { tier, pillar, nodes: [...drills, recap, ...review] };
  });
  // One step is up next: the first open step after the furthest step done, so
  // an earlier step left behind never pulls the learner back. Steps after it stay locked until they
  // are reached, so the order is taught, not implied. Reviewer mode keeps everything open.
  const nodes = pillars.flatMap((pillar) => pillar.nodes);
  // A deal that ended has no next step: what was played stays open to read, the rest is shut.
  if (trajectory.ending) {
    for (const node of nodes) if (node.state === 'open') node.state = 'locked';
    return pillars;
  }
  // Nobody signs on open proof: at the end of the deal, the last soft meeting that left a signal open comes back
  // before the final review.
  const gap = trajectory.finalReview?.passed || trajectory.boss['4']?.passed !== true ? undefined : openMeeting(trajectory, pillars);
  if (gap) {
    gap.state = 'open';
    for (const node of nodes) if (node.kind === 'review' && !state.reviewer) node.state = 'locked';
  }
  const lastDone = nodes.map((node) => node.state).lastIndexOf('done');
  const candidates = nodes.filter((node) => node.state === 'open');
  const current = gap ?? candidates.find((node) => nodes.indexOf(node) > lastDone) ?? candidates[0];
  if (current) {
    current.state = 'current';
    if (!state.reviewer) {
      for (const node of nodes.slice(nodes.indexOf(current) + 1)) if (node.state === 'open') node.state = 'locked';
    }
  }
  return pillars;
}

/** The latest soft meeting that came for a signal nobody has proven since. */
function openMeeting(trajectory: Trajectory, pillars: PillarPath[]): PathNode | undefined {
  const proven = provenSignals(trajectory);
  const open = SIGNAL_IDS.filter((signal) => !proven.has(signal));
  if (open.length === 0) return undefined;
  return pillars
    .flatMap(({ tier, nodes }) => nodes.filter((node) => node.soft).map((node) => ({ tier, node })))
    .filter(({ tier, node }) => {
      const run = trajectory.sessions.filter((session) => session.mode === 'drill' && session.tier === tier && session.drillId === node.key).at(-1);
      const tested = run ? testedSignals(run) : new Set();
      return open.some((signal) => tested.has(signal));
    })
    .at(-1)?.node;
}

/** The step the learner plays next: the one current node, if the course is not finished. */
export function nextStep(pillars: PillarPath[]): PathNode | undefined {
  return pillars.flatMap(({ nodes }) => nodes).find((node) => node.state === 'current');
}

/** Where to send the learner next: the current step's screen, or the path when the course is done. */
export function nextHref(curriculum: Curriculum, state: AppState): string {
  const trajectory = state.trajectories.find((candidate) => candidate.id === state.activeTrajectoryId);
  if (!trajectory) return '/start';
  return nextStep(pathFor(curriculum, state, trajectory))?.href ?? '/path';
}

/**
 * Reads a /room/[tier]/[mode] segment. Drills play in the room. The old "boss" route no longer
 * plays anything: it sends the learner to the pillar recap, so a saved link or an open tab
 * can never replay the drills as a boss fight.
 */
export function roomRoute(tier: number, mode: string): { kind: 'drill'; drillIndex: number } | { kind: 'redirect'; href: string } | null {
  if (!(TIERS as readonly number[]).includes(tier)) return null;
  const drill = /^drill-([1-3])$/.exec(mode);
  if (drill) return { kind: 'drill', drillIndex: Number(drill[1]) - 1 };
  if (mode === 'boss') return { kind: 'redirect', href: `/recap/${tier}` };
  return null;
}

/**
 * The progress beat (Benney, 2026-11-30: "an instant dopamine hit" between the work and the sense
 * of progression). Every finished step returns to the path with the step it finished, and the path
 * plays it: that node fills green, the course bar moves, and the next step lights up as up next.
 */
export function beatHref(finishedHref: string): string {
  return `/path?done=${encodeURIComponent(finishedHref)}`;
}

export interface ProgressBeat {
  /** The step just finished, now done. */
  node: PathNode;
  tier: Tier;
  /** Steps done in that pillar before and after the beat, for the course bar. */
  before: number;
  after: number;
  /** The step that lights up next, if the course is not finished. */
  next?: PathNode;
}

/** Reads a beat for the path, or null when the step is unknown or not actually done (a stale or hand-typed link). */
export function progressBeat(pillars: PillarPath[], finishedHref: string | null): ProgressBeat | null {
  if (!finishedHref) return null;
  for (const { tier, nodes } of pillars) {
    const node = nodes.find((candidate) => candidate.href === finishedHref);
    if (!node) continue;
    if (node.state !== 'done') return null;
    const after = nodes.filter((candidate) => candidate.state === 'done').length;
    return { node, tier, before: after - 1, after, next: nextStep(pillars) };
  }
  return null;
}
