import type { Curriculum } from './curriculum/load';
import type { SignalId } from './curriculum/ids';
import { calendarFacts, dealCalendar } from './deal-calendar';
import { dealWarned, sessionMeeting } from './deal-life';
import { dealBoard } from './deal-board';
import { forecastFor, needLabel } from './forecast';
import { firstWords } from './mutual-plan';
import type { Trajectory } from './store';
import type { FlowQuestion } from '@/components/question-flow';

/**
 * The forecast call (rigor audit 2026-12-21, wave 7). After meetings 6 and 12 the regional VP asks three questions and
 * every answer is something a buyer said in this deal, or the admission that nobody has said it. Then the seller calls
 * the deal. The call is graded against the deal itself: its stage, its dated steps and the week its signature lands.
 */
export const CALLS = ['commit', 'best_case', 'pipeline'] as const;
export type Call = (typeof CALLS)[number];
export const CALL_MEETINGS = [6, 12] as const;
export type CallMeeting = (typeof CALL_MEETINGS)[number];

export interface ForecastCall {
  meeting: CallMeeting;
  call: Call;
  /** What the evidence said on the day. */
  truth: Call;
  /** How many of the VP's questions were answered with the right words, or an honest gap. */
  backed: number;
  of: number;
}

/** The three signals each call is defended on, and the ones whose lines could never pass for the answer. */
const ASKS: Record<CallMeeting, { signal: SignalId; beside: SignalId[] }[]> = {
  6: [
    { signal: 'identify_pain', beside: ['competition', 'decision_process', 'paper_process'] },
    { signal: 'economic_buyer', beside: ['metrics', 'identify_pain', 'paper_process'] },
    { signal: 'competition', beside: ['identify_pain', 'decision_process', 'champion'] }
  ],
  12: [
    { signal: 'champion', beside: ['paper_process', 'competition', 'identify_pain'] },
    { signal: 'decision_process', beside: ['identify_pain', 'metrics', 'competition'] },
    { signal: 'paper_process', beside: ['metrics', 'champion', 'competition'] }
  ]
};

/** What the evidence supports, and the one line that says why. */
export function evidenceCall(curriculum: Curriculum, trajectory: Trajectory): { call: Call; why: string } {
  const words = curriculum.room.forecast_call.why;
  const forecast = forecastFor(curriculum, trajectory);
  const calendar = dealCalendar(curriculum, trajectory);
  const labels = new Map(dealBoard(curriculum, trajectory).map((row) => [row.signal, row.label]));
  const fill = (line: string, values: Record<string, string | number>) => line.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ''));
  const open = forecast.needs.map((signal) => needLabel(forecast, signal, labels.get(signal) ?? signal, curriculum.room.board)).join(', ');
  if (dealWarned(trajectory)) return { call: 'pipeline', why: words.warned };
  if (forecast.slipped) return { call: 'pipeline', why: fill(words.slipped, { n: forecast.slipped.meeting }) };
  if (forecast.stage < 2) return { call: 'pipeline', why: fill(words.early, { signals: open }) };
  if (forecast.stage < 3) return { call: 'best_case', why: fill(words.open, { signals: open }) };
  if (calendar.late > 0) return { call: 'best_case', why: fill(words.late, { late: calendarFacts(calendar).late }) };
  if (!forecast.dates || forecast.dates.agreed < forecast.dates.total) return { call: 'best_case', why: fill(words.undated, { n: forecast.dates?.agreed ?? 0, total: forecast.dates?.total ?? 4 }) };
  return { call: 'commit', why: fill(words.commit, { sign: calendar.signature ?? '', close: calendar.close }) };
}

/** The call this deal owes: straight after meeting 6 or 12, once, and never on a deal that is over. */
export function callDue(trajectory: Trajectory, meeting: number): CallMeeting | null {
  const due = CALL_MEETINGS.find((candidate) => candidate === meeting);
  if (!due || trajectory.ending || trajectory.finalReview?.passed || trajectory.calls?.some((call) => call.meeting === due)) return null;
  // A deal that moved on before calls existed is not asked to look back.
  return trajectory.sessions.some((session) => session.mode === 'drill' && sessionMeeting(session) > due) ? null : due;
}

const rank = (text: string) => [...text].reduce((hash, char) => Math.imul(hash ^ char.charCodeAt(0), 16777619) >>> 0, 2166136261);

/** The VP's three questions, then the call. */
export function callQuestions(curriculum: Curriculum, trajectory: Trajectory, meeting: CallMeeting, nameFor: (role: string) => string): FlowQuestion[] {
  const words = curriculum.room.forecast_call;
  const proven = new Set(dealBoard(curriculum, trajectory).filter((row) => row.state === 'proven').map((row) => row.signal));
  const said = (signal: SignalId) => {
    const turn = proven.has(signal) ? firstWords(trajectory.sessions, signal) : undefined;
    return turn ? `${nameFor(turn.speakerRole)}: “${turn.content}”` : null;
  };
  const asks = ASKS[meeting].flatMap(({ signal, beside }): FlowQuestion[] => {
    const answer = said(signal);
    const others = beside.map(said).filter((line): line is string => line !== null).slice(0, answer ? 2 : 3);
    const quotes = [...(answer ? [answer] : []), ...others].sort((a, b) => rank(`${signal}${a}`) - rank(`${signal}${b}`));
    // With nothing said yet there is nothing to choose between.
    if (quotes.length === 0) return [];
    const options = [...quotes, words.gap];
    return [{ id: signal, kicker: words.asker, prompt: words.asks[signal as keyof typeof words.asks]!, options, answer: answer ? options.indexOf(answer) : options.length - 1, why: answer ? '' : words.honest, kind: 'fact' }];
  });
  const { call, why } = evidenceCall(curriculum, trajectory);
  return [...asks, { id: 'call', kicker: words.asker, prompt: words.question, options: CALLS.map((option) => words.options[option]), answer: CALLS.indexOf(call), why, kind: 'fact' }];
}

/** Calls that matched the evidence, across every deal: the skill a sales manager reads first. */
export function forecastAccuracy(trajectories: readonly Pick<Trajectory, 'calls'>[]): { right: number; of: number } {
  const calls = trajectories.flatMap((trajectory) => trajectory.calls ?? []);
  return { right: calls.filter((call) => call.call === call.truth).length, of: calls.length };
}
