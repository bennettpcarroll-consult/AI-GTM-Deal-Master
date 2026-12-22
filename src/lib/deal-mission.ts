import { phraseFor } from '@/lib/anchor';
import type { Curriculum } from '@/lib/curriculum/load';
import { SIGNAL_IDS, type SignalId, type Tier } from '@/lib/curriculum/ids';
import { dealBoard } from '@/lib/deal-board';
import { championGoal, championNote, dealEconomics } from '@/lib/deal-economics';
import { meetingGoal } from '@/lib/deal-header';
import { setUpRoom } from '@/lib/deal-room';
import { dealPostponed } from '@/lib/deal-calendar';
import { dealWarned } from '@/lib/deal-life';
import { forecastFor, provenOutside } from '@/lib/forecast';
import { dealMeeting } from '@/lib/path';
import type { Trajectory } from '@/lib/store';

/** The signals a meeting is about, read from the room it opens (an authored arc names its own). */
export function meetingTargets(curriculum: Curriculum, trajectory: Trajectory, tier: Tier, drillIndex: number): SignalId[] {
  return setUpRoom(curriculum, {
    clusterId: trajectory.clusterId,
    verticalId: trajectory.verticalId,
    ...(trajectory.seatId ? { seatId: trajectory.seatId } : {}),
    tier,
    mode: 'drill',
    drillIndex,
    attempt: 0
  }).state.sim.targetSignals;
}

export interface MeetingMission {
  /** Deal meeting number, 1 to 12. */
  n: number;
  /** "Meeting 5: leave with the next step in writing for Eleni." The Deal card's line. */
  goal: string;
  /** The same sentence without the meeting prefix: the huddle's headline. */
  headline: string;
  /** The champion's note the goal answers, when there is one. */
  note: string | null;
  /** Who sent the note, as the transcript names them. */
  from: string | null;
  /** The note is the champion's last warning: the next meeting decides the deal. */
  warned: boolean;
  /** The person the note names when the deal slipped (the Deal card tags them). */
  slippedBy: string | null;
  /** The meeting's win conditions, in board order. */
  targets: SignalId[];
  /** Targets the deal proved in another meeting: they read "Re-test". */
  retest: SignalId[];
}

/**
 * One mission, Deal card to huddle to room (2026-12-15, Benney: the flow must read as one product). The Deal card said
 * "leave with the next step in writing for Eleni" while the huddle said "the signer's limit tested ... criteria scored
 * against the rival": two goals for one meeting. Both now read this one sentence, and the same targets follow it into
 * the room as its win conditions. The goal answers the champion's note when there is one; otherwise it names the
 * targets in the huddle's words.
 */
export function meetingMission(
  curriculum: Curriculum,
  trajectory: Trajectory,
  tier: Tier,
  drillIndex: number,
  nameFor: (speakerRole: string) => string
): MeetingMission {
  const words = curriculum.room.deal_card;
  const noteWords = curriculum.room.champion_note;
  const rubric = curriculum.rubrics[tier];
  const drillId = rubric.drills[drillIndex]?.id;
  const n = dealMeeting(tier, drillIndex);
  const raw = meetingTargets(curriculum, trajectory, tier, drillIndex);
  // Board order, as the Deal card's chips read them.
  const targets = SIGNAL_IDS.filter((signal) => raw.includes(signal));
  const board = dealBoard(curriculum, trajectory);
  const forecast = forecastFor(curriculum, trajectory);
  const economics = dealEconomics(curriculum, trajectory);
  const provenBefore = provenOutside(trajectory, tier, drillId);

  const latestDrill = trajectory.sessions.filter((session) => session.mode === 'drill').at(-1);
  const sized = board.some((row) => row.signal === 'metrics' && row.state === 'proven');
  const rowBy = (signal: string) => board.find((row) => row.signal === signal && row.state === 'proven')?.by ?? null;
  const warned = dealWarned(trajectory);
  const lastVoice = latestDrill?.transcript.filter((turn) => turn.speaker === 'buyer').at(-1)?.speakerRole ?? null;
  // A warning is always sent, even on a deal that has proven nothing: the last person you met sends it.
  const sender = rowBy('champion') ?? rowBy('economic_buyer') ?? rowBy('metrics') ?? (warned ? lastVoice : null);
  const ebRow = board.find((row) => row.signal === 'economic_buyer');
  const slippedRole = forecast.slipped && latestDrill && !latestDrill.passed ? lastVoice : null;
  const noteState = {
    warned,
    postponed: dealPostponed(trajectory),
    slippedBy: slippedRole ? nameFor(slippedRole) : null,
    sized,
    signerKnown: ebRow?.state === 'proven',
    beforeProcurement: forecast.stage < 3
  };
  const note = sender ? championNote(economics, noteState, noteWords) : null;
  const goal =
    (note ? championGoal(economics, noteState, n, noteWords) : null) ??
    meetingGoal(
      n,
      targets.map((signal) => phraseFor(curriculum.room.huddle, signal, provenBefore)),
      { one: words.goal_one, two: words.goal_two, more: words.goal_more }
    );
  const bare = goal.replace(/^Meeting \d+:\s*/, '');
  return {
    n,
    goal,
    headline: bare.charAt(0).toUpperCase() + bare.slice(1),
    note,
    from: note ? sender : null,
    warned,
    slippedBy: noteState.slippedBy,
    targets,
    retest: targets.filter((signal) => provenBefore.has(signal))
  };
}
