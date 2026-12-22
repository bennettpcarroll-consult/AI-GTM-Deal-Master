import type { PriceMove } from './meeting-result';
import type { BetweenMeetings } from './between';
import type { ForecastCall } from './forecast-call';
import type { MutualPlan } from './mutual-plan';
import { endingOf, outcomeOf, type Ending } from './deal-life';
import { CREDIT_THRESHOLD, DRILL_IDS, STAGES, type Stage } from './constants';
import { trajectoryId } from './composer';
import { TIERS, type ClusterId, type SignalId, type Tier, type VerticalId } from './curriculum/ids';
import type { Binding, SkillEvidence, Turn } from './simulator';

export interface SessionRecord {
  id: string;
  tier: Tier;
  mode: 'drill' | 'boss';
  drillId: string | null;
  score: number;
  passed: boolean;
  autoFailIds: string[];
  bindings: Record<SignalId, Binding>;
  transcript: Turn[];
  createdAt: string;
  /** Buyer evidence for consumption skills. Missing on sessions saved before skills existed. */
  skillEvidence?: Record<string, SkillEvidence>;
  hintsUsed?: number;
  /** Authored scenes only: beats not answered with the elite move first time. */
  misses?: SessionMiss[];
  /** Skills missed on their own beat in this meeting. A pass proves only the rest. Missing on sessions saved before 2026-11-30. */
  missedSkills?: string[];
  /** Skills whose beat the meeting reached. A walkout before a beat does not count it as practiced (R2/A-208). */
  playedSkills?: string[];
  /** Authored capstones only: the full capstone, the fast track or a targeted retry. */
  variant?: 'full' | 'fast' | 'retry';
  /** The signals this meeting put in play: only these reopen when it fails. Missing on sessions saved before 2026-12-22. */
  tested?: SignalId[];
  /** How the seller answered the buyer's price squeeze, when there was one. */
  price?: PriceMove;
  /** People the meeting left cooled. The next drill opens with them Guarded. Missing on sessions saved before 2026-12-01. */
  cold?: string[];
  /** Played since deals can be lost (wave 5): only these move momentum, so an older save is never lost by a new rule. */
  live?: true;
  /** Meetings 9 to 12: the dated step a buyer agreed and the turn they said it in; null when one was on offer and not won. */
  commitment?: { signal: SignalId; turnId: string } | null;
  /** Meeting 7: the plan to go-live the seller built, and the weeks it cost when a step was placed too late. */
  plan?: MutualPlan;
  /** A buyer ended the meeting. */
  walkedOut?: true;
}

export interface SessionMiss {
  beatId: string;
  skillId: string;
  failure?: string;
  /** A generated beat as the learner met it: it has no authored source to look up, so it travels with the miss. */
  replay?: { line: string; speaker?: string; options: string[]; answer: number };
}

/** A missed move scheduled for spaced retrieval in daily reps. */
export interface SharpenItem {
  trajectoryId: string;
  beatId: string;
  skillId: string;
  failure?: string;
  replay?: SessionMiss['replay'];
  /** Day (YYYY-MM-DD) the move is next due. */
  due: string;
  /** Clean recalls in a row. Three graduate the move. */
  reviews: number;
}

export interface DrillProgress {
  passed: boolean;
  /** A soft meeting: it was not won, but it stands and the deal moved on without its proof. */
  held?: boolean;
  bestScore: number;
  credited: boolean;
}

export interface BossProgress {
  passed: boolean;
  bestScore: number;
}

export interface Trajectory {
  id: string;
  clusterId: ClusterId;
  verticalId: VerticalId;
  /**
   * The company the learner sells for (a competition.json seat in this layer). Paths made before the company
   * pick have none until the learner picks one; their id stays as it was, so saved progress always reads.
   */
  seatId?: string;
  createdAt: string;
  sessions: SessionRecord[];
  drills: Record<string, DrillProgress>;
  /**
   * Pillar completion by tier. The name is kept from the old boss fights so saved progress still
   * reads: a pillar now completes when its three drills pass and the learner sees the recap.
   */
  boss: Record<string, BossProgress>;
  /** The one bigger review at the end of the course. */
  finalReview?: BossProgress;
  /** The seller's forecast calls after meetings 6 and 12, each beside what the evidence said (forecast-call.ts). */
  calls?: ForecastCall[];
  /** What landed before meetings 5 and 9, and the one event the seller answered (between.ts). */
  between?: BetweenMeetings[];
  /** The deal is over and was not won (deal-life.ts). Written once, by the meeting that ended it. */
  ending?: Ending;
  /** Persistent Account Pod selections (Pre-Call Plays, Delegated Breakout assets). */
  pod?: TrajectoryPodState;
  /** Last inspected MEDDPICC signal signatures keyed by SignalId, so New / Re-test badges clear once viewed. */
  seenSignals?: Partial<Record<SignalId, string>>;
}

export interface TrajectoryPodState {
  /** Selected Pre-Call Play id keyed by `${tier}:${drillIndex}`. */
  selectedPlays?: Record<string, string>;
  /** Delegated breakout option id keyed by `${tier}:${drillIndex}` (goes into that meeting on the table). */
  delegatedAssets?: Record<string, string>;
}

/** Result of the starting diagnostic: skill id to whether the learner picked the strongest reply. */
export interface DiagnosticResult {
  completedAt: string;
  answers: Record<string, boolean>;
}

/** Engagement counters. Points come only from verified buyer proof, never from time spent. */
export interface Engagement {
  streak: number;
  lastActiveDay: string | null;
  today: string | null;
  repsToday: number;
  points: number;
  /** Skill ids the learner has practiced in quick reps. */
  repSkills: string[];
  /** The last day (YYYY-MM-DD) each skill was answered right in daily reps. A later recall certifies a proven skill. */
  recalls?: Record<string, string>;
}

export interface AppState {
  version: 1;
  activeTrajectoryId: string | null;
  trajectories: Trajectory[];
  globalCompetencies: { meddpicc: number };
  diagnostic?: DiagnosticResult;
  engagement?: Engagement;
  /** Clusters whose market lesson the learner has finished. */
  lessonsDone?: ClusterId[];
  /** Clusters whose market lesson the learner skipped. The path moves on, and the briefing stays open to play later. */
  lessonsSkipped?: ClusterId[];
  /** Pillar concept cards finished, as "<trajectoryId>:<tier>". */
  conceptsDone?: string[];
  /** Missed moves waiting for spaced retrieval. */
  sharpen?: SharpenItem[];
  /** Reviewer mode (?preview=1): every pillar is open, so a hiring manager can see the executive material. */
  reviewer?: boolean;
  /** Sound and haptic cues in the deal room. On unless the learner turns them off. */
  sound?: boolean;
  /** Coach hints before a pick (the move's goal and the SE's private ping). On unless the learner turns them off; feedback after a pick always shows. */
  coach?: boolean;
  /** The player skipped three reveals in a row once: rooms open at their brisk pace. */
  brisk?: boolean;
  /** The company the learner sells for on the Competition tab, per layer. */
  seats?: Partial<Record<ClusterId, string>>;
  /** Solo simulation pressure mode: standard or hostile_board (veto holders start guarded, 1.5x Deal Debt compression). */
  difficulty?: import('./deal-debt').DifficultyMode;
  /** Learner's target AI stack layers and enterprise verticals for prioritizing paths and reps. */
  targetFocus?: { clusters: ClusterId[]; verticals: VerticalId[] };
  /** Personal best Ghost Run snapshots keyed by trajectory id. */
  personalBests?: Record<string, import('./forensics').PersonalBestSnapshot>;
  /** Skills modules played (Round 13): the day, and how many of its decisions were right, by module id. */
  modules?: Record<string, ModuleResult>;
}

export interface ModuleResult {
  day: string;
  right: number;
  of: number;
}

/** Records a played module. A replay keeps the newest result. */
export function recordModule(state: AppState, id: string, result: ModuleResult): AppState {
  return { ...state, modules: { ...(state.modules ?? {}), [id]: result } };
}

export function drillKey(tier: Tier, drillId: string): string {
  return `${tier}:${drillId}`;
}

export function emptyAppState(): AppState {
  return { version: 1, activeTrajectoryId: null, trajectories: [], globalCompetencies: { meddpicc: 0 } };
}

/**
 * Adds a trajectory, or activates it when it already exists. Existing progress is never touched.
 * Placement credit applies only when the learner already verified MEDDPICC at the credit threshold.
 */
export function addOrActivateTrajectory(
  state: AppState,
  clusterId: ClusterId,
  verticalId: VerticalId,
  eligibleDrillKeys: string[],
  now: string = new Date().toISOString(),
  seatId?: string
): AppState {
  // One path per layer, industry and company.
  const existing = state.trajectories.find((trajectory) => trajectory.clusterId === clusterId && trajectory.verticalId === verticalId && trajectory.seatId === seatId);
  if (existing) return withSeat({ ...state, activeTrajectoryId: existing.id }, clusterId, seatId);
  // Picking a company for an account first played before the company pick adopts that path, progress and all.
  const legacy = seatId ? state.trajectories.find((trajectory) => trajectory.clusterId === clusterId && trajectory.verticalId === verticalId && !trajectory.seatId) : undefined;
  if (legacy) return assignSeat({ ...state, activeTrajectoryId: legacy.id }, legacy.id, seatId!);
  const id = trajectoryId(clusterId, verticalId, seatId);
  // Ids stay unique: a path made before the company pick keeps its two-part id after it gets a company.
  if (state.trajectories.some((trajectory) => trajectory.id === id)) return { ...state, activeTrajectoryId: id };
  const drills: Record<string, DrillProgress> = {};
  if (state.globalCompetencies.meddpicc >= CREDIT_THRESHOLD) {
    for (const key of eligibleDrillKeys) {
      drills[key] = { passed: true, bestScore: CREDIT_THRESHOLD, credited: true };
    }
  }
  const trajectory: Trajectory = { id, clusterId, verticalId, ...(seatId ? { seatId } : {}), createdAt: now, sessions: [], drills, boss: {} };
  return withSeat({ ...state, activeTrajectoryId: id, trajectories: [...state.trajectories, trajectory] }, clusterId, seatId);
}

function withSeat(state: AppState, clusterId: ClusterId, seatId?: string): AppState {
  return seatId ? setSeat(state, clusterId, seatId) : state;
}

/**
 * Gives a path made before the company pick its company, keeping every bit of progress and its id.
 * If the learner already has that company's path for the same layer and industry, that path opens instead;
 * the older path stays in the path list as it was.
 */
export function assignSeat(state: AppState, trajectoryIdToUpdate: string, seatId: string): AppState {
  const target = state.trajectories.find((trajectory) => trajectory.id === trajectoryIdToUpdate);
  if (!target || target.seatId) return state;
  const clash = state.trajectories.find((trajectory) => trajectory.clusterId === target.clusterId && trajectory.verticalId === target.verticalId && trajectory.seatId === seatId);
  if (clash) return withSeat({ ...state, activeTrajectoryId: clash.id }, clash.clusterId, seatId);
  return withSeat(
    { ...state, trajectories: state.trajectories.map((trajectory) => (trajectory.id === target.id ? { ...trajectory, seatId } : trajectory)) },
    target.clusterId,
    seatId
  );
}

/** Turns reviewer mode on or off. Progress is untouched either way. */
export function setReviewer(state: AppState, on: boolean): AppState {
  return Boolean(state.reviewer) === on ? state : { ...state, reviewer: on };
}

/** Remembers which company the learner sells for in a layer, so Competition opens on that seat. */
export function setSeat(state: AppState, clusterId: ClusterId, seatId: string): AppState {
  return state.seats?.[clusterId] === seatId ? state : { ...state, seats: { ...state.seats, [clusterId]: seatId } };
}

export function setActiveTrajectory(state: AppState, id: string): AppState {
  return state.trajectories.some((trajectory) => trajectory.id === id) ? { ...state, activeTrajectoryId: id } : state;
}

function applySession(trajectory: Trajectory, record: SessionRecord): Trajectory {
  const sessions = [...trajectory.sessions, record];
  if (record.mode === 'drill' && record.drillId) {
    const key = drillKey(record.tier, record.drillId);
    const previous = trajectory.drills[key];
    const held = previous?.held || (record.live === true && outcomeOf(record) === 'soft');
    const ending = endingOf({ ...trajectory, sessions });
    return {
      ...trajectory,
      sessions,
      ...(ending ? { ending } : {}),
      drills: {
        ...trajectory.drills,
        [key]: {
          passed: (previous?.passed ?? false) || record.passed,
          ...(held ? { held } : {}),
          bestScore: Math.max(previous?.bestScore ?? 0, record.score),
          credited: previous?.credited ?? false
        }
      }
    };
  }
  const tierKey = String(record.tier);
  const previous = trajectory.boss[tierKey];
  return {
    ...trajectory,
    sessions,
    boss: {
      ...trajectory.boss,
      [tierKey]: {
        passed: (previous?.passed ?? false) || record.passed,
        bestScore: Math.max(previous?.bestScore ?? 0, record.score)
      }
    }
  };
}

export function recordSession(state: AppState, trajectoryIdToUpdate: string, record: SessionRecord): AppState {
  return {
    ...state,
    globalCompetencies: { meddpicc: Math.max(state.globalCompetencies.meddpicc, record.score) },
    trajectories: state.trajectories.map((trajectory) =>
      trajectory.id === trajectoryIdToUpdate ? applySession(trajectory, record) : trajectory
    )
  };
}

/**
 * Resets one path to a fresh start: sessions, drills, pillars, the final review, its concept cards
 * and its missed moves. The market briefing is shared by every path in a market, so it resets only
 * when no other path sells into that market.
 */
export function resetTrajectory(state: AppState, trajectoryIdToReset: string): AppState {
  const target = state.trajectories.find((trajectory) => trajectory.id === trajectoryIdToReset);
  if (!target) return state;
  const sharedCluster = state.trajectories.some((trajectory) => trajectory.id !== target.id && trajectory.clusterId === target.clusterId);
  const dropCluster = (list?: ClusterId[]) => (list && !sharedCluster ? list.filter((id) => id !== target.clusterId) : list);
  return {
    ...state,
    lessonsDone: dropCluster(state.lessonsDone),
    lessonsSkipped: dropCluster(state.lessonsSkipped),
    conceptsDone: state.conceptsDone?.filter((key) => !key.startsWith(`${target.id}:`)),
    sharpen: state.sharpen?.filter((item) => item.trajectoryId !== target.id),
    trajectories: state.trajectories.map((trajectory) => {
      if (trajectory.id !== target.id) return trajectory;
      const { finalReview: _finalReview, ending: _ending, calls: _calls, between: _between, ...rest } = trajectory;
      return { ...rest, sessions: [], drills: {}, boss: {} };
    })
  };
}

/** Skips the market briefing for a market: the path moves on to the next step, and the briefing stays open. */
export function skipBriefing(state: AppState, clusterId: ClusterId): AppState {
  if ((state.lessonsDone ?? []).includes(clusterId) || (state.lessonsSkipped ?? []).includes(clusterId)) return state;
  return { ...state, lessonsSkipped: [...(state.lessonsSkipped ?? []), clusterId] };
}

export function drillsPassed(trajectory: Trajectory, tier: Tier): number {
  return DRILL_IDS.filter((drillId) => trajectory.drills[drillKey(tier, drillId)]?.passed).length;
}

/** The meeting is behind the deal: won, or soft and moved on from. */
export function drillHeld(trajectory: Trajectory, tier: Tier, drillId: string): boolean {
  const drill = trajectory.drills[drillKey(tier, drillId)];
  return Boolean(drill?.passed || drill?.held);
}

export function drillsHeld(trajectory: Trajectory, tier: Tier): number {
  return DRILL_IDS.filter((drillId) => drillHeld(trajectory, tier, drillId)).length;
}

export function bossesPassed(trajectory: Trajectory): number {
  return TIERS.filter((tier) => trajectory.boss[String(tier)]?.passed).length;
}

export function tierUnlocked(trajectory: Trajectory, tier: Tier, reviewer = false): boolean {
  if (tier === 1 || reviewer) return true;
  const previous = tier - 1 as Tier;
  return trajectory.boss[String(previous)]?.passed === true;
}

export function pillarStage(trajectory: Trajectory, tier: Tier): Stage {
  const boss = trajectory.boss[String(tier)];
  if (boss?.passed) return boss.bestScore >= 100 ? STAGES[4] : STAGES[3];
  const passed = drillsPassed(trajectory, tier);
  if (passed === DRILL_IDS.length) return STAGES[2];
  return passed > 0 ? STAGES[1] : STAGES[0];
}

export function stageIndex(stage: Stage): number {
  return STAGES.indexOf(stage);
}

/** The lowest-stage pillar. Ties go to the earlier pillar. */
export function weakestTier(trajectory: Trajectory): Tier {
  let worst: Tier = 1;
  for (const tier of TIERS) {
    if (stageIndex(pillarStage(trajectory, tier)) < stageIndex(pillarStage(trajectory, worst))) worst = tier;
  }
  return worst;
}

/**
 * True when every drill in the tier has a session with no missed move. Such a learner has
 * shown the pillar's skills already, so the capstone offers a three-move fast track.
 */
export function drillsCleared(trajectory: Trajectory, tier: Tier, drillIds: string[]): boolean {
  return drillIds.every((drillId) =>
    trajectory.sessions.some((session) => session.tier === tier && session.mode === 'drill' && session.drillId === drillId && session.misses !== undefined && session.misses.length === 0)
  );
}

/** Marks a pillar complete once all its meetings are behind the deal, won or soft. Unlocks the next pillar. No replay session is needed. */
export function completePillar(state: AppState, trajectoryIdToUpdate: string, tier: Tier): AppState {
  return {
    ...state,
    trajectories: state.trajectories.map((trajectory) => {
      if (trajectory.id !== trajectoryIdToUpdate || trajectory.boss[String(tier)]?.passed) return trajectory;
      if (drillsHeld(trajectory, tier) < DRILL_IDS.length) return trajectory;
      const scores = DRILL_IDS.map((drillId) => trajectory.drills[drillKey(tier, drillId)]?.bestScore ?? 0);
      const bestScore = Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length);
      return { ...trajectory, boss: { ...trajectory.boss, [String(tier)]: { passed: true, bestScore } } };
    })
  };
}

/** Records a final review attempt. The best score and a pass are kept. */
export function recordFinalReview(state: AppState, trajectoryIdToUpdate: string, score: number, passed: boolean): AppState {
  return {
    ...state,
    trajectories: state.trajectories.map((trajectory) =>
      trajectory.id === trajectoryIdToUpdate && !trajectory.ending
        ? { ...trajectory, finalReview: { passed: (trajectory.finalReview?.passed ?? false) || passed, bestScore: Math.max(trajectory.finalReview?.bestScore ?? 0, score) } }
        : trajectory
    )
  };
}

/** Records the one event answered before a meeting. It stands. */
export function recordBetween(state: AppState, trajectoryIdToUpdate: string, made: BetweenMeetings): AppState {
  return {
    ...state,
    trajectories: state.trajectories.map((trajectory) =>
      trajectory.id === trajectoryIdToUpdate && !trajectory.between?.some((other) => other.meeting === made.meeting) ? { ...trajectory, between: [...(trajectory.between ?? []), made] } : trajectory
    )
  };
}

/** Puts a forecast call on the deal. One a meeting: a call stands. */
export function recordCall(state: AppState, trajectoryIdToUpdate: string, call: ForecastCall): AppState {
  return {
    ...state,
    trajectories: state.trajectories.map((trajectory) =>
      trajectory.id === trajectoryIdToUpdate && !trajectory.calls?.some((made) => made.meeting === call.meeting) ? { ...trajectory, calls: [...(trajectory.calls ?? []), call] } : trajectory
    )
  };
}

/** Switches solo simulation pressure mode without altering saved progress. */
export function setDifficulty(state: AppState, difficulty: import('./deal-debt').DifficultyMode): AppState {
  return (state.difficulty ?? 'standard') === difficulty ? state : { ...state, difficulty };
}

/** Saves the learner's target AI stack layers and enterprise verticals. */
export function setTargetFocus(state: AppState, clusters: ClusterId[], verticals: VerticalId[]): AppState {
  return { ...state, targetFocus: { clusters: [...new Set(clusters)], verticals: [...new Set(verticals)] } };
}

/** Stores a Personal Best Ghost Run snapshot when it improves verified signals or ACV protection. */
export function recordPersonalBest(
  state: AppState,
  snapshot: import('./forensics').PersonalBestSnapshot
): AppState {
  const existing = state.personalBests?.[snapshot.trajectoryId];
  const better =
    !existing ||
    snapshot.bestVerifiedSignals > existing.bestVerifiedSignals ||
    (snapshot.bestVerifiedSignals === existing.bestVerifiedSignals &&
      snapshot.bestAcvProtectedPct >= existing.bestAcvProtectedPct);
  if (!better) return state;
  return {
    ...state,
    personalBests: { ...state.personalBests, [snapshot.trajectoryId]: snapshot }
  };
}

/** Saves the selected Pre-Call Play for a specific drill on one trajectory. */
export function setPodPreCallPlay(
  state: AppState,
  trajectoryIdToUpdate: string,
  slotKey: string,
  playId: string
): AppState {
  return {
    ...state,
    trajectories: state.trajectories.map((trajectory) =>
      trajectory.id === trajectoryIdToUpdate
        ? {
            ...trajectory,
            pod: {
              ...trajectory.pod,
              selectedPlays: { ...trajectory.pod?.selectedPlays, [slotKey]: playId }
            }
          }
        : trajectory
    )
  };
}

/** Saves a delegated breakout asset for an upcoming drill on one trajectory. */
export function setPodDelegatedAsset(
  state: AppState,
  trajectoryIdToUpdate: string,
  slotKey: string,
  delegationId: string
): AppState {
  return {
    ...state,
    trajectories: state.trajectories.map((trajectory) =>
      trajectory.id === trajectoryIdToUpdate
        ? {
            ...trajectory,
            pod: {
              ...trajectory.pod,
              delegatedAssets: { ...trajectory.pod?.delegatedAssets, [slotKey]: delegationId }
            }
          }
        : trajectory
    )
  };
}

/** Records the latest MEDDPICC board signatures the user has inspected on this deal. */
export function markSignalsSeen(
  state: AppState,
  trajectoryIdToUpdate: string,
  seen: Partial<Record<SignalId, string>>
): AppState {
  return {
    ...state,
    trajectories: state.trajectories.map((trajectory) =>
      trajectory.id === trajectoryIdToUpdate
        ? {
            ...trajectory,
            seenSignals: { ...(trajectory.seenSignals ?? {}), ...seen }
          }
        : trajectory
    )
  };
}
