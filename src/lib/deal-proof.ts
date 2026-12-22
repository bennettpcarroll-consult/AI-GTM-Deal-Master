import type { Curriculum } from './curriculum/load';
import { dealAccount } from './curriculum/load';
import { SIGNAL_IDS, type SignalId, type Tier } from './curriculum/ids';
import type { EventKind } from './between';
import { dealBoard } from './deal-board';
import { dealCalendar } from './deal-calendar';
import { dealEconomics, type DealEconomics } from './deal-economics';
import { countedMeetings, outcomeOf, sessionMeeting, type MeetingOutcome } from './deal-life';
import { arcPillar } from './deal-room';
import type { ForecastCall } from './forecast-call';
import { firstWords, PLAN_STEPS, planOf, planRows, type MutualPlan, type PlanRow } from './mutual-plan';
import type { SessionRecord, Trajectory } from './store';

/**
 * Proof to share (rigor audit 2026-12-21, wave 7). Two readings of one played deal: the brief, one page a sales manager
 * can coach from, and the film, the same deal meeting by meeting. Both are read from the record, and neither can change
 * it. The brief leads with what to practise next, and says which meetings it saw it in.
 */
export interface Practise {
  label: string;
  next: string;
  /** The meetings it was seen in, first to last. Empty when it is what the deal needs, not something that went wrong. */
  meetings: number[];
}

/** A signal the deal holds, in the words that first pinned it down. */
export interface Said {
  signal: SignalId;
  label: string;
  by: string;
  quote: string;
}

export interface DealProof {
  practise: Practise | null;
  /** Set once the buyer has sized the deal. */
  price: { economics: DealEconomics; held: number; traded: number; conceded: number } | null;
  /** Who signs, as the buyer first said it. */
  signer: Said | null;
  veto: { name: string | null; role: string };
  plan: { rows: PlanRow[]; agreed: MutualPlan | null };
  /** What the buyers said that the plan and the signer do not already quote. */
  said: Said[];
  calls: ForecastCall[];
}

export type FilmFrame =
  | { kind: 'meeting'; key: string; n: number; title: string; outcome: MeetingOutcome; proved: SignalId[]; line: { by: string; text: string } | null; missed: string | null; signature: number | null; moved: number }
  | { kind: 'between'; key: string; n: number; picked: EventKind }
  | { kind: 'call'; key: string; n: number; call: ForecastCall };

/** The signals the brief quotes on their own: the other four speak through the plan and the signer. */
const QUOTED: readonly SignalId[] = ['identify_pain', 'metrics', 'decision_criteria', 'competition'];

/** The meeting's title as the path shows it: the authored arc's own, else the rubric's. */
export function meetingTitle(curriculum: Curriculum, trajectory: Trajectory, tier: Tier, drillId: string | null): string {
  const index = curriculum.rubrics[tier].drills.findIndex((drill) => drill.id === drillId);
  return arcPillar(curriculum, trajectory.clusterId, trajectory.verticalId, tier, trajectory.seatId)?.drills[index]?.title ?? curriculum.rubrics[tier].drills[index]?.title ?? '';
}

const mostSeen = (seen: Map<string, Set<number>>) => [...seen].sort((a, b) => b[1].size - a[1].size || Math.max(...b[1]) - Math.max(...a[1]))[0];

/** The failure behind most of the misses, with the instruction that fixes it; else the last skill missed. */
export function habitOf(curriculum: Curriculum, sessions: readonly SessionRecord[]): Practise | null {
  const failures = new Map<string, Set<number>>();
  const skills = new Map<string, Set<number>>();
  const see = (map: Map<string, Set<number>>, key: string, n: number) => map.set(key, (map.get(key) ?? new Set()).add(n));
  for (const session of sessions) {
    const n = sessionMeeting(session);
    for (const miss of session.misses ?? []) if (miss.failure && curriculum.failureModes[miss.failure]) see(failures, miss.failure, n);
    for (const skill of session.missedSkills ?? []) if (curriculum.skills.some((item) => item.id === skill)) see(skills, skill, n);
  }
  const sorted = (set: Set<number>) => [...set].sort((a, b) => a - b);
  const failure = mostSeen(failures);
  if (failure) return { label: curriculum.failureModes[failure[0]]!.label, next: curriculum.failureModes[failure[0]]!.next_time, meetings: sorted(failure[1]) };
  const skill = mostSeen(skills);
  const found = skill && curriculum.skills.find((item) => item.id === skill[0]);
  return found ? { label: found.label, next: found.talk_track.move, meetings: sorted(skill[1]) } : null;
}

/** One thing to practise, by what cost the deal most: a repeated miss, then price, the plan, the forecast, then thin proof. */
export function practiseNext(curriculum: Curriculum, trajectory: Trajectory): Practise | null {
  const words = curriculum.room.deal_brief.practise;
  const counted = countedMeetings(trajectory.sessions);
  const habit = habitOf(curriculum, counted);
  if (habit) return habit;
  const conceded = counted.filter((session) => session.price?.answer === 'conceded').map(sessionMeeting);
  if (conceded.length > 0) return { ...words.price, next: curriculum.room.coach.conceded, meetings: conceded };
  const planned = trajectory.sessions.find((session) => session.plan?.late);
  if (planned) return { ...words.plan, meetings: [sessionMeeting(planned)] };
  const wrong = (trajectory.calls ?? []).filter((call) => call.call !== call.truth).map((call) => call.meeting);
  if (wrong.length > 0) return { ...words.call, meetings: wrong };
  const thin = dealBoard(curriculum, trajectory).find((row) => row.state !== 'proven');
  const skill = thin && curriculum.skills.find((item) => item.signal === thin.signal);
  return skill ? { label: skill.label, next: skill.talk_track.move, meetings: [] } : null;
}

export function dealProof(curriculum: Curriculum, trajectory: Trajectory): DealProof {
  const board = dealBoard(curriculum, trajectory);
  const proven = (signal: SignalId) => board.find((row) => row.signal === signal && row.state === 'proven') ?? null;
  const said = (signal: SignalId): Said | null => {
    const row = proven(signal);
    const turn = row && firstWords(trajectory.sessions, signal);
    return turn ? { signal, label: row.label, by: turn.speakerRole, quote: turn.content } : null;
  };
  const answers = trajectory.sessions.flatMap((session) => (session.price ? [session.price.answer] : []));
  const count = (answer: string) => answers.filter((given) => given === answer).length;
  const rows = planRows(trajectory, trajectory.sessions);
  const { veto } = dealAccount(curriculum, trajectory.clusterId, trajectory.verticalId, trajectory.seatId);
  return {
    practise: practiseNext(curriculum, trajectory),
    price: proven('metrics') ? { economics: dealEconomics(curriculum, trajectory), held: count('held'), traded: count('traded'), conceded: count('conceded') } : null,
    signer: said('economic_buyer'),
    veto,
    // In the order it happens, not the order it was asked in.
    plan: { rows: PLAN_STEPS.map((step) => rows.find((row) => row.step === step)!), agreed: planOf(trajectory) },
    said: QUOTED.flatMap((signal) => said(signal) ?? []),
    calls: trajectory.calls ?? []
  };
}

/** The deal, frame by frame: every meeting held, what landed between them, and each forecast call. */
export function dealFilm(curriculum: Curriculum, trajectory: Trajectory): FilmFrame[] {
  const frames: FilmFrame[] = [];
  const seen = new Set<number>();
  let before: number | null = null;
  trajectory.sessions.forEach((session, index) => {
    if (session.mode !== 'drill') return;
    const n = sessionMeeting(session);
    const first = !seen.has(n);
    seen.add(n);
    const landed = first ? trajectory.between?.find((made) => made.meeting === n) : undefined;
    if (landed) frames.push({ kind: 'between', key: `between-${n}`, n, picked: landed.picked });
    const { ending: _ending, finalReview: _finalReview, ...open } = trajectory;
    const { signature } = dealCalendar(curriculum, { ...open, sessions: trajectory.sessions.slice(0, index + 1), between: trajectory.between?.filter((made) => made.meeting <= n) });
    const proved = SIGNAL_IDS.filter((signal) => session.bindings[signal]?.bars === 4);
    const turn = proved.map((signal) => session.transcript.find((candidate) => candidate.id === session.bindings[signal].transcript_turn_id)).find(Boolean) ?? session.transcript.filter((candidate) => candidate.speaker === 'buyer').at(-1);
    const failure = session.misses?.find((miss) => miss.failure && curriculum.failureModes[miss.failure])?.failure;
    frames.push({
      kind: 'meeting',
      key: session.id,
      n,
      title: meetingTitle(curriculum, trajectory, session.tier, session.drillId),
      outcome: outcomeOf(session),
      proved,
      line: turn ? { by: turn.speakerRole, text: turn.content } : null,
      missed: failure ? curriculum.failureModes[failure]!.label : null,
      signature,
      moved: signature !== null && before !== null ? signature - before : 0
    });
    before = signature ?? before;
    const call = trajectory.calls?.find((made) => made.meeting === n);
    const last = !trajectory.sessions.slice(index + 1).some((later) => later.mode === 'drill' && sessionMeeting(later) === n);
    if (call && last) frames.push({ kind: 'call', key: `call-${n}`, n, call });
  });
  return frames;
}
