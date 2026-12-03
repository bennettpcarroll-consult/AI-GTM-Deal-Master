import type { Curriculum } from '@/lib/curriculum/load';
import { forecastFor } from '@/lib/forecast';
import type { Trajectory } from '@/lib/store';

export interface WonTerritory {
  pathId: string;
  label: string;
  signalsVerified: number;
  signalsTotal: number;
}

export interface CareerStanding {
  wonCount: number;
  totalSignals: number;
  bookSkillCount: number;
  rankTitle: string;
  nextMilestoneCopy: string;
  rankStep: 0 | 1 | 2 | 3 | 4;
}

export function selectWonTerritories(
  curriculum: Curriculum,
  trajectories: Trajectory[]
): WonTerritory[] {
  const won: WonTerritory[] = [];
  for (const t of trajectories) {
    const f = forecastFor(curriculum, t);
    if (f.stage === 3 || t.finalReview?.passed) {
      const cluster = curriculum.clusters[t.clusterId]?.display_name ?? t.clusterId;
      const vertical = curriculum.verticals[t.verticalId]?.display_name ?? t.verticalId;
      won.push({
        pathId: t.id,
        label: `${cluster} × ${vertical}`,
        signalsVerified: f.verified,
        signalsTotal: Math.max(f.slots, 1)
      });
    }
  }
  return won;
}

export function selectCareerStanding(
  curriculum: Curriculum,
  trajectories: Trajectory[]
): CareerStanding {
  const won = selectWonTerritories(curriculum, trajectories);
  let totalSignals = 0;
  const provenSkills = new Set<string>();

  for (const t of trajectories) {
    totalSignals += forecastFor(curriculum, t).verified;
    for (const [drillKey, d] of Object.entries(t.drills ?? {})) {
      if (d?.passed) provenSkills.add(drillKey);
    }
  }

  const bookSkillCount = provenSkills.size;
  let rankStep: 0 | 1 | 2 | 3 | 4 = 0;
  let rankTitle = 'First Deal Qualifying';
  let nextMilestoneCopy = 'Prove 1st skill to unlock Discovery Builder';

  if (bookSkillCount >= 22 || won.length >= 1) {
    rankStep = 4;
    rankTitle = won.length >= 3 ? "President's Club · Deal Master" : 'Deal Master';
    nextMilestoneCopy = won.length >= 3 ? 'Peak standing achieved' : `${Math.max(0, 3 - won.length)} more Closed Won for President's Club`;
  } else if (bookSkillCount >= 16) {
    rankStep = 3;
    rankTitle = 'Enterprise Closer';
    nextMilestoneCopy = `${22 - bookSkillCount} more skills to reach Deal Master`;
  } else if (bookSkillCount >= 8) {
    rankStep = 2;
    rankTitle = 'Deal Strategist';
    nextMilestoneCopy = `${16 - bookSkillCount} more skills to reach Enterprise Closer`;
  } else if (bookSkillCount >= 1) {
    rankStep = 1;
    rankTitle = 'Discovery Builder';
    nextMilestoneCopy = `${8 - bookSkillCount} more skills to reach Deal Strategist`;
  }

  return {
    wonCount: won.length,
    totalSignals,
    bookSkillCount,
    rankTitle,
    nextMilestoneCopy,
    rankStep
  };
}
