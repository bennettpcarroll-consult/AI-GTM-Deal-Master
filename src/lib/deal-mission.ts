import { phraseFor } from '@/lib/anchor';
import type { Curriculum } from '@/lib/curriculum/load';
import { SIGNAL_IDS, type SignalId, type Tier } from '@/lib/curriculum/ids';
import { dealBoard } from '@/lib/deal-board';
import { championGoal, championNote, championNoteKind, dealEconomics, type DealEconomics } from '@/lib/deal-economics';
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
  /** The champion's note the goal answers, when there is news. */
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

/** What the champion's note is chosen from, as the deal stands. */
function noteStateOf(curriculum: Curriculum, trajectory: Trajectory, nameFor: (speakerRole: string) => string) {
  const board = dealBoard(curriculum, trajectory);
  const forecast = forecastFor(curriculum, trajectory);
  const latest = trajectory.sessions.filter((session) => session.mode === 'drill').at(-1);
  const lastVoice = latest?.transcript.filter((turn) => turn.speaker === 'buyer').at(-1)?.speakerRole ?? null;
  const slippedRole = forecast.slipped && latest && !latest.passed ? lastVoice : null;
  const proven = (signal: SignalId) => board.some((row) => row.signal === signal && row.state === 'proven');
  const state = {
    warned: dealWarned(trajectory),
    postponed: dealPostponed(trajectory),
    slippedBy: slippedRole ? nameFor(slippedRole) : null,
    sized: proven('metrics'),
    signerKnown: proven('economic_buyer'),
    beforeProcurement: forecast.stage < 3
  };
  return { board, state, lastVoice };
}

/**
 * The money notes are news once (Benney, 2026-12-26). "Put the 3-year view in front of the CFO" stood as the goal of up to
 * seven meetings in a row, most of them without the CFO, so a well played deal had two or three goals in twelve meetings.
 * After the note is sent, a meeting's goal is its own again. A warning, a delay or a slip is about the last meeting, so it
 * is always said.
 */
function saidBefore(curriculum: Curriculum, trajectory: Trajectory, economics: DealEconomics, now: Parameters<typeof championNoteKind>[1], nameFor: (speakerRole: string) => string): boolean {
  const kind = championNoteKind(economics, now);
  if (kind !== 'cosign' && kind !== 'sized') return false;
  return trajectory.sessions.some((_, held) => {
    if (held === 0) return false;
    const then = { ...trajectory, sessions: trajectory.sessions.slice(0, held) };
    return championNoteKind(dealEconomics(curriculum, then), noteStateOf(curriculum, then, nameFor).state) === kind;
  });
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
  const economics = dealEconomics(curriculum, trajectory);
  const provenBefore = provenOutside(trajectory, tier, drillId);

  const { board, state: noteState, lastVoice } = noteStateOf(curriculum, trajectory, nameFor);
  const rowBy = (signal: string) => board.find((row) => row.signal === signal && row.state === 'proven')?.by ?? null;
  // A warning is always sent, even on a deal that has proven nothing: the last person you met sends it.
  const sender = saidBefore(curriculum, trajectory, economics, noteState, nameFor)
    ? null
    : (rowBy('champion') ?? rowBy('economic_buyer') ?? rowBy('metrics') ?? (noteState.warned ? lastVoice : null));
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
    warned: noteState.warned,
    slippedBy: noteState.slippedBy,
    targets,
    retest: targets.filter((signal) => provenBefore.has(signal))
  };
}
