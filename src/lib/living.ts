import type { SignalId } from './curriculum/ids';
import type { RoomState } from './deal-room';

/**
 * One living meeting (trial, Benney 2026-12-22): the first meeting of OpenAI x Banking, opened from /living/. It adds
 * one line you say aloud and the scene after you leave. No other meeting and no normal visit to this one changes.
 */
export const LIVING = {
  deal: { clusterId: 'foundation_models', verticalId: 'banking_fsi', seatId: 'openai' },
  meeting: 1,
  /** The question most sellers avoid: who signs, and up to how much. */
  sayBeat: '4-open-economic_buyer'
} as const;

export function isLiving(trajectoryId: string, meeting: number, search: string): boolean {
  const { clusterId, verticalId, seatId } = LIVING.deal;
  return meeting === LIVING.meeting && trajectoryId === `${clusterId}__${verticalId}__${seatId}` && new URLSearchParams(search).get('living') === '1';
}

type Heard = 'proven' | 'partial' | 'missing';
export interface AfterWords {
  open: { speaker: string; met: string; walked_out: string };
  metrics: { speaker: string } & Record<Heard, string>;
  veto: { speaker: string } & Record<Heard, string>;
  economic_buyer: { speaker: string } & Record<Heard, string>;
  close: { speaker: string; both: string; one: string; none: string };
}
export interface AfterLine {
  speaker: string;
  content: string;
}

function heard(room: RoomState, signal: SignalId): Heard {
  const bars = room.sim.bindings[signal]?.bars ?? 1;
  return bars === 4 ? 'proven' : bars > 1 ? 'partial' : 'missing';
}

/** What the committee says once the door closes. It reads only what this meeting proved, so a gap you left is a gap they have. */
export function afterScene(room: RoomState, words: AfterWords): AfterLine[] {
  const metrics = heard(room, 'metrics');
  const signer = heard(room, 'economic_buyer');
  const won = [metrics, signer].filter((state) => state === 'proven').length;
  const say = (part: { speaker: string }, content: string): AfterLine => ({ speaker: part.speaker, content });
  return [
    say(words.open, room.walkedOut ? words.open.walked_out : words.open.met),
    say(words.metrics, words.metrics[metrics]),
    say(words.veto, words.veto[metrics]),
    say(words.economic_buyer, words.economic_buyer[signer]),
    say(words.close, room.walkedOut || won === 0 ? words.close.none : won === 2 ? words.close.both : words.close.one)
  ];
}

/** How long a line holds before the next person speaks: a comfortable reading pace, never a clock on the player. */
export function afterDwellMs(content: string): number {
  return Math.min(6000, 1400 + content.split(/\s+/).length * 220);
}
