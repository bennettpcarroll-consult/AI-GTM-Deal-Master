/**
 * Progressive reveal: the order and timing of one deal-room turn.
 * chooseMove still commits the whole next state at once. This module only
 * decides what the screen shows, and when. Pure: no React and no timers.
 */
import type { SignalId } from './curriculum/schema';
import { roomDone, type Beat, type Outcome, type RoomState } from './deal-room';
import type { Turn } from './simulator';
import { MOTION } from './tokens';

export const REVEAL_BEATS = ['commit', 'thinking', 'reply', 'read', 'state', 'sheet', 'next', 'ready'] as const;
export type RevealBeat = (typeof REVEAL_BEATS)[number];

export interface AddedTurns {
  learner: Turn | null;
  /** The buyer's answer to this move, including a walk-out line. */
  replies: Turn[];
  /** A later line that sets up the next beat. It plays inside `next`, before the options. */
  setup: Turn[];
}

export interface RevealPlan {
  order: RevealBeat[];
  /** Milliseconds from the tap until this beat starts. */
  at: Partial<Record<RevealBeat, number>>;
  /** Tap to live options, with a miss sheet counted as instant. Always at most MOTION.beat.cap. */
  plannedMs: number;
  /** A miss waits here until Continue. Skip lands here too, so the lesson is not jumped. */
  pauseAt: 'sheet' | null;
  /** When a setup line may appear. Null when this turn has none. */
  setupAt: number | null;
  /** When the next options may enter the DOM. */
  optionsAt: number;
  added: AddedTurns;
  wordsBeforeTap: number;
  replyWords: number;
  /** Where the tick or the miss sound is allowed to play. Never `commit`. */
  soundAt: RevealBeat;
  /** Scales after the cap is applied. Motion is 0 when reduced motion is on. */
  scales: { motion: number; dwell: number };
  brisk: boolean;
  reduced: boolean;
  verdict: string | null;
  miss: boolean;
  /** Spoken lines in the order they take the stage, and when, in milliseconds from the tap. */
  spots: { id: string; at: number }[];
}

export interface RevealInput {
  prev: RoomState;
  next: RoomState;
  outcome: Outcome | null;
  goal: string | null;
  coached: boolean;
  reduced: boolean;
  brisk: boolean;
  /** Catch the line: no engine step, no buyer reply. */
  catch?: boolean;
  /** Words in the Catch the line verdict, so it holds for its reading time. */
  catchWords?: number;
  /** A strong move that still waits on the learner (Hold the line): it pauses like a miss, so Continue leads into the next speaker. */
  hold?: boolean;
}

interface Span {
  beat: RevealBeat;
  motion: number;
  dwell: number;
  mark?: 'setup-show' | 'options';
  /** The spoken line that takes the table when this span starts. */
  spot?: string;
  /** Proof, and every answer you earned, keeps its full reading time whatever the player's pace. */
  full?: boolean;
}

/** The coaching line beside "Your move". One word verdicts never repeat it. */
export function coachingGoal(
  beat: Pick<Beat, 'kind' | 'signal' | 'skillId' | 'goal' | 'speaker'> | null,
  signalLabel: (signal: SignalId) => string,
  skillLabel: (id: string) => string,
  coached: boolean
): string | null {
  if (!beat || !coached || (beat.speaker && !beat.goal)) return null;
  if (beat.goal) return beat.goal;
  if (beat.kind === 'objection') return 'Handle the objection';
  if (beat.signal) return `${beat.kind === 'pin' ? 'Pin down' : 'Open'}: ${signalLabel(beat.signal)}`;
  if (beat.kind === 'pin') return `Pin down: ${skillLabel(beat.skillId ?? '')}`;
  return skillLabel(beat.skillId ?? '');
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

/** Reply, read, verdict and the goal. What is new before the next options go live. A strong move has no verdict word (Round 11, T3). */
export function wordsBeforeTap(parts: { reply?: string; read?: string; verdict?: string | null; goal?: string | null }): number {
  return countWords([parts.reply, parts.read, parts.verdict, parts.goal].filter((part): part is string => Boolean(part)).join(' '));
}

/** One word and a full stop, taken from the verdict copy. "Opened. Now pin it down." becomes "Opened." */
export function verdictWord(verdict: string): string {
  const head = verdict.split(/[.!]/)[0]?.trim() ?? '';
  const one = head.split(/\s+/).pop()?.replace(/[^A-Za-z]/g, '') ?? '';
  if (!one) return 'Heard.';
  return `${one.charAt(0).toUpperCase()}${one.slice(1).toLowerCase()}.`;
}

/** A speaker is only named when their line has words. */
export function hasBubble(content: string): boolean {
  return content.trim().length > 0;
}

/** "Priya Shah, Head of AI Platform" splits into a name and a role. A role alone stays the name. */
export function splitSpeaker(speakerRole: string): { name: string; role: string } {
  const comma = speakerRole.indexOf(', ');
  if (comma > 0) return { name: speakerRole.slice(0, comma), role: speakerRole.slice(comma + 2) };
  return { name: speakerRole, role: '' };
}

/** The line on stage at this moment. Earlier spots have already receded. */
export function lineOnStage(spots: { id: string; at: number }[], elapsedMs: number): string | null {
  let id: string | null = null;
  for (const spot of spots) if (elapsedMs >= spot.at) id = spot.id;
  return id;
}

/** Reading dwell before any pace scale. Capped per line, and never below the base. */
export function replyDwellMs(words: number): number {
  return Math.min(MOTION.beat.readCap, MOTION.beat.readBase + MOTION.beat.readPerWord * Math.max(0, words));
}

/** The line that proves a signal stays up long enough to read in full. */
export function proofDwellMs(words: number): number {
  return Math.min(MOTION.beat.proofCap, MOTION.beat.proofBase + MOTION.beat.proofPerWord * Math.max(0, words));
}

/** How long your own line sits on the table before the room answers: said, not read, so quicker than a buyer's line. */
export function speakDwellMs(words: number): number {
  const { speakBase, speakPerWord, speakMin, speakMax } = MOTION.beat;
  return Math.min(speakMax, Math.max(speakMin, speakBase + speakPerWord * Math.max(0, words)));
}

/** Brisk halves the pace. Reduced motion also halves dwells and removes motion. The two stack. */
export function revealScales(brisk: boolean, reduced: boolean): { motion: number; dwell: number } {
  const briskScale = brisk ? MOTION.pace.brisk : 1;
  return { motion: reduced ? 0 : briskScale, dwell: briskScale * (reduced ? MOTION.pace.brisk : 1) };
}

/**
 * Three skips in a row latch brisk for the rest of the drill. A reveal that plays out
 * clears the streak and leaves brisk on.
 */
export function noteReveal(state: { streak: number; brisk: boolean }, skipped: boolean): { streak: number; brisk: boolean } {
  if (!skipped) return { streak: 0, brisk: state.brisk };
  const streak = state.streak + 1;
  return { streak, brisk: state.brisk || streak >= MOTION.pace.briskAfter };
}

/** Skip finishes the auto beats. A miss stops on the sheet so Continue still teaches. After Continue, skip finishes the rest. */
export function skipLandsOn(order: readonly RevealBeat[], resumed = false): RevealBeat {
  return !resumed && order.includes('sheet') ? 'sheet' : 'ready';
}

export function beatForElapsed(plan: RevealPlan, elapsedMs: number, opts?: { skipped?: boolean; resumed?: boolean }): RevealBeat {
  if (opts?.skipped) return skipLandsOn(plan.order, opts.resumed);
  let current: RevealBeat = plan.order[0] ?? 'ready';
  for (const beat of plan.order) {
    if (plan.pauseAt === 'sheet' && !opts?.resumed && (beat === 'next' || beat === 'ready')) continue;
    const start = plan.at[beat];
    if (start !== undefined && elapsedMs >= start) current = beat;
  }
  return current;
}

/** The next moment anything on the plan changes, so the reveal sleeps between beats instead of polling every frame. */
export function nextRevealChange(plan: RevealPlan, elapsedMs: number): number | null {
  const moments = [...Object.values(plan.at), ...plan.spots.map((spot) => spot.at), plan.setupAt, plan.optionsAt, plan.plannedMs];
  const ahead = moments.filter((at): at is number => typeof at === 'number' && Number.isFinite(at) && at > elapsedMs);
  return ahead.length > 0 ? Math.min(...ahead) : null;
}

/** Null means every turn. Otherwise only these ids are in the transcript. */
export function visibleTurnIds(all: { id: string }[], plan: RevealPlan, beat: RevealBeat, showSetup: boolean): string[] | null {
  if (beat === 'ready') return null;
  const hidden = new Set<string>();
  if (plan.added.learner) hidden.add(plan.added.learner.id);
  for (const turn of plan.added.replies) hidden.add(turn.id);
  for (const turn of plan.added.setup) hidden.add(turn.id);
  const show = new Set(all.filter((turn) => !hidden.has(turn.id)).map((turn) => turn.id));
  if (plan.added.learner && reached(plan.order, beat, 'commit')) show.add(plan.added.learner.id);
  if (reached(plan.order, beat, 'reply')) for (const turn of plan.added.replies) show.add(turn.id);
  if (showSetup && reached(plan.order, beat, 'next')) for (const turn of plan.added.setup) show.add(turn.id);
  return [...show];
}

function reached(order: readonly RevealBeat[], beat: RevealBeat, marker: RevealBeat): boolean {
  const at = order.indexOf(marker);
  return at >= 0 && order.indexOf(beat) >= at;
}

export function addedTurns(prev: RoomState, next: RoomState, outcome: Outcome | null): AddedTurns {
  const seen = new Set(prev.sim.turns.map((turn) => turn.id));
  const added = next.sim.turns.filter((turn) => !seen.has(turn.id) && hasBubble(turn.content));
  const learner = added.find((turn) => turn.speaker === 'learner') ?? null;
  const buyers = added.filter((turn) => turn.speaker === 'buyer');
  if (next.walkedOut && !prev.walkedOut) return { learner, replies: buyers, setup: [] };
  const answerId = outcome?.evidence?.turnId;
  const answerAt = answerId ? buyers.findIndex((turn) => turn.id === answerId) : 0;
  const split = answerAt >= 0 ? answerAt + 1 : 1;
  const replies = buyers.slice(0, Math.max(1, split)).filter((_, index) => index < buyers.length);
  const setup = buyers.slice(replies.length);
  if (roomDone(next)) return { learner, replies: [...replies, ...setup], setup: [] };
  return { learner, replies, setup };
}

export function revealAnnouncement(input: {
  beat: RevealBeat;
  role?: string;
  reply?: string;
  thought?: string;
  verdict?: string | null;
  posture?: string;
  /** Already a phrase, such as "Decision process opened". */
  signal?: string | null;
  goal?: string | null;
  options?: number;
}): string | null {
  const role = input.role?.split(',')[0];
  if (input.beat === 'reply' && role && input.reply) return `${role}: ${input.reply}`;
  if (input.beat === 'read' && role && input.thought) return `${role} hears: ${input.thought}. ${input.verdict ?? ''}`.trim();
  if (input.beat === 'state' && role && input.posture) {
    const signal = input.signal ? ` ${input.signal}.` : '';
    return `${role} is ${input.posture.toLowerCase()}.${signal}`;
  }
  if ((input.beat === 'ready' || input.beat === 'next') && input.options) {
    const goal = input.goal ? `${input.goal}. ` : '';
    return `Your move. ${goal}${input.options} options.`;
  }
  return null;
}

export function planReveal(input: RevealInput): RevealPlan {
  const added = input.catch ? { learner: null, replies: [], setup: [] } : addedTurns(input.prev, input.next, input.outcome);
  const miss = Boolean(input.outcome && input.outcome.kind !== 'elite');
  const walkout = !input.catch && input.next.walkedOut && !input.prev.walkedOut;
  const finished = !input.catch && roomDone(input.next);
  // A conversation, not a quiz (Round 11): no read beat after a move. The reply, the posture and the listeners are the result.
  // A miss lands in the room first, then the lesson waits for Continue; a strong move moves on by itself.
  const order: RevealBeat[] = ['commit'];
  if (input.catch) order.push('read', 'next', 'ready');
  else {
    if (added.replies.length) order.push('thinking', 'reply');
    if (walkout || finished) order.push('state', 'ready');
    else if (miss || input.hold) order.push('state', 'sheet', 'next', 'ready');
    else order.push('state', 'next', 'ready');
  }

  const replyText = added.replies.map((turn) => turn.content).join(' ');
  const replyWords = countWords(replyText);
  // Only Catch the line keeps a verdict word: a strong move's result is the room, a miss names its lesson.
  const verdict = input.catch ? 'Caught.' : null;
  const spans: Span[] = [];
  for (const beat of order) {
    if (beat === 'commit') spans.push({ beat, motion: MOTION.dur.morph, dwell: speakDwellMs(countWords(added.learner?.content ?? '')), spot: added.learner?.id });
    if (beat === 'thinking') spans.push({ beat, motion: 0, dwell: MOTION.beat.thinking });
    if (beat === 'reply') {
      // Each speaker's line plays on its own, in order: a walk-out plays the trap reply before the exit line.
      added.replies.forEach((turn, index) => {
        if (index > 0) spans.push({ beat, motion: 0, dwell: MOTION.beat.handoff });
        const words = countWords(turn.content);
        const proves = input.outcome?.evidence?.level === 'verbatim' && input.outcome.evidence.turnId === turn.id;
        // Half an answer is still evidence ("Security pushed back hardest"), so only a miss takes the quicker pace.
        const earned = proves || !miss;
        spans.push({ beat, motion: MOTION.dur.rise, dwell: earned ? proofDwellMs(words) : replyDwellMs(words), full: earned, spot: turn.id });
      });
    }
    if (beat === 'read') spans.push({ beat, motion: MOTION.dur.rise, dwell: replyDwellMs(input.catchWords ?? 0) });
    if (beat === 'state') {
      // Somebody cooling is new information, so the room holds for the time it takes to read who and why.
      const cooled = input.outcome?.cooled;
      const settle = cooled ? proofDwellMs(countWords(cooled.why) + 2) : MOTION.beat.settle;
      spans.push({ beat, motion: MOTION.dur.pop, dwell: miss ? MOTION.beat.missHold : settle, full: Boolean(cooled) });
    }
    if (beat === 'sheet') spans.push({ beat, motion: MOTION.dur.rise, dwell: 0 });
    if (beat === 'next') {
      // Streamlined handoff (Wave 2, P1-1): next speaker takes the table immediately and options rise 160ms later
      // so the learner reads the prompt and evaluates moves in parallel (sub-500ms post-Continue latency).
      added.setup.forEach((turn, index) => {
        if (index > 0) spans.push({ beat, motion: 0, dwell: MOTION.beat.handoff });
        spans.push({ beat, motion: MOTION.dur.quick, dwell: 0, mark: index === 0 ? 'setup-show' : undefined, spot: turn.id });
      });
      spans.push({ beat, motion: MOTION.dur.quick, dwell: 0, mark: 'options' });
    }
  }

  const requested = revealScales(input.brisk, input.reduced);
  const guard = order.includes('ready') ? MOTION.beat.guard : 0;
  const motionSum = spans.reduce((sum, span) => sum + span.motion, 0) + guard;
  const dwellSum = spans.reduce((sum, span) => sum + span.dwell, 0);
  let dwell = requested.dwell;
  const motion = requested.motion;
  // A safety ceiling only: reading time sets the pace, and no real turn comes near it.
  if (motionSum * motion + dwellSum * dwell > MOTION.beat.cap && dwellSum > 0) {
    dwell = Math.max(0, (MOTION.beat.cap - motionSum * motion) / dwellSum);
  }

  let cursor = 0;
  const at: RevealPlan['at'] = {};
  let setupAt: number | null = null;
  let optionsAt = 0;
  const spots: { id: string; at: number }[] = [];
  for (const span of spans) {
    if (at[span.beat] === undefined) at[span.beat] = Math.round(cursor);
    if (span.mark === 'setup-show' && setupAt === null) setupAt = Math.round(cursor);
    if (span.mark === 'options') optionsAt = Math.round(cursor);
    if (span.spot) spots.push({ id: span.spot, at: Math.round(cursor) });
    cursor += span.motion * motion + span.dwell * (span.full ? Math.max(1, dwell) : dwell);
  }
  const end = Math.round(cursor);
  if (order.includes('ready')) at.ready = Math.min(MOTION.beat.cap, end + Math.round(guard * motion));
  const plannedMs = at.ready ?? end;
  const soundAt: RevealBeat = input.catch ? 'read' : 'state';

  return {
    order,
    at,
    plannedMs,
    pauseAt: order.includes('sheet') ? 'sheet' : null,
    setupAt,
    optionsAt,
    added,
    wordsBeforeTap: wordsBeforeTap({
      reply: replyText,
      verdict,
      goal: input.goal
    }),
    replyWords,
    soundAt,
    scales: { motion, dwell },
    brisk: input.brisk,
    reduced: input.reduced,
    verdict,
    miss,
    spots
  };
}

/**
 * Enter on a focused disclosure (a summary, or a button with aria-expanded): toggle it when the keyboard put focus
 * there, advance the room when a pointer click did. A click leaves focus on the disclosure, and the room's
 * "Press Enter" hint then did nothing (audit 2026-12-05, P0).
 */
export function enterAdvances(disclosure: object, pointerPressed: object | null): boolean {
  return pointerPressed !== null && pointerPressed === disclosure;
}
