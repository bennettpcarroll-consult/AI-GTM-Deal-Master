import { SIGNAL_IDS, type SignalId } from './curriculum/ids';
import type { Curriculum } from './curriculum/load';
import type { Pick } from './deal-room';
import type { PriceMove } from './meeting-result';
import type { Turn } from './simulator';

/**
 * The CRO's read (rigor audit 2026-12-21, wave 4): the debrief answers why in three lines. The move that decided the
 * meeting, what the buyer took from it, and what to do next time. Built from the picks the meeting recorded, so it can
 * only name something the learner really said.
 */
export interface CoachRead {
  /** A win names the move that earned the most; a loss, the move that turned it. */
  won: boolean;
  move: string;
  /** Who heard it, as the transcript names them, and what they took from it (or said back). */
  by: string;
  heard: string;
  next: string;
  /** Who raises a missed line again: every saved miss comes back in the learner's reps, in this person's words. */
  returnsWith: string | null;
}

interface CoachInput {
  passed: boolean;
  walkedOut: boolean;
  picks: Pick[];
  transcript: Turn[];
  targets: readonly SignalId[];
  /** The targets this meeting proved. */
  won: ReadonlySet<SignalId>;
  /** What the deal's stage still needs, most urgent first. */
  needs: readonly SignalId[];
  /** What the next meeting is there to win. Advice for next time is advice for that meeting (progression audit, 2026-12-23). */
  upcoming: readonly SignalId[];
  /** Beats saved to come back, by id (an id may carry the meeting's scope in front). */
  missedBeats: readonly string[];
  price?: PriceMove;
}

/** The pick a loss turned on: the one that ended it, else the worst miss on a signal the meeting came for. */
function turningPick({ picks, walkedOut, targets, won }: CoachInput): Pick | undefined {
  if (walkedOut) return picks.at(-1);
  const misses = picks.filter((pick) => pick.kind !== 'elite');
  const open = misses.filter((pick) => pick.signal && targets.includes(pick.signal) && !won.has(pick.signal));
  for (const pool of [open, misses]) {
    const worst = pool.find((pick) => pick.kind === 'trap') ?? pool.at(-1);
    if (worst) return worst;
  }
  return picks.at(-1);
}

/** The pick a win rests on: the last target proven word for word, else the last strong move. */
function earningPick({ picks, targets }: CoachInput): Pick | undefined {
  const strong = picks.filter((pick) => pick.kind === 'elite');
  return strong.filter((pick) => pick.provenBy && pick.signal && targets.includes(pick.signal)).at(-1) ?? strong.filter((pick) => pick.provenBy).at(-1) ?? strong.at(-1) ?? picks.at(-1);
}

export function coachRead(curriculum: Curriculum, input: CoachInput): CoachRead | null {
  const pick = input.passed ? earningPick(input) : turningPick(input);
  if (!pick) return null;
  const said = input.transcript.findIndex((turn) => turn.speaker === 'learner' && turn.content === pick.text);
  const reply = said >= 0 ? input.transcript.slice(said + 1).find((turn) => turn.speaker === 'buyer') : undefined;
  const by = pick.heard?.by ?? reply?.speakerRole ?? pick.speaker ?? 'Buyer';
  const heard = pick.heard?.thought ?? (reply ? `“${reply.content}”` : '');

  // A win still has a lesson: a price given away, then a move it missed, then what the deal needs next.
  const miss = input.passed ? (input.picks.filter((item) => item.kind === 'trap').at(-1) ?? input.picks.filter((item) => item.kind === 'weak').at(-1)) : pick.kind === 'elite' ? undefined : pick;
  const open = input.upcoming.filter((signal) => !input.won.has(signal));
  const need = open.find((signal) => input.needs.includes(signal)) ?? open[0] ?? [...input.needs, ...SIGNAL_IDS].find((signal) => !input.won.has(signal));
  const needMove = curriculum.skills.find((skill) => skill.signal === need)?.talk_track.move;
  const next = (input.price?.answer === 'conceded' ? curriculum.room.coach.conceded : undefined) ?? miss?.next ?? needMove ?? pick.next ?? '';
  const saved = miss && input.missedBeats.some((id) => id === miss.beatId || id.endsWith(`:${miss.beatId}`));
  return { won: input.passed, move: pick.text, by, heard, next, returnsWith: saved && input.price?.answer !== 'conceded' ? (miss.speaker ?? null) : null };
}
