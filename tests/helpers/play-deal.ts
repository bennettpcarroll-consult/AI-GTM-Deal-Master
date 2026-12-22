import type { Curriculum } from '../../src/lib/curriculum/load';
import type { Tier } from '../../src/lib/curriculum/schema';
import { trajectoryId } from '../../src/lib/composer';
import { chooseMove, commitmentOf, currentBeat, firstPickScore, roomDone, setUpRoom, type RoomState } from '../../src/lib/deal-room';
import { gradeSession } from '../../src/lib/grader';
import { nextStep, pathFor } from '../../src/lib/path';
import type { PathKey } from '../../src/lib/paths';
import { completePillar, emptyAppState, recordFinalReview, recordSession, type AppState, type SessionRecord, type Trajectory } from '../../src/lib/store';

export type Style = 'elite' | 'weak' | 'trap';

/** One meeting played with one kind of move throughout, graded and recorded the way the room records it. */
export function playMeeting(curriculum: Curriculum, path: PathKey, meeting: number, style: Style): SessionRecord {
  const tier = Math.ceil(meeting / 3) as Tier;
  const drillIndex = (meeting - 1) % 3;
  const { rc, state } = setUpRoom(curriculum, { ...path, tier, mode: 'drill', drillIndex });
  let rs: RoomState = state;
  while (!roomDone(rs)) {
    const beat = currentBeat(rc, rs)!;
    rs = chooseMove(rc, rs, beat.moves.findIndex((move) => move.kind === style)).state;
  }
  const result = gradeSession(curriculum.rubrics[tier], rs.sim, { firstPick: firstPickScore(rs), walkedOut: rs.walkedOut });
  const commitment = commitmentOf(rc, rs);
  return {
    id: `${meeting}-${style}`,
    tier,
    mode: 'drill',
    drillId: curriculum.rubrics[tier].drills[drillIndex]!.id,
    score: result.score,
    passed: result.passed,
    autoFailIds: result.autoFails.map((flag) => flag.id),
    tested: result.targetSignals,
    bindings: rs.sim.bindings,
    transcript: rs.sim.turns,
    createdAt: '2026-12-22T00:00:00.000Z',
    ...(commitment !== undefined ? { commitment } : {}),
    live: true,
    ...(rs.walkedOut ? { walkedOut: true as const } : {})
  };
}

/** Each path's meetings are played once per style and reused: a deal run is then only bookkeeping. */
const cache = new Map<string, SessionRecord>();
export function meetingOf(curriculum: Curriculum, path: PathKey, meeting: number, style: Style): SessionRecord {
  const key = `${path.where}:${meeting}:${style}`;
  let record = cache.get(key);
  if (!record) cache.set(key, (record = playMeeting(curriculum, path, meeting, style)));
  return record;
}

/**
 * A whole deal, played the way the app plays it: always the step the path says is next, recaps and the final review
 * included. `style` picks each meeting's play from its number and how many meetings have been held.
 */
export function playDeal(curriculum: Curriculum, path: PathKey, style: (meeting: number, held: number) => Style, maxMeetings = 40): { state: AppState; deal: Trajectory; order: number[] } {
  const id = trajectoryId(path.clusterId, path.verticalId, path.seatId);
  let state: AppState = {
    ...emptyAppState(),
    activeTrajectoryId: id,
    trajectories: [{ id, clusterId: path.clusterId, verticalId: path.verticalId, ...(path.seatId ? { seatId: path.seatId } : {}), createdAt: '2026-12-22T00:00:00.000Z', sessions: [], drills: {}, boss: {} }]
  };
  const order: number[] = [];
  const deal = () => state.trajectories[0]!;
  while (order.length < maxMeetings) {
    const step = nextStep(pathFor(curriculum, state, deal()));
    if (!step) break;
    const drill = /^\/room\/(\d)\/drill-(\d)$/.exec(step.href);
    if (drill) {
      const meeting = (Number(drill[1]) - 1) * 3 + Number(drill[2]);
      const record = meetingOf(curriculum, path, meeting, style(meeting, order.length));
      order.push(meeting);
      state = recordSession(state, id, { ...record, id: `${order.length}-${record.id}` });
    } else if (step.kind === 'recap') state = completePillar(state, id, Number(step.href.at(-1)) as Tier);
    else state = recordFinalReview(state, id, 100, true);
  }
  return { state, deal: deal(), order };
}
