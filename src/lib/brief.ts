import { latestProofs, loadCompetition, playerById, rivalsFor, seatById, type Competition, type CompetitionFact, type Player } from './competition';
import type { Curriculum } from './curriculum/load';
import type { FieldSignal } from './field-signals';
import type { Trajectory } from './store';

/**
 * The company brief (Benney, 2026-11-30: "the value should be immediately clear and reinforced with gamified
 * reassurance"; a future learner preparing to interview at the company). One page the learner keeps: the
 * company's pitch, how it wins, a counter for each rival, real proof and the questions that expose rivals.
 * The pitch is open from day one; each finished pillar unlocks one more section, and the final review
 * marks the brief complete. Nothing here is new copy: it is the cited Competition registry, earned in order.
 */
export type BriefSectionId = 'pitch' | 'win' | 'rivals' | 'proof' | 'questions';

export interface BriefSection {
  id: BriefSectionId;
  title: string;
  /** The pillar whose recap unlocks it. 0: open from the start. */
  unlockTier: 0 | 1 | 2 | 3 | 4;
  unlocked: boolean;
}

export const BRIEF_SECTIONS: { id: BriefSectionId; title: string; unlockTier: BriefSection['unlockTier'] }[] = [
  { id: 'pitch', title: 'Your pitch', unlockTier: 0 },
  { id: 'win', title: 'Where you win', unlockTier: 1 },
  { id: 'rivals', title: 'Your counters', unlockTier: 2 },
  { id: 'proof', title: 'Your proof', unlockTier: 3 },
  { id: 'questions', title: 'Questions that expose rivals', unlockTier: 4 }
];

export interface CompanyBrief {
  seat: Player;
  sections: BriefSection[];
  unlocked: number;
  complete: boolean;
  /** The rival this path's deal is played against: first among the counters. */
  rival?: Player;
  rivals: { rival: Player; counter: string }[];
  facts: CompetitionFact[];
  proof: FieldSignal[];
}

/** The brief for a path with a company, or null for a path made before the company pick. */
export function briefFor(curriculum: Curriculum, trajectory: Trajectory, competition: Competition = loadCompetition(), reviewer = false): CompanyBrief | null {
  const seat = seatById(competition, trajectory.clusterId, trajectory.seatId);
  if (!seat) return null;
  const rivalId = curriculum.seatDeals[`${trajectory.clusterId}__${trajectory.verticalId}__${seat.id}`]?.rival ?? seat.rival;
  const rival = playerById(competition, trajectory.clusterId, rivalId);
  const rivals = rivalsFor(competition, trajectory.clusterId, seat).sort((a, b) => Number(b.rival.id === rivalId) - Number(a.rival.id === rivalId));
  const sections = BRIEF_SECTIONS.map((section) => ({ ...section, unlocked: briefSectionOpen(trajectory, section.id, reviewer) }));
  return {
    seat,
    sections,
    unlocked: sections.filter((section) => section.unlocked).length,
    complete: trajectory.finalReview?.passed === true,
    ...(rival ? { rival } : {}),
    rivals,
    facts: seat.facts,
    proof: latestProofs(trajectory.clusterId, seat, trajectory.verticalId, 3)
  };
}

/**
 * Whether a brief section is earned on this path. Competition reads the same rule, so it never shows a counter or a
 * question before the brief unlocks it (QA 2026-11-30, A-059, B-011). A path without a company has no brief to earn.
 */
export function briefSectionOpen(trajectory: Trajectory | undefined, id: BriefSectionId, reviewer = false): boolean {
  if (!trajectory?.seatId || reviewer) return true;
  const section = BRIEF_SECTIONS.find((candidate) => candidate.id === id)!;
  return section.unlockTier === 0 || trajectory.boss[String(section.unlockTier)]?.passed === true;
}

/** The pillar that unlocks a section, for a locked row's label. */
export function unlockTierOf(id: BriefSectionId): number {
  return BRIEF_SECTIONS.find((section) => section.id === id)!.unlockTier;
}

/** The section a finished pillar just unlocked, for the recap's "Brief +1" line. */
export function sectionUnlockedBy(tier: number): (typeof BRIEF_SECTIONS)[number] | undefined {
  return BRIEF_SECTIONS.find((section) => section.unlockTier === tier);
}
