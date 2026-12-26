import { awayFrom, awayFromScene, firstHeard } from './attendance';
import { arcFor, arcInterrupts, scenarioFor, seatDealFor, seatRoomLine, signalDefinitions, type Curriculum } from './curriculum/load';
import { dealEconomics, formatMoneyK } from './deal-economics';
import { SIGNAL_IDS, type ClusterId, type SignalId, type Tier, type VerticalId } from './curriculum/ids';
import { dealVertical } from './curriculum/deal-vertical';
import type { Arc, ArcBeat, ArcPillar, Cluster, Interrupt, PathDeal, RoomRules, Rubric, Skill, DealVertical, SeatDeal, SeatObjection } from './curriculum/schema';
import { composeScenario, type ScenarioPayload, type SessionMode } from './composer';
import { sendLearnerMessage, startSimulation, type SimContext, type SimState, type Turn } from './simulator';
import { buildSkillProbes } from './skills';
import { hostileInitialMood } from './deal-debt';
import { moveDomain, roleDomain, type ListenerDomain } from './listeners';

/**
 * The zero-typing deal room. Each beat offers three moves: one elite, one weak and one trap.
 * The chosen line runs through the buyer simulator, so buyer proof still comes only from
 * buyer turns. A hidden buyer state (trust, risk alarm, urgency) reacts to each move:
 * traps raise the risk alarm until the buyer objects, and in a boss fight a buyer who
 * loses all trust ends the meeting.
 */

export type MoveKind = 'elite' | 'weak' | 'trap';
export type BeatKind = 'rep' | 'open' | 'pin' | 'objection' | 'interrupt' | 'repair';

/** Three strong moves in a row, and the committee stops being polite: it asks a harder question (rigor audit, wave 6). */
export const STREAK = 3;

export interface Move {
  kind: MoveKind;
  text: string;
  /** A wrong move that plays the buyer's fact back first (echo swap): its line as written. It keeps the skill's reply and lesson. */
  base?: string;
}

export interface CastMember {
  id: string;
  name: string;
  role: string;
}

export interface Beat {
  id: string;
  kind: BeatKind;
  skillId: string | null;
  signal: SignalId | null;
  /** Already shuffled, so the elite move is not always first. */
  moves: Move[];
  /** Authored beats only: who speaks, and the move's goal while the coaching scaffold is on. */
  speaker?: CastMember;
  goal?: string;
  /** Optional SE tactical whisper shown in the right-rail Private ping card. */
  whisper?: string;
  /** Interrupt beats only: tap the sentence that puts the deal at risk before you answer. Not scored. */
  /** `why` says what the risky sentence opens up, so a miss is never a bare verdict (QA round 4, A-416). */
  catchLine?: { sentences: string[]; risk: number; why?: string };
}

/** Splits a buyer line into sentences, the units "Catch the line" offers. */
export function splitSentences(line: string): string[] {
  return line.split(/(?<=[.?])\s+/).filter(Boolean);
}

export type PlanItem =
  | { kind: 'rep'; skillId: string }
  | { kind: 'signal'; skillId: string; signal: SignalId }
  | { kind: 'evidence'; skillId: string }
  /** The last beat of meetings 9 to 12: a dated step, asked of the person who owns the signal. */
  | { kind: 'commit'; skillId: string; signal: SignalId; meeting: CommitMeeting };

export type CommitMeeting = 9 | 10 | 11 | 12;
/** Whose word each late meeting asks to be backed by a date: the number, the signer, the criteria, then the champion. */
export const COMMIT_SIGNAL: Record<CommitMeeting, SignalId> = { 9: 'metrics', 10: 'economic_buyer', 11: 'decision_criteria', 12: 'champion' };

export interface Mood {
  trust: number;
  risk: number;
  urgency: number;
}

export interface Pick {
  beatId: string;
  beatKind: BeatKind;
  skillId: string | null;
  signal: SignalId | null;
  kind: MoveKind;
  text: string;
  elite: string;
  /** What the buyer had just said when the learner chose. */
  prompt: string;
  /** Authored beats only: the named failure mode of a wrong pick. */
  failure?: string;
  /** The options as the learner saw them and who had just spoken, so a missed beat can come back in daily reps. */
  options?: string[];
  speaker?: string;
  /** What the buyer took from the move, who took it, and what to do instead: the debrief's read of the meeting. */
  heard?: { by: string; thought: string };
  next?: string;
  /** The buyer turn this move earned as word-for-word proof. */
  provenBy?: string;
}

export interface RoomState {
  sim: SimState;
  mood: Mood;
  plan: PlanItem[];
  cursor: number;
  attempts: number;
  objection: string | null;
  objectionIndex: number;
  /**
   * What a trap put at stake (rigor audit, wave 6). The person it alarmed cross-examines: a strong answer brings the
   * signal back into play, any other loses it for this meeting. `cursor` is set when the trap cost the question itself.
   */
  stake?: { signal: SignalId; cursor?: number };
  /** A strong move has already cooled somebody in this meeting. It happens once. */
  collateral?: true;
  /** The topic the meeting lost when a hard stop was answered badly. It still counts against the score. */
  cut?: PlanItem;
  picks: Pick[];
  walkedOut: boolean;
  /** Authored scenes only: how many beats are in play. */
  arcLength?: number;
  /** A meeting held again: its first move is the repair, and the opening as planned waits behind it. */
  repairing?: Turn[];
  /** The repair has been answered. It counts as a move of this meeting. */
  repaired?: true;
  /** The mid-room interrupt is on the table, and every other beat waits for it. */
  interrupting?: boolean;
  /** The interrupt has been answered. It comes once per room. */
  interrupted?: boolean;
  /**
   * People a weak or trap move cooled (QA round 4, A-406 and B-402: a trap often left the posture word unchanged). Each
   * reads Guarded until the learner wins them back with a strong move.
   */
  cold?: string[];
  /** People a strong move won over, or who trust somebody it won. Only they lean in. */
  warm?: string[];
  /** The dated step a buyer agreed in this meeting, and the turn they said it in (meetings 9 to 12). */
  commitment?: { signal: SignalId; turnId: string };
  /** "Hears" lines already shown in this meeting. Each shows once (QA round 4, A-404). */
  heard?: string[];
}

/** An objection's own answers, from the account, the layer or the learner's company. */
export type ObjectionAnswer = Omit<SeatObjection, 'line'> & { by?: string; asks?: ListenerDomain };

export interface RoomContext {
  sim: SimContext;
  rules: RoomRules;
  curriculum: Curriculum;
  vertical: DealVertical;
  mode: SessionMode;
  objections: string[];
  /** Who raises each objection and how it can be answered, by its line. */
  answers: Record<string, ObjectionAnswer>;
  roles: string[];
  /** Committee members who are not in this meeting: they never speak in it and the others talk about them (attendance.ts). */
  away: string[];
  labelFor: (key: string) => string;
  /** Set when the trajectory has an authored arc. The room then plays these beats instead of the generated plan. */
  arc: ArcScene | null;
  /** Set on the pillar's interrupt drill: someone new cuts in after the midpoint and changes the frame. */
  interrupt: (Interrupt & { hardStop?: true }) | null;
  /** Set on a meeting held again after a loss: who it lost, and the one move that has to come first. */
  repair?: RepairBeat;
  /** The meeting where a run of strong moves draws a harder question: one a pillar, from Pillar 2. */
  streak: boolean;
  /** The pillar in play, so a skill practised in two pillars plays this pillar's own lines. */
  tier: Tier;
  /** The company the learner sells for, when this path has its seat deal: its objections and its traps. */
  seat?: SeatDeal;
  /** This account's dated steps, by meeting (meetings 9 to 12). */
  commitments?: PathDeal['commitments'];
  /** People at the table with no line of their own when the meeting is played well. One of them can object, once. */
  silent: string[];
  /** The deal's first meeting stays calm: nobody silent speaks up in it. */
  calm?: true;
  /** The job the huddle pick covers (`withPrep`): nobody who guards it has a question left to raise on a soft answer. */
  prep?: ListenerDomain;
  /** People who walk in guarded, from the last meeting or from an event nobody answered. */
  guarded?: string[];
  /** Which attempt at this meeting this is. A retry turns the order of every beat's moves (QA round 4, A-410). */
  attempt?: number;
}

/** The move that comes before a lost meeting starts again (deal craft, 2026-12-26). */
export interface RepairBeat extends Omit<Interrupt, 'speaker' | 'catch'> {
  id: string;
  by: string;
}

/** One authored scene: a drill, a capstone, a fast-track capstone or a targeted retry. */
export interface ArcScene {
  arc: Arc;
  pillar: ArcPillar;
  kind: 'drill' | 'capstone';
  variant: 'full' | 'fast' | 'retry';
  title: string;
  setting: string;
  curveball: string | null;
  /** The scene's own peer proof (a field signal id), shown in the briefing in place of the planner's pick. */
  proof?: string;
  beats: ArcBeat[];
  cast: Record<string, CastMember>;
  /** Goal labels show in tier 1 and 2 drills only. The scaffold fades as the learner climbs. */
  scaffold: boolean;
}

export interface Outcome {
  kind: MoveKind;
  beatKind: BeatKind;
  verdict: string;
  why: string;
  elite: string;
  /** The buyer turn that counts as evidence from this move, if any. */
  evidence: { turnId: string; quote: string; level: 'partial' | 'verbatim'; label: string } | null;
  trust: 'up' | 'down';
  /** Authored beats only: the failure mode behind a wrong pick, and what the buyer said back. */
  failure?: { id: string; label: string; lesson: string };
  reply?: string;
  /** Who this strong move cooled, and why: they stand in the way of the person it won (rigor audit, wave 6). */
  cooled?: { role: string; why: string };
  /** A cross-examination lost: the signal the buyer took back, in words. */
  lost?: string;
  /** What the buyer actually heard, and who heard it: "CFO hears: ...". */
  heard?: { by: string; thought: string };
  /** The buyer's posture after this move. */
  posture: Posture;
  /** The person the huddle pick was for, on the first strong move: what you brought has won them. */
  readied?: string;
}

/** Openers set up the meeting and closers lock the next step. Everything else sits between signals. */
const OPENERS = ['upfront_contract', 'account_research', 'commercial_insight', 'answer_first'];
const CLOSERS = ['ramp_commit', 'adoption_plan', 'next_step_control'];
/** Discovery order for a boss fight: pain and numbers first, paper last. */
const BOSS_SIGNAL_ORDER: SignalId[] = ['identify_pain', 'metrics', 'decision_criteria', 'competition', 'champion', 'economic_buyer', 'decision_process', 'paper_process'];

function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function skillOf(curriculum: Curriculum, id: string): Skill {
  const skill = curriculum.skills.find((candidate) => candidate.id === id);
  if (!skill) throw new Error(`Unknown skill "${id}"`);
  return skill;
}

/** A skill as this pillar plays it: a later pillar's own lines replace the defaults, so no pillar replays another. */
export function skillAt(curriculum: Curriculum, id: string, tier: Tier): Skill {
  const skill = skillOf(curriculum, id);
  const own = skill.tiers?.[String(tier) as '2' | '3' | '4'];
  const later = skill.rep.replies_by_tier?.[String(tier) as '2' | '3' | '4'];
  if (later) return { ...skill, rep: { ...skill.rep, replies: { ...skill.rep.replies, ...later } } };
  if (!own) return skill;
  return {
    ...skill,
    talk_track: { ...skill.talk_track, strong: own.strong, weak: own.weak },
    rep: { ...skill.rep, buyer_line: own.buyer_line, off_move: own.off_move, replies: { ...skill.rep.replies, ...own.replies } },
    heard: { ...skill.heard, ...own.heard }
  };
}

/** A skill as this room plays it: the pillar's lines, then the company's signature trap on top. */
export function skillFor(rc: { curriculum: Curriculum; tier: Tier; seat?: SeatDeal }, id: string): Skill {
  const skill = skillAt(rc.curriculum, id, rc.tier);
  const trap = rc.seat?.traps[id];
  if (!trap) return skill;
  return { ...skill, rep: { ...skill.rep, off_move: trap.off_move, replies: { ...skill.rep.replies, trap: trap.reply } }, heard: { ...skill.heard, trap: trap.heard } };
}

/** Every objection this room can raise, with its answers: a company brings its own, a path its account's and its layer's. */
function objectionAnswers(cluster: Cluster, vertical: DealVertical, seat?: SeatDeal): Record<string, ObjectionAnswer> {
  if (seat) return Object.fromEntries(seat.objections.map(({ line, ...answer }) => [line, answer]));
  return Object.fromEntries([
    ...cluster.cluster_objections.map((line, index) => [line, cluster.objection_answers[index]!]),
    ...vertical.signature_objections.map((line, index) => [line, vertical.objection_answers[index]!])
  ]);
}

/** Who raises an objection: the person it belongs to, else whoever at the table guards that job, else the next in turn. */
function objector(rc: RoomContext, line: string, index: number): string {
  const { by, asks } = rc.answers[line] ?? {};
  const seated = present(rc);
  if (by && (seated.includes(by) || rc.arc)) return by;
  const fits = (role: string) => roleDomain(role) === asks;
  return (asks && (rc.silent.find(fits) ?? seated.find(fits))) ?? seated[index % seated.length] ?? 'Buyer';
}

/** The committee members sitting in this meeting. Somebody who is away raises nothing and walks out of nothing. */
function present(rc: RoomContext): string[] {
  return rc.roles.filter((role) => !rc.away.includes(role));
}

/** The people tied to this one, with their link. An authored room names people in full, so a title matches its end. */
function linkedTo(rc: RoomContext, role: string) {
  const seats = rc.arc ? Object.values(rc.arc.cast).map(castLabel) : rc.roles;
  const holds = (seat: string, title: string) => seat === title || seat.endsWith(`, ${title}`);
  return rc.vertical.buying_committee.flatMap(({ role: title, link }) => {
    const seat = seats.find((candidate) => holds(candidate, title));
    return seat && seat !== role && holds(role, link.to) ? [{ seat, link }] : [];
  });
}

/** A person as the table seats them. An authored room's replies name some people by title alone; the seat is "Name, Role". */
function seatOf(rc: RoomContext, speaker: string | undefined): string | undefined {
  const member = rc.arc && Object.values(rc.arc.cast).find((candidate) => candidate.role === speaker);
  return member ? castLabel(member) : speaker;
}

/** The deal's champion as this room names them. An authored deal's own, never the scenario's underneath: nobody there has met that person. */
export function championOf(rc: RoomContext): string {
  if (!rc.arc) return rc.vertical.buyer_reveals.champion.speaker;
  const { pillars } = rc.arc.arc;
  const pillar = pillars.find((each) => each.drills.some((drill) => drill.beats.some((beat) => beat.signal === 'champion')));
  const id = pillar?.drills.flatMap((drill) => drill.beats).find((beat) => beat.signal === 'champion')?.speaker;
  return castLabel(pillar?.cast.find((member) => member.id === id) ?? pillars[0]!.cast[0]!);
}

/** The room as your huddle pick left it: what you brought answers the people who guard that job. */
export function withPrep(rc: RoomContext, prep: ListenerDomain | null): RoomContext {
  return prep ? { ...rc, prep } : rc;
}

/** The job somebody at this table guards. An authored person's own question says it, where they have one. */
export function guards(rc: RoomContext, who: string): ListenerDomain {
  return Object.values(rc.answers).find((answer) => rc.arc && answer.by === who)?.asks ?? roleDomain(who);
}

/** Everybody at the table, the silent first: an authored room's people by name, a generated one's by role. */
function atTable(rc: RoomContext): string[] {
  const all = rc.arc ? Object.values(rc.arc.cast).map(castLabel).filter((who) => !rc.away.includes(who)) : present(rc);
  return [...rc.silent, ...all.filter((who) => !rc.silent.includes(who))];
}

/** Who at the table a pick is for, and which silent person it leaves with a question. The huddle says both before you walk in. */
export function prepReach(rc: RoomContext, prep: ListenerDomain): { ready: string | null; open: string | null } {
  const asking = rc.calm ? [] : silentQuestions(rc, rc.objections).map(({ by }) => by);
  const ready = readyFor(rc, prep);
  return { ready, open: asking.find((who) => who !== ready && guards(rc, who) !== prep) ?? null };
}

/** The person a pick is for: whoever guards that job, else who stands in for it: the signer for money, the veto for the rest. */
function readyFor(rc: RoomContext, prep: ListenerDomain): string | null {
  const table = atTable(rc);
  const signer = rc.arc ? null : rc.vertical.buyer_reveals.economic_buyer.speaker;
  const guarding = table.filter((who) => guards(rc, who) === prep);
  // Somebody who comes in guarded needs it most.
  const back = guarding.find((who) => rc.guarded?.includes(who));
  if (back) return back;
  if (prep === 'money') return guarding[0] ?? table.find((who) => who === signer) ?? null;
  const stand = rc.arc ? null : rc.vertical.veto_holder.role;
  return guarding.find((who) => who !== signer) ?? table.find((who) => who === stand && who !== signer && guards(rc, who) !== 'money') ?? guarding[0] ?? null;
}

/** The questions the silent people at this table hold, each with the person who would ask it. */
function silentQuestions(rc: RoomContext, lines: readonly string[]): { line: string; by: string }[] {
  return lines.map((line, index) => ({ line, by: objector(rc, line, index) })).filter(({ by }) => rc.silent.includes(by));
}

/**
 * The silent chair speaks (Benney, 2026-12-26). A soft answer that touches the job of somebody who has said nothing draws
 * their one question, unless what you brought already answers it. In an authored room a trap draws one from any of them.
 */
function silentObjection(rc: RoomContext, rs: RoomState): string | undefined {
  const pick = rs.picks.at(-1);
  if (rc.mode !== 'drill' || rc.calm || !pick || pick.kind === 'elite') return undefined;
  const touched = moveDomain(pick);
  const open = silentQuestions(rc, rc.objections.filter((line) => !said(rs.sim, line))).filter(({ by }) => !rc.prep || (guards(rc, by) !== rc.prep && by !== readyFor(rc, rc.prep)));
  return (open.find(({ by }) => guards(rc, by) === touched) ?? (rc.arc && pick.kind === 'trap' ? open[0] : undefined))?.line;
}

/** The next objection nobody has voiced: from someone whose job a miss touched, else someone left cold, else the next in line. */
function nextObjection(rc: RoomContext, rs: RoomState): string | undefined {
  const unsaid = rc.objections.filter((line) => !said(rs.sim, line));
  // An objection waits for the person it belongs to: it is only voiced by somebody else when nothing else is left.
  const theirs = unsaid.filter((line) => !rc.away.includes(rc.answers[line]?.by ?? ''));
  const fresh = theirs.length > 0 ? theirs : unsaid;
  const pick = rs.picks.at(-1);
  const touched = pick ? moveDomain(pick) : null;
  const by = (line: string) => objector(rc, line, rs.objectionIndex);
  const alarmed = silentObjection(rc, rs) ?? (touched ? fresh.find((line) => roleDomain(by(line)) === touched) : undefined);
  const cold = fresh.find((line) => rs.cold?.includes(by(line)));
  return (pick?.kind === 'elite' ? (cold ?? alarmed) : (alarmed ?? cold)) ?? fresh[0];
}

export function buildPlan(curriculum: Curriculum, rubric: Rubric, mode: SessionMode, drillIndex: number): PlanItem[] {
  const drills = mode === 'boss' ? rubric.drills : rubric.drills.slice(drillIndex, drillIndex + 1);
  if (drills.length === 0) throw new Error(`Tier ${rubric.tier} has no drill at index ${drillIndex}`);
  const signals =
    mode === 'boss' ? BOSS_SIGNAL_ORDER : [...new Set(drills.flatMap((drill) => drill.target_signals))];
  const practiced = [...new Set(drills.flatMap((drill) => drill.practices_skills))].filter(
    (id) => !curriculum.skills.find((skill) => skill.id === id)?.signal
  );
  const toItem = (id: string): PlanItem => (skillOf(curriculum, id).probes ? { kind: 'evidence', skillId: id } : { kind: 'rep', skillId: id });
  // Openers run in meeting order: the up-front contract, then research, then the point of view.
  const openers = practiced.filter((id) => OPENERS.includes(id)).sort((a, b) => OPENERS.indexOf(a) - OPENERS.indexOf(b)).map(toItem);
  const closers = practiced.filter((id) => CLOSERS.includes(id)).map(toItem);
  const middle = practiced.filter((id) => !OPENERS.includes(id) && !CLOSERS.includes(id)).map(toItem);
  const signalItems: PlanItem[] = signals.map((signal) => {
    const skill = curriculum.skills.find((candidate) => candidate.signal === signal);
    if (!skill) throw new Error(`No skill for signal ${signal}`);
    return { kind: 'signal', skillId: skill.id, signal };
  });
  const body: PlanItem[] = [];
  const length = Math.max(signalItems.length, middle.length);
  for (let i = 0; i < length; i += 1) {
    if (signalItems[i]) body.push(signalItems[i]!);
    if (middle[i]) body.push(middle[i]!);
  }
  return [...openers, ...body, ...closers];
}

function addBuyerTurn(sim: SimState, turn: Omit<Turn, 'id' | 'speaker'>): SimState {
  const full: Turn = { id: `turn-${sim.turns.length + 1}`, speaker: 'buyer', ...turn };
  return { ...sim, turns: [...sim.turns, full] };
}

/** The buyer's written answer to a move. Pin beats answer the settle and assume follow-ups. */
function replyTo(skill: Skill, beatKind: BeatKind, kind: MoveKind): string | undefined {
  const replies = skill.rep.replies;
  if (beatKind === 'pin' && kind === 'weak') return replies.settle ?? replies.weak;
  if (beatKind === 'pin' && kind === 'trap') return replies.assume ?? replies.trap;
  return kind === 'elite' ? replies.elite : replies[kind];
}

/** What the buyer heard in a move. Pin beats have their own settle and assume moves. */
function heardFor(skill: Skill, beatKind: BeatKind, kind: MoveKind): string {
  const heard = skill.heard;
  if (beatKind === 'pin' && kind === 'weak') return heard.settle ?? heard.weak;
  if (beatKind === 'pin' && kind === 'trap') return heard.assume ?? heard.trap;
  if (beatKind === 'pin' && kind === 'elite') return heard.pinned ?? heard.elite;
  return heard[kind];
}

/** True once any buyer has said this exact line in the meeting. */
function said(sim: SimState, content: string): boolean {
  return sim.turns.some((turn) => turn.speaker === 'buyer' && turn.content === content);
}

function itemDone(rs: RoomState, item: PlanItem): boolean {
  if (item.kind === 'signal') return rs.sim.bindings[item.signal].bars === 4;
  if (item.kind === 'evidence') return rs.sim.skillEvidence[item.skillId]?.level === 'verbatim';
  return false;
}

function repLines(rc: RoomContext, skillId: string): { buyer: string; strong: string } {
  const skill = skillFor(rc, skillId);
  const override = rc.vertical.rep_overrides?.[skillId];
  return { buyer: override?.buyer_line ?? skill.rep.buyer_line, strong: override?.strong ?? skill.talk_track.strong };
}

/** The buyer who raises a beat is the one who will answer it, so the thread stays with one person. */
function setupSpeaker(rc: RoomContext, item: PlanItem, cursor: number): string {
  if (item.kind === 'signal' || item.kind === 'commit') return rc.vertical.buyer_reveals[item.signal].speaker;
  const probe = item.kind === 'evidence' ? rc.sim.skillProbes?.find((candidate) => candidate.skill === item.skillId) : undefined;
  return probe?.reveal.speaker ?? rc.roles[cursor % rc.roles.length] ?? 'Buyer';
}

/** Skips finished items, then has the buyer set up the next beat with its own line. */
function settle(rc: RoomContext, rs: RoomState): RoomState {
  if (rc.arc) return settleArc(rc, rc.arc, rs);
  let next = rs;
  while (next.cursor < next.plan.length && itemDone(next, next.plan[next.cursor]!)) {
    next = { ...next, cursor: next.cursor + 1, attempts: 0 };
  }
  const item = next.plan[next.cursor];
  // Every beat opens on a buyer line: the skill's own setup for a rep or a fresh signal, the partial answer for a pin.
  const fresh = item && (item.kind === 'rep' || item.kind === 'commit' || (item.kind === 'signal' ? next.sim.bindings[item.signal].bars === 1 : !next.sim.skillEvidence[item.skillId]));
  if (!next.objection && !next.interrupting && !next.walkedOut && item && fresh) {
    const buyer = item.kind === 'commit' ? commitSet(rc, item).line : item.kind === 'signal' ? rc.vertical.buyer_reveals[item.signal].setup : repLines(rc, item.skillId).buyer;
    // Seller-led beats need no setup once the meeting is under way, and no buyer line is ever said twice.
    const sellerLed = item.kind !== 'commit' && skillFor(rc, item.skillId).rep.seller_led && next.sim.turns.length > 0;
    if (!sellerLed && !said(next.sim, buyer)) {
      next = { ...next, sim: addBuyerTurn(next.sim, { speakerRole: setupSpeaker(rc, item, next.cursor), content: buyer }) };
    }
  }
  return next;
}

export function startRoom(rc: RoomContext, sim: SimState, plan: PlanItem[]): RoomState {
  return settle(rc, {
    sim,
    mood: { ...rc.rules.mood.start },
    plan,
    cursor: 0,
    attempts: 0,
    objection: null,
    objectionIndex: 0,
    picks: [],
    walkedOut: false
  });
}

export function roomDone(rs: RoomState): boolean {
  return rs.walkedOut || (rs.cursor >= (rs.arcLength ?? rs.plan.length) && !rs.objection && !rs.interrupting && !rs.repairing);
}

function shuffleKey(seed: string, index: number, text: string): number {
  let h = 2166136261;
  const input = `${index}:${seed}:${text}`;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  // Final avalanche mix so adjacent indices never cluster in slot order.
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return h >>> 0;
}

function shuffle(moves: Move[], seed: string, attempt = 0): Move[] {
  let order = moves
    .map((_, index) => index)
    .sort((a, b) => shuffleKey(seed, a, moves[a]!.text) - shuffleKey(seed, b, moves[b]!.text));
  if (order.length === 3 && order[0] === 0 && shuffleKey(seed, 99, 'bal') % 5 === 0) {
    order = [order[1]!, order[2]!, order[0]!];
  }
  // A retry rotates the order, so every option sits somewhere new and a replay cannot run on memory (QA round 4, A-410).
  const turn = order.length > 0 ? attempt % order.length : 0;
  return [...order.slice(turn), ...order.slice(0, turn)].map((index) => moves[index]!);
}

/** The beat in play. A move the learner already tried on this beat is taken off the table, so no line is said twice. */
export function currentBeat(rc: RoomContext, rs: RoomState): Beat | null {
  const beat = beatInPlay(rc, rs);
  if (!beat) return null;
  const tried = new Set(rs.picks.filter((pick) => pick.beatId === beat.id).map((pick) => pick.text));
  return { ...beat, moves: beat.moves.filter((move) => !tried.has(move.text)) };
}

function beatInPlay(rc: RoomContext, rs: RoomState): Beat | null {
  if (roomDone(rs)) return null;
  if (rs.repairing && rc.repair) return repairBeat(rc, rc.repair);
  if (rs.interrupting && rc.interrupt) return interruptBeat(rc, rc.interrupt, rs);
  if (rc.arc && !rs.objection) return arcBeat(rc.arc, rs, rc.attempt);
  if (rs.objection) {
    const id = `objection-${rs.objectionIndex}`;
    const lines = rc.answers[rs.objection]!.moves;
    return {
      id,
      kind: 'objection',
      skillId: 'objection_handling',
      signal: null,
      moves: shuffle(
        [
          { kind: 'elite', text: lines.elite },
          { kind: 'weak', text: lines.weak },
          { kind: 'trap', text: lines.trap }
        ],
        `${id}:${rs.attempts}`,
        rc.attempt
      )
    };
  }
  const item = rs.plan[rs.cursor];
  if (!item) return null;
  if (item.kind === 'commit') return commitBeat(rc, item, rs);
  const skill = skillFor(rc, item.skillId);
  let kind: BeatKind;
  let moves: Move[];
  if (item.kind === 'rep') {
    kind = 'rep';
    moves = [
      { kind: 'elite', text: repLines(rc, item.skillId).strong },
      { kind: 'weak', text: skill.talk_track.weak },
      { kind: 'trap', text: skill.rep.off_move }
    ];
  } else {
    const opened = item.kind === 'signal' ? rs.sim.bindings[item.signal].bars === 3 : Boolean(rs.sim.skillEvidence[item.skillId]);
    const ladder = item.kind === 'signal' ? rc.vertical.talk_tracks[item.signal] : { open: skill.talk_track.strong, pin: skill.talk_track.pin ?? skill.talk_track.strong };
    kind = opened ? 'pin' : 'open';
    moves = opened
      ? [
          { kind: 'elite', text: ladder.pin },
          { kind: 'weak', text: skill.talk_track.settle ?? skill.talk_track.weak },
          { kind: 'trap', text: skill.talk_track.assume ?? skill.rep.off_move }
        ]
      : [
          { kind: 'elite', text: ladder.open },
          { kind: 'weak', text: skill.talk_track.weak },
          { kind: 'trap', text: skill.rep.off_move }
        ];
  }
  const id = `${rs.cursor}-${kind}-${item.skillId}`;
  moves = reworded(rc, item.skillId, kind, moves, `${id}:${lastBuyerLine(rs.sim)}`);
  if (kind === 'open' || kind === 'pin') moves = echoSwap(rc, moves, lastBuyerLine(rs.sim), id);
  return { id, kind, skillId: item.skillId, signal: item.kind === 'signal' ? item.signal : null, moves: shuffle(moves, `${id}:${rs.attempts}`, rc.attempt) };
}

const clamp = (value: number) => Math.max(0, Math.min(100, value));

/**
 * A wrong move in one of its wordings (QA round 5, LU-01): the skill's own line or a variant making the same mistake,
 * chosen per beat, so a player cannot learn the wrong lines by sight. A seat's own line (its rival's trap) stays as written.
 */
function reworded(rc: RoomContext, skillId: string, kind: BeatKind, moves: Move[], key: string): Move[] {
  const own = rc.curriculum.skills.find((skill) => skill.id === skillId);
  const variants = own?.variants;
  // Boss fights read red flags off the written traps, so they keep the original lines.
  if (!own || !variants || rc.mode !== 'drill') return moves;
  const field = (move: Move): keyof NonNullable<typeof variants> | null => {
    if (move.kind === 'weak') return kind === 'pin' && own.talk_track.settle ? 'settle' : 'weak';
    if (move.kind === 'trap') return kind === 'pin' && own.talk_track.assume ? 'assume' : 'off_move';
    return null;
  };
  const original = (name: keyof NonNullable<typeof variants>) => (name === 'off_move' ? own.rep.off_move : own.talk_track[name]);
  let out = moves;
  for (const move of moves) {
    const name = field(move);
    const options = name ? variants[name] : undefined;
    if (!name || !options?.length || move.text !== original(name)) continue;
    // Start from this beat's wording and fall back through the others, keeping every option within 2x of the rest.
    const wordings = [move.text, ...options];
    const start = hash(`${key}:${move.kind}`) % wordings.length;
    for (let step = 0; step < wordings.length; step += 1) {
      const text = wordings[(start + step) % wordings.length]!;
      const set = out.map((candidate) => (candidate === move || candidate.kind === move.kind ? { ...candidate, text } : candidate));
      if (withinTwice(set)) {
        out = set;
        break;
      }
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// Echo swap (QA round 4, selection 1). The strong move on an open or pin beat picks up the buyer's own words, so the
// option that repeated the buyer most was the best move 67% of the time and a drill could pass unread. One wrong move
// now plays the buyer's fact back first, then makes its own mistake. Its words, reply and lesson stay the skill's own.
// ---------------------------------------------------------------------------

const PRONOUNS: [RegExp, string][] = [
  [/\bI am\b/g, 'you are'],
  [/\bI was\b/g, 'you were'],
  [/\bI'm\b/g, "you're"],
  [/\bI've\b/g, "you've"],
  [/\bwe're\b/gi, "you're"],
  [/\bwe've\b/gi, "you've"],
  [/\bI\b/g, 'you'],
  [/\bwe\b/gi, 'you'],
  [/\bours\b/gi, 'yours'],
  [/\bour\b/gi, 'your'],
  [/\bmy\b/gi, 'your'],
  [/\bus\b/gi, 'you'],
  [/\bme\b/gi, 'you']
];
const wordCount = (text: string) => text.trim().split(/\s+/).length;

/** Plain statements in a buyer line that can be said back: whole sentences, and the first clause of a long one. */
function statements(line: string): string[] {
  const out: string[] = [];
  // A clause that opens on "if", "now that" or "because" is not a statement, so it cannot be said back alone.
  const whole = (text: string) => !/^(if|when|whenever|once|now that|because|although|though|as|while|unless|before|after|since|until|whether|so that|with|without|for|in|on|at|by|during|despite|given|from|over|under|so|then|right|okay|also|and|but|or)\b/i.test(text);
  for (const sentence of splitSentences(line)) {
    // A colon, semicolon or dash splits a thought in two, so half of it said back misleads.
    if (!sentence.endsWith('.') || /\byou\b|\byour\b|["“”:;—–]/i.test(sentence)) continue;
    const body = sentence.slice(0, -1);
    if (!whole(body)) continue;
    if (wordCount(body) >= 3 && wordCount(body) <= 16) out.push(body);
    // The first clause of a long statement, so a short strong move still has a short wrong move beside it.
    for (const clause of [body.split(/, /)[0]!, body.split(/ (?:and|but|so|because|which) /)[0]!]) {
      const trimmed = clause.replace(/,$/, '');
      if (trimmed !== body && whole(trimmed) && wordCount(trimmed) >= 3 && wordCount(trimmed) <= 12 && !out.includes(trimmed)) out.push(trimmed);
    }
  }
  return out;
}

/** A buyer statement said back from the seller's side ("We score on cost" becomes "you score on cost"). `plain` holds words that lower. */
export function restate(statement: string, plain: Set<string> = new Set()): string {
  let said = statement;
  for (const [pattern, swap] of PRONOUNS) said = said.replace(pattern, swap);
  // Lower the first word only when the deal writes it in lower case ("Legal" lowers; "AWS" and "Anthropic" stay).
  const [first = '', ...rest] = said.split(' ');
  const lower = /^[A-Z][a-z]+$/.test(first) && plain.has(first.toLowerCase());
  return [lower ? first.toLowerCase() : first, ...rest].join(' ');
}

// Openers that are never names, whatever the deal happens to write.
const COMMON = 'a an the it its this that these those there here neither nobody none nothing no not every everyone each most all both some half one two three four five last next today our we my legal finance security procurement'.split(' ');
const PLAIN = new WeakMap<object, Set<string>>();
/** Words the deal writes in lower case. Only these lower when they open a statement said back; names and products keep their capital. */
function plainWords(rc: RoomContext): Set<string> {
  const cached = PLAIN.get(rc.vertical);
  if (cached) return cached;
  const text = JSON.stringify(rc.vertical) + JSON.stringify(rc.seat ?? {}) + JSON.stringify(rc.curriculum.skills);
  const words = new Set([...COMMON, ...[...text.matchAll(/\b([a-z][a-z-]+)\b/g)].map((match) => match[1]!)]);
  PLAIN.set(rc.vertical, words);
  return words;
}

const STOP = new Set('the and for with are you your our we that this what how will would can does which who when from not have has was were they them their its'.split(' '));
const contentWords = (text: string) => new Set(text.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter((word) => word.length > 2 && !STOP.has(word)));

/** How many options are shorter than this one: 0 is the shortest. */
const lengthRank = (moves: Move[], text: string) => moves.filter((move) => move.text !== text && move.text.length < text.length).length;

function echoSwap(rc: RoomContext, moves: Move[], buyerLine: string, id: string): Move[] {
  if (rc.arc || rc.mode !== 'drill') return moves;
  const elite = moves.find((move) => move.kind === 'elite');
  if (!elite) return moves;
  // Say back just enough of the buyer: the shortest statement that repeats as many of the buyer's words as the strong
  // move does, so repeating the buyer stops pointing at the answer without making the wrong move long.
  const buyerWords = contentWords(buyerLine);
  const echoOf = (text: string) => [...contentWords(text)].filter((word) => buyerWords.has(word)).length;
  const need = echoOf(elite.text);
  const plain = plainWords(rc);
  const facts = statements(buyerLine)
    .map((statement) => ({ statement, echo: echoOf(statement) }))
    .sort((a, b) => Number(b.echo >= need) - Number(a.echo >= need) || (a.echo >= need ? a.statement.length - b.statement.length : b.echo - a.echo))
    .map(({ statement }) => restate(statement, plain));
  if (facts.length === 0) return moves;
  const seed = hash(`${id}:${buyerLine}`);
  const said = (move: Move, fact: string): Move | null => {
    const text = `${fact.charAt(0).toUpperCase()}${fact.slice(1)}. ${move.text}`;
    return wordCount(text) > 35 ? null : { ...move, text, base: move.text };
  };
  // One or both wrong moves say the buyer back, as a bare statement with no stock opener. "Got it:" and "So" once marked
  // a wrong move 97% of the time, and a bot that skipped them passed 63% of drills (QA round 5).
  const [first, second] = seed % 2 === 0 ? (['weak', 'trap'] as const) : (['trap', 'weak'] as const);
  const options: Move[][] = [];
  for (const fact of facts) {
    // The second statement must open differently, or the two wrong moves would start the same way.
    const stem = (text: string) => text.toLowerCase().split(/\s+/).slice(0, 3).join(' ');
    const fact2 = facts.find((candidate) => stem(candidate) !== stem(fact));
    options.push(moves.map((move) => (move.kind === first ? (said(move, fact) ?? move) : move)));
    options.push(moves.map((move) => (move.kind === second ? (said(move, fact) ?? move) : move)));
    if (fact2) options.push(moves.map((move) => (move.kind === first ? (said(move, fact) ?? move) : move.kind === second ? (said(move, fact2) ?? move) : move)));
  }
  // Form never gives the answer away: every option stays within 2x of the others, and a set that would push the strong
  // move down the length ranks is kept on half the beats, so no length rule (shortest, middle, longest) becomes the new tell.
  const before = lengthRank(moves, elite.text);
  const fits = options.filter((set) => set.some((move) => move.base) && withinTwice(set) && (lengthRank(set, elite.text) >= before || seed % 2 === 0));
  return fits[0] ?? moves;
}

const withinTwice = (moves: Move[]) => Math.max(...moves.map((move) => move.text.length)) <= 2 * Math.min(...moves.map((move) => move.text.length));

/** Progress in beats: a rep is one beat, a signal or a consumption number is two (open, then pin). */
export function roomProgress(rs: RoomState): { value: number; max: number } {
  // A walk-out stops the bar where the meeting ended (Round 14, A-014): it never fills to look like a finished meeting.
  if (rs.arcLength !== undefined) return { value: Math.min(rs.cursor, rs.arcLength), max: rs.arcLength };
  const units = (item: PlanItem) => (item.kind === 'rep' || item.kind === 'commit' ? 1 : 2);
  const max = rs.plan.reduce((sum, item) => sum + units(item), 0);
  let value = rs.plan.slice(0, rs.cursor).reduce((sum, item) => sum + units(item), 0);
  const item = rs.plan[rs.cursor];
  if (item && item.kind === 'signal' && rs.sim.bindings[item.signal].bars === 3) value += 1;
  if (item && item.kind === 'evidence' && rs.sim.skillEvidence[item.skillId]) value += 1;
  return { value: Math.min(value, max), max };
}

function lastBuyerLine(sim: SimState): string {
  return [...sim.turns].reverse().find((turn) => turn.speaker === 'buyer')?.content ?? '';
}

/** The posture of one person in the room: the room's mood, and Guarded for anyone a miss cooled until a strong move wins them back. */
export function postureFor(rs: RoomState, role: string | undefined): Posture {
  const base = posture(rs.mood, rs.walkedOut);
  return role && rs.cold?.includes(role) && (base === 'open' || base === 'leaning_in') ? 'guarded' : base;
}

/**
 * A seat at the table moves for its own reasons (progression audit, 2026-12-23; first said in Round 8, A-008). The room's
 * trust sets how far; who moves is whoever your own moves answered, and the people who trust them. Someone you have not
 * touched stays Open while the person beside them checks out or leans in.
 */
export function seatPostureFor(rs: RoomState, role: string): Posture {
  const felt = postureFor(rs, role);
  if (felt === 'gone') return felt;
  if (rs.cold?.includes(role)) return felt === 'checking_out' ? felt : 'guarded';
  return felt === 'leaning_in' && rs.warm?.includes(role) ? felt : 'open';
}

export function chooseMove(rc: RoomContext, rs: RoomState, index: number): { state: RoomState; outcome: Outcome } {
  const beat = currentBeat(rc, rs);
  const planned = rs.plan[rs.cursor];
  const move = beat?.moves[index];
  if (!beat || !move) throw new Error('No move to choose');
  const { state, outcome } =
    beat.kind === 'repair' && rc.repair ? chooseRepairMove(rc, rc.repair, rs, beat, move)
      : beat.kind === 'interrupt' && rc.interrupt ? chooseInterruptMove(rc, rc.interrupt, rs, beat, move)
      : rc.arc && rs.objection ? chooseArcAnswer(rc, rc.arc, rs, beat, move)
      : rc.arc ? chooseArcMove(rc, rc.arc, rs, beat, move)
      : planned?.kind === 'commit' && !rs.objection ? chooseCommitMove(rc, planned, rs, beat, move)
      : chooseGeneratedMove(rc, rs, beat, move);
  // Posture that bites: the person the move answered cools after a miss and warms only after a strong move.
  const by = seatOf(rc, outcome.heard?.by ?? [...rs.sim.turns].reverse().find((turn) => turn.speaker === 'buyer')?.speakerRole);
  const cold = new Set(rs.cold ?? []);
  // Won over one by one (progression audit, 2026-12-23): the person a strong move answered, and whoever trusts them.
  const warm = new Set(rs.warm ?? []);
  let cooled: Outcome['cooled'];
  if (by) {
    const moved = (who: string, up: boolean) => {
      (up ? warm : cold).add(who);
      (up ? cold : warm).delete(who);
    };
    moved(by, move.kind === 'elite');
    // Trust travels along the committee's own links. Whoever trusts this person warms and cools with them, and a report
    // follows a boss who is won over. From Pillar 2, proof won here cools whoever stands in this person's way, once.
    for (const { seat, link } of linkedTo(rc, by)) {
      if (move.kind === 'elite' && link.kind !== 'blocks') moved(seat, true);
      if (move.kind === 'trap' && link.kind === 'trusts') moved(seat, false);
      if (link.kind === 'blocks' && outcome.evidence?.level === 'verbatim' && rc.tier > 1 && rc.mode === 'drill' && !rs.collateral && !cooled && !cold.has(seat) && !rc.away.includes(seat)) {
        cooled = { role: seat, why: link.why };
        moved(seat, false);
      }
    }
  }
  // What you brought wins the person it was for, on the first strong move.
  const readied = rc.prep && move.kind === 'elite' && !rs.picks.some((pick) => pick.kind === 'elite') ? readyFor(rc, rc.prep) : null;
  // Somebody who came in guarded is won back by work done for them, unless this same move cooled them.
  if (readied && rc.guarded?.includes(readied) && cooled?.role !== readied) cold.delete(readied);
  if (readied && !cold.has(readied)) warm.add(readied);
  // A "hears" line is said once per meeting; a repeat is dropped rather than shown twice (QA round 4, A-404).
  const thought = outcome.heard?.thought;
  const repeat = thought !== undefined && (rs.heard ?? []).includes(thought);
  // The pick keeps the beat as it was seen, so a miss can be replayed word for word in daily reps (QA round 5, LU-19).
  const speaker = [...rs.sim.turns].reverse().find((turn) => turn.speaker === 'buyer')?.speakerRole;
  const picks = state.picks.map((pick, index) =>
    index === state.picks.length - 1 && index === rs.picks.length
      ? {
          ...pick,
          options: beat.moves.map((option) => option.text),
          ...(speaker ? { speaker } : {}),
          ...(outcome.heard ? { heard: outcome.heard } : {}),
          next: (pick.failure ? rc.curriculum.failureModes[pick.failure]?.next_time : undefined) ?? outcome.why,
          ...(outcome.evidence?.level === 'verbatim' ? { provenBy: outcome.evidence.turnId } : {})
        }
      : pick
  );
  const next = { ...state, picks, cold: [...cold], warm: [...warm], ...(cooled ? { collateral: true as const } : {}), heard: thought && !repeat ? [...(rs.heard ?? []), thought] : (rs.heard ?? []) };
  const { heard, ...rest } = outcome;
  return { state: next, outcome: { ...rest, ...(cooled ? { cooled } : {}), ...(readied && warm.has(readied) ? { readied } : {}), ...(heard && !repeat ? { heard } : {}), posture: postureFor(next, by) } };
}

function chooseGeneratedMove(rc: RoomContext, rs: RoomState, beat: Beat, move: Move): { state: RoomState; outcome: Outcome } {
  const elite = beat.moves.find((candidate) => candidate.kind === 'elite')!.text;
  const rules = rc.rules;
  const before = rs.sim;
  // The buyer answers the exact line the learner chose, and the person who was just speaking answers it.
  const own = beat.kind === 'objection' ? rc.answers[rs.objection!] : undefined;
  const ownReply = beat.kind === 'rep' && move.kind === 'elite' && beat.skillId ? rc.vertical.rep_overrides?.[beat.skillId]?.reply : undefined;
  const written = beat.kind === 'objection' ? own!.replies[move.kind] : ownReply ? ownReply : beat.skillId ? replyTo(skillFor(rc, beat.skillId), beat.kind, move.kind) : undefined;
  const reaction = written && !said(before, written) ? written : '';
  const reactionRole = [...before.turns].reverse().find((turn) => turn.speaker === 'buyer')?.speakerRole;
  const planned = rs.plan[rs.cursor];
  // Only the beat's own target can be revealed, so a question never draws an answer to a different one.
  // A wrong move never draws buyer proof, even when it plays the buyer's own words back (echo swap).
  const focus =
    move.kind !== 'elite' && beat.kind !== 'objection' && beat.kind !== 'rep'
      ? { skill: '' }
      : beat.kind === 'objection' || beat.kind === 'rep' || !planned
        ? {}
        : planned.kind === 'signal'
          ? { signal: planned.signal }
          : { skill: planned.skillId };
  const sim = sendLearnerMessage(rc.sim, before, move.text, { reaction, focus, ...(reactionRole ? { reactionRole } : {}) });

  const effect = rules.effects[move.kind];
  const handled = beat.kind === 'objection' && move.kind === 'elite';
  const mood: Mood = {
    trust: clamp(rs.mood.trust + effect.trust),
    risk: clamp(rs.mood.risk + effect.risk - (handled ? 25 : 0)),
    urgency: clamp(rs.mood.urgency + effect.urgency)
  };
  const pick: Pick = {
    beatId: beat.id,
    beatKind: beat.kind,
    skillId: beat.skillId,
    signal: beat.signal,
    kind: move.kind,
    text: move.text,
    elite,
    prompt: rs.objection ?? lastBuyerLine(before)
  };

  let next: RoomState = { ...rs, sim, mood, picks: [...rs.picks, pick] };
  const boss = rc.mode === 'boss';
  const item = rs.plan[rs.cursor];

  // Evidence this move produced for the beat's own target.
  let evidence: Outcome['evidence'] = null;
  if (item && beat.kind !== 'objection' && beat.kind !== 'rep') {
    if (item.kind === 'signal' && sim.bindings[item.signal].bars !== before.bindings[item.signal].bars) {
      const binding = sim.bindings[item.signal];
      const turn = sim.turns.find((candidate) => candidate.id === binding.transcript_turn_id);
      if (turn) evidence = { turnId: turn.id, quote: turn.content, level: binding.bars === 4 ? 'verbatim' : 'partial', label: rc.labelFor(item.signal) };
    }
    if (item.kind === 'evidence' && sim.skillEvidence[item.skillId]?.level !== before.skillEvidence[item.skillId]?.level) {
      const found = sim.skillEvidence[item.skillId]!;
      const turn = sim.turns.find((candidate) => candidate.id === found.transcript_turn_id);
      if (turn) evidence = { turnId: turn.id, quote: turn.content, level: found.level, label: rc.labelFor(item.skillId) };
    }
  }

  // Play it forward: a move stands. The buyer answers it, the beat closes and the meeting moves on,
  // so no beat is asked twice. An open beat that earns nothing skips its pin, since there is nothing to pin.
  if (beat.kind === 'objection') {
    next = settleStake(rc, { ...next, objection: null, attempts: 0, objectionIndex: next.objectionIndex + 1 }, move.kind === 'elite');
    const at = rs.stake ? next.sim.bindings[rs.stake.signal] : undefined;
    const turn = at && at.bars === 3 && before.bindings[at.signal].bars === 1 ? next.sim.turns.find((candidate) => candidate.id === at.transcript_turn_id) : undefined;
    if (turn) evidence = { turnId: turn.id, quote: turn.content, level: 'partial', label: rc.labelFor(turn.signal!) };
  } else if (evidence && evidence.level === 'partial') {
    next = { ...next, attempts: 0 };
  } else {
    next = { ...next, cursor: next.cursor + 1, attempts: 0 };
  }

  // The hidden buyer state talks back: a raised risk alarm becomes an objection, and boss fights add pressure on a beat.
  // An objection is raised once: the next one nobody has voiced yet, and a drill never stacks a second.
  const cadence = boss && next.picks.length % rules.mood.boss_objection_every === 0;
  const raised = next.sim.turns.some((turn) => turn.objection);
  const text = nextObjection(rc, next);
  // In a drill any trap alarms somebody, however well the meeting had gone.
  const alarmed = mood.risk >= rules.mood.objection_risk || (!boss && move.kind === 'trap') || (next.cursor < next.plan.length && Boolean(silentObjection(rc, next)));
  const run = rc.streak && next.cursor < next.plan.length && evidence?.level !== 'partial' && next.picks.length >= STREAK && next.picks.slice(-STREAK).every((made) => made.kind === 'elite');
  if (!next.objection && beat.kind !== 'objection' && (alarmed || cadence || run) && text && (boss || !raised)) {
    const role = objector(rc, text, next.objectionIndex);
    const stake = !boss && move.kind === 'trap' ? stakeOf(rs, next, item) : undefined;
    next = { ...next, objection: text, ...(stake ? { stake } : {}), sim: addBuyerTurn(next.sim, { speakerRole: role, content: text, objection: true }) };
  }
  // A buyer with no trust left ends the meeting, in a drill as in a boss fight.
  if (mood.trust <= rules.mood.walkout_trust) {
    const role = present(rc)[0] ?? 'Buyer';
    next = { ...next, objection: null, walkedOut: true, sim: addBuyerTurn(next.sim, { speakerRole: role, content: rules.walkout }) };
  }
  next = settle(rc, cutIn(rc, next));
  const lost = beat.kind === 'objection' && rs.stake && move.kind !== 'elite' && !next.walkedOut ? rs.stake.signal : undefined;

  const skill = beat.skillId ? skillFor(rc, beat.skillId) : undefined;
  const thought = beat.kind === 'objection' ? own!.heard[move.kind] : skill ? heardFor(skill, beat.kind, move.kind) : undefined;
  const verdict =
    move.kind === 'weak'
      ? rules.verdicts.weak
      : move.kind === 'trap'
        ? rules.verdicts.trap
        : beat.kind === 'objection'
          ? rules.verdicts.objection
          : evidence?.level === 'verbatim'
            ? rules.verdicts.proven
            : evidence
              ? rules.verdicts.partial
              : rules.verdicts.rep;
  return {
    state: next,
    outcome: {
      kind: move.kind,
      beatKind: beat.kind,
      verdict,
      why: beat.kind === 'objection' ? own!.why : (skill?.talk_track.move ?? ''),
      elite,
      evidence,
      trust: effect.trust >= 0 ? 'up' : 'down',
      posture: posture(next.mood, next.walkedOut),
      ...(lost ? { lost: rules.taken_back.replace('{signal}', rc.labelFor(lost)) } : {}),
      ...(thought ? { heard: { by: reactionRole ?? 'Buyer', thought } } : {})
    }
  };
}

/** What a trap puts at stake: the signal it was asked about, else the last one this meeting had opened or proven. */
function stakeOf(rs: RoomState, next: RoomState, item: PlanItem | undefined): RoomState['stake'] {
  const { bindings } = next.sim;
  if (item?.kind === 'signal') return bindings[item.signal].bars === 1 ? { signal: item.signal, cursor: rs.cursor } : { signal: item.signal };
  const held = [...next.sim.turns].reverse().find((turn) => turn.signal && bindings[turn.signal].transcript_turn_id === turn.id);
  return held ? { signal: held.signal! } : undefined;
}

/** Pays out the stake: a strong answer has the buyer open the lost signal after all, and any other takes the signal back. */
function settleStake(rc: RoomContext, rs: RoomState, held: boolean): RoomState {
  const { stake, ...rest } = rs;
  if (!stake) return rs;
  const { signal, cursor } = stake;
  if (!held) return { ...rest, sim: { ...rs.sim, bindings: { ...rs.sim.bindings, [signal]: { signal, bars: 1, transcript_turn_id: null, judge_rationale: 'The buyer took this back when their concern went unanswered.' } } } };
  if (cursor === undefined) return rest;
  const line = rc.vertical.buyer_reveals[signal];
  const id = `turn-${rs.sim.turns.length + 1}`;
  const sim: SimState = {
    ...rs.sim,
    turns: [...rs.sim.turns, { id, speaker: 'buyer', speakerRole: line.speaker, content: line.partial, reveal: 'partial', signal }],
    bindings: { ...rs.sim.bindings, [signal]: { signal, bars: 3, transcript_turn_id: id, judge_rationale: `Buyer acknowledged the issue without a metric or authority (${id}).` } },
    probed: [...new Set([...rs.sim.probed, signal])]
  };
  return { ...rest, sim, cursor };
}

/**
 * Skills whose own beat was not answered with the elite move first time in this meeting. A passed drill does not
 * prove these (QA 2026-11-30, B-009: a red-flag trap on Value messaging still showed it Proven, then Certified).
 */
/** Skills whose beat the learner actually played in this meeting. */
export function playedSkillIds(picks: Pick[]): string[] {
  return [...new Set(picks.filter((pick) => pick.skillId).map((pick) => pick.skillId!))];
}

export function missedSkillIds(picks: Pick[]): string[] {
  return [...new Set(picks.filter((pick) => pick.kind !== 'elite' && pick.skillId).map((pick) => pick.skillId!))];
}

/**
 * First-pick accuracy for a generated room: elite picks over every move the meeting offered.
 * A signal is worth two moves (open, then pin), so a missed open also forfeits its pin, and a
 * meeting cut short by a walkout counts the beats it never reached.
 */
export function firstPickScore(rs: RoomState): number {
  // An interrupt that fired is one more move the meeting offered.
  const interrupts = (rs.interrupted || rs.interrupting ? 1 : 0) + (rs.repaired || rs.repairing ? 1 : 0);
  if (rs.arcLength !== undefined) {
    const clean = rs.picks.filter((pick) => pick.kind === 'elite').length;
    const asked = rs.sim.turns.filter((turn) => turn.objection).length;
    return Math.round((100 * clean) / Math.max(1, rs.arcLength + interrupts + asked));
  }
  const units = [...rs.plan, ...(rs.cut ? [rs.cut] : [])].reduce((sum, item) => sum + (item.kind === 'rep' || item.kind === 'commit' ? 1 : 2), 0);
  const objections = rs.sim.turns.filter((turn) => turn.objection).length;
  const clean = rs.picks.filter((pick) => pick.kind === 'elite').length;
  return Math.round((100 * clean) / Math.max(1, units + objections + interrupts));
}

export type Posture = 'leaning_in' | 'open' | 'guarded' | 'checking_out' | 'gone';

/** The buyer's posture in one word, read from the hidden state after every move. */
export function posture(mood: Mood, walkedOut: boolean): Posture {
  if (walkedOut) return 'gone';
  if (mood.trust <= 25) return 'checking_out';
  if (mood.trust < 45 || mood.risk >= 50) return 'guarded';
  if (mood.trust >= 70) return 'leaning_in';
  return 'open';
}

/** How the buyer feels at the end, in words. The numbers stay hidden. */
export function trustLabel(mood: Mood, walkedOut: boolean): string {
  if (walkedOut) return 'Lost';
  if (mood.trust >= 75) return 'High';
  if (mood.trust >= 45) return 'Steady';
  return 'Low';
}

/**
 * What a lost meeting left to repair: who it lost, and their first line with the learner's own miss in the answers. The
 * set turns with every try, so holding a meeting again never opens on moves already played.
 */
function repairFor(curriculum: Curriculum, input: RoomInput, opener: Turn | undefined): RepairBeat | undefined {
  const kind = input.mode === 'drill' ? input.carry?.repair : undefined;
  if (!kind || !opener) return undefined;
  const words = curriculum.room.repair;
  const sets = words[kind];
  const at = (shuffleKey(`${input.clusterId}__${input.verticalId}__${input.seatId ?? ''}`, input.tier * 3 + input.drillIndex, 'repair') + (input.attempt ?? 1)) % sets.length;
  const { failure, open, lostTo } = input.carry!;
  const did = (failure && words.did[failure]) || (open && words.open[open]) || words.did_unknown;
  const set = sets[at]!;
  const say = (text: string) => text.replace('{did}', did);
  return { ...set, id: `repair-${kind}-${at + 1}`, by: lostTo ?? opener.speakerRole, moves: { elite: say(set.moves.elite), weak: say(set.moves.weak), trap: say(set.moves.trap) } };
}

/** Everything a session needs: the composed scenario, the room context and the opening state. */
export interface RoomInput {
  clusterId: ClusterId;
  verticalId: VerticalId;
  tier: Tier;
  mode: SessionMode;
  drillIndex: number;
  /** Authored capstones only: replay just these beats (a targeted retry). */
  beatIds?: string[];
  /** Authored capstones only: play the core beats, for a learner who cleared every drill cleanly. */
  fastTrack?: boolean;
  /** The company the learner sells for. Its seat deal, when written, plays the seller's side of the path. */
  seatId?: string;
  /**
   * Objections this path's buyers already raised in earlier meetings. A buyer never raises the same one twice on a
   * path (QA 2026-11-30, A-033, A-035 to A-037: one objection looped through every drill), so later drills meet the next.
   */
  heardObjections?: string[];
  /** Earlier attempts at this meeting. A retry turns every beat's option order, so it tests the skill, not memory. */
  attempt?: number;
  /** What the last drill on this pillar left behind (QA round 4, selection 4: the next meeting remembers). */
  carry?: Carry;
  /** Solo pressure mode: standard (default) or hostile_board (-15 opening trust, +10 risk). */
  difficulty?: import('./deal-debt').DifficultyMode;
}

/** The last meeting's proof and the people it left cold. Drills 2 and 3 open on it. */
export interface Carry {
  /** A verified buyer line from the previous drill, said by `speakerRole`. Shown, never graded again. */
  quote?: { content: string; speakerRole: string };
  /** People who ended the previous drill cooled. They open this one Guarded until a strong move wins them back. */
  cold?: string[];
  /** The meeting these come from, 1 to 12. */
  meeting?: number;
  /** This same meeting was held before and not won: how it ended. The buyers open on that. */
  repair?: 'walked_out' | 'no_step';
  /** Who that lost meeting lost: the buyer who left, else somebody it left guarded. */
  lostTo?: string;
  /** The learner's own miss in it, by failure mode, and the first signal it came for and never got. */
  failure?: string;
  open?: SignalId;
}

/** The start of a long line, cut at a sentence that still says something: "Yes." alone is not what anyone remembers. */
function openingWords(line: string): string {
  const parts = splitSentences(line);
  const enough = parts.findIndex((_, index) => wordCount(parts.slice(0, index + 1).join(' ')) >= 6);
  return enough < 0 ? line : parts.slice(0, enough + 1).join(' ');
}

/** A buyer's line short enough to quote back: whole, or cut to its first sentence when long. */
export function firstQuote(content: string): string {
  return wordCount(content) > 24 ? openingWords(content) : content;
}

const NUMBERISH = /\d|\b(one|two|three|four|five|six|seven|eight|nine|ten|twenty|hundred|thousand|million|percent)\b/i;

/**
 * What the previous drill of this pillar left behind: its newest session's verified buyer line (one with a number
 * first, cut to its first sentence when long) and the people it left cold. None before drill 2.
 */
export function carryFrom(
  sessions: { tier: number; mode: string; drillId: string | null; passed?: boolean; walkedOut?: true; transcript: { speaker: string; speakerRole: string; reveal?: string; content: string }[]; cold?: string[]; misses?: { failure?: string }[]; tested?: SignalId[]; bindings?: Partial<Record<SignalId, { bars: number }>> }[],
  tier: number,
  drillIds: string[],
  drillIndex: number
): Carry | undefined {
  const previous = drillIds[drillIndex - 1];
  // The deal remembers across pillars too (Round 7, T1: A-001, B-002, C-009): a pillar's first meeting carries the last
  // meeting of the pillar before it, so the account never resets between rungs.
  const last = previous
    ? [...sessions].reverse().find((session) => session.tier === tier && session.mode === 'drill' && session.drillId === previous)
    : tier > 1
      ? [...sessions].reverse().find((session) => session.tier === tier - 1 && session.mode === 'drill')
      : undefined;
  // The latest try at this same meeting, when it was lost: what happened there is what the room remembers now.
  const again = [...sessions].reverse().find((session) => session.tier === tier && session.mode === 'drill' && session.drillId === drillIds[drillIndex]);
  const lost = again && again.passed === false ? again : undefined;
  const here = (tier - 1) * 3 + drillIndex + 1;
  if (lost) {
    const buyers = lost.transcript.filter((turn) => turn.speaker === 'buyer').map((turn) => turn.speakerRole);
    const lostTo = lost.walkedOut ? buyers.at(-1) : (lost.cold?.at(-1) ?? buyers.at(-1));
    const failure = lost.misses?.filter((miss) => miss.failure).at(-1)?.failure;
    const open = lost.tested?.find((signal) => (lost.bindings?.[signal]?.bars ?? 1) < 4);
    return {
      meeting: here,
      repair: lost.walkedOut ? 'walked_out' : 'no_step',
      ...(lostTo ? { lostTo } : {}),
      ...(failure ? { failure } : {}),
      ...(open ? { open } : {}),
      ...(lost.cold?.length ? { cold: lost.cold } : {})
    };
  }
  if (!last) return undefined;
  const proof = last.transcript.filter((turn) => turn.speaker === 'buyer' && turn.reveal === 'verbatim');
  const turn = proof.find((candidate) => NUMBERISH.test(candidate.content)) ?? proof[0];
  const content = turn && firstQuote(turn.content);
  return {
    meeting: here - 1,
    ...(turn && content ? { quote: { content, speakerRole: turn.speakerRole } } : {}),
    ...(last.cold?.length ? { cold: last.cold } : {})
  };
}

/** Who speaks in a room played well: the people a learner meets in it, in order. */
function speakers(rc: RoomContext, state: RoomState): string[] {
  return [...new Set(playedWell(rc, state).filter((turn) => turn.speaker === 'buyer').map((turn) => turn.speakerRole))];
}

/** What a meeting of this deal (1 to 12) is there to win. An authored meeting sets its own targets. */
export function meetingTargets(curriculum: Curriculum, deal: { clusterId: ClusterId; verticalId: VerticalId; seatId?: string | null }, meeting: number): SignalId[] {
  const tier = Math.ceil(meeting / 3) as Tier;
  return setUpRoom(curriculum, { clusterId: deal.clusterId, verticalId: deal.verticalId, ...(deal.seatId ? { seatId: deal.seatId } : {}), tier, mode: 'drill', drillIndex: (meeting - 1) % 3 }).state.sim.targetSignals;
}

/** Every line of the meeting when each move is the strong one. */
function playedWell(rc: RoomContext, state: RoomState): Turn[] {
  let rs = state;
  for (let step = 0; step < 60 && !roomDone(rs); step += 1) {
    const beat = currentBeat(rc, rs);
    if (!beat) break;
    rs = chooseMove(rc, rs, Math.max(0, beat.moves.findIndex((move) => move.kind === 'elite'))).state;
  }
  return rs.sim.turns;
}

/** Everyone who speaks in this room when it is played well. The table seats them from the start, so a face never changes mid-meeting. */
export function meetingSpeakers(rc: RoomContext, state: RoomState): string[] {
  return speakers(rc, state);
}

/** True when a buyer's line comes from this seat: by key, by bare role, or as "Name, Role". */
export function seatSpeaks(seat: { key: string; role: string }, speaker?: string): boolean {
  if (!speaker) return false;
  if (seat.key === speaker) return true;
  return Boolean(seat.role) && (speaker === seat.role || speaker.endsWith(`, ${seat.role}`));
}

export interface CommitteeSeat {
  key: string;
  name: string;
  role: string;
  /** Someone outside the committee who speaks here: drawn after it, so no committee face moves (assignRoomArchetypes). */
  beside?: boolean;
  /** On the committee, not in this meeting (attendance.ts): they keep their name and face, and hold no chair. */
  away?: true;
}

const CHAIRS = 5;

/** The people actually at the table. Names and faces are always assigned over every seat, so nobody changes when one is empty. */
export function seated<T extends { away?: boolean }>(seats: readonly T[]): T[] {
  return seats.filter((seat) => !seat.away);
}

/** The seats at the table: the authored cast (or the path's personas), then anyone else who speaks. */
export function committeeSeats(scene: ArcScene | null, personas: { role: string }[], spoken: string[], away: readonly string[] = []): CommitteeSeat[] {
  const cast = scene ? Object.values(scene.cast).map((member) => ({ key: `${member.name}, ${member.role}`, name: member.name, role: member.role })) : [];
  const base = cast.length > 0 ? cast : personas.map((persona) => ({ key: persona.role, name: persona.role, role: '' }));
  const extra = [...new Set(spoken)].filter((role) => role && !base.some((seat) => seatSpeaks(seat, role))).map((role) => {
    const comma = role.indexOf(', ');
    return comma > 0 ? { key: role, name: role.slice(0, comma), role: role.slice(comma + 2), beside: true } : { key: role, name: role, role: '', beside: true };
  });
  // Whoever has spoken is in the room, whatever was said about them.
  const speaks = (seat: CommitteeSeat) => spoken.some((role) => seatSpeaks(seat, role));
  const seats: CommitteeSeat[] = [...base.map((seat) => (away.includes(seat.key) && !speaks(seat) ? { ...seat, away: true as const } : seat)), ...extra];
  // The table has five chairs. When more people are around it, the ones with nothing to say in this meeting give theirs up.
  let over = seated(seats).length - CHAIRS;
  return seats.reduceRight<CommitteeSeat[]>((kept, seat) => {
    const stands = over > 0 && !seat.away && !speaks(seat);
    if (stands) over -= 1;
    return [stands ? { ...seat, away: true } : seat, ...kept];
  }, []);
}

/**
 * The one line a drill's debrief ends on: who is waiting in the next meeting. Someone who was not at this table "joins"
 * (Round 11, A-015: a seat who sat silent here is already in the room, so they are "waiting"); otherwise the person who
 * opens it "is waiting". `seats` is the next meeting's table, so the joiner keeps one face and name from the debrief to
 * the huddle and the room (A-013). Nothing after the third drill, where the pillar recap comes next.
 */
export function whoIsNext(curriculum: Curriculum, input: RoomInput): { role: string; joins: boolean; signals: SignalId[]; seats: CommitteeSeat[] } | null {
  if (input.mode !== 'drill' || input.drillIndex >= 2) return null;
  const current = setUpRoom(curriculum, { ...input, attempt: 0, carry: undefined });
  const next = setUpRoom(curriculum, { ...input, drillIndex: input.drillIndex + 1, attempt: 0, carry: undefined });
  const here = speakers(current.rc, current.state);
  const there = speakers(next.rc, next.state);
  const table = seated(committeeSeats(current.rc.arc, current.payload.personas, here, current.rc.away));
  const fresh = there.find((role) => !table.some((seat) => seatSpeaks(seat, role)));
  // Why it matters: the signals that meeting is about (QA round 5, LU-04: the line named who, never why).
  const signals = next.state.sim.targetSignals;
  const seats = committeeSeats(next.rc.arc, next.payload.personas, there, next.rc.away);
  if (fresh) return { role: fresh, joins: true, signals, seats };
  const opener = there[0];
  return opener ? { role: opener, joins: false, signals, seats } : null;
}

const OBJECTION_STOP = new Set(['about', 'already', 'another', 'there', 'these', 'their', 'which', 'would', 'where', 'while', 'every', 'could', 'should']);
const objectionWords = (line: string) =>
  new Set(line.toLowerCase().replace(/[^a-z ]/g, ' ').split(/\s+/).filter((word) => word.length > 3 && !OBJECTION_STOP.has(word)));

/**
 * True when two objections raise the same concern in other words ("Our warehouse already has vector search" and "Our
 * warehouse already runs vector search on this data"), so a path never raises one concern twice (R2: A-033 still
 * broken after round 1, because only identical lines were skipped).
 */
export function sameObjection(a: string, b: string): boolean {
  if (a === b) return true;
  const x = objectionWords(a);
  const y = objectionWords(b);
  const shared = [...x].filter((word) => y.has(word)).length;
  return shared >= 3 && shared / Math.min(x.size, y.size) >= 0.5;
}

/** The queue with every objection already heard on the path, or already earlier in the queue, left out. */
export function freshObjections(queue: string[], heard: string[]): string[] {
  return queue.reduce<string[]>((kept, line) => ([...heard, ...kept].some((other) => sameObjection(line, other)) ? kept : [...kept, line]), []);
}

/** Every objection a buyer raised in this path's saved meetings. */
export function objectionsHeard(sessions: { transcript: { objection?: boolean; content: string }[] }[]): string[] {
  return [...new Set(sessions.flatMap((session) => session.transcript.filter((turn) => turn.objection).map((turn) => turn.content)))];
}

export function setUpRoom(curriculum: Curriculum, input: RoomInput): { payload: ScenarioPayload; rc: RoomContext; state: RoomState } {
  const cluster = curriculum.clusters[input.clusterId];
  const scenario = scenarioFor(curriculum, input.clusterId, input.verticalId, input.seatId);
  const seat = seatDealFor(curriculum, input.clusterId, input.verticalId, input.seatId);
  const vertical = dealVertical(curriculum.verticals[input.verticalId], scenario, input.tier, input.mode === 'drill' ? input.drillIndex : undefined, seat, seatRoomLine(input.clusterId, input.seatId, input.verticalId));
  const rubric = curriculum.rubrics[input.tier];
  const payload = composeScenario({ cluster, vertical, rubric, mode: input.mode, drillIndex: input.drillIndex, ...(seat ? { seat } : {}) });
  const signals = signalDefinitions(curriculum);
  const roles = payload.personas.map((persona) => persona.role);
  const plan = buildPlan(curriculum, rubric, input.mode, input.drillIndex);
  const evidenceSkills = new Set(plan.filter((item) => item.kind === 'evidence').map((item) => item.skillId));
  // Objections come from the hidden buyer state, so the simulator's own cadence is switched off.
  // Consumption numbers are only in play when this session teaches them, so the buyer never answers an off-topic question.
  const sim: SimContext = {
    vertical,
    signals,
    objections: [],
    personaRoles: roles,
    skillProbes: buildSkillProbes(curriculum, scenario).filter((probe) => evidenceSkills.has(probe.skill))
  };
  const labelFor = (key: string) =>
    signals.find((signal) => signal.id === key)?.label ?? curriculum.skills.find((skill) => skill.id === key)?.label ?? key;
  const arcScene = arcSceneFor(curriculum, input);
  const meeting = (input.tier - 1) * 3 + input.drillIndex + 1;
  const interrupt = interruptFor(curriculum, input);
  // An authored deal's silent people ask their own questions: the scenario underneath belongs to another committee.
  const questions = arcScene ? (arcScene.arc.silent_objections ?? []) : [];
  const heard = arcScene && input.mode === 'drill' ? firstHeard(arcScene.arc.pillars) : null;
  if (!arcScene && input.mode === 'drill' && scenario.deal.commitments && meeting >= 9) {
    plan.push({ kind: 'commit', skillId: 'next_step_control', signal: COMMIT_SIGNAL[meeting as CommitMeeting], meeting: meeting as CommitMeeting });
  }
  const rc: RoomContext = {
    sim,
    rules: curriculum.room,
    curriculum,
    vertical,
    ...(scenario.deal.commitments ? { commitments: { ...scenario.deal.commitments, ...seat?.commitments } } : {}),
    mode: input.mode,
    answers: arcScene ? Object.fromEntries(questions.map(({ line, ...answer }) => [line, answer])) : objectionAnswers(cluster, vertical, seat),
    objections: freshObjections(arcScene ? questions.map(({ line }) => line) : payload.objection_queue, input.heardObjections ?? []),
    roles,
    away: arcScene ? awayFromScene(arcScene, (id) => (heard?.get(id) ?? 0) > meeting, Boolean(interrupt)) : [],
    silent: [],
    ...(meeting === 1 ? { calm: true as const } : {}),
    labelFor,
    arc: arcScene,
    interrupt,
    streak: !arcScene && input.mode === 'drill' && input.drillIndex === pressureFor(curriculum, input).streak,
    tier: input.tier,
    ...(seat ? { seat } : {}),
    ...(input.attempt ? { attempt: input.attempt } : {})
  };
  // A person the last drill left cold opens this one Guarded (QA round 4, selection 4).
  const carried = (state: RoomState): RoomState => {
    const repair = repairFor(curriculum, input, state.sim.turns[0]);
    if (repair) rc.repair = repair;
    const left = input.mode === 'drill' ? (input.carry?.cold ?? []) : [];
    // In this meeting: seated, cast in its arc, or someone who only speaks (a finance lead who joins for one line).
    const voices = left.length > 0 ? speakers(rc, state) : [];
    const cold = left.filter((role) => rc.roles.includes(role) || voices.includes(role) || Object.values(rc.arc?.cast ?? {}).some((member) => member.role === role || castLabel(member) === role)).map((role) => seatOf(rc, role)!);
    if (cold.length) rc.guarded = cold;
    const mood = hostileInitialMood(state.mood, input.difficulty);
    return {
      ...state,
      mood,
      ...(rc.repair ? { repairing: state.sim.turns, sim: { ...state.sim, turns: [{ id: 'turn-1', speaker: 'buyer' as const, speakerRole: rc.repair.by, content: rc.repair.line }] } } : {}),
      ...(cold.length ? { cold } : {})
    };
  };
  if (arcScene) {
    // Somebody the deal has not introduced yet asks nothing, even where they hold a chair.
    const voices = new Set(arcScene.beats.flatMap((beat) => [beat.speaker, ...beat.options.map((option) => option.reply_by)]));
    rc.silent = Object.values(arcScene.cast)
      .filter((member) => !voices.has(member.id) && (heard?.get(member.id) ?? 0) <= meeting && member.role !== interrupt?.speaker)
      .map(castLabel)
      .filter((who) => !rc.away.includes(who) && who !== interrupt?.speaker);
  }
  if (arcScene) return { payload, rc, state: carried(startArcRoom(rc, arcScene, input.mode)) };
  // The first beat's buyer line opens the meeting, so the generic simulator opener is dropped.
  const opened = startSimulation(sim, { mode: input.mode, targetSignals: payload.target_signals });
  const start = startRoom(rc, { ...opened, turns: [] }, plan);
  // A generated meeting is written by the deal's facts, so who is missing is read from the meeting itself, played well.
  const turns = playedWell(rc, start);
  rc.away = awayFrom(roles.map((role) => ({ role })), ({ role }) => turns.some((turn) => turn.speakerRole === role), turns.map((turn) => turn.content)).map(({ role }) => role);
  rc.silent = present(rc).filter((role) => !turns.some((turn) => turn.speakerRole === role));
  const state = carried(start);
  return { payload, rc, state };
}

// ---------------------------------------------------------------------------
// Authored arcs. One account runs through all four pillars, each beat is written
// by hand, and every wrong option is tied to a named failure mode with its own
// buyer reply. Proof still comes only from buyer turns.
// ---------------------------------------------------------------------------

export { arcFor };

export function arcPillar(curriculum: Curriculum, clusterId: ClusterId, verticalId: VerticalId, tier: Tier, seatId?: string): ArcPillar | null {
  return arcFor(curriculum, clusterId, verticalId, seatId)?.pillars.find((pillar) => pillar.tier === tier) ?? null;
}

function arcSceneFor(curriculum: Curriculum, input: RoomInput): ArcScene | null {
  const arc = arcFor(curriculum, input.clusterId, input.verticalId, input.seatId);
  if (!arc) return null;
  const pillar = arc.pillars.find((candidate) => candidate.tier === input.tier);
  if (!pillar) throw new Error(`Arc ${arc.id} has no tier ${input.tier}`);
  const cast = Object.fromEntries(pillar.cast.map((member) => [member.id, member]));
  if (input.mode === 'drill') {
    const drill = pillar.drills[input.drillIndex];
    if (!drill) throw new Error(`Arc ${arc.id} tier ${input.tier} has no drill ${input.drillIndex + 1}`);
    return { arc, pillar, kind: 'drill', variant: 'full', title: drill.title, setting: drill.setting, curveball: null, ...(drill.proof ? { proof: drill.proof } : {}), beats: drill.beats, cast, scaffold: pillar.tier <= 2 };
  }
  const all = pillar.capstone.beats;
  const variant: ArcScene['variant'] = input.beatIds?.length ? 'retry' : input.fastTrack ? 'fast' : 'full';
  const beats = variant === 'retry' ? all.filter((beat) => input.beatIds!.includes(beat.id)) : variant === 'fast' ? all.filter((beat) => beat.core) : all;
  if (beats.length === 0) throw new Error(`Arc ${arc.id} tier ${input.tier} capstone has no beats to play`);
  return {
    arc,
    pillar,
    kind: 'capstone',
    variant,
    title: pillar.capstone.title,
    setting: pillar.capstone.setting,
    curveball: pillar.capstone.curveball,
    beats,
    cast,
    scaffold: false
  };
}

/** The beats a session must get right first time to pass: core beats in a capstone, every beat in a retry. */
export function requiredBeats(scene: ArcScene): ArcBeat[] {
  return scene.kind === 'capstone' && scene.variant !== 'retry' ? scene.beats.filter((beat) => beat.core) : scene.beats;
}

function eliteOf(beat: ArcBeat) {
  return beat.options.find((option) => option.kind === 'elite')!;
}

function signalKey(key: string | undefined): SignalId | null {
  return key && (SIGNAL_IDS as readonly string[]).includes(key) ? (key as SignalId) : null;
}

function castLabel(member: CastMember | undefined): string {
  return member ? `${member.name}, ${member.role}` : 'Buyer';
}

function startArcRoom(rc: RoomContext, scene: ArcScene, mode: SessionMode): RoomState {
  const graded = scene.kind === 'drill' ? scene.beats : requiredBeats(scene);
  const targetSignals = [...new Set(graded.map((beat) => signalKey(eliteOf(beat).evidence?.key)).filter((signal): signal is SignalId => Boolean(signal)))];
  const base = startSimulation(rc.sim, { mode, targetSignals });
  const required = requiredBeats(scene).length;
  const sim: SimState = { ...base, turns: [], authored: { flags: [], beats: scene.beats.length, clean: 0, required, requiredClean: 0 } };
  return settleArc(rc, scene, {
    sim,
    mood: { ...rc.rules.mood.start },
    plan: [],
    cursor: 0,
    attempts: 0,
    objection: null,
    objectionIndex: 0,
    picks: [],
    walkedOut: false,
    arcLength: scene.beats.length
  });
}

/** Has the speaker of the next beat say their line, once. Lines are unique across an arc, so content identifies them. */
function settleArc(rc: RoomContext, scene: ArcScene, rs: RoomState): RoomState {
  if (rs.walkedOut || rs.interrupting || rs.objection) return rs;
  const beat = scene.beats[rs.cursor];
  if (!beat || rs.sim.turns.some((turn) => turn.speaker === 'buyer' && turn.content === beat.line)) return rs;
  return { ...rs, sim: addBuyerTurn(rs.sim, { speakerRole: castLabel(scene.cast[beat.speaker]), content: beat.line }) };
}

function arcBeat(scene: ArcScene, rs: RoomState, attempt?: number): Beat | null {
  const beat = scene.beats[rs.cursor];
  if (!beat) return null;
  const level = eliteOf(beat).evidence?.level;
  const kind: BeatKind = level === 'partial' ? 'open' : level === 'verbatim' ? 'pin' : 'rep';
  return {
    id: beat.id,
    kind,
    skillId: beat.skill,
    signal: beat.signal ?? null,
    moves: shuffle(beat.options.map((option) => ({ kind: option.kind, text: option.text })), `${beat.id}:${rs.attempts}`, attempt),
    speaker: scene.cast[beat.speaker],
    goal: scene.scaffold ? beat.goal : undefined,
    whisper: beat.whisper
  };
}

function chooseArcMove(rc: RoomContext, scene: ArcScene, rs: RoomState, beat: Beat, move: Move): { state: RoomState; outcome: Outcome } {
  const authored = scene.beats[rs.cursor]!;
  const option = authored.options.find((candidate) => candidate.text === move.text)!;
  const elite = eliteOf(authored);
  const rules = rc.rules;
  const before = rs.sim;

  let sim: SimState = {
    ...before,
    turns: [...before.turns, { id: `turn-${before.turns.length + 1}`, speaker: 'learner', speakerRole: 'You', content: move.text }],
    learnerMessages: [...before.learnerMessages, move.text]
  };
  const evidenceKey = option.evidence?.key;
  const signal = signalKey(evidenceKey);
  const reply: Turn = {
    id: `turn-${sim.turns.length + 1}`,
    speaker: 'buyer',
    speakerRole: castLabel(scene.cast[option.reply_by ?? authored.speaker]),
    content: option.reply,
    ...(option.proof_span ? { proofSpan: option.proof_span } : {}),
    ...(option.evidence ? { reveal: option.evidence.level } : {}),
    ...(signal ? { signal } : evidenceKey ? { skill: evidenceKey } : {})
  };
  sim = { ...sim, turns: [...sim.turns, reply] };
  if (authored.signal && !sim.probed.includes(authored.signal)) sim = { ...sim, probed: [...sim.probed, authored.signal] };

  let evidence: Outcome['evidence'] = null;
  if (option.evidence && evidenceKey) {
    const { level } = option.evidence;
    if (signal) {
      sim = {
        ...sim,
        bindings: {
          ...sim.bindings,
          [signal]: {
            signal,
            bars: level === 'verbatim' ? 4 : Math.max(3, sim.bindings[signal].bars) as 3 | 4,
            transcript_turn_id: reply.id,
            judge_rationale: level === 'verbatim' ? `Buyer stated the signal in their own words (${reply.id}).` : `Buyer acknowledged the issue without a metric or authority (${reply.id}).`
          }
        }
      };
    } else {
      sim = { ...sim, skillEvidence: { ...sim.skillEvidence, [evidenceKey]: { skill: evidenceKey, level, transcript_turn_id: reply.id } } };
    }
    evidence = { turnId: reply.id, quote: reply.content, level, label: rc.labelFor(evidenceKey) };
  }

  const firstTry = rs.attempts === 0;
  const clean = firstTry && option.kind === 'elite';
  const isRequired = requiredBeats(scene).some((candidate) => candidate.id === authored.id);
  const counts = sim.authored!;
  sim = {
    ...sim,
    authored: {
      ...counts,
      clean: counts.clean + (clean ? 1 : 0),
      requiredClean: counts.requiredClean + (clean && isRequired ? 1 : 0),
      flags: option.flag && !counts.flags.includes(option.flag) ? [...counts.flags, option.flag] : counts.flags
    }
  };

  const effect = rules.effects[option.kind];
  const mood: Mood = {
    trust: clamp(rs.mood.trust + effect.trust),
    risk: clamp(rs.mood.risk + effect.risk),
    urgency: clamp(rs.mood.urgency + effect.urgency)
  };
  const prompt = lastBuyerLine(before);
  const pick: Pick = {
    beatId: authored.id,
    beatKind: beat.kind,
    skillId: authored.skill,
    signal: authored.signal ?? null,
    kind: option.kind,
    text: option.text,
    elite: elite.text,
    prompt,
    ...(option.failure ? { failure: option.failure } : {})
  };

  // Play it forward: every pick stands and the scene moves on.
  let next: RoomState = { ...rs, sim, mood, picks: [...rs.picks, pick], cursor: rs.cursor + 1, attempts: 0, ...(option.commits && signal ? { commitment: { signal, turnId: reply.id } } : {}) };
  const question = next.cursor < scene.beats.length && !next.sim.turns.some((turn) => turn.objection) ? silentObjection(rc, next) : undefined;
  if (mood.trust <= rules.mood.walkout_trust) {
    const role = castLabel(scene.cast[authored.speaker]);
    next = { ...next, walkedOut: true, sim: addBuyerTurn(next.sim, { speakerRole: role, content: rules.walkout }) };
  } else if (question) {
    next = { ...next, objection: question, sim: addBuyerTurn(next.sim, { speakerRole: objector(rc, question, 0), content: question, objection: true }) };
  }
  next = settleArc(rc, scene, cutIn(rc, next));

  const mode = option.failure ? rc.curriculum.failureModes[option.failure] : undefined;
  const verdict =
    option.kind === 'weak'
      ? rules.verdicts.weak
      : option.kind === 'trap'
        ? rules.verdicts.trap
        : evidence?.level === 'verbatim'
          ? rules.verdicts.proven
          : evidence
            ? rules.verdicts.partial
            : rules.verdicts.rep;
  return {
    state: next,
    outcome: {
      kind: option.kind,
      beatKind: beat.kind,
      verdict,
      why: authored.why,
      elite: elite.text,
      evidence,
      trust: effect.trust >= 0 ? 'up' : 'down',
      reply: option.reply,
      posture: posture(next.mood, next.walkedOut),
      ...(option.kind === 'elite' && authored.skill ? { heard: { by: scene.cast[option.reply_by ?? authored.speaker]?.role ?? 'Buyer', thought: skillOf(rc.curriculum, authored.skill).heard.elite } } : {}),
      ...(mode ? { failure: mode } : {})
    }
  };
}

/** The answer to a silent person's question in an authored room. It carries no proof: it settles them, or cools them. */
function chooseArcAnswer(rc: RoomContext, scene: ArcScene, rs: RoomState, beat: Beat, move: Move): { state: RoomState; outcome: Outcome } {
  const { rules } = rc;
  const line = rs.objection!;
  const own = rc.answers[line]!;
  const by = objector(rc, line, rs.objectionIndex);
  const said = rs.sim.turns.length;
  const reply: Turn = { id: `turn-${said + 2}`, speaker: 'buyer', speakerRole: by, content: own.replies[move.kind] };
  const sim: SimState = {
    ...rs.sim,
    turns: [...rs.sim.turns, { id: `turn-${said + 1}`, speaker: 'learner', speakerRole: 'You', content: move.text }, reply],
    learnerMessages: [...rs.sim.learnerMessages, move.text]
  };
  const effect = rules.effects[move.kind];
  const mood: Mood = { trust: clamp(rs.mood.trust + effect.trust), risk: clamp(rs.mood.risk + effect.risk), urgency: clamp(rs.mood.urgency + effect.urgency) };
  const pick: Pick = { beatId: beat.id, beatKind: 'objection', skillId: beat.skillId, signal: null, kind: move.kind, text: move.text, elite: own.moves.elite, prompt: line };
  let next: RoomState = { ...rs, sim, mood, picks: [...rs.picks, pick], objection: null, objectionIndex: rs.objectionIndex + 1 };
  if (mood.trust <= rules.mood.walkout_trust) next = { ...next, walkedOut: true, sim: addBuyerTurn(next.sim, { speakerRole: by, content: rules.walkout }) };
  next = settleArc(rc, scene, cutIn(rc, next));
  return {
    state: next,
    outcome: {
      kind: move.kind,
      beatKind: 'objection',
      verdict: move.kind === 'elite' ? rules.verdicts.objection : rules.verdicts[move.kind],
      why: own.why,
      elite: own.moves.elite,
      evidence: null,
      trust: effect.trust >= 0 ? 'up' : 'down',
      reply: reply.content,
      posture: posture(next.mood, next.walkedOut),
      heard: { by, thought: own.heard[move.kind] }
    }
  };
}

// ---------------------------------------------------------------------------
// The mid-room interrupt (the twist beat). On one drill of every pillar, once the
// meeting passes its midpoint, someone new cuts in and changes the frame. The
// learner answers them before the meeting goes on. It never carries proof: it
// tests whether the seller holds the deal when the ground moves.
// ---------------------------------------------------------------------------

/**
 * Which drill of a pillar brings which pressure (rigor audit, wave 6: curveballs always landed on the second meeting, so
 * they surprised nobody). Seeded by the deal, so it holds through a retry and differs between deals. The opening meeting
 * stays calm, and an authored room's curveball never comes before the scene it follows. A run of strong moves draws its
 * question in another meeting of the pillar, and the third takes the deal's one hard stop.
 */
export function pressureFor(curriculum: Curriculum, input: Omit<RoomInput, 'mode' | 'drillIndex' | 'beatIds' | 'fastTrack'>): { interrupt: number; streak: number | null; hardStop: number | null } {
  const { clusterId, verticalId, seatId, tier } = input;
  const id = `${clusterId}__${verticalId}__${seatId ?? ''}`;
  const authored = arcFor(curriculum, clusterId, verticalId, seatId) !== null;
  // Someone new changes the frame, so it lands where the person who cuts in is not already answering the questions.
  const scenario = scenarioFor(curriculum, clusterId, verticalId, seatId);
  const speaker = curriculum.interrupts[scenario.id]?.[String(tier) as '1' | '2' | '3' | '4']?.speaker;
  const reveals = { ...scenario.deal.buyer_reveals, ...scenario.deal.tier_overrides?.[String(tier)]?.buyer_reveals };
  // The second signer speaks in meeting 10 where nobody else gives them a voice, so that meeting takes no other pressure.
  const second = tier === CO_SIGN.tier && silentCoSigner(curriculum, input) !== null;
  const early = tier === 1 || authored || second ? [1, 2] : [0, 1, 2];
  const open = authored ? early : early.filter((index) => !curriculum.rubrics[tier].drills[index]!.target_signals.some((signal) => reveals[signal].speaker === speaker));
  const pool = open.length > 0 ? open : [1];
  const interrupt = pool[shuffleKey(id, tier, 'interrupt') % pool.length]!;
  if (tier === 1 || authored) return { interrupt, streak: null, hardStop: null };
  const rest = [0, 1, 2].filter((index) => index !== interrupt);
  const first = shuffleKey(id, tier, 'streak') % 2;
  const stops = tier === 2 + (shuffleKey(id, 0, 'hard stop') % 3);
  if (second) return { interrupt, streak: stops ? null : 3 - interrupt, hardStop: stops ? 3 - interrupt : null };
  return { interrupt, streak: rest[first]!, hardStop: stops ? rest[1 - first]! : null };
}

/** The meeting where the signer is asked for a date: the second signer speaks there. */
const CO_SIGN: { tier: Tier; drillIndex: number } = { tier: 4, drillIndex: 0 };

/** The second signer's one question, when the deal needs their name and no authored line gives them a voice. */
export function silentCoSigner(curriculum: Curriculum, input: Omit<RoomInput, 'mode' | 'drillIndex' | 'tier' | 'beatIds' | 'fastTrack'>): RoomContext['interrupt'] {
  const { clusterId, verticalId, seatId } = input;
  const { coSigner, coSigned, threeYearK } = dealEconomics(curriculum, { id: '', clusterId, verticalId, ...(seatId ? { seatId } : {}), createdAt: '', sessions: [], drills: {}, boss: {} });
  if (!coSigned) return null;
  const scenario = scenarioFor(curriculum, clusterId, verticalId, seatId);
  // An authored arc writes its own signers into its own scenes, by name.
  if (arcFor(curriculum, clusterId, verticalId, seatId)) return null;
  const voices = [
    ...scenario.deal.buying_committee.map((member) => member.role),
    ...Object.values(curriculum.interrupts[scenario.id] ?? {}).map((interrupt) => interrupt.speaker)
  ];
  const title = (text: string) => text.toLowerCase().replace('chief financial officer', 'cfo').replace('chief information officer', 'cio');
  if (voices.some((voice) => new RegExp(`\\b${title(coSigner)}\\b`).test(title(voice)))) return null;
  const set = curriculum.room.co_sign[shuffleKey(`${scenario.id}__${seatId ?? ''}`, 1, 'co-sign') % curriculum.room.co_sign.length]!;
  const say = (text: string) => text.replace('{amount}', formatMoneyK(threeYearK));
  const name = coSigner.charAt(0).toUpperCase() + coSigner.slice(1);
  return { ...set, speaker: /(committee|board)$/i.test(name) ? `${name} chair` : name, line: say(set.line), catch: say(set.catch) };
}

/** The interrupt for a session, if this is the pillar's interrupt drill and the path has one written. */
export function interruptFor(curriculum: Curriculum, input: Omit<RoomInput, 'beatIds' | 'fastTrack'>): RoomContext['interrupt'] {
  if (input.mode !== 'drill') return null;
  const pressure = pressureFor(curriculum, input);
  if (input.tier === CO_SIGN.tier && input.drillIndex === CO_SIGN.drillIndex) {
    const second = silentCoSigner(curriculum, input);
    if (second) return second;
  }
  if (input.drillIndex === pressure.hardStop) {
    const sets = curriculum.room.hard_stop;
    const scenario = scenarioFor(curriculum, input.clusterId, input.verticalId, input.seatId);
    const speaker = scenario.deal.buyer_reveals.economic_buyer.speaker;
    return { ...sets[shuffleKey(`${scenario.id}__${input.seatId ?? ''}`, 1, 'hard stop') % sets.length]!, speaker, hardStop: true };
  }
  if (input.drillIndex !== pressure.interrupt) return null;
  // The interrupt belongs to the account the path plays, so a company on a play scenario meets that account's people.
  // An arc brings its own interrupts: the people who cut in belong to that account.
  const arc = arcFor(curriculum, input.clusterId, input.verticalId, input.seatId);
  const id = arc && curriculum.interrupts[arcInterrupts(arc)] ? arcInterrupts(arc) : scenarioFor(curriculum, input.clusterId, input.verticalId, input.seatId).id;
  return curriculum.interrupts[id]?.[String(input.tier) as '1' | '2' | '3' | '4'] ?? null;
}

/** Cuts in once the meeting is past its midpoint, never on the opening beat and never after the last one. */
function cutIn(rc: RoomContext, rs: RoomState): RoomState {
  if (!rc.interrupt || rs.interrupted || rs.interrupting || rs.walkedOut || rs.objection) return rs;
  const { value, max } = roomProgress(rs);
  if (value < 1 || value * 2 < max || value >= max) return rs;
  // Never between an open and its pin: the pin answers the buyer's partial answer, so it must follow it.
  const item = rc.arc ? undefined : rs.plan[rs.cursor];
  if (item && (item.kind === 'signal' ? rs.sim.bindings[item.signal].bars === 3 : item.kind === 'evidence' && Boolean(rs.sim.skillEvidence[item.skillId]))) return rs;
  return { ...rs, interrupting: true, sim: addBuyerTurn(rs.sim, { speakerRole: rc.interrupt.speaker, content: rc.interrupt.line, interrupt: true }) };
}

function repairBeat(rc: RoomContext, repair: RepairBeat): Beat {
  return {
    id: repair.id,
    kind: 'repair',
    skillId: null,
    signal: null,
    moves: shuffle((['elite', 'weak', 'trap'] as const).map((kind) => ({ kind, text: repair.moves[kind] })), repair.id, rc.attempt),
    goal: rc.rules.repair.goal
  };
}

/** Answers the person the last try lost. Then the meeting opens as it was planned, whatever they made of it. */
function chooseRepairMove(rc: RoomContext, repair: RepairBeat, rs: RoomState, beat: Beat, move: Move): { state: RoomState; outcome: Outcome } {
  const { rules } = rc;
  const reply = repair.replies[move.kind];
  const turns: Turn[] = [
    ...rs.sim.turns,
    { id: 'turn-2', speaker: 'learner', speakerRole: 'You', content: move.text },
    { id: 'turn-3', speaker: 'buyer', speakerRole: repair.by, content: reply }
  ];
  const effect = rules.effects[move.kind];
  const mood: Mood = { trust: clamp(rs.mood.trust + effect.trust), risk: clamp(rs.mood.risk + effect.risk), urgency: clamp(rs.mood.urgency + effect.urgency) };
  const failure = move.kind === 'elite' ? undefined : repair.failures[move.kind];
  const pick: Pick = { beatId: beat.id, beatKind: 'repair', skillId: null, signal: null, kind: move.kind, text: move.text, elite: repair.moves.elite, prompt: repair.line, ...(failure ? { failure } : {}) };
  const walks = mood.trust <= rules.mood.walkout_trust;
  const opening = walks ? [] : (rs.repairing ?? []).map((turn, index) => ({ ...turn, id: `turn-${turns.length + index + 1}` }));
  const sim: SimState = { ...rs.sim, turns: [...turns, ...opening], learnerMessages: [...rs.sim.learnerMessages, move.text] };
  const next: RoomState = {
    ...rs,
    sim: walks ? addBuyerTurn(sim, { speakerRole: repair.by, content: rules.walkout }) : sim,
    mood,
    picks: [...rs.picks, pick],
    repairing: undefined,
    repaired: true,
    ...(walks ? { walkedOut: true } : {})
  };
  const mode = failure ? rc.curriculum.failureModes[failure] : undefined;
  return {
    state: next,
    outcome: {
      kind: move.kind,
      beatKind: 'repair',
      verdict: move.kind === 'elite' ? rules.repair.verdict : rules.verdicts[move.kind],
      why: repair.why,
      elite: repair.moves.elite,
      evidence: null,
      trust: effect.trust >= 0 ? 'up' : 'down',
      reply,
      posture: posture(next.mood, next.walkedOut),
      heard: { by: repair.by, thought: repair.heard[move.kind] },
      ...(mode ? { failure: mode } : {})
    }
  };
}

function interruptBeat(rc: RoomContext, interrupt: NonNullable<RoomContext['interrupt']>, rs: RoomState): Beat {
  const id = 'interrupt';
  const moves: Move[] = (['elite', 'weak', 'trap'] as const).map((kind) => ({ kind, text: interrupt.moves[kind] }));
  const sentences = splitSentences(interrupt.line);
  return {
    id,
    kind: 'interrupt',
    skillId: null,
    signal: null,
    moves: shuffle(moves, `${id}:${interrupt.line}`, rc.attempt),
    goal: rc.rules.interrupt.goal,
    catchLine: { sentences, risk: sentences.indexOf(interrupt.catch), why: interrupt.why }
  };
}

function chooseInterruptMove(rc: RoomContext, interrupt: NonNullable<RoomContext['interrupt']>, rs: RoomState, beat: Beat, move: Move): { state: RoomState; outcome: Outcome } {
  const rules = rc.rules;
  const before = rs.sim;
  const learner: Turn = { id: `turn-${before.turns.length + 1}`, speaker: 'learner', speakerRole: 'You', content: move.text };
  const reply: Turn = { id: `turn-${before.turns.length + 2}`, speaker: 'buyer', speakerRole: interrupt.speaker, content: interrupt.replies[move.kind] };
  const sim: SimState = { ...before, turns: [...before.turns, learner, reply], learnerMessages: [...before.learnerMessages, move.text] };
  const effect = rules.effects[move.kind];
  const mood: Mood = {
    trust: clamp(rs.mood.trust + effect.trust),
    risk: clamp(rs.mood.risk + effect.risk),
    urgency: clamp(rs.mood.urgency + effect.urgency)
  };
  const failure = move.kind === 'elite' ? undefined : interrupt.failures[move.kind];
  const pick: Pick = { beatId: beat.id, beatKind: 'interrupt', skillId: null, signal: null, kind: move.kind, text: move.text, elite: interrupt.moves.elite, prompt: interrupt.line, ...(failure ? { failure } : {}) };
  let next: RoomState = { ...rs, sim, mood, picks: [...rs.picks, pick], interrupting: false, interrupted: true };
  // A hard stop answered badly ends the meeting one topic short, and that topic still counts against it.
  const last = next.plan.at(-1);
  if (interrupt.hardStop && move.kind !== 'elite' && last && next.cursor < next.plan.length) {
    next = { ...next, plan: next.plan.slice(0, -1), cut: last };
  }
  if (mood.trust <= rules.mood.walkout_trust) {
    next = { ...next, walkedOut: true, sim: addBuyerTurn(next.sim, { speakerRole: interrupt.speaker, content: rules.walkout }) };
  }
  next = settle(rc, next);
  return {
    state: next,
    outcome: {
      kind: move.kind,
      beatKind: 'interrupt',
      verdict: move.kind === 'elite' ? rules.verdicts.interrupt : rules.verdicts[move.kind],
      why: interrupt.why,
      elite: interrupt.moves.elite,
      evidence: null,
      trust: effect.trust >= 0 ? 'up' : 'down',
      reply: reply.content,
      posture: posture(next.mood, next.walkedOut),
      heard: { by: interrupt.speaker, thought: interrupt.heard[move.kind] },
      ...(failure && rc.curriculum.failureModes[failure] ? { failure: rc.curriculum.failureModes[failure] } : {})
    }
  };
}

// ---------------------------------------------------------------------------
// The dated step (rigor audit 2026-12-21, wave 5). Meetings 9 to 12 end with the
// buyer asking what happens next. Proof there is no longer something they said:
// it is something they agreed to do, by a day.
// ---------------------------------------------------------------------------

type CommitItem = Extract<PlanItem, { kind: 'commit' }>;

/** The buyer's question and the wrong answers to it: the account's own question where it has one, and a stable set of answers. */
function commitSet(rc: RoomContext, item: CommitItem) {
  const sets = rc.rules.commitment.sets[String(item.meeting) as '9' | '10' | '11' | '12']!;
  const own = rc.commitments![item.meeting];
  const shared = sets[shuffleKey(own.ask, item.meeting, 'commit') % sets.length]!;
  return own.line ? { ...shared, line: own.line } : shared;
}

function commitBeat(rc: RoomContext, item: CommitItem, rs: RoomState): Beat {
  const set = commitSet(rc, item);
  const id = `${rs.cursor}-commit-${item.meeting}`;
  const moves: Move[] = [
    { kind: 'elite', text: rc.commitments![item.meeting].ask },
    { kind: 'weak', text: set.weak },
    { kind: 'trap', text: set.trap }
  ];
  return { id, kind: 'rep', skillId: item.skillId, signal: item.signal, moves: shuffle(moves, `${id}:${set.line}`, rc.attempt) };
}

function chooseCommitMove(rc: RoomContext, item: CommitItem, rs: RoomState, beat: Beat, move: Move): { state: RoomState; outcome: Outcome } {
  const { rules } = rc;
  const words = rules.commitment;
  const set = commitSet(rc, item);
  const own = rc.commitments![item.meeting];
  const by = setupSpeaker(rc, item, rs.cursor);
  const said = rs.sim.turns.length;
  const reply: Turn = { id: `turn-${said + 2}`, speaker: 'buyer', speakerRole: by, content: { elite: own.reply, weak: set.weak_reply, trap: set.trap_reply }[move.kind] };
  const sim: SimState = {
    ...rs.sim,
    turns: [...rs.sim.turns, { id: `turn-${said + 1}`, speaker: 'learner', speakerRole: 'You', content: move.text }, reply],
    learnerMessages: [...rs.sim.learnerMessages, move.text]
  };
  const effect = rules.effects[move.kind];
  const mood: Mood = { trust: clamp(rs.mood.trust + effect.trust), risk: clamp(rs.mood.risk + effect.risk), urgency: clamp(rs.mood.urgency + effect.urgency) };
  const failure = move.kind === 'elite' ? undefined : words.failures[move.kind];
  const pick: Pick = {
    beatId: beat.id,
    beatKind: 'rep',
    skillId: item.skillId,
    signal: item.signal,
    kind: move.kind,
    text: move.text,
    elite: own.ask,
    prompt: lastBuyerLine(rs.sim),
    ...(failure ? { failure } : {})
  };
  let next: RoomState = { ...rs, sim, mood, picks: [...rs.picks, pick], cursor: rs.cursor + 1, attempts: 0 };
  if (move.kind === 'elite') next = { ...next, commitment: { signal: item.signal, turnId: reply.id } };
  if (mood.trust <= rules.mood.walkout_trust) next = { ...next, walkedOut: true, sim: addBuyerTurn(next.sim, { speakerRole: by, content: rules.walkout }) };
  const mode = failure ? rc.curriculum.failureModes[failure] : undefined;
  return {
    state: next,
    outcome: {
      kind: move.kind,
      beatKind: 'rep',
      verdict: move.kind === 'elite' ? rules.verdicts.commit : rules.verdicts[move.kind],
      why: words.why,
      elite: own.ask,
      evidence: null,
      trust: effect.trust >= 0 ? 'up' : 'down',
      posture: posture(next.mood, next.walkedOut),
      heard: { by, thought: words.heard[move.kind] },
      ...(mode ? { failure: mode } : {})
    }
  };
}

/** What the meeting saves: the dated step a buyer agreed, null when one was on offer and not won. */
export function commitmentOf(rc: RoomContext, rs: RoomState): { signal: SignalId; turnId: string } | null | undefined {
  if (rs.commitment) return rs.commitment;
  const offered = [...rs.plan, rs.cut].some((item) => item?.kind === 'commit') || rc.arc?.beats.some((beat) => beat.options.some((option) => option.commits));
  return offered ? null : undefined;
}
