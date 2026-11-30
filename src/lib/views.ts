import { loadCurriculum, type Curriculum } from './curriculum/load';
import type { ClusterId, VerticalId } from './curriculum/schema';
import { loadCompetition, seatById } from './competition';
import { drillKey } from './store';

/** "OpenAI × Insurance" once the learner sells for a company; "Foundation Models × Insurance" for a path made before the pick. */
export function trajectoryLabel(trajectory: { clusterId: ClusterId; verticalId: VerticalId; seatId?: string }): string {
  const curriculum = loadCurriculum();
  const seat = seatById(loadCompetition(), trajectory.clusterId, trajectory.seatId);
  return `${seat?.name ?? curriculum.clusters[trajectory.clusterId].display_name} × ${curriculum.verticals[trajectory.verticalId].short_name}`;
}

/** Drill keys that a new path may credit on placement. */
export function placementCreditKeys(curriculum: Curriculum): string[] {
  return curriculum.rubrics[1].drills
    .filter((drill) => drill.placement_credit_eligible)
    .map((drill) => drillKey(1, drill.id));
}

/** "1 session", "2 sessions". */
export function plural(count: number, noun: string, many = `${noun}s`): string {
  return `${count} ${count === 1 ? noun : many}`;
}
