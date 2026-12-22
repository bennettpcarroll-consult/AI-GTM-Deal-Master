import { dealAccount, type Curriculum } from './curriculum/load';
import { SIGNAL_IDS, type SignalId } from './curriculum/ids';
import { dealBoard } from './deal-board';
import { dealEconomics } from './deal-economics';
import { habitOf, meetingTitle } from './deal-proof';
import { countedMeetings, outcomeOf, sessionMeeting, type Ending } from './deal-life';
import { testedSignals } from './meeting-result';
import { drillKey, type Trajectory } from './store';

/**
 * The one-page loss review (rigor audit 2026-12-21, wave 5): the buyer's last call, the meetings the deal turned in and
 * the one habit to change. Read from the meetings the learner played, so it never names a mistake they did not make.
 */
export interface LossReview {
  /** Who makes the call: the champion if the deal had one, else the last person met, and never the person the call is about. */
  from: string | null;
  said: string;
  /** Year 1, in thousands, once the buyer had sized it. */
  lostK: number | null;
  /** The meetings never won, latest last, at most three. */
  turned: { meeting: number; title: string; outcome: 'soft' | 'lost'; open: SignalId[] }[];
  /** The failure behind most of the misses, and the instruction that fixes it. */
  habit: { label: string; next: string } | null;
}

/** Speaks for the account, so it is never the veto holder or a role the line itself names. */
function callerFor(curriculum: Curriculum, trajectory: Trajectory, said: string, candidates: (string | null | undefined)[]): string | null {
  const veto = dealAccount(curriculum, trajectory.clusterId, trajectory.verticalId, trajectory.seatId).veto.role.toLowerCase();
  const line = said.toLowerCase();
  const about = (speaker: string) => {
    const role = (speaker.split(', ').slice(1).join(', ') || speaker).replace(/\s*\(.*\)/, '').toLowerCase();
    return veto.includes(role) || role.includes(veto.replace(/\s*\(.*\)/, '')) || line.includes(role.replace(/^head of /, ''));
  };
  return candidates.find((speaker): speaker is string => Boolean(speaker) && !about(speaker!)) ?? null;
}

export function lossReview(curriculum: Curriculum, trajectory: Trajectory, ending: Ending): LossReview {
  const counted = countedMeetings(trajectory.sessions);
  const board = dealBoard(curriculum, trajectory);
  const proven = (signal: SignalId) => board.find((row) => row.signal === signal && row.state === 'proven');
  const said = curriculum.verticals[trajectory.verticalId].loss_reviews[ending.kind];
  const met = counted.flatMap((session) => session.transcript.filter((turn) => turn.speaker === 'buyer').map((turn) => turn.speakerRole));

  // The latest run of each meeting that was never won.
  const open = new Map<number, LossReview['turned'][number]>();
  for (const session of counted) {
    const outcome = outcomeOf(session);
    if (outcome === 'won' || !session.drillId || trajectory.drills[drillKey(session.tier, session.drillId)]?.passed) continue;
    const tested = testedSignals(session);
    open.set(sessionMeeting(session), {
      meeting: sessionMeeting(session),
      title: meetingTitle(curriculum, trajectory, session.tier, session.drillId),
      outcome,
      open: SIGNAL_IDS.filter((signal) => tested.has(signal) && session.bindings[signal]?.bars !== 4)
    });
  }

  const habit = habitOf(curriculum, counted);

  return {
    from: callerFor(curriculum, trajectory, said, [proven('champion')?.by, ...met.reverse()]),
    said,
    lostK: proven('metrics') ? dealEconomics(curriculum, trajectory).yearOneK : null,
    turned: [...open.values()].sort((a, b) => a.meeting - b.meeting).slice(-3),
    habit: habit && { label: habit.label, next: habit.next }
  };
}
