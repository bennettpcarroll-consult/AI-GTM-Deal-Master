'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ArrowRight, Check, ChevronDown, ChevronRight, FileText, Lightbulb, LightbulbOff, MessageSquareWarning, Repeat, ShieldAlert, Volume2, VolumeX, X, Zap } from 'lucide-react';
import { SignalIcon } from './signal-icon';
import { loadCurriculum, signalDefinitions } from '@/lib/curriculum/load';
import { seatVendor } from '@/lib/competition';
import { SIGNAL_IDS, type ClusterId, type SignalId, type Skill, type Tier, type VerticalId } from '@/lib/curriculum/schema';
import { challengeHref } from '@/lib/challenge';
import { carryFrom, chooseMove, committeeSeats, currentBeat, meetingSpeakers, firstPickScore, missedSkillIds, playedSkillIds, objectionsHeard, postureFor, roomDone, roomProgress, seatPostureFor, setUpRoom, whoIsNext, type ArcScene, type Beat, type Outcome, type Pick, type Posture, type RoomState } from '@/lib/deal-room';
import { REVEAL_BEATS, addedTurns, coachingGoal, enterAdvances, splitSpeaker, verdictWord, type RevealBeat } from '@/lib/reveal';
import { BEAT_ATTENTION, COLOR, MOTION, type AttentionBeat } from '@/lib/tokens';
import { PriorWhisper, RevealAnnouncer, StageLine, WonLine } from './reveal/thinking-bubble';
import { proofSpan } from '@/lib/proof-span';
import { DealSheet } from './reveal/deal-sheet';
import { BriefSheet, openBrief } from './brief/brief-sheet';
import { RolePortrait } from './reveal/role-portrait';
import { TableStrip } from './reveal/table-strip';
import { ProofPinDropBeat, RedlineClauseBeat } from './reveal/tactile-beats';
import { HoldTheLineInline } from './reveal/hold-the-line';
import { ProofChipBar } from './reveal/proof-chip-bar';
import { CarriedChip, DealTelemetryRibbon, type CarriedPick } from './reveal/deal-telemetry-ribbon';
import type { SeatTagInfo } from './reveal/seat-tag';
import { Huddle } from './reveal/huddle';
import { TeamAside, TeamAsideDrawer, type TeamAsideMode } from './reveal/team-aside';
import { WideTableStage, shortRole } from './reveal/wide-table-stage';
import { intentTagForMove, targetStakeholdersForMove } from '@/lib/option-metadata';
import { AudioDirector, CLIP_PATHS, VOICE_ON } from '@/lib/audio-director';
import { anchorFor } from '@/lib/anchor';
import { meetingMission } from '@/lib/deal-mission';
import {
  allocateAccountPod,
  deriveDelegationOptions,
  derivePreCallPlays
} from '@/lib/account-pod';
import {
  cutInForBeat,
  deriveBackchannelThread,
  deriveSignalLedgerStatuses,
  proofChipsForBeat,
  priceMoveFor,
  pushbackForBeat,
  type PushbackChoice,
  type PushbackBeat
} from '@/lib/anti-quiz';
import { standingPrice, type PriceMove } from '@/lib/meeting-result';
import { deriveDealDebts } from '@/lib/deal-debt';
import { assignRoomArchetypes, assignmentForRole, castLookup, PORTRAIT_MANIFEST, seatMatchesSpeaker } from '@/lib/role-archetypes';
import { listenerCues } from '@/lib/listeners';
import { agendaPhase } from '@/lib/agenda';
import { compileFollowUp, followUpText, type FollowUp } from '@/lib/follow-up';
import { Presences } from './reveal/presences';
import { useReducedMotion, useReveal } from './reveal/use-reveal';
import { forecastFor, forecastWithMeeting, provenOutside, type Forecast } from '@/lib/forecast';
import { dealBoard, fillBoard, meetingDelta } from '@/lib/deal-board';
import { dealBrief } from '@/lib/brief';
import { DealHairline } from './deal-card';
import { costSheet, dealEconomics, deskLine, formatMoneyK, moneyLine } from '@/lib/deal-economics';
import { DealBoard } from './deal-board';
import { play } from './sound';
import { dayKey, recordActivity } from '@/lib/engagement';
import { queueMisses } from '@/lib/sharpen';
import { loadFieldSignals, planForPath, signalKey } from '@/lib/field-signals';
import { gradeSession, type GradeResult } from '@/lib/grader';
import { FieldSignalLine } from './field-signal';
import { beatHref, DEAL_MEETINGS, dealMeeting, nextStep, pathFor } from '@/lib/path';
import type { Turn } from '@/lib/simulator';
import { pathDrillSkillIds, pathTierSkillIds, proofCount } from '@/lib/skills';
import {
  drillKey,
  recordSession,
  setPodDelegatedAsset,
  setPodPreCallPlay,
  type SessionMiss,
  type SessionRecord,
  type Trajectory
} from '@/lib/store';
import { loadAppState, loadMeeting, saveMeeting } from '@/lib/persistence';
import { useAppState, type UpdateAppState } from '@/lib/use-app-state';
import { moduleForMeeting, moduleHref, moduleOutcome } from '@/lib/modules';
import { FocusScreen, ProgressBar, ProofMeter, DebriefHeader, SignalState } from './ui';
import { SceneBackdrop } from './scene-backdrop';
import { Coachmark, completeOnboarding, HintStrip, useMinWidth, useOnboardingCue } from './onboarding';
import { fillCue } from '@/lib/onboarding';
import { preload } from 'react-dom';
import { resolveRoomStage, SHARED_LAYERS } from '@/lib/room-stages';
import { publicAsset } from '@/lib/logos';
import { stampArt } from '@/lib/art';

interface RoomSessionProps {
  trajectory: Trajectory;
  tier: Tier;
  mode: 'drill' | 'boss';
  drillIndex: number;
  update: UpdateAppState;
  onRetake: () => void;
  /** Authored capstones: replay only these beats. */
  beatIds?: string[];
  /** Authored capstones: play the core beats only. */
  fastTrack?: boolean;
  /** Authored capstones: start a targeted retry of the missed beats. */
  onRetry?: (beatIds: string[]) => void;
  /** Authored capstones on the fast track: switch to the full capstone. */
  onFullCapstone?: () => void;
}

type Phase = 'huddle' | 'room' | 'debrief';


export function RoomSession({ trajectory, tier, mode, drillIndex, update, onRetake, beatIds, fastTrack, onRetry, onFullCapstone }: RoomSessionProps) {
  const curriculum = loadCurriculum();
  const cluster = curriculum.clusters[trajectory.clusterId];
  const vertical = curriculum.verticals[trajectory.verticalId];
  // The company the learner sells for: it plays the account its company really sells to, and its seat deal retells it.
  const seatId = trajectory.seatId;
  const rubric = curriculum.rubrics[tier];
  const signals = signalDefinitions(curriculum);
  const isBoss = mode === 'boss';
  // The room is neutral (blueprint audit, 2026-12-09): a layer's colour is identity on the briefing and Competition,
  // never a UI accent here, where it read as a stray purple kicker, goal pill and fail score. Ink on deep instead.
  const color = COLOR.ink;
  const tint = COLOR.deep;

  // Objections the path's buyers already raised, read once as the room opens, so saving this meeting never reshapes it.
  const [heardObjections] = useState(() => objectionsHeard(trajectory.sessions));
  // Earlier tries at this meeting. A retry turns each beat's option order, so it tests the skill, not memory (QA round 4, A-410).
  const [attempt] = useState(() => trajectory.sessions.filter((session) => session.tier === tier && session.mode === mode && (mode === 'boss' || session.drillId === (rubric.drills[drillIndex]?.id ?? null))).length);
  // The next meeting remembers (QA round 4, selection 4): the last drill's proof opens this one, and anyone it left cold
  // walks in Guarded. Read once as the room opens, like the objections.
  const [carry] = useState(() => (mode === 'drill' ? carryFrom(trajectory.sessions, tier, rubric.drills.map((candidate) => candidate.id), drillIndex) : undefined));
  const [difficulty] = useState(() => loadAppState().difficulty ?? 'standard');
  const setup = useMemo(
    () => setUpRoom(curriculum, { clusterId: cluster.id, verticalId: vertical.id, seatId, tier, mode, drillIndex, beatIds, fastTrack, heardObjections, attempt, carry, difficulty }),
    // beatIds is a fresh array per retry, so the memo keys on its contents.
    [curriculum, cluster.id, vertical.id, seatId, tier, mode, drillIndex, fastTrack, beatIds?.join(','), heardObjections, attempt, carry, difficulty]
  );
  const debts = useMemo(() => deriveDealDebts(curriculum, trajectory.sessions, tier), [curriculum, trajectory.sessions, tier]);
  // One deal model from the buyers' own lines (Round 14, T1): the Year 1 commit shows once the volume is proven.
  const economics = useMemo(() => dealEconomics(curriculum, trajectory), [curriculum, trajectory]);
  const sizedBefore = useMemo(() => dealBoard(curriculum, trajectory).some((row) => row.signal === 'metrics' && row.state === 'proven'), [curriculum, trajectory]);
  const yearOne = sizedBefore ? formatMoneyK(economics.yearOneK) : null;
  const { payload, rc } = setup;
  const scene = rc.arc;
  const skillIds = useMemo(
    () => (isBoss ? pathTierSkillIds(curriculum, trajectory, tier) : pathDrillSkillIds(curriculum, trajectory, tier, drillIndex)),
    [curriculum, trajectory, tier, drillIndex, isBoss]
  );
  // One cited proof point before a drill, tied to the skills it practices. Never inside the room itself.
  const fieldSignal = useMemo(() => {
    if (isBoss) return undefined;
    const signals = loadFieldSignals().signals;
    const vendor = seatVendor(cluster.id, seatId);
    // A case pins its own peer proof on a scene (CBA x Mistral: HSBC); never leak another vendor's proof onto a company path.
    const pinned = scene?.proof ? signals.find((signal) => signal.id === scene.proof) : undefined;
    if (pinned && (!vendor || pinned.vendor === vendor)) return pinned;
    const plan = planForPath(signals, curriculum, { clusterId: cluster.id, verticalId: vertical.id, seatVendor: vendor });
    return plan.drills[signalKey(tier, drillIndex)];
  }, [isBoss, curriculum, cluster.id, vertical.id, seatId, tier, drillIndex, scene?.proof]);
  const skills = skillIds.map((id) => curriculum.skills.find((skill) => skill.id === id)).filter((skill): skill is Skill => Boolean(skill));
  const signalLabel = (signal: SignalId) => signals.find((definition) => definition.id === signal)?.label ?? signal;

  const accountSeed = `${trajectory.clusterId}__${trajectory.verticalId}`;
  const slotKey = `${tier}:${drillIndex}`;
  // Everyone who speaks in this meeting sits at the table from the start (Round 11, A-013): a joiner keeps one face and
  // name from the last debrief to the huddle and the room, and no face changes when a new voice speaks.
  const castSpeakers = useMemo(() => meetingSpeakers(setup.rc, setup.state), [setup]);
  const briefSeats = useMemo(() => committeeSeats(scene, payload.personas, castSpeakers), [scene, payload.personas, castSpeakers]);
  // The last meeting, as the huddle remembers it: the signals it set out to win, and who joins today.
  const lastMeeting = useMemo(() => {
    if (isBoss || mode !== 'drill' || drillIndex === 0) return null;
    const input = { clusterId: cluster.id, verticalId: vertical.id, seatId, tier, mode, drillIndex: drillIndex - 1 };
    return { targets: setUpRoom(curriculum, { ...input, attempt: 0 }).state.sim.targetSignals, next: whoIsNext(curriculum, input) };
  }, [isBoss, mode, drillIndex, cluster.id, vertical.id, seatId, tier, curriculum]);
  const arcCast = useMemo(
    () => scene?.arc.pillars.flatMap((pillar) => pillar.cast),
    [scene?.arc.pillars]
  );
  const pod = useMemo(
    () =>
      allocateAccountPod({
        accountSeed,
        buyerSeats: briefSeats,
        arcCast,
        tier
      }),
    [accountSeed, briefSeats, arcCast, tier]
  );
  const provenElsewhere = useMemo(() => provenOutside(trajectory, tier, rubric.drills[drillIndex]?.id), [trajectory, tier, rubric, drillIndex]);
  const preCallPlays = useMemo(
    () =>
      derivePreCallPlays({
        // Never asked twice (Round 12, A-017): a plan to qualify what the deal already proved is never offered again.
        signals: setup.state.sim.targetSignals.filter((signal) => !provenElsewhere.has(signal)),
        yearOne,
        tier,
        seName: pod.members.se.shortName,
        rvpName: pod.members.rvp.shortName
      }),
    [setup.state.sim.targetSignals, provenElsewhere, yearOne, tier, pod.members.se.shortName, pod.members.rvp.shortName]
  );
  const delegationOptions = useMemo(
    () =>
      deriveDelegationOptions({
        nextSignals: setup.state.sim.targetSignals,
        yearOne,
        tier,
        nextDrillNumber: drillIndex + 1
      }),
    [setup.state.sim.targetSignals, yearOne, tier, drillIndex]
  );
  const savedPlayId = trajectory.pod?.selectedPlays?.[slotKey];
  const [selectedPlayId, setSelectedPlayId] = useState<string>(
    () => (savedPlayId && preCallPlays.some((p) => p.id === savedPlayId) ? savedPlayId : preCallPlays[0].id)
  );
  const selectedPlay = preCallPlays.find((p) => p.id === selectedPlayId) ?? preCallPlays[0];
  const savedDelegationId = trajectory.pod?.delegatedAssets?.[slotKey];
  const [selectedDelegationId, setSelectedDelegationId] = useState<string>(
    () =>
      savedDelegationId && delegationOptions.some((d) => d.id === savedDelegationId)
        ? savedDelegationId
        : delegationOptions[0].id
  );
  const [breakoutConfirmed, setBreakoutConfirmed] = useState(() => Boolean(savedDelegationId));
  // The huddle's one pick arrives empty (Round 9, A-013): Walk in lights after you choose, or when a capstone asks nothing.
  const [huddlePicked, setHuddlePicked] = useState(() => isBoss || Boolean(drillIndex > 0 ? savedDelegationId : savedPlayId));
  const activeDelegatedOption =
    !isBoss && drillIndex > 0 && breakoutConfirmed
      ? (delegationOptions.find((d) => d.id === selectedDelegationId) ?? delegationOptions[0])
      : null;

  // One stop before every meeting (Round 8, T2): the huddle replaces the Strategy Room and the briefing.
  const [phase, setPhase] = useState<Phase>('huddle');
  const [room, setRoom] = useState<RoomState>(setup.state);
  // A refresh mid-meeting resumes at the same turn: every move stands, so replaying the picks rebuilds the room exactly.
  const meetingKey = `${trajectory.id}:${tier}:${mode}:${drillIndex}:${fastTrack ? 'fast' : ''}:${beatIds?.join(',') ?? ''}:${attempt}`;
  const played = useRef<number[]>([]);
  useEffect(() => {
    const saved = loadMeeting();
    if (!saved || saved.key !== meetingKey || saved.moves.length === 0) return;
    let rs = setup.state;
    try {
      for (const index of saved.moves) {
        if (roomDone(rs)) break;
        rs = chooseMove(rc, rs, index).state;
      }
    } catch {
      saveMeeting(null);
      return;
    }
    played.current = [...saved.moves];
    if (saved.price) {
      setPrice(saved.price);
      setPushbackUsed(true);
    }
    setRoom(rs);
    setPhase('room');
    // Runs once, as the room opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // "Catch the line": on an interrupt, the learner taps the risky sentence first. Not scored, so it never changes a grade.
  const [leaving, setLeaving] = useState(false);
  const [ledger, setLedger] = useState(false);
  const [caught, setCaught] = useState<{ beatId: string; pick: number; seen: boolean } | null>(null);
  const [reaction, setReaction] = useState<{
    learnerTurn: Turn | null;
    replyTurns: Turn[];
    outcome: Outcome;
    prevRoom: RoomState;
    upgraded: { signal: SignalId; level: 'opened' | 'verified' } | null;
    postureUp: string | null;
    pushback?: PushbackBeat | null;
  } | null>(null);
  const [pinnedChips, setPinnedChips] = useState<string[]>([]);
  const [pushbackChoice, setPushbackChoice] = useState<PushbackChoice | null>(null);
  // The buyer asks for a price once per deal that has not given one: a discount already on the table is not asked for again.
  const [pushbackUsed, setPushbackUsed] = useState(() => standingPrice(trajectory.sessions, { tier, mode, drillId: rubric.drills[drillIndex]?.id ?? null }) !== null);
  const [price, setPrice] = useState<PriceMove | null>(null);
  const [asideMode, setAsideMode] = useState<TeamAsideMode>('ping');
  const [badgePulseKey, setBadgePulseKey] = useState(0);
  const [ledgerDelta, setLedgerDelta] = useState<{ count: number; risk: boolean; pulseKey: number; signal?: SignalId | null }>({ count: 0, risk: false, pulseKey: 0 });
  const countedPickRef = useRef(0);
  const nudgeGuardUntilRef = useRef<number>(0);
  // Backchannel messages the learner has actually seen (nudge shown or drawer opened): the badge counts the rest (L-02).
  const [seenMessageIds, setSeenMessageIds] = useState<ReadonlySet<string>>(() => new Set());
  const markSeen = useCallback((ids: string[]) => {
    setSeenMessageIds((current) => (ids.every((id) => current.has(id)) ? current : new Set([...current, ...ids])));
  }, []);
  const lastGuardedNudgeIdRef = useRef<string | null>(null);
  const handleNudgeVisible = useCallback((visible: boolean, senderName?: string, messageId?: string) => {
    if (visible && senderName) {
      if (messageId) markSeen([messageId]);
      if (messageId && lastGuardedNudgeIdRef.current !== messageId) {
        lastGuardedNudgeIdRef.current = messageId;
        nudgeGuardUntilRef.current = Date.now() + 600;
      }
    }
  }, [markSeen]);
  const visibleIdsRef = useRef<string[]>([]);
  const handleAsideModeChange = (next: TeamAsideMode) => {
    if (next === 'drawer') {
      completeOnboarding('onb_team_drawer');
      markSeen(visibleIdsRef.current);
      setLedgerDelta((current) => (current.count === 0 && !current.risk ? current : { ...current, count: 0, risk: false }));
    }
    setAsideMode((current) => {
      if (current === 'ping' && next === 'pill') {
        setBadgePulseKey((k) => k + 1);
      }
      return next;
    });
  };
  useEffect(() => {
    setAsideMode((current) => (current === 'drawer' ? 'drawer' : 'ping'));
  }, [room.picks.length]);
  const [debrief, setDebrief] = useState<{ grade: GradeResult; record: SessionRecord; room: RoomState; before: Forecast; after: Forecast; firstPass: boolean } | null>(null);
  const { state: appState } = useAppState();
  const soundOn = appState?.sound !== false;
  // The meeting names one module (Round 13, T3): played, its line to carry is the RVP's; not yet, it is one tap away.
  const meetingModule = useMemo(
    () => (isBoss ? undefined : moduleForMeeting(curriculum, trajectory, setup.state.sim.targetSignals)),
    [isBoss, curriculum, trajectory, setup.state.sim.targetSignals]
  );
  const modulePlayed = Boolean(meetingModule && appState?.modules?.[meetingModule.id]);
  // Coach hints: the goal pill and the SE's ping before a pick. Off makes every room play like a capstone; the feedback after a pick stays.
  const hints = !isBoss && appState?.coach !== false;
  const [muted, setMuted] = useState(!soundOn);
  useEffect(() => {
    setMuted(!soundOn);
  }, [soundOn]);
  const [speed, setSpeed] = useState<1 | 1.25>(1);
  const effectiveSound = soundOn && !muted;
  const reduced = useReducedMotion();
  const reveal = useReveal({ coached: !isBoss, soundOn: effectiveSound, reduced });
  const finger = useRef<DOMRect | null>(null);
  const movesRef = useRef<HTMLDivElement>(null);
  const [hoveredMoveIdx, setHoveredMoveIdx] = useState<number | null>(null);
  // A new turn never opens pre-hovered (2026-12-20, playthrough audit): the pointer parked where you clicked last turn
  // lights nothing until it moves.
  const [movesArmed, setMovesArmed] = useState(false);
  const parkedPointer = useRef<{ x: number; y: number } | null>(null);
  const dockRef = useRef<HTMLDivElement>(null);
  const [dockRest, setDockRest] = useState<number | null>(null);

  // No timed title card (2026-12-15, Benney): a screen that leaves on a clock broke reading control and was the
  // product's one timer. The room opens on the table; what the title card said (who joins, what you carried in) is one
  // line above the first buyer line, there until your first move.
  const [director] = useState<AudioDirector | null>(() => (typeof window === 'undefined' ? null : new AudioDirector()));
  useEffect(() => () => director?.stop(), [director]);

  const view = room;
  const beat = currentBeat(rc, room);
  const done = roomDone(room);
  useEffect(() => {
    setMovesArmed(false);
    setHoveredMoveIdx(null);
  }, [beat?.id, room.attempts]);
  // The dock holds the height of the last set of moves (2026-12-20, playthrough audit): while a line plays it no longer
  // collapses to a blank slab and drags the table down, then springs back when the moves rise.
  useEffect(() => {
    const dock = dockRef.current;
    if (phase !== 'room' || !dock || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => {
      // Desktop only: on a phone the dock scrolls in flow, and holding the stacked moves' height would push Continue off screen.
      if (!window.matchMedia('(min-width: 1024px)').matches) setDockRest(null);
      else if (dock.querySelector('[aria-label="Your move"]')) {
        // A first-run hint strip above the moves is not part of their resting height.
        const strip = dock.querySelector('[data-cue-kind="strip"]');
        const extra = strip ? strip.getBoundingClientRect().height + 8 : 0;
        setDockRest(Math.round(dock.getBoundingClientRect().height - extra));
      }
    });
    observer.observe(dock);
    return () => observer.disconnect();
  }, [phase]);
  const catching = Boolean(!reaction && beat?.catchLine && beat.catchLine.risk >= 0 && !(caught?.beatId === beat.id && caught.seen));
  const progress = roomProgress(view);
  const drill = rubric.drills[drillIndex];
  const title = scene ? scene.title : isBoss ? rubric.boss_fight.title.replace(/^Boss fight · /, '') : (drill?.title ?? '');
  // The deal remembers (Round 7, T1): who the last meeting left guarded, and what it won, named the way the room names them.
  const memoryName = (role: string) => {
    const split = splitSpeaker(role);
    return split.role ? split.name : (castLookup(briefSeats, accountSeed)(role)?.firstName ?? split.name);
  };
  const fill = (template: string, values: Record<string, string | number>) => template.replace(/\{(\w+)\}/g, (_all, key: string) => String(values[key] ?? ''));
  const coldName = carry?.cold?.[0] ? memoryName(carry.cold[0]) : null;
  const bossLabel = scene ? (scene.variant === 'retry' ? 'Capstone retry' : scene.variant === 'fast' ? 'Capstone fast track' : 'Capstone') : 'Boss fight';
  // One deal (Round 12, T3): meetings count 1 to 12 across the deal, never restarting at a pillar.
  const kicker = isBoss ? bossLabel : `Meeting ${dealMeeting(tier, drillIndex)} of ${DEAL_MEETINGS}`;
  const meetingLabel = isBoss ? bossLabel : `Meeting ${dealMeeting(tier, drillIndex)}`;
  // The one sentence carried from the huddle to the title card, the room's top line and the debrief (Round 8, T3).
  const anchor = anchorFor(curriculum.room.huddle, setup.state.sim.targetSignals, isBoss, provenElsewhere);
  // One mission, Deal card to huddle to room (2026-12-15, Benney): the huddle's headline is the Deal card's goal, word for
  // word, and the room carries its targets as win conditions. A capstone keeps its own rule.
  const mission = useMemo(
    () => (isBoss ? null : meetingMission(curriculum, trajectory, tier, drillIndex, memoryName)),
    // memoryName reads the same seats every render; the deal and the meeting are the inputs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [isBoss, curriculum, trajectory, tier, drillIndex]
  );
  const headline = mission?.headline ?? anchor;
  // Seat tags carried from the Deal page into the huddle and the room (2026-12-15): the veto holder wears Veto at every
  // table, and the person who joins today wears New.
  const vetoHolder = useMemo(() => dealBrief(curriculum, trajectory).veto, [curriculum, trajectory]);
  const tagsFor = (list: { key: string; name: string; role: string }[]): Record<string, SeatTagInfo> =>
    Object.fromEntries(
      list.map((seat) => [
        seat.key,
        {
          veto: Boolean(vetoHolder.name ? seatMatchesSpeaker(seat, `${vetoHolder.name}, ${vetoHolder.role}`) || seat.name === vetoHolder.name : seatMatchesSpeaker(seat, vetoHolder.role) || seat.role === vetoHolder.role || seat.key === vetoHolder.role),
          fresh: Boolean(lastMeeting?.next?.joins && seatMatchesSpeaker(seat, lastMeeting.next.role))
        }
      ])
    );

  // The ledger behind the mobile signals pill: everyone met so far, each with their posture, and where the deal stands.
  const seats = [...new Set(view.sim.turns.filter((turn) => turn.speaker === 'buyer').map((turn) => turn.speakerRole))].map((role) => ({ role, posture: postureFor(view, role) }));
  const stage = isBoss ? undefined : forecastFor(curriculum, trajectory).label;
  const skillLabel = (id: string) => curriculum.skills.find((skill) => skill.id === id)?.label ?? '';
  const goalFor = (candidate: Beat | null) => coachingGoal(candidate, signalLabel, skillLabel, hints);

  const selectPreCallPlay = (playId: string) => {
    setSelectedPlayId(playId);
    play('tick', effectiveSound);
    update((current) => setPodPreCallPlay(current, trajectory.id, slotKey, playId));
  };

  // Walk in from the huddle: after meeting 1 the asset the SE brings is saved, then the room opens.
  const walkIn = () => {
    if (!huddlePicked) return;
    completeOnboarding('onb_huddle_strategy');
    if (!isBoss && drillIndex > 0) {
      setBreakoutConfirmed(true);
      update((current) => setPodDelegatedAsset(current, trajectory.id, slotKey, selectedDelegationId));
    }
    setPhase('room');
  };

  const priorBoard = useMemo(() => dealBoard(curriculum, trajectory), [curriculum, trajectory]);
  const provenByMeeting = useMemo(() => {
    const map: Partial<Record<SignalId, number>> = {};
    for (const row of priorBoard) {
      if (row.state === 'proven' && row.meetingNumber) map[row.signal] = row.meetingNumber;
    }
    return map;
  }, [priorBoard]);

  const activeProofChips = useMemo(
    () =>
      !catching && beat && beat.skillId !== 'C4' && beat.skillId !== 'C3' && beat.skillId !== 'C5' && beat.skillId !== 'E3' && !(tier === 4 && beat.signal === 'paper_process')
        ? proofChipsForBeat(beat, meetingKey, {
            delegatedOption: activeDelegatedOption,
            playKeywords: selectedPlay.chipKeywords,
            provenByMeeting
          })
        : null,
    [beat, catching, meetingKey, tier, activeDelegatedOption, selectedPlay.chipKeywords, provenByMeeting]
  );

  // Beat 1 HUD Rail Unread Counter: pulse +1 (emerald) or ! (amber) once the reaction settles on the state beat.
  const settledForDelta = Boolean(reaction && REVEAL_BEATS.indexOf(reveal.beat) >= REVEAL_BEATS.indexOf('state'));
  useEffect(() => {
    if (!reaction || !settledForDelta) return;
    const pickCount = room.picks.length;
    if (pickCount <= countedPickRef.current) return;
    const targets = isBoss ? [...SIGNAL_IDS] : room.sim.targetSignals;
    const liveStatuses = deriveSignalLedgerStatuses(targets, room.sim.bindings, room.picks, debts);
    const verifiedSignal = reaction.upgraded?.level === 'verified' ? reaction.upgraded.signal : null;
    const atRiskSignal = !verifiedSignal && reaction.outcome.kind === 'trap' ? targets.find((s) => liveStatuses[s] === 'at_risk') : null;
    if (!verifiedSignal && !atRiskSignal) return;
    countedPickRef.current = pickCount;
    if (asideMode === 'drawer') return;
    setLedgerDelta((current) => ({
      count: current.count + 1,
      risk: current.risk || Boolean(atRiskSignal),
      pulseKey: current.pulseKey + 1,
      signal: verifiedSignal ?? atRiskSignal ?? null
    }));
  }, [reaction, settledForDelta, room.picks, room.sim.bindings, room.sim.targetSignals, isBoss, debts, asideMode]);
  const activeCutIn = useMemo(() => (!catching && beat ? cutInForBeat(beat, tier) : null), [beat, catching, tier]);
  const proofStatus: 'aligned' | 'off_target' | null =
    activeProofChips && pinnedChips.length === 2
      ? pinnedChips.every((id) => activeProofChips.find((c) => c.id === id)?.isTargetProof)
        ? 'aligned'
        : 'off_target'
      : null;

  const toggleProofChip = (chipId: string) => {
    setPinnedChips((prev) => {
      if (prev.includes(chipId)) return prev.filter((id) => id !== chipId);
      if (prev.length >= 2) return [prev[1]!, chipId];
      const next = [...prev, chipId];
      if (next.length === 2) completeOnboarding('onb_pin_proofs');
      if (next.length === 2 && activeProofChips) {
        const aligned = next.every((id) => activeProofChips.find((c) => c.id === id)?.isTargetProof);
        play(aligned ? 'tick' : 'miss', effectiveSound);
      } else {
        play('tick', effectiveSound);
      }
      return next;
    });
  };

  const resolvePushback = (decision: PushbackChoice) => {
    if (!reaction?.pushback || pushbackChoice !== null) return;
    setPushbackChoice(decision);
    // The answer goes on the meeting's record, and the deal's price is read from there.
    const move = priceMoveFor(decision);
    setPrice(move);
    saveMeeting({ key: meetingKey, moves: played.current, price: move });
    play(decision === 'conceded' ? 'tension' : 'bell', effectiveSound);
  };

  const continueReaction = () => {
    if (!reaction) return;
    // A miss stops on its lesson: Enter before the lesson lands only brings the lesson in.
    if (!reactionSettled || (reveal.plan?.pauseAt === 'sheet' && !reveal.sheet && !done)) {
      reveal.skip();
      return;
    }
    if (reaction.pushback && pushbackChoice === null) return;
    setReaction(null);
    setPinnedChips([]);
    setPushbackChoice(null);
    handleAsideModeChange('pill');
    if (reveal.sheet) reveal.continueSheet();
  };
  // A strong move needs no button (Round 11, T3): once the posture and the listeners have landed, the room moves on and
  // the next speaker takes the table. A miss, Hold the line and the last beat still wait for the learner.
  useEffect(() => {
    if (!reaction || done || reaction.outcome.kind !== 'elite' || reaction.pushback) return;
    if (reveal.beat === 'next' || reveal.beat === 'ready') continueReaction();
    // continueReaction reads this render's state; the beat is the trigger.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reveal.beat, reaction, done]);

  const commit = (index: number, source?: HTMLElement) => {
    if (!beat || reaction || !reveal.live) return;
    handleAsideModeChange('pill');
    if (source) finger.current = source.getBoundingClientRect();
    if (catching && beat.catchLine) {
      setCaught({ beatId: beat.id, pick: index, seen: true });
      // The verdict holds for its reading time before the moves rise (Round 11): skipping here flashed it for one frame.
      reveal.startCatch({ prev: room, goal: goalFor(beat), note: { good: index === beat.catchLine.risk, risk: beat.catchLine.sentences[beat.catchLine.risk] ?? '', why: beat.catchLine.why }, moves: beat.moves.length });
      return;
    }
    const { state, outcome } = chooseMove(rc, room, index);
    completeOnboarding('onb_room_controls');
    played.current = [...played.current, index];
    saveMeeting({ key: meetingKey, moves: played.current, ...(price ? { price } : {}) });
    const nextBeat = currentBeat(rc, state);
    const added = addedTurns(room, state, outcome);
    const targets = isBoss ? [...SIGNAL_IDS] : state.sim.targetSignals;
    const upgradedSignal = targets.find((signal) => state.sim.bindings[signal].bars > room.sim.bindings[signal].bars);
    const upgraded = upgradedSignal
      ? { signal: upgradedSignal, level: state.sim.bindings[upgradedSignal].bars === 4 ? ('verified' as const) : ('opened' as const) }
      : null;
    const replyRole = added.replies[0]?.speakerRole ?? null;
    const postureUp =
      replyRole && outcome.posture === 'leaning_in' && postureFor(room, replyRole) !== 'leaning_in'
        ? replyRole
        : null;
    const maybePushback =
      !pushbackUsed && !state.walkedOut && outcome.kind === 'elite' ? pushbackForBeat(beat, tier, curriculum.room.pushback) : null;
    if (maybePushback) setPushbackUsed(true);
    if ((state.cold?.length ?? 0) > (room.cold?.length ?? 0)) {
      play('tension', effectiveSound);
    }
    setRoom(state);
    setPushbackChoice(null);
    setReaction({
      learnerTurn: added.learner,
      replyTurns: added.replies,
      outcome,
      prevRoom: room,
      upgraded,
      postureUp,
      pushback: maybePushback
    });
    // The reveal plays its beats (commit, thinking, reply, read, state): skipping it here landed every consequence in one
    // frame (UX teardown R1, G7). Enter or a tap on Continue still skips to the end.
    reveal.start({ prev: room, next: state, outcome, goal: goalFor(nextBeat), moves: nextBeat?.moves.length ?? beat.moves.length, hold: Boolean(maybePushback) });
  };

  // One graded record per meeting: the room's last beat previews it and the debrief saves it.
  const gradeRoom = (): { result: GradeResult; record: SessionRecord } => {
    const result = gradeSession(rubric, room.sim, isBoss ? undefined : { firstPick: firstPickScore(room), walkedOut: room.walkedOut });
    const record: SessionRecord = {
      id: `s-${Date.now().toString(36)}`,
      tier,
      mode,
      drillId: isBoss ? null : (drill?.id ?? null),
      score: result.score,
      passed: result.passed,
      autoFailIds: result.autoFails.map((flag) => flag.id),
      tested: result.targetSignals,
      ...(price ? { price } : {}),
      bindings: room.sim.bindings,
      transcript: room.sim.turns,
      createdAt: new Date().toISOString(),
      skillEvidence: room.sim.skillEvidence,
      hintsUsed: 0,
      missedSkills: missedSkillIds(room.picks),
      playedSkills: playedSkillIds(room.picks),
      ...(scene ? { misses: sessionMisses(room.picks, null), variant: scene.variant } : { misses: sessionMisses(room.picks, `${tier}:${mode}:${drill?.id ?? 'boss'}`) }),
      ...(room.cold?.length ? { cold: room.cold } : {})
    };
    return { result, record };
  };

  const finish = () => {
    saveMeeting(null);
    const { result, record } = gradeRoom();
    const points = proofCount(record);
    const today = dayKey();
    update((current) => {
      const recorded = recordActivity(recordSession(current, trajectory.id, record), { reps: 1, proofs: points });
      return record.misses ? queueMisses(recorded, trajectory.id, record.misses, today) : recorded;
    });
    const before = forecastFor(curriculum, trajectory);
    const after = forecastFor(curriculum, { ...trajectory, sessions: [...trajectory.sessions, record] });
    if (after.stage > before.stage) play('bell', soundOn);
    const firstPass = record.passed && !isBoss && Boolean(drill) && !trajectory.drills[drillKey(tier, drill!.id)]?.passed;
    setDebrief({ grade: result, record, room, before, after, firstPass });
    setPhase('debrief');
    window.scrollTo({ top: 0 });
  };

  // Keyboard order starts at the hot element (UX-13): when a move waits, focus sits on its first choice, so the
  // first Tab never lands on Exit. Esc and the top bar stay reachable. preventScroll keeps the stage still.
  const waitingBeatId = phase === 'room' && !reaction && beat ? `${beat.id}:${catching ? 'catch' : 'move'}:${room.attempts}` : null;
  useEffect(() => {
    if (!waitingBeatId) return;
    // Phone room holds the fold (UX-10): when a move waits, the coach folds to its pill (the unread count keeps the tip).
    if (window.matchMedia('(max-width: 1023px)').matches) setAsideMode((current) => (current === 'ping' ? 'pill' : current));
    const timer = window.setTimeout(() => {
      const active = document.activeElement;
      if (active && active !== document.body && active.closest('[role="dialog"], input, textarea')) return;
      // The moves group takes focus, never a move (2026-12-15): Enter carried over from Walk in fired move 1 unread.
      // Tab steps into the moves; 1, 2, 3 or a click plays one; Enter does nothing until a move is focused by you.
      document.querySelector<HTMLElement>('[data-dock] [data-moves]')?.focus({ preventScroll: true });
    }, MOTION.dur.scene);
    return () => window.clearTimeout(timer);
  }, [waitingBeatId]);

  // The silence tell (Benney, 2026-12-13): a quiet move for 12 s and the speaker shows it, once per beat. No clock, no
  // score, nothing under reduced motion. A pointer or key on the moves resets the wait and clears the line.
  const [silent, setSilent] = useState(false);
  const lastActivity = useRef(0);
  useEffect(() => {
    setSilent(false);
    if (!waitingBeatId || reduced) return;
    lastActivity.current = Date.now();
    let timer = 0;
    const check = () => {
      const idle = Date.now() - lastActivity.current;
      if (idle >= MOTION.beat.silence) setSilent(true);
      else timer = window.setTimeout(check, MOTION.beat.silence - idle);
    };
    timer = window.setTimeout(check, MOTION.beat.silence);
    return () => window.clearTimeout(timer);
  }, [waitingBeatId, reduced]);
  const stirred = () => {
    lastActivity.current = Date.now();
    if (silent) setSilent(false);
  };

  // The control the pointer last pressed, so Enter can tell a clicked disclosure from one reached with Tab.
  const pointerFocus = useRef<Element | null>(null);
  useEffect(() => {
    const onPointer = (event: PointerEvent) => {
      pointerFocus.current = event.target instanceof Element ? event.target.closest('summary, button') : null;
    };
    const onKeyFocus = (event: KeyboardEvent) => {
      if (event.key === 'Tab') pointerFocus.current = null;
    };
    window.addEventListener('pointerdown', onPointer, true);
    window.addEventListener('keydown', onKeyFocus, true);
    return () => {
      window.removeEventListener('pointerdown', onPointer, true);
      window.removeEventListener('keydown', onKeyFocus, true);
    };
  }, []);

  // 1, 2, 3 play a move on State A (Prompt). Enter / Space advance Brief and Reaction.
  // Stabilized via ref so the window listener binds once instead of churning on every reveal rAF tick.
  const keyHandlerRef = useRef<(event: KeyboardEvent) => void>(() => {});
  keyHandlerRef.current = (event: KeyboardEvent) => {
    if (leaving) return;
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const target = event.target as HTMLElement | null;
    if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable)) {
      return;
    }
    // A disclosure ("See the elite move", earlier turns) keeps Enter when the keyboard brought focus there.
    // A mouse click leaves focus on it too, and then the "Press Enter" hint went dead (audit 2026-12-05, P0).
    const disclosure = target?.closest('summary, button[aria-expanded]');
    if (disclosure && !enterAdvances(disclosure, pointerFocus.current)) return;
    if (document.querySelector('[role="dialog"]')) return;

    const isAdvanceKey = event.key === 'Enter' || event.key === ' ';
    // A held Enter never walks through the room: auto-repeat advances nothing (2026-12-15).
    if (isAdvanceKey && event.repeat) return;
    if (phase === 'huddle') {
      if (!isBoss && ['1', '2', '3'].includes(event.key)) {
        const idx = Number(event.key) - 1;
        const delegating = drillIndex > 0;
        const optionId = delegating ? delegationOptions[idx]?.id : preCallPlays[idx]?.id;
        if (optionId) {
          event.preventDefault();
          setHuddlePicked(true);
          if (delegating) {
            setSelectedDelegationId(optionId);
            play('tick', effectiveSound);
          } else {
            selectPreCallPlay(optionId);
          }
          return;
        }
      }
      if (isAdvanceKey && !(target instanceof HTMLButtonElement)) {
        event.preventDefault();
        walkIn();
      }
      return;
    }

    if (phase === 'debrief') return;

    if (phase !== 'room') return;

    if (event.key === 'Escape' && room.picks.length > 0) {
      event.preventDefault();
      setLeaving((open) => !open);
      return;
    }

    const lower = event.key.toLowerCase();
    if (lower === 'l' || lower === 'c') {
      event.preventDefault();
      handleAsideModeChange(asideMode === 'drawer' ? 'pill' : 'drawer');
      return;
    }

    if (reaction) {
      if (reaction.pushback && pushbackChoice === null) return;
      if (lower === 'e' && reactionSettled) {
        document.querySelector<HTMLButtonElement>('[data-elite-toggle]')?.click();
        return;
      }
      if (isAdvanceKey) {
        event.preventDefault();
        if (Date.now() < nudgeGuardUntilRef.current) return;
        if (!reactionSettled) reveal.skip();
        else if (done) finish();
        else continueReaction();
      }
      return;
    }
    // The meeting is over and its last reaction has cleared (a refresh at the end, or a beat with no reaction card):
    // Enter opens the debrief from wherever focus sits, unless it is on another control that Enter should press.
    // Only a control that opens something keeps Enter (a link, the Brief, a drawer): a toggle that still holds focus
    // (Hints, Sound, a pin chip, the last card picked) no longer swallows it (2026-12-21 audit: "Enter fails at the end").
    if (done && isAdvanceKey) {
      const control = target?.closest('a[href], button[aria-expanded], button[aria-haspopup]');
      if (control && !control.hasAttribute('data-finish')) return;
      event.preventDefault();
      finish();
      return;
    }
    // The next speaker's line is still on the table: Enter brings the options in, a number cannot pick one unseen.
    if (!reveal.showOptions) {
      if (isAdvanceKey) {
        event.preventDefault();
        reveal.skip();
      }
      return;
    }
    const number = Number(event.key);
    const options = catching ? (beat?.catchLine?.sentences.length ?? 0) : (beat?.moves.length ?? 0);
    if (beat && Number.isInteger(number) && number >= 1 && number <= options) {
      event.preventDefault();
      commit(number - 1);
    }
  };
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => keyHandlerRef.current(event);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // First-run signposts (onboarding, 2026-12-19): one cue at a time, each where its control lives. The Brief tip waits for
  // meeting 1's third turn, the Team tip for meeting 2, so no meeting carries two coachmarks.
  const onboardingWords = curriculum.room.onboarding;
  const meetingNumber = isBoss ? 0 : dealMeeting(tier, drillIndex);
  const briefAnchorShown = useMinWidth(640);
  const teamAnchorShown = useMinWidth(1024);
  const movesUp = phase === 'room' && !reaction && reveal.showOptions && Boolean(beat) && !catching && !roomDone(room);
  const huddleCue = useOnboardingCue(phase === 'huddle' && !isBoss ? 'onb_huddle_strategy' : null);
  const roomCue = useOnboardingCue(movesUp && room.picks.length === 0 ? 'onb_room_controls' : null);
  const pinCue = useOnboardingCue(movesUp && activeProofChips ? 'onb_pin_proofs' : null);
  const briefCue = useOnboardingCue(phase === 'room' && meetingNumber === 1 && room.picks.length >= 2 && briefAnchorShown ? 'onb_brief_drawer' : null);
  const teamCue = useOnboardingCue(phase === 'room' && meetingNumber === 2 && teamAnchorShown ? 'onb_team_drawer' : null);
  const podNames = { se: pod.members.se.shortName, rvp: pod.members.rvp.shortName };
  const briefTip = briefCue ? (
    <Coachmark
      id={briefCue}
      title={onboardingWords.brief_drawer.title}
      body={onboardingWords.brief_drawer.body}
      onDismiss={() => completeOnboarding('onb_brief_drawer')}
      className="absolute left-2 top-full mt-2"
      arrow="left"
    />
  ) : null;

  // One top bar from the setup to the last turn (blueprint audit, 2026-12-09): the same kicker, Brief and controls
  // sit in the same slots, so entering the room changes nothing but the progress.
  const roomControls = (
    <div className="hidden items-center gap-1.5 lg:flex">
      {VOICE_ON && <button
        type="button"
        onClick={() => setSpeed((s) => (s === 1 ? 1.25 : 1))}
        aria-label={`Playback speed ${speed}x`}
        className="rounded-full border border-hairline bg-paper px-2 py-1 text-small font-medium tabular-nums text-slate transition hover:border-rule-strong hover:text-ink"
      >
        {speed}×
      </button>}
      <button
        type="button"
        onClick={() => update((current) => ({ ...current, coach: current.coach === false }))}
        aria-label={hints ? 'Coach hints: On' : 'Coach hints: Off'}
        title={hints ? (beat && goalFor(beat) ? `Coach hint: ${goalFor(beat)} (click to hide)` : 'Coach hints: On') : onboardingWords.hints_new}
        aria-pressed={hints}
        className={`inline-flex h-8 items-center gap-1.5 rounded-full border border-hairline px-3 text-small font-medium transition hover:border-rule-strong hover:text-ink ${hints ? 'bg-paper text-ink' : 'bg-paper text-slate'}`}
      >
        {hints ? <Lightbulb className="h-4 w-4 shrink-0" aria-hidden="true" /> : <LightbulbOff className="h-4 w-4 shrink-0" aria-hidden="true" />}
        <span className="hidden wide:inline">Hints</span>
      </button>
      <button
        type="button"
        onClick={() => {
          const nextSound = muted;
          setMuted(!nextSound);
          update((current) => ({ ...current, sound: nextSound }));
        }}
        aria-label={muted ? 'Sound effects: Off' : 'Sound effects: On'}
        title={muted ? 'Sound effects: Off' : 'Sound effects: On'}
        aria-pressed={!muted}
        className={`inline-flex h-8 items-center gap-1.5 rounded-full border border-hairline px-3 text-small font-medium transition hover:border-rule-strong hover:text-ink ${muted ? 'bg-paper text-slate' : 'bg-paper text-ink'}`}
      >
        {muted ? <VolumeX className="h-4 w-4 shrink-0" aria-hidden="true" /> : <Volume2 className="h-4 w-4 shrink-0" aria-hidden="true" />}
        <span className="hidden wide:inline">Sound</span>
      </button>
    </div>
  );

  if (phase === 'huddle') {
    // The deal's room and the shared tabletop load during the huddle, so Walk in lands on a whole room.
    const huddleStage = resolveRoomStage({ dealId: trajectory.id, verticalId: vertical.id });
    for (const image of [huddleStage.background, SHARED_LAYERS.tableForeground]) {
      preload(publicAsset(image.desktop), { as: 'image', fetchPriority: 'low', imageSrcSet: `${publicAsset(image.mobile)} 960w, ${publicAsset(image.desktop)} 1920w`, imageSizes: '100vw' });
    }
    const firstRoom = trajectory.sessions.length === 0;
    const retry = !isBoss && trajectory.sessions.some((session) => session.tier === tier && session.drillId === (drill?.id ?? null) && !session.passed);
    // No percent in the huddle (Round 14, B-018): the rule in words; the deal desk speaks on the debrief.
    const rules = isBoss ? 'No coaching. Zero red flags.' : 'Every move stands. Win every signal, most moves right first time.';
    const huddleCopy = curriculum.room.huddle;
    const prevDrillId = rubric.drills[drillIndex - 1]?.id ?? null;
    const prevSession = drillIndex > 0
      ? [...trajectory.sessions].reverse().find((session) => session.tier === tier && session.mode === 'drill' && session.drillId === prevDrillId)
      : undefined;
    // What the last meeting left open carries in as the RVP's risk line (Round 8, T2): nothing is said twice, nothing is dropped.
    // Only that meeting's own targets (Round 11, B-018): a clean pass leaves nothing "still open".
    const openPrev = prevSession
      ? Object.entries(prevSession.bindings)
          .filter(([id, binding]) => binding.bars < 4 && (lastMeeting?.targets.includes(id as SignalId) ?? true))
          .map(([id]) => signalLabel(id as SignalId).toLowerCase())
      : [];
    // Said once (Round 10, A-023, B-007): the Deal page carries our position, the veto and why, and the rival's pivot,
    // so the huddle says only what is new. The RVP speaks when the last meeting left something (the deal remembers,
    // Round 7); before the first meeting the SE's one question is the whole huddle.
    const rvpLines = isBoss
      ? [rubric.boss_fight.learner_brief]
      : [
          coldName
            ? fill(curriculum.room.memory.breakout, { name: coldName, n: dealMeeting(tier, drillIndex) - 1 })
            : carry?.quote
              ? `${fill(curriculum.room.memory.won, { name: memoryName(carry.quote.speakerRole) })} “${carry.quote.content}”`
              : null,
          openPrev.length > 0 ? fill(huddleCopy.open, { signals: openPrev.slice(0, 2).join(' and ') }) : null,
          lastMeeting?.next?.joins ? fill(huddleCopy.joins, { name: memoryName(lastMeeting.next.role) }) : null,
          meetingModule && modulePlayed ? `${fill(curriculum.room.modules.huddle_carry, { title: meetingModule.title })} ${meetingModule.carry}` : null
        ].filter((line): line is string => Boolean(line));
    // The SE asks the one question: how we open in meeting 1, which asset to bring after it. A capstone has no question.
    const delegating = !isBoss && drillIndex > 0;
    const ask = isBoss ? null : delegating ? huddleCopy.ask_asset : huddleCopy.ask_play;
    const options = isBoss
      ? []
      : delegating
        ? delegationOptions.map((option) => ({ id: option.id, label: option.title }))
        : preCallPlays.map((option) => ({ id: option.id, label: option.label }));
    const selectedId = delegating ? selectedDelegationId : selectedPlay.id;
    const delegated = delegationOptions.find((option) => option.id === selectedDelegationId) ?? delegationOptions[0];
    const reply = isBoss ? null : delegating ? fill(huddleCopy.bring, { asset: delegated.title.charAt(0).toLowerCase() + delegated.title.slice(1) }) : selectedPlay.preCallNote;
    // Catch the row (Round 14, T8): once the deal is sized, the SE's cost sheet shows its three rows and one is wrong.
    const ebBy = dealBoard(curriculum, trajectory).find((row) => row.signal === 'economic_buyer' && row.state === 'proven')?.by;
    const sheet =
      delegating && huddlePicked && yearOne && selectedId?.startsWith('del-roi') && ebBy
        ? costSheet(economics, memoryName(ebBy), curriculum.room.cost_sheet)
        : null;

    return (
      // The huddle stands in its own scene: the frame lets the scene show through, cards over it read as folio.
      <div className="scene relative isolate bg-deep">
        <SceneBackdrop scene="huddle" />
        <FocusScreen
          layout="stage"
          top={
            <div className="flow-bar border-b border-hairline">
              <div className="flow-bar-left">
                <Link href="/path" aria-label="Close" className="-ml-icon-inset grid h-11 w-11 shrink-0 place-items-center rounded-full text-slate hover:bg-deep lg:hover:bg-paper">
                  <X className="h-6 w-6" aria-hidden="true" />
                </Link>
                <BriefSheet trajectory={trajectory} tip={briefTip} />
              </div>
              {/* No progress before the meeting starts (Round 12, C-012): the huddle names which meeting; the bar waits for Walk in. */}
              <div className="flow-bar-center" />
              <div className="flow-bar-right">{roomControls}</div>
            </div>
          }
        >
          <div className="flex w-full flex-1 flex-col gap-4">
            <DealHairline
              account={dealBrief(curriculum, trajectory).account.name}
              figure={yearOne ? fillBoard(curriculum.room.deal_card.y1, { amount: formatMoneyK(economics.yearOneK) }) : curriculum.room.deal_card.year_open}
              stage={forecastFor(curriculum, trajectory).label}
              proven={dealBoard(curriculum, trajectory).filter((row) => row.state === 'proven').length}
              total={SIGNAL_IDS.length}
              slipped={Boolean(forecastFor(curriculum, trajectory).slipped)}
              closedWon={forecastFor(curriculum, trajectory).label === 'Closed won'}
              ledgerOpen={ledger}
              onLedger={() => setLedger((open) => !open)}
            />
            {ledger && (
              <DealBoard rows={dealBoard(curriculum, trajectory)} words={curriculum.room.board} nameFor={memoryName} highlight={[]} />
            )}
            <Huddle
              label={fill(huddleCopy.label, { n: dealMeeting(tier, drillIndex) })}
              anchor={headline}
              faces={<TableStrip seats={briefSeats} state={setup.state} spoken={[]} preview accountSeed={accountSeed} tags={tagsFor(briefSeats)} />}
              rvp={pod.members.rvp}
              rvpLines={rvpLines}
              se={pod.members.se}
              ask={ask}
              options={options}
              selectedId={isBoss || !huddlePicked ? null : selectedId}
              onSelect={(id) => {
                setHuddlePicked(true);
                if (delegating) {
                  setSelectedDelegationId(id);
                  play('tick', effectiveSound);
                } else selectPreCallPlay(id);
              }}
              reply={huddlePicked ? reply : null}
              sheet={sheet ? { ...sheet, title: curriculum.room.cost_sheet.title, ask: curriculum.room.cost_sheet.ask, right: curriculum.room.cost_sheet.right, notThat: curriculum.room.cost_sheet.not_that } : null}
              ready={huddlePicked}
              footer={
                <>
                  {meetingModule && !modulePlayed && (
                    <Link href={moduleHref(meetingModule.id)} data-huddle-module="" className="inline-flex items-center gap-1 t-small font-medium text-ink hover:underline">
                      <span>{fill(curriculum.room.modules.prep, { title: meetingModule.title })}</span>
                      <ChevronRight className="h-4 w-4 shrink-0 text-slate" aria-hidden="true" />
                    </Link>
                  )}
                  {fieldSignal && <FieldSignalLine signal={fieldSignal} />}
                  {scene && <ArcBrief scene={scene} color={color} tint={tint} onFullCapstone={onFullCapstone} />}
                  {hints && (firstRoom || retry) && <p className="t-small text-slate">{rules}</p>}
                  {isBoss && <p className="t-small text-slate">{rules}</p>}
                </>
              }
              walkIn={huddleCopy.walk_in}
              onWalkIn={walkIn}
              conditions={(mission?.targets ?? []).map((signal) => ({ signal, label: signalLabel(signal), retest: Boolean(mission?.retest.includes(signal)) }))}
              retestLabel={curriculum.room.deal_card.retest}
              hint={
                huddleCue ? (
                  <HintStrip
                    id={huddleCue}
                    title={onboardingWords.huddle_strategy.title}
                    body={fillCue(onboardingWords.huddle_strategy.body, podNames)}
                    onDismiss={() => completeOnboarding('onb_huddle_strategy')}
                  />
                ) : null
              }
            />
          </div>
        </FocusScreen>
      </div>
    );
  }

  if (phase === 'debrief' && debrief) {
    // Step back from the table for the verdict (2026-12-21 audit): the room you just left stays faintly behind the
    // Deal Desk's card, so huddle, room and debrief read as one place. Decorative, inert, under an ivory veil.
    const debriefRoom = resolveRoomStage({ dealId: trajectory.id, verticalId: vertical.id }).background;
    return (
      <div className="scene relative isolate bg-deep">
        <div aria-hidden="true" data-debrief-room="" className="pointer-events-none fixed inset-0 -z-10 select-none">
          <img
            src={publicAsset(debriefRoom.mobile)}
            srcSet={`${publicAsset(debriefRoom.mobile)} 960w, ${publicAsset(debriefRoom.desktop)} 1920w`}
            alt=""
            className="h-full w-full object-cover opacity-20"
          />
          <div className="scene-veil-radial absolute inset-0" />
        </div>
      <Debrief
        grade={debrief.grade}
        record={debrief.record}
        before={debrief.before}
        after={debrief.after}
        firstPass={debrief.firstPass}
        drillIndex={drillIndex}
        room={debrief.room}
        kicker={kicker}
        isBoss={isBoss}
        tier={tier}
        trajectoryId={trajectory.id}
        signalLabel={signalLabel}
        onRetake={onRetake}
        scene={scene}
        personas={payload.personas}
        castSpeakers={castSpeakers}
        accountSeed={`${trajectory.clusterId}__${trajectory.verticalId}`}
        onRetry={onRetry}
      />
      </div>
    );
  }

  // Leaving mid-meeting drops the moves made so far, so the close button asks once before it discards them.
  const footer = leaving ? (
    <div className="animate-rise rounded-panel border border-hairline bg-paper p-5 shadow-float" role="alertdialog" aria-label="Leave the meeting">
      <p className="t-heading mb-4">Leave the meeting?</p>
      <div className="flex flex-col gap-2 sm:flex-row-reverse">
        <button type="button" onClick={() => setLeaving(false)} className="btn-primary sm:w-auto sm:px-8" autoFocus>
          Stay in the room
        </button>
        <Link href="/path" onClick={() => saveMeeting(null)} className="btn-quiet w-full sm:w-auto">
          Leave without saving
        </Link>
      </div>
    </div>
  ) : null;

  const allTurns = room.sim.turns;
  const promptTurn = allTurns.at(-1) ?? null;
  const priorTurns = reaction
    ? reaction.prevRoom.sim.turns
    : allTurns.length > 1
      ? allTurns.slice(0, -1)
      : [];
  const spokenTurns = reaction
    ? [...reaction.prevRoom.sim.turns, ...reaction.replyTurns]
    : allTurns;
  const spoken = spokenTurns.filter((turn) => turn.speaker === 'buyer').map((turn) => turn.speakerRole);
  const table = committeeSeats(scene, payload.personas, [...castSpeakers, ...spoken]);
  // The deal's boardroom: one room for every meeting of this deal, the industry's best fit varied across deals.
  const paintedStage = resolveRoomStage({ dealId: trajectory.id, verticalId: vertical.id });
  const cutInCast = activeCutIn
    ? castLookup(
        table.some((seat) => seat.role === activeCutIn.role)
          ? table
          : [...table, { key: activeCutIn.role, name: activeCutIn.displayRole, role: activeCutIn.role }],
        accountSeed
      )(activeCutIn.role)
    : undefined;
  const signalShort = (signal: SignalId) => signals.find((definition) => definition.id === signal)?.short ?? signalLabel(signal);
  // The huddle pick follows you in (2026-12-15): docked beside the win conditions, its contents one tap away. The cost
  // sheet comes in corrected, the way Meera would bring it once Finance's row was caught.
  const roomEb = dealBoard(curriculum, trajectory).find((row) => row.signal === 'economic_buyer' && row.state === 'proven')?.by;
  const roomSheet = activeDelegatedOption?.id.startsWith('del-roi') && yearOne && roomEb ? costSheet(economics, memoryName(roomEb), curriculum.room.cost_sheet) : null;
  const carried: CarriedPick | null = isBoss
    ? null
    : activeDelegatedOption
      ? {
          label: activeDelegatedOption.title,
          title: `${pod.members.se.shortName} · ${pod.members.se.roleTag}`,
          ...(roomSheet ? { rows: roomSheet.fixed, short: curriculum.room.cost_sheet.chip } : { line: activeDelegatedOption.unlocksProofChip?.label ?? activeDelegatedOption.title })
        }
      : drillIndex === 0 && huddlePicked
        ? { label: selectedPlay.label, title: `${pod.members.se.shortName} · ${pod.members.se.roleTag}`, line: selectedPlay.preCallNote }
        : null;
  // The opening line (2026-12-15): what the title card used to flash, said once above the first buyer line, at your pace.
  const joiner = lastMeeting?.next?.joins ? fill(curriculum.room.deal_card.joins, { name: memoryName(lastMeeting.next.role) }) : null;
  const openingLine = !isBoss && room.picks.length === 0 && !reaction
    ? [
        curriculum.room.huddle.opening,
        joiner,
        carried ? fill(curriculum.room.huddle.on_table, { asset: carried.label }) : null
      ].filter((part): part is string => Boolean(part)).join(' · ')
    : null;
  const roomCast = castLookup(table, accountSeed);
  const voiceGender = (speakerRole: string) => {
    const index = roomCast(speakerRole)?.avatarIndex;
    return PORTRAIT_MANIFEST.find((entry) => entry.index === index)?.gender;
  };
  const shown = (marker: RevealBeat) => !reaction || REVEAL_BEATS.indexOf(reveal.beat) >= REVEAL_BEATS.indexOf(marker);
  const activeSpeaker = reaction
    ? ((shown('reply') ? reaction.replyTurns.at(-1)?.speakerRole : undefined) ?? reaction.prevRoom.sim.turns.at(-1)?.speakerRole)
    : promptTurn?.speaker === 'buyer'
      ? promptTurn.speakerRole
      : undefined;
  const youLit = !reaction && !catching && !done && reveal.showOptions;
  const roomSignals = isBoss ? [...SIGNAL_IDS] : view.sim.targetSignals;
  // The paper on the table (2026-12-21, painted props): what the SE carried in from the huddle (the cost sheet, the
  // security and deployment brief), else the document the meeting turns on: the redlined MSA for paper process, the
  // mutual action plan for decision process, the battlecard when the rival is in play. Desktop art only.
  const tableProp = carried?.rows?.length
    ? 'cost-sheet'
    : activeDelegatedOption?.id.startsWith('del-vpc')
      ? 'security-brief'
      : roomSignals.includes('paper_process')
        ? 'redline-msa'
        : roomSignals.includes('decision_process')
          ? 'mutual-action-plan'
          : roomSignals.includes('competition')
            ? 'competitor-battlecard'
            : null;
  const prevBuyerRole = [...priorTurns].reverse().find((turn) => turn.speaker === 'buyer')?.speakerRole ?? null;
  const promptSpeaker = promptTurn?.speaker === 'buyer' ? splitSpeaker(promptTurn.speakerRole) : null;
  const handoffCue =
    promptTurn?.speaker === 'buyer' && promptSpeaker
      ? prevBuyerRole && prevBuyerRole !== promptTurn.speakerRole
        ? `${promptSpeaker.name} steps in`
        : promptSpeaker.name
      : null;
  // `next`: the next speaker holds the table and the options have not risen yet (Round 11, T4).
  const revealState = reaction ? (done ? 'ready' : 'sheet') : reveal.showOptions ? 'ready' : 'next';
  // Attention system (UX teardown R1, section E): one beat lights one thing. A reaction plays the reveal's beats in
  // order; until `state` the old floor, signals and coach stay put, so every change lands on its own beat.
  const reactionSettled = shown('state');
  const attnBeat: AttentionBeat = !reaction
    ? 'ready'
    : reveal.beat === 'commit' || reveal.beat === 'thinking' || reveal.beat === 'reply' || reveal.beat === 'read'
      ? reveal.beat
      : 'state';
  const attn = BEAT_ATTENTION[attnBeat];
  const shownPicks = reaction && !reactionSettled ? reaction.prevRoom.picks : view.picks;
  const shownBindings = reaction && !reactionSettled ? reaction.prevRoom.sim.bindings : view.sim.bindings;
  // The floor percentage is gone (Round 14, T2, 3 of 3): a miss costs a named thing (a seat cools, a signal stays open), and
  // the money is the one Year 1 line, shown once the buyer has proven the volume.
  const moneyLabel = moneyLine(
    economics,
    sizedBefore || view.sim.bindings.metrics?.bars === 4,
    curriculum.room.economics,
    memoryName(economics.volumeHolder)
  );
  const signalStatuses = deriveSignalLedgerStatuses(roomSignals, shownBindings, shownPicks, debts);
  // The floor change lives in the header's floor, not as a chip in the dock (Round 11, T5): the dock holds one lesson.
  // Posture is each seat's live state (opportunity 1): it changes on the `state` beat, with the rest of the consequence.
  const shownRoom = reaction && !reactionSettled ? reaction.prevRoom : view;
  const allMessages = deriveBackchannelThread({
    picks: shownPicks,
    beat,
    debts,
    signalStatuses,
    signalLabel,
    skillLabel,
    tier,
    cutIn: reaction ? null : activeCutIn,
    proofStatus: reaction ? null : proofStatus,
    pushbackOutcome: pushbackChoice,
    pod,
    selectedPlay,
    delegatedOption: activeDelegatedOption,
    ended: done && (!reaction || reactionSettled)
  });
  const visibleMessages = hints
    ? allMessages
    : allMessages.filter((m) => m.severity !== 'coach' && !m.id.startsWith('bc-beat-'));
  // Until the reply beat the table holds the line you answered: the next turn's prompt never flashes early (R2, AG-UX-15).
  const heldTurn = reaction ? (reaction.prevRoom.sim.turns.at(-1) ?? promptTurn) : promptTurn;
  // The buyer's verbatim words for each proven signal: the Win chip shows them on hover (Tactical Boardroom wave 2).
  const signalProofs: Partial<Record<SignalId, string>> = Object.fromEntries(
    roomSignals.flatMap((signal) => {
      const turnId = shownBindings[signal]?.bars === 4 ? shownBindings[signal].transcript_turn_id : null;
      const turn = turnId ? view.sim.turns.find((candidate) => candidate.id === turnId) : undefined;
      return turn ? [[signal, turn.content]] : [];
    })
  );
  // You speak first (R2, T10 / AG-UX-15): on commit and thinking your line is on the table, then the reply replaces it.
  // Each reply line takes the table in turn (Round 11, T5): a walk-out plays the trap reply before the exit line.
  // After a strong move the next speaker enters on their own line before the options rise (Round 11, T4).
  const spotlit = reveal.spotlightId ? allTurns.find((turn) => turn.id === reveal.spotlightId) : undefined;
  const tableTurn = reaction
    ? shown('reply')
      ? (reaction.replyTurns.find((turn) => turn.id === reveal.spotlightId) ?? reaction.replyTurns.at(-1) ?? heldTurn)
      : (reaction.learnerTurn ?? heldTurn)
    : !reveal.showOptions && spotlit?.speaker === 'buyer'
      ? spotlit
      : heldTurn;
  // The proof phrase (room redesign spec 4.5): when the reply that verified a signal lands, the words that proved it are
  // underlined in the quote. Only the turn the signal is bound to, so a miss or a partial never gets a line.
  const provenSignal = reaction && shown('reply') && reaction.upgraded?.level === 'verified' ? reaction.upgraded.signal : null;
  const tableProof =
    provenSignal && tableTurn && tableTurn.speaker === 'buyer' && tableTurn.id === view.sim.bindings[provenSignal]?.transcript_turn_id
      ? proofSpan(tableTurn.content, tableTurn.proofSpan)
      : null;
  // Your line stays on the table above the reply, receded, so the exchange reads as one (Round 11, T1).
  const heldLine = reaction?.learnerTurn && tableTurn && tableTurn.id !== reaction.learnerTurn.id ? reaction.learnerTurn : null;
  const replier = (reaction?.replyTurns.find((turn) => turn.id === reveal.spotlightId) ?? reaction?.replyTurns.at(-1))?.speakerRole;
  // The person you addressed thinks once your line has landed, never while you still have the floor (2026-12-20).
  const thinkingSpeaker = reaction && shown('thinking') && !shown('reply') ? (replier ?? null) : null;
  // Who has the floor, said once in the dock (the floating table pill retired 2026-12-20): Speaking while your line plays,
  // Listening while a buyer speaks; nothing once your move, the lesson or the end of the meeting takes the dock.
  const youStatus =
    done && (!reaction || reactionSettled)
      ? null
      : reaction
        ? !shown('thinking')
          ? 'You · Speaking'
          : reactionSettled && reaction.outcome.kind !== 'elite'
            ? null
            : 'You · Listening'
        : !reveal.showOptions
          ? 'You · Listening'
          : null;
  // The rest of the table listens (R2, T9 / AG-UX-21): up to two silent seats whose job the move touched react once settled.
  const lastPick = view.picks.at(-1);
  const listening =
    reaction && reactionSettled && lastPick && !view.walkedOut
      ? listenerCues(curriculum.room.listener_cues, table, replier, lastPick).filter(
          (cue) => !seatMatchesSpeaker(table.find((seat) => seat.key === cue.key)!, reaction.prevRoom.sim.turns.at(-1)?.speakerRole)
        )
      : [];
  const unreadCount = visibleMessages.filter((message) => !seenMessageIds.has(message.id)).length;
  visibleIdsRef.current = visibleMessages.map((message) => message.id);
  const tableSpeaker = tableTurn?.speaker === 'buyer' ? splitSpeaker(tableTurn.speakerRole) : null;
  // A new voice is named as they take the table (Round 11, T4): "Priya steps in".
  const stepsIn = !reaction && tableTurn?.id === promptTurn?.id && handoffCue?.endsWith('steps in') ? handoffCue : null;
  const activeSpeakerEyebrow = tableSpeaker
    ? tableSpeaker.role
      ? `${stepsIn ?? tableSpeaker.name} · ${tableSpeaker.role}`
      : (stepsIn ?? tableSpeaker.name)
    : null;
  // Slot C on the tabletop owns the inner-thought reaction pill strictly on reaction turns (zero shift on Turn 0, zero duplication in Row 4, D-02).
  // The thought layer is the authored "hears" line, on its own beat (UX-05). No line, no layer: the verdict row carries the tone.
  // No paraphrase card (Round 8, T1; Benney: "what she hears" restates the line): the buyer's line stands alone on the table,
  // and what it means lives in the seat's posture word.
  // The climax (UX-08 + opportunity 2): the last beat says how the meeting ended and moves the forecast.
  const verifiedNow = roomSignals.filter((signal) => signalStatuses[signal] === 'verified').length;
  const forecastMove =
    done && !isBoss
      ? {
          before: forecastFor(curriculum, trajectory).label,
          after: forecastWithMeeting(curriculum, trajectory, gradeRoom().record).label
        }
      : null;
  const completion = done
    ? { verified: verifiedNow, total: roomSignals.length, forecast: forecastMove }
    : null;

  const cutInBadge = activeCutIn && !reaction ? (
    <span className="inline-flex animate-rise items-center gap-1.5 whitespace-nowrap rounded-full border border-tableHairline bg-paper py-0.5 pl-1 pr-3 text-small font-medium text-ink shadow-sm">
      <RolePortrait
        assignment={cutInCast ?? assignmentForRole(activeCutIn.role)}
        size="sm"
      />
      <span className="live-dot h-1.5 w-1.5 rounded-full bg-leak" aria-hidden="true" />
      <span>+ {cutInCast?.firstName ? `${cutInCast.firstName} · ` : ''}{activeCutIn.displayRole} joined</span>
    </span>
  ) : null;

  return (
    <div data-reveal={revealState} data-input={reaction ? 'locked' : 'live'} data-beat={attnBeat}>
      <RevealAnnouncer text={reveal.announcement} />
      <FocusScreen
        layout="stage"
        drillShell
        top={
          // Row 1: 48px/44px Utility Chrome (Exit, Kicker, Brief (B), 5-segment Progress, Controls)
          <div data-room-header className="drill-row-chrome sticky top-0 z-30 -mx-5 -mt-4 border-b border-tableHairline bg-paper px-5 sm:-mx-8 sm:px-8 lg:static lg:mx-0 lg:mt-0 lg:border-b-0 lg:bg-transparent lg:px-0">
            <div className="flow-bar">
              <div className="flow-bar-left">
                {room.picks.length === 0 ? (
                  <Link href="/path" aria-label="Leave the room" data-no-skip className="-ml-icon-inset grid h-10 w-10 shrink-0 place-items-center rounded-full text-slate hover:bg-deep lg:hover:bg-paper">
                    <X className="h-5 w-5" aria-hidden="true" />
                  </Link>
                ) : (
                  <button type="button" data-no-skip onClick={() => setLeaving(true)} aria-label="Leave the room" className="-ml-icon-inset grid h-10 w-10 shrink-0 place-items-center rounded-full text-slate hover:bg-deep lg:hover:bg-paper">
                    <X className="h-5 w-5" aria-hidden="true" />
                  </button>
                )}
                <BriefSheet trajectory={trajectory} tip={briefTip} />
                {/* One spine (2026-12-20, Tactical Boardroom wave 2): the win conditions sit beside Brief, the team beside
                    Hints and Sound, so the room has one header row instead of two. */}
                <DealTelemetryRibbon
                  anchor={headline}
                  slot="win"
                  label={curriculum.room.huddle.win}
                  signals={roomSignals}
                  signalStatuses={signalStatuses}
                  signalLabel={signalLabel}
                  proofs={signalProofs}
                  deltaSignal={ledgerDelta.signal ?? null}
                  unreadCount={unreadCount}
                  attn={attn.hud}
                  badgePulseKey={badgePulseKey}
                  ledgerDelta={ledgerDelta.count}
                  ledgerDeltaRisk={ledgerDelta.risk}
                  ledgerPulseKey={ledgerDelta.pulseKey}
                  onOpenLedger={() => handleAsideModeChange('drawer')}
                  onOpenBackchannel={() => handleAsideModeChange('drawer')}
                  team={[pod.members.rvp, pod.members.se]}
                  teamLabel={curriculum.room.huddle.team}
                  carried={carried}
                />
              </div>
              <div className="flow-bar-center">
                <ProgressBar
                  value={progress.value}
                  max={progress.max}
                  label="Meeting progress"
                  // The phase alone on a phone, so the signals pill never clips it (Round 7, A-015, B-011); the count joins from lg.
                  // A walk-out counts moves, as the debrief does ("Walked out at move 3"), never bar units, and its bar is red
                  // where it stopped (Round 14, A-014).
                  // One counter in the room (2026-12-15): the meeting and its phase here; the deal's 12 meetings live on the Deal page.
                  caption={`${meetingLabel} · ${done && (!reaction || reactionSettled) ? (view.walkedOut ? `${curriculum.room.meeting_end.walked_out} at move ${view.picks.length}` : curriculum.room.meeting_end.closed) : curriculum.room.agenda[agendaPhase(progress.value, progress.max)]}`}
                  detail={`${progress.value} of ${progress.max}`}
                  tone={view.walkedOut && done && (!reaction || reactionSettled) ? 'leak' : 'profit'}
                />
              </div>
              <div className="flow-bar-right">
                <DealTelemetryRibbon
                  anchor={headline}
                  slot="team"
                  label={curriculum.room.huddle.win}
                  signals={roomSignals}
                  signalStatuses={signalStatuses}
                  signalLabel={signalLabel}
                  proofs={signalProofs}
                  deltaSignal={ledgerDelta.signal ?? null}
                  unreadCount={unreadCount}
                  attn={attn.hud}
                  badgePulseKey={badgePulseKey}
                  ledgerDelta={ledgerDelta.count}
                  ledgerDeltaRisk={ledgerDelta.risk}
                  ledgerPulseKey={ledgerDelta.pulseKey}
                  onOpenLedger={() => handleAsideModeChange('drawer')}
                  onOpenBackchannel={() => handleAsideModeChange('drawer')}
                  team={[pod.members.rvp, pod.members.se]}
                  teamLabel={curriculum.room.huddle.team}
                  carried={carried}
                  teamTip={
                    teamCue ? (
                      <Coachmark
                        id={teamCue}
                        title={onboardingWords.team_drawer.title}
                        body={fillCue(onboardingWords.team_drawer.body, podNames)}
                        onDismiss={() => completeOnboarding('onb_team_drawer')}
                      />
                    ) : null
                  }
                />
                {roomControls}
                <div className="lg:hidden">
                  <SignalTracker
                    seats={seats}
                    stage={stage}
                    turns={shownRoom.sim.turns}
                    bindings={shownBindings}
                    signals={roomSignals}
                    label={isBoss ? 'MEDDPICC' : 'Signals'}
                    signalLabel={signalLabel}
                    signalShort={signalShort}
                    named={!isBoss}
                  />
                </div>
              </div>
            </div>
            <Presences
              seats={table}
              active={activeSpeaker}
              youLit={youLit}
              state={shownRoom}
              spoken={spoken}
              accountSeed={accountSeed}
              tags={tagsFor(table)}
            />
          </div>
        }
      >
        {!isBoss && <QuoteDock turns={shownRoom.sim.turns} />}

        {carry?.quote && (
          <div className="mt-3 lg:hidden">
            <LastMeeting quote={carry.quote} />
          </div>
        )}

        {/* Row 3: Boardroom Gravity Well Stage (flex-1, exact 24–28px orbital proximity, zero clipping) */}
        <WideTableStage
          seats={table}
          activeSpeaker={activeSpeaker}
          state={shownRoom}
          accountSeed={accountSeed}
          activeSpeakerEyebrow={activeSpeakerEyebrow}
          cutInBadge={cutInBadge}
          listening={listening}
          thinkingSpeaker={thinkingSpeaker}
          silenceCue={silent && beat ? curriculum.room.silence_tell[beat.id.length % 2] : null}
          carriedIn={carry?.quote ?? null}
          carriedCold={carry?.cold ?? []}
          ended={done && (!reaction || reactionSettled)}
          youLit={youLit}
          tags={tagsFor(table)}
          absentNames={table.slice(5).map((seat) => roomCast(seat.role)?.firstName ?? seat.name.split(' ')[0])}
          targetedSeatKeys={
            youLit && beat && hoveredMoveIdx !== null && beat.moves[hoveredMoveIdx]
              ? targetStakeholdersForMove(
                  beat.moves[hoveredMoveIdx]!,
                  table,
                  activeSpeaker ? table.find((s) => seatMatchesSpeaker(s, activeSpeaker))?.key : undefined
                )
              : []
          }
          sceneAttn={attn.scene}
          speakerAttn={attn.speaker}
          onTableTap={reveal.busy ? reveal.skip : undefined}
          art={{
            stage: paintedStage,
            prop: tableProp
          }}
          asideOverlay={
            // The team speaks on the stage only when someone cuts in; otherwise its notes wait in the backchannel pill (Round 8, T1).
            visibleMessages.length > 0 && activeCutIn ? (
              <TeamAside
                mode={asideMode}
                onModeChange={handleAsideModeChange}
                messages={visibleMessages}
                onNudgeVisible={handleNudgeVisible}
                attn={attn.coach}
              />
            ) : undefined
          }
        >
          <SpokenLine
            director={director}
            turn={tableTurn}
            clip={!reaction && beat && tier === 1 && CLIP_PATHS.has(trajectory.id) ? { drillId: `d${drillIndex + 1}`, beatId: beat.id } : null}
            enabled={effectiveSound}
            speed={speed}
            gender={tableTurn?.speaker === 'buyer' ? voiceGender(tableTurn.speakerRole) : undefined}
          />
          {tableTurn && (
            <section aria-label="Active statement" className="mx-auto max-w-stage">
              {openingLine && (
                <p data-opening-line="" className="mb-3 text-center t-small font-medium text-slate">
                  {openingLine}
                </p>
              )}
              {heldLine && (
                <p data-your-line="held" className="mb-3 line-clamp-1 border-l-2 border-tableHairline pl-4 t-small text-slate lg:line-clamp-2">
                  <span className="font-medium">You:</span> {heldLine.content}
                </p>
              )}
              {/* One dialogue face (2026-12-15): the buyer's words are the serif in roman, as on the Deal card's note. */}
              <div className="[&_figcaption]:text-center">
                <StageLine
                  turn={tableTurn}
                  reduced={reduced}
                  anchor="reply"
                  keep="reply"
                  proof={tableProof}
                  onTable
                  cast={tableTurn.speaker === 'buyer' ? castLookup(table, accountSeed)(tableTurn.speakerRole) : null}
                />
              </div>
              {reaction && reaction.outcome.kind !== 'elite' && reactionSettled && (reveal.plan?.pauseAt !== 'sheet' || shown('sheet')) && (
                <MissLesson key={reaction.learnerTurn?.id ?? 'miss'} outcome={reaction.outcome} said={heldLine ? null : reaction.learnerTurn?.content} />
              )}
              {reaction && reactionSettled && reaction.upgraded?.level === 'opened' && (
                <div data-signal-opened={reaction.upgraded.signal} className="animate-rise mt-3 flex items-center gap-1.5 border-t border-tableHairline pt-2 t-small font-medium text-profit-ink">
                  <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={2.75} aria-hidden="true" />
                  <span>Opened · {signalLabel(reaction.upgraded.signal)}</span>
                </div>
              )}
              {reaction && reactionSettled && (() => {
                const captured = reaction.upgraded?.level === 'verified' ? reaction.upgraded.signal : null;
                const retest = !captured && reaction.outcome.kind === 'trap' ? roomSignals.find((s) => signalStatuses[s] === 'at_risk') ?? null : null;
                if (captured) {
                  const gateIdx = curriculum.room.forecast.gates.findIndex((gate) => gate.includes(captured));
                  const gateSignals = gateIdx >= 0 ? curriculum.room.forecast.gates[gateIdx]! : [];
                  const gateName = gateIdx >= 0 ? curriculum.room.forecast.stages[gateIdx] : null;
                  const provenSet = new Set<SignalId>([
                    ...priorBoard.filter((row) => row.state === 'proven').map((row) => row.signal),
                    ...roomSignals.filter((s) => shownBindings[s]?.bars === 4)
                  ]);
                  const gateDone = gateSignals.filter((s) => provenSet.has(s)).length;
                  const gateCleared = gateSignals.length > 0 && gateDone === gateSignals.length;
                  // Proven in an earlier meeting: the buyer confirms it, and no gate is announced twice.
                  const already = priorBoard.some((row) => row.signal === captured && row.state === 'proven');
                  return (
                    <div
                      data-discovery-captured={captured}
                      className="animate-rise mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-profit/30 pt-2 t-small font-medium"
                    >
                      <span className="inline-flex items-center gap-1.5 text-profit-ink">
                        <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={2.75} aria-hidden="true" />
                        <span>{already ? 'Confirmed' : 'Unlocked'} · {signalLabel(captured)}</span>
                      </span>
                      {gateName && !already && (
                        <span className="tabular-nums text-slate">
                          {gateName} {gateDone}/{gateSignals.length}
                          {gateCleared ? ' · Stage cleared →' : ''}
                        </span>
                      )}
                    </div>
                  );
                }
                if (retest) {
                  return (
                    <div
                      data-retest-triggered={retest}
                      className="animate-rise mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-caution/40 pt-2 t-small font-medium"
                    >
                      <span className="inline-flex items-center gap-1.5 text-caution-ink">
                        <span className="h-2 w-2 shrink-0 rounded-full bg-caution" aria-hidden="true" />
                        <span>Re-test triggered · {signalLabel(retest)}</span>
                      </span>
                      <span className="text-slate">Needs buyer re-verification</span>
                    </div>
                  );
                }
                return null;
              })()}
            </section>
          )}
        </WideTableStage>

        {/* Row 4: Flex-Aware Auto-Height Action Dock (zero internal scrollbars across all beats, P0-2 / P0-3) */}
        <div
          ref={dockRef}
          data-dock=""
          data-attn={attn.dock}
          onPointerMove={stirred}
          onKeyDown={stirred}
          className={`room-action-dock mt-3 p-3 sm:mt-4 sm:p-4 lg:mt-0 lg:px-5 lg:py-3 ${!youLit && !catching ? 'justify-center' : ''}`}
          style={!youLit && !catching && dockRest ? { minHeight: dockRest } : undefined}
        >
          {reaction ? (
            <ReactionCard
              reaction={reaction}
              status={youStatus}
              settled={reactionSettled}
              speakerName={tableSpeaker?.name ?? null}
              lessonReady={reactionSettled && (reveal.plan?.pauseAt !== 'sheet' || shown('sheet'))}
              completion={completion}
              done={done}
              walkedOut={room.walkedOut}
              reduced={reduced}
              pushbackChoice={pushbackChoice}
              onResolvePushback={resolvePushback}
              onContinue={continueReaction}
              onFinish={reactionSettled ? finish : reveal.skip}
            />
          ) : (
            <div className="flex flex-col gap-2">
              {/* The next speaker's line holds the table first (Round 11, T4): the options rise once it has been read. */}
              {!reveal.showOptions && !done && (
                <div data-entrance="" className="flex min-h-tap flex-1 items-center justify-between gap-3">
                  <YouStatus status={youStatus} />
                  <button
                    type="button"
                    data-skip=""
                    onClick={(event) => {
                      event.stopPropagation();
                      reveal.skip();
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-small font-medium text-slate transition hover:text-ink"
                  >
                    Skip
                    <span className="hidden rounded-xs border border-rule-strong px-1 t-small font-medium text-slate lg:inline">Enter</span>
                  </button>
                </div>
              )}
              {reveal.showOptions && beat?.catchLine && catching && (
                <div
                  key={`catch-${beat.id}`}
                  data-moves=""
                  tabIndex={-1}
                  className={`flex flex-col gap-2 outline-none ${reduced ? '' : 'animate-rise'} ${!reveal.live ? 'pointer-events-none' : ''}`}
                  role="group"
                  aria-label="Catch the line"
                >
                  <TrayLabel label="Catch the line" detail="Tap the risky sentence" count={beat.catchLine.sentences.length} catching />
                  <div className={`grid grid-cols-1 gap-2 lg:gap-3 ${beat.catchLine.sentences.length === 4 ? 'lg:grid-cols-2' : 'lg:grid-cols-3'}`}>
                    {beat.catchLine.sentences.map((sentence, index) => (
                      <button
                        key={sentence}
                        type="button"
                        data-choice-card=""
                        className="choice room-choice-card items-start gap-3"
                        onClick={(event) => commit(index, event.currentTarget)}
                      >
                        <span className="keycap" aria-hidden="true">
                          {index + 1}
                        </span>
                        <span className="pt-1 t-small italic leading-snug text-ink">“{sentence}”</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {reveal.showCatch && reveal.catchNote && (
                <CatchVerdict good={reveal.catchNote.good} risk={reveal.catchNote.risk} why={reveal.catchNote.why} />
              )}

              {/* The slider and stance mechanics were retired in R2: each mapped one fixed control to the elite move on every
                  path, and the player committed a line they never read (docs/ux-teardown-r2-output.md, I.1). */}
              {!reveal.showOptions ? null : beat && !catching && (beat.skillId === 'C3' || beat.skillId === 'C5') ? (
                <ProofPinDropBeat beat={beat} onCommit={(index) => commit(index)} />
              ) : beat && !catching && tier === 4 && beat.signal === 'paper_process' ? (
                <RedlineClauseBeat beat={beat} onCommit={(index) => commit(index)} />
              ) : beat && !catching && (
                <div
                  ref={movesRef}
                  key={`${beat.id}-${room.attempts}`}
                  data-anchor="options"
                  data-moves=""
                  tabIndex={-1}
                  data-unarmed={movesArmed ? undefined : ''}
                  onPointerMove={(event) => {
                    if (movesArmed) return;
                    const parked = parkedPointer.current;
                    if (!parked || Math.abs(event.clientX - parked.x) + Math.abs(event.clientY - parked.y) > 4) setMovesArmed(true);
                  }}
                  className={`flex w-full flex-col gap-2 outline-none ${reduced ? '' : 'animate-rise'} ${!reveal.live ? 'pointer-events-none' : ''}`}
                  role="group"
                  aria-label="Your move"
                >
                  {roomCue ? (
                    <HintStrip
                      id={roomCue}
                      title={onboardingWords.room_controls.title}
                      body={
                        <>
                          {onboardingWords.room_controls.body}
                          <span className="hidden lg:inline"> {onboardingWords.room_controls.keys}</span>
                        </>
                      }
                      onDismiss={() => completeOnboarding('onb_room_controls')}
                    />
                  ) : pinCue ? (
                    <HintStrip
                      id={pinCue}
                      title={onboardingWords.pin_proofs.title}
                      body={fillCue(onboardingWords.pin_proofs.body, podNames)}
                      onDismiss={() => completeOnboarding('onb_pin_proofs')}
                    />
                  ) : null}
                  {activeProofChips && (
                    <ProofChipBar
                      chips={activeProofChips}
                      pinnedIds={pinnedChips}
                      onToggle={toggleProofChip}
                    />
                  )}
                  <TrayLabel
                    label="Your move"
                    count={beat.moves.length}
                    // On a phone the carried sheet sits by your moves (2026-12-21 audit): the tabletop prop is desktop art,
                    // and the header has no room for it beside the meeting counter.
                    aside={carried?.rows?.length ? <CarriedChip carried={carried} /> : undefined}
                  />
                  <div className={`grid grid-cols-1 gap-2 lg:gap-3 ${beat.moves.length === 4 ? 'lg:grid-cols-2' : 'lg:grid-cols-3'}`}>
                    {(() => {
                      const tableArchetypes = assignRoomArchetypes(table, accountSeed);
                      const activeSeatKey = activeSpeaker
                        ? table.find((s) => seatMatchesSpeaker(s, activeSpeaker))?.key
                        : undefined;
                      return beat.moves.map((move, index) => {
                        const intentTag = intentTagForMove(move, beat);
                        const targetIds = targetStakeholdersForMove(move, table, activeSeatKey);
                        const targetNames = targetIds
                          .map((id) => tableArchetypes[id]?.firstName ?? table.find((s) => s.key === id)?.name.split(' ')[0])
                          .filter((name): name is string => Boolean(name));
                        return (
                          <button
                            key={move.text}
                            type="button"
                            data-choice-card=""
                            className="group choice room-choice-card flex-col items-stretch justify-between gap-2 text-left transition-transform duration-quick hover:-translate-y-0.5 focus-visible:-translate-y-0.5"
                            style={reduced ? undefined : { animationDelay: `${index * MOTION.beat.stagger}ms` }}
                            onMouseEnter={() => {
                              if (movesArmed) setHoveredMoveIdx(index);
                            }}
                            onMouseMove={() => {
                              if (movesArmed && hoveredMoveIdx !== index) setHoveredMoveIdx(index);
                            }}
                            onMouseLeave={() => {
                              setHoveredMoveIdx((prev) => (prev === index ? null : prev));
                            }}
                            onFocus={() => setHoveredMoveIdx(index)}
                            onBlur={() => {
                              setHoveredMoveIdx((prev) => (prev === index ? null : prev));
                            }}
                            onClick={(event) => {
                              setHoveredMoveIdx(null);
                              parkedPointer.current = event.detail > 0 ? { x: event.clientX, y: event.clientY } : null;
                              commit(index, event.currentTarget);
                            }}
                          >
                            <span className="flex items-start gap-3">
                              <span className="keycap shrink-0" aria-hidden="true">
                                {index + 1}
                              </span>
                              <span className="pt-1 t-small leading-snug text-ink">{move.text}</span>
                            </span>
                            {hints && !isBoss && (
                              <span data-hint-chips="" className="flex flex-wrap items-center gap-1.5 pl-8 opacity-0 transition-opacity duration-quick group-hover:opacity-100 group-focus-visible:opacity-100">
                                <span className="rounded-sm bg-deep px-2 py-0.5 text-small font-medium text-charcoal">
                                  {intentTag}
                                </span>
                                {targetNames.length > 0 && (
                                  <span className="rounded-sm bg-deep px-2 py-0.5 text-small font-medium text-slate">
                                    Target: {targetNames.join(' & ')}
                                  </span>
                                )}
                              </span>
                            )}
                          </button>
                        );
                      });
                    })()}
                  </div>
                </div>
              )}

              {done && !beat && (
                <div className="flex items-center justify-end py-2">
                  <button type="button" data-finish="" onClick={finish} className="btn-ink-cta">
                    {room.walkedOut ? 'See what went wrong' : 'See your debrief'}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    <span className="rounded-xs bg-paper/15 px-1.5 py-0.5 text-small font-medium text-paper">Enter</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Leaving confirmation modal overlay (fixed z-50 so stage & dock never shift) */}
        {leaving && footer && (
          <div
            className="fixed inset-0 z-50 grid place-items-center bg-ink/30 p-4 backdrop-blur-sm"
            onClick={(event) => {
              if (event.target === event.currentTarget) setLeaving(false);
            }}
          >
            <div className="w-full max-w-column">{footer}</div>
          </div>
        )}

        {/* State C: On-Demand Slide-Over Deal Ledger & #call-backchannel Drawer (portaled z-50, never reflows stage) */}
        <TeamAsideDrawer
          open={asideMode === 'drawer'}
          onClose={() => handleAsideModeChange('pill')}
          onlineCount={pod.activeCount + 1}
        >
          <div className="flex flex-col gap-4">
            <PriorWhisper turns={priorTurns} reads={reveal.reads} signalShort={signalShort} />
            <DealSheet
              signals={roomSignals}
              bindings={view.sim.bindings}
              turns={view.sim.turns}
              signalLabel={signalLabel}
              stage={stage}
              carryQuote={carry?.quote ?? null}
              pulsingSignal={reaction?.upgraded?.signal ?? null}
              accent={{ ink: color, tint }}
              debts={debts}
              moneyLabel={moneyLabel}
              signalStatuses={signalStatuses}
              backchannel={visibleMessages}
              backchannelEmpty={fillCue(onboardingWords.team_empty, podNames)}
              onlineCount={pod.activeCount + 1}
              difficulty={difficulty}
            />
          </div>
        </TeamAsideDrawer>
      </FocusScreen>
    </div>
  );
}

/**
 * Spatial Spec — Flex-Aware Row 4 Reaction Dock (P0-2, D-02, D-04, Lens 5).
 * Strict Non-Duplication: the buyer's spoken quote and inner-thought reaction live ONLY on the
 * tabletop above. Row 4 renders a clean 2-column horizontal split:
 *   Left:  `You:` turn receipt (max 2 lines) + Signal/Ledger impact badge (+ Hold-the-Line consequence if resolved)
 *   Right: Solid Editorial Ink `Continue → [Enter]` pill CTA (zero rainbow gradient, zero external footer)
 */
function ReactionCard({
  reaction,
  status,
  settled,
  lessonReady,
  speakerName,
  completion,
  done,
  walkedOut,
  reduced,
  pushbackChoice,
  onResolvePushback,
  onContinue,
  onFinish
}: {
  reaction: {
    learnerTurn: Turn | null;
    replyTurns: Turn[];
    outcome: Outcome;
    upgraded: { signal: SignalId; level: 'opened' | 'verified' } | null;
    pushback?: PushbackBeat | null;
  };
  /** Who has the floor while the exchange plays (2026-12-20): the one line the dock says until Continue. */
  status: string | null;
  /** False while the reveal plays: the learner's line shows, the verdict lands on the `state` beat. */
  settled: boolean;
  /** A miss lands in the room first (the cool reply, the posture), then its lesson and Continue (Round 11, T5). */
  lessonReady: boolean;
  speakerName?: string | null;
  /** Set on the last beat: how the meeting ended, shown before the CTA. */
  completion: { verified: number; total: number; forecast: { before: string; after: string } | null } | null;
  done: boolean;
  walkedOut: boolean;
  reduced: boolean;
  pushbackChoice: PushbackChoice | null;
  onResolvePushback: (decision: PushbackChoice) => void;
  onContinue: () => void;
  onFinish: () => void;
}) {
  const { outcome, pushback } = reaction;
  const good = outcome.kind === 'elite';
  const waitingPushback = Boolean(pushback && pushbackChoice === null);
  const rise = reduced ? '' : 'animate-rise';

  if (waitingPushback && pushback && settled) {
    return (
      <div data-reaction-card className={`flex flex-col justify-center ${rise}`}>
        <HoldTheLineInline
          pushback={pushback}
          speakerName={speakerName}
          choice={pushbackChoice}
          onResolve={onResolvePushback}
        />
      </div>
    );
  }

  return (
    <div data-reaction-card className={`flex flex-col gap-2 ${rise}`} aria-label="Buyer reaction">
      {pushback && pushbackChoice !== null && (
        <HoldTheLineInline
          pushback={pushback}
          speakerName={speakerName}
          choice={pushbackChoice}
          onResolve={onResolvePushback}
        />
      )}

      <div className="room-reaction-bar flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        {/* The lesson sits under the buyer's line it explains (2026-12-20, playthrough audit); the dock keeps who has the
            floor and the one action. */}
        <div className="flex min-w-0 flex-1 flex-col justify-center gap-1.5">
          <YouStatus status={status} />
        </div>

        <div className="flex shrink-0 items-center justify-end gap-4">
          {settled && completion && (
            <div
              data-drill-complete=""
              className={`flex flex-col items-end border-l border-tableHairline pl-4 text-right ${rise}`}
              style={reduced ? undefined : { animationDelay: `${MOTION.beat.stagger * 2}ms` }}
            >
              <p className="t-small font-medium text-ink">{walkedOut ? loadCurriculum().room.meeting_end.walked_out : loadCurriculum().room.meeting_end.closed}</p>
              <p className="text-small font-medium tabular-nums text-charcoal">
                {/* One number per meeting (Round 9, A-009): the debrief owns the score, so the closed frame counts signals only. */}
                {completion.verified}/{completion.total} signals
              </p>
              {/* Forecast only when the meeting moved it (Round 7, B-009): an unchanged stage is not news on the last beat. */}
              {completion.forecast && completion.forecast.before !== completion.forecast.after && (
                <p className="text-small font-medium text-charcoal">
                  {completion.forecast.before === completion.forecast.after ? (
                    <>Forecast: {completion.forecast.after}</>
                  ) : (
                    <>
                      {completion.forecast.before} <ArrowRight className="inline h-3 w-3" aria-hidden="true" />{' '}
                      <span className="font-medium text-profit-ink">{completion.forecast.after}</span>
                    </>
                  )}
                </p>
              )}
            </div>
          )}
          {!settled || (!good && !done && !lessonReady) ? (
            // The consequence is still landing (AG-UX-17): no primary button yet, only a quiet skip. Enter and Space skip too.
            <button type="button" data-skip="" onClick={onContinue} className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-small font-medium text-slate transition hover:text-ink">
              Skip
              <span className="hidden rounded-xs border border-rule-strong px-1 t-small font-medium text-slate lg:inline">Enter</span>
            </button>
          ) : done ? (
            <button type="button" data-finish="" onClick={onFinish} className="btn-ink-cta">
              <span>{walkedOut ? 'See what went wrong' : 'See your debrief'}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
              <span className="hidden rounded-xs bg-paper/15 px-1.5 py-0.5 text-small font-medium text-paper sm:inline">Enter</span>
            </button>
          ) : good && !pushback ? null : (
            <button type="button" onClick={onContinue} className="btn-ink-cta">
              <span>Continue</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
              <span className="hidden rounded-xs bg-paper/15 px-1.5 py-0.5 text-small font-medium text-paper sm:inline">Enter</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/** Who has the floor, in the dock (2026-12-20): replaces the floating table pill, so the room never says it twice. */
function YouStatus({ status }: { status: string | null }) {
  if (!status) return <span aria-hidden="true" />;
  const speaking = status === 'You · Speaking';
  return (
    <p data-you-status="" aria-live="polite" className="inline-flex items-center gap-2 t-small font-medium text-slate">
      <span className={`h-2 w-2 shrink-0 rounded-full ${speaking ? 'live-dot bg-profit' : 'bg-slate/60'}`} aria-hidden="true" />
      {status}
    </p>
  );
}

/**
 * A miss's lesson, under the buyer's line it explains (2026-12-20, playthrough audit: the sting landed on the table and
 * its reason sat at the floor's far edge). One feedback stack: the failure, its rule, and the elite move one tap away (E).
 */
function MissLesson({ outcome, said }: { outcome: Outcome; said?: string | null }) {
  const [showElite, setShowElite] = useState(false);
  const headline = outcome.failure?.label ?? verdictWord(outcome.verdict);
  const why = outcome.failure?.lesson ?? outcome.why;
  return (
    <div data-feedback-stack="" className="animate-rise mt-3 flex flex-col gap-1.5 border-t border-tableHairline pt-2 text-left">
      <div className="flex items-center justify-between gap-2">
        <span data-verdict="" className="inline-flex items-center gap-1 rounded-full bg-deep px-3 py-1 text-small font-medium text-ink">
          <MessageSquareWarning className="h-3.5 w-3.5" aria-hidden="true" />
          {headline}
        </span>
        <button
          type="button"
          data-elite-toggle=""
          onClick={(event) => {
            event.stopPropagation();
            setShowElite((open) => !open);
          }}
          aria-expanded={showElite}
          aria-keyshortcuts="E"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-2 py-1 text-small font-medium text-charcoal transition hover:text-ink"
        >
          {showElite ? 'Hide elite move' : 'Elite move'}
          <span className="hidden rounded-xs border border-rule-strong px-1 t-small font-medium text-charcoal lg:inline">E</span>
        </button>
      </div>
      {why && <p className="t-small font-medium text-ink">{why}</p>}
      {/* The Elite diff (room redesign spec 4.6): what you said, muted, over the move that wins, so the gap reads in one
          look. Your line is only repeated here when it is not already held above the reply (say it once). */}
      {showElite && (
        <dl data-elite-diff="" className="flex flex-col gap-1 rounded-tile border border-tableHairline bg-paper px-3 py-1.5 text-small">
          {said && (
            <div className="flex gap-2">
              <dt className="w-16 shrink-0 font-medium text-slate">You said</dt>
              <dd className="line-clamp-2 text-slate">“{said}”</dd>
            </div>
          )}
          <div className="flex gap-2">
            <dt className="w-16 shrink-0 font-medium text-profit-ink">Elite</dt>
            <dd className="font-medium text-ink">“{outcome.elite}”</dd>
          </div>
        </dl>
      )}
    </div>
  );
}

/** The tray's label (UX-02): what the decision is and the keys that make it, at ink, beside each other on every width with a keyboard. */
function TrayLabel({ label, detail, count, catching = false, aside }: { label: string; detail?: string; count: number; catching?: boolean; aside?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-2 px-1">
      <p className="flex items-center gap-2 t-small font-medium text-ink">
        {catching && <Zap className="h-3.5 w-3.5" aria-hidden="true" />}
        {label}
        {detail && <span className="font-normal text-slate">· {detail}</span>}
      </p>
      {aside && <div data-carried-phone="" className="lg:hidden">{aside}</div>}
      <span className="hidden items-center gap-1 text-small font-medium text-slate lg:inline-flex" aria-hidden="true">
        Press
        {Array.from({ length: count }, (_, index) => (
          <span key={index} className="rounded-xs border border-rule-strong px-1.5 t-small font-medium text-charcoal">
            {index + 1}
          </span>
        ))}
      </span>
    </div>
  );
}

/** The verdict on "Catch the line", inline above the moves it leads to. No extra tap. */
function CatchVerdict({ good, risk, why }: { good: boolean; risk: string; why?: string }) {
  return (
    <p className={`flex animate-pop items-start gap-2 rounded-panel px-3 py-2 t-small ${good ? 'bg-profit-soft text-profit-ink' : 'bg-deep text-ink'}`}>
      {good ? <Check className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> : <X className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />}
      <span>
        <span className="font-medium">{good ? 'Caught it.' : 'Missed the risk.'}</span>
        {!good && <span className="text-charcoal"> It was “{risk}”</span>}
        {/* The reason, in one clause, caught or not (QA round 4, A-416: a bare "Missed the risk." taught nothing). */}
        {why && <span className="text-charcoal"> {why}</span>}
      </span>
    </p>
  );
}

/** "MEDDPICC 3/8" pill. Opens to each signal's state and the buyer's own words. */
function SignalTracker({
  turns,
  bindings,
  signals,
  label,
  signalLabel,
  signalShort,
  named = false,
  seats = [],
  stage
}: {
  /** The ledger (QA round 5, LU-03): everyone met so far with their posture, and the deal's stage. */
  seats?: { role: string; posture: Posture }[];
  stage?: string;
  turns: Turn[];
  bindings: RoomState['sim']['bindings'];
  signals: SignalId[];
  label: string;
  signalLabel: (signal: SignalId) => string;
  signalShort: (signal: SignalId) => string;
  /** A drill names its signals in the pill, each ticking as it is won, instead of a bare count (QA round 4, A-407). */
  named?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const verified = signals.filter((signal) => bindings[signal].bars === 4).length;

  useEffect(() => {
    if (!open) return;
    const onDown = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className={`relative ${named ? 'min-w-0' : 'shrink-0'}`}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        data-no-skip
        aria-expanded={open}
        className="flex min-h-tap max-w-full items-center gap-1.5 rounded-full border border-rule-strong bg-paper px-3 t-small font-medium tabular-nums text-ink hover:bg-deep"
      >
        {named ? (
          <span className="flex min-w-0 items-center gap-2">
            {signals.map((signal) => {
              const won = bindings[signal].bars === 4;
              return (
                <span key={`${signal}-${won}`} data-signal-pill={signal} className={`flex min-w-0 items-center gap-1 ${won ? 'animate-pop text-profit-ink' : 'text-slate'}`}>
                  {won ? <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /> : <span className="h-2.5 w-2.5 shrink-0 rounded-full border border-dashed border-slate" aria-hidden="true" />}
                  {/* On a phone the dots alone, so the meeting phase beside them stays readable (Round 10, A-016). */}
                  <span className="hidden truncate sm:inline">{signalShort(signal)}</span>
                  <span className="sr-only">{`${signalShort(signal)} ${won ? 'verified' : 'open'}`}</span>
                </span>
              );
            })}
          </span>
        ) : (
          <span className={verified === signals.length ? 'text-profit-ink' : ''}>
            {label} {verified}/{signals.length}
          </span>
        )}
        <ChevronDown className={`h-4 w-4 text-slate transition ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      {open && (
        <div className="absolute right-0 top-12 z-30 w-popover-lg animate-rise rounded-panel border border-hairline bg-paper p-2 shadow-float">
          {stage && <p className="px-3 pt-2 t-small font-medium">Deal · {stage}</p>}
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              openBrief();
            }}
            className="flex min-h-tap w-full items-center gap-2 rounded-tile px-3 t-small font-medium text-ink hover:bg-deep sm:hidden"
          >
            <FileText className="h-4 w-4 text-slate" strokeWidth={1.75} aria-hidden="true" /> Brief
          </button>
          {seats.length > 0 && (
            <ul className="flex flex-col gap-1 border-b border-hairline px-3 py-2" aria-label="In the room">
              {seats.map((seat) => (
                <li key={seat.role} className="flex items-center justify-between gap-3 t-small">
                  <span className="truncate text-ink">{seat.role.split(',')[0]}</span>
                  <span className="flex shrink-0 items-center gap-1.5 font-medium text-ink">
                    <span className={`h-2 w-2 rounded-full ${POSTURE_DOT[seat.posture]}`} aria-hidden="true" />
                    {loadCurriculum().room.posture[seat.posture]}
                  </span>
                </li>
              ))}
            </ul>
          )}
          <ul className="flex flex-col">
            {signals.map((signal) => {
              const binding = bindings[signal];
              const quote = binding.bars >= 3 ? turns.find((turn) => turn.signal === signal && turn.reveal === (binding.bars === 4 ? 'verbatim' : 'partial'))?.content : undefined;
              return (
                <li key={signal} className="flex flex-col gap-1 rounded-tile px-3 py-3">
                  <span className="flex items-center gap-2">
                    <SignalIcon signal={signal} className="h-4 w-4 text-slate" />
                    <SignalState bars={binding.bars} label={signalLabel(signal)} />
                  </span>
                  {quote && <span className="t-small pl-6 italic">“{quote}”</span>}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}

const POSTURE_DOT: Record<Posture, string> = {
  leaning_in: 'bg-profit',
  open: 'bg-rule-strong',
  guarded: 'bg-leak',
  checking_out: 'bg-leak-ink',
  gone: 'bg-leak-ink'
};

/**
 * "The quote docks" (QA round 5, LU-14): when the buyer says the words that verify a signal, the first few of them lift
 * out of the bubble and settle on that signal's pill in the header, about 300ms. One motion for every proof; none at
 * all with reduced motion, where the pill's own tick still shows.
 */
function QuoteDock({ turns }: { turns: Turn[] }) {
  const [flight, setFlight] = useState<{ key: string; text: string; from: DOMRect; to: DOMRect; landed: boolean } | null>(null);
  const seen = useRef(new Set(turns.filter((turn) => turn.reveal === 'verbatim').map((turn) => turn.id)));
  useEffect(() => {
    const proof = [...turns].reverse().find((turn) => turn.reveal === 'verbatim' && turn.signal && !seen.current.has(turn.id));
    if (!proof || !proof.signal) return;
    seen.current.add(proof.id);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // Wait a frame so the new bubble and the ticked pill are on screen before measuring them.
    const frame = window.requestAnimationFrame(() => {
      const from = document.querySelector(`[data-turn-id="${proof.id}"]`)?.getBoundingClientRect();
      const target = [...document.querySelectorAll(`[data-signal-pill="${proof.signal}"]`)].find(
        (node) => node.getBoundingClientRect().width > 0
      );
      const to = target?.getBoundingClientRect();
      if (!from || !to) return;
      const text = proof.content.split(/\s+/).slice(0, 5).join(' ');
      setFlight({ key: proof.id, text: `“${text}…”`, from, to, landed: false });
      window.requestAnimationFrame(() => setFlight((current) => (current ? { ...current, landed: true } : current)));
      window.setTimeout(() => setFlight(null), MOTION.dur.dock + MOTION.dur.morph);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [turns]);
  if (!flight) return null;
  const { to, landed } = flight;
  return (
    <span
      key={flight.key}
      aria-hidden="true"
      className="pointer-events-none fixed z-40 max-w-bubble truncate rounded-full bg-profit-soft px-3 py-1 t-small font-medium text-profit-ink shadow-float transition-all duration-dock ease-out"
      // It lands on the pill's right edge and fades out as it lands (audit 2026-12-05, P0): a ghost left at 20%
      // opacity over the row read as text overlapping the signal's icon and label.
      style={{
        left: landed ? to.right + 8 : to.right + 28,
        top: to.top + to.height / 2,
        opacity: landed ? 0 : 1,
        transform: landed ? 'translate(0, -50%) scale(0.85)' : 'translate(0, -50%) scale(1)',
        transformOrigin: 'left center'
      }}
    >
      {flight.text}
    </span>
  );
}

/** The proof the last drill won, said by the buyer who gave it. It opens drills 2 and 3 and is never graded again. */
function LastMeeting({ quote }: { quote: { content: string; speakerRole: string } }) {
  return (
    <figure className="mb-5 flex flex-col gap-1 border-l-2 border-profit pl-3" aria-label="From the last meeting">
      <figcaption className="flex items-center gap-1 text-small font-medium">
        <Check className="h-3.5 w-3.5" aria-hidden="true" />
        Last meeting · {quote.speakerRole.split(',')[0]}
      </figcaption>
      <blockquote className="t-small text-charcoal">“{quote.content}”</blockquote>
    </figure>
  );
}

function Debrief({
  grade,
  record,
  before,
  after,
  firstPass,
  drillIndex,
  room,
  kicker,
  isBoss,
  tier,
  trajectoryId,
  signalLabel,
  onRetake,
  scene,
  personas,
  castSpeakers,
  accountSeed,
  onRetry
}: {
  grade: GradeResult;
  record: SessionRecord;
  before: Forecast;
  after: Forecast;
  firstPass: boolean;
  drillIndex: number;
  room: RoomState;
  kicker: string;
  isBoss: boolean;
  tier: Tier;
  trajectoryId: string;
  signalLabel: (signal: SignalId) => string;
  onRetake: () => void;
  scene: ArcScene | null;
  personas: { role: string }[];
  /** Who speaks in this meeting played well: the same seats the room's table drew from its first frame. */
  castSpeakers: string[];
  accountSeed: string;
  onRetry?: (beatIds: string[]) => void;
}) {
  const curriculum = loadCurriculum();
  // The same seats and seed the room's table strip drew, so every buyer keeps their name and face here.
  const castOf = castLookup(
    committeeSeats(scene, personas, [...castSpeakers, ...room.sim.turns.filter((turn) => turn.speaker === 'buyer').map((turn) => turn.speakerRole)]),
    accountSeed
  );
  const nameOf = (speaker: string) => castOf(speaker)?.firstName ?? splitSpeaker(speaker).name;
  const [shared, setShared] = useState(false);
  // The first debrief explains the carry-over loop once, on the delta card (onboarding, 2026-12-19); Continue retires it.
  const deltaCue = useOnboardingCue(isBoss ? null : 'onb_debrief_delta');
  const deltaWords = curriculum.room.onboarding.debrief_delta;
  const [ledger, setLedger] = useState(false);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Enter' || event.repeat || event.metaKey || event.altKey || event.ctrlKey || event.shiftKey) return;
      const field = 'a, button, input, textarea, select, summary, [contenteditable="true"], [role="dialog"], dialog';
      const target = event.target as HTMLElement | null;
      if (target?.closest(field) || (document.activeElement as HTMLElement | null)?.closest(field)) return;
      if (document.querySelector('[role="dialog"], [aria-modal="true"], dialog[open]')) return;
      const cta = document.querySelector<HTMLElement>('[data-debrief-cta]');
      if (!cta) return;
      event.preventDefault();
      cta.click();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  // The same deal on this pillar, with the sender's first-time count and nothing else: no moves, no answers.
  const shareMeeting = async () => {
    const [clusterId, verticalId, seatId] = trajectoryId.split('__') as [ClusterId, VerticalId, string | undefined];
    const href = challengeHref({ clusterId, verticalId, ...(seatId ? { seatId } : {}), tier, ...(firstPass ? { firstTime: 1 } : {}) });
    const url = `${window.location.origin}${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}${href}`;
    try {
      if (navigator.share) await navigator.share({ title: curriculum.room.share.title, url });
      else await navigator.clipboard.writeText(url);
      setShared(true);
    } catch {
      // The share sheet was closed: nothing to do.
    }
  };
  const missedBeats = [...new Set((record.misses ?? []).map((miss) => miss.beatId))];
  const canRetry = Boolean(scene && isBoss && !grade.passed && missedBeats.length > 0 && onRetry && !room.walkedOut);
  const walkoutRole = room.walkedOut ? record.transcript.at(-1)?.speakerRole : undefined;
  // The move that lost the room, so a walkout reads as the learner's own choice, not bad luck.
  // One more turn: a passed room names the next step and goes straight to it.
  const { state: appState } = useAppState();
  const trajectory = appState?.trajectories.find((candidate) => candidate.id === trajectoryId);
  const upNext = grade.passed && appState && trajectory ? nextStep(pathFor(curriculum, appState, trajectory)) : undefined;
  const proofTurn = (id: string | null | undefined) => (id ? record.transcript.find((turn) => turn.id === id && turn.speaker === 'buyer') : undefined);
  const headline = grade.passed ? (scene ? 'Capstone cleared.' : 'Boss defeated.') : curriculum.room.deal_desk.none;
  // The deal desk (Round 14, T3, 3 of 3): one line from the deal model replaces the score and the percent. It approves
  // the Year 1 commit once the buyer has proven the volume, or says why the deal is not moving.
  const priorSessions = (trajectory?.sessions ?? []).filter((session) => session.id !== record.id);
  const boardRows = dealBoard(curriculum, { sessions: priorSessions }, record);
  const economics = trajectory ? dealEconomics(curriculum, trajectory) : null;
  const desk = economics
    ? deskLine(
        economics,
        {
          passed: grade.passed,
          sized: boardRows.find((row) => row.signal === 'metrics')?.state === 'proven',
          signerKnown: boardRows.find((row) => row.signal === 'economic_buyer')?.state === 'proven',
          walkedOutBy: walkoutRole ? nameOf(walkoutRole) : null,
          price: record.price
        },
        curriculum.room.deal_desk
      )
    : null;
  // The key win (Round 11, T6): the last buyer line that verified a signal you came for, in their words.
  const wonTurn = grade.targetSignals
    .filter((signal) => grade.bindings[signal].bars === 4)
    .map((signal) => proofTurn(grade.bindings[signal].transcript_turn_id))
    .filter((turn): turn is Turn => Boolean(turn))
    .sort((a, b) => record.transcript.indexOf(a) - record.transcript.indexOf(b))
    .at(-1);
  // Visible improvement (R2, E5): a retry says how far it moved from the last attempt at this meeting.
  const lastAttempt = trajectory?.sessions
    .filter((session) => session.id !== record.id && session.tier === record.tier && session.mode === record.mode && session.drillId === record.drillId)
    .at(-1);
  const improvedFrom = lastAttempt && grade.score > lastAttempt.score ? lastAttempt.score : null;
  // The next meeting's own table names and draws the person waiting there (Round 11, A-013), as its huddle will.
  // The Monday follow-up (R2, C14 / AG-UX-24): the buyer's own words from bound turns, the gaps, and who is next.
  const followUp = compileFollowUp({
    // The follow-up carries the deal's numbers once the buyer has proven the volume (Round 14, B-022).
    money:
      economics && boardRows.some((row) => row.signal === 'metrics' && row.state === 'proven')
        ? fillBoard(curriculum.room.follow_up.money_line, { amount: formatMoneyK(economics.yearOneK), pct: economics.yearOneSharePct, off: economics.discountPct > 0 ? fillBoard(curriculum.room.cost_sheet.off, { pct: economics.discountPct }) : '' })
        : null,
    signals: grade.targetSignals,
    bindings: grade.bindings,
    transcript: record.transcript,
    label: signalLabel,
    nameOf,
    // The next step in the email is what the buyer agreed, in their words (Round 12, T5, A-022): the steps or the paper
    // they set out in this meeting. A label like "Linh joins the next meeting" never goes to a buyer.
    next: (() => {
      const step = (['paper_process', 'decision_process'] as const)
        .map((signal) => (grade.bindings[signal]?.bars === 4 ? proofTurn(grade.bindings[signal].transcript_turn_id) : undefined))
        .find(Boolean);
      return step ? `“${step.content}” (${nameOf(step.speakerRole)})` : null;
    })()
  });

  const debriefSeats = committeeSeats(
    scene,
    personas,
    [...castSpeakers, ...record.transcript.filter((t) => t.speaker === 'buyer' && t.speakerRole).map((t) => t.speakerRole)]
  ).slice(0, 5);

  // The room pays it back (Round 13, T4): the module this meeting named paid off, or comes back before the retry.
  const debriefModule = !isBoss && trajectory ? moduleForMeeting(curriculum, trajectory, grade.targetSignals) : undefined;
  const outcome = moduleOutcome(debriefModule, grade.targetSignals, (signal) => grade.bindings[signal]?.bars === 4, Boolean(debriefModule && appState?.modules?.[debriefModule.id]));
  const continueHref = firstPass ? beatHref(`/room/${tier}/drill-${drillIndex + 1}`) : (upNext?.href ?? '/path');

  const cardWords = curriculum.room.deal_card;
  const slippedText = after.slipped ? fillBoard(curriculum.room.forecast.slipped, { stage: after.slipped.from, n: after.slipped.meeting }) : null;
  const conceded = record.price?.answer === 'conceded';
  const verdictBad = Boolean(room.walkedOut || !grade.passed);
  const verdict = desk;
  const verdictGood = Boolean(grade.passed && !conceded && verdict?.includes('Approved'));
  // Slipped is for a deal that fell a stage. A first meeting lost at Discovery had nowhere to fall: it is on hold.
  const stamp = after.slipped ? 'slipped' : verdictGood ? 'approved' : 'held';
  const wonHere = new Set(grade.targetSignals.filter((signal) => grade.bindings[signal]?.bars === 4));
  const deltaRows = boardRows.filter((row) => row.moved || wonHere.has(row.signal)).slice(0, 3);
  const hasDeltaQuotes = deltaRows.some((row) => Boolean(row.quote));
  // A lost meeting names what it came for and did not get; a won one names what the next stage still needs.
  const stillOpen = !grade.passed
    ? grade.targetSignals.filter((signal) => !wonHere.has(signal)).map(signalLabel)
    : after.needs.length > 0
      ? after.needs.map(signalLabel)
      : undefined;
  const soWhat = isBoss
    ? headline
    : meetingDelta(
        boardRows.map((row) => ({ ...row, moved: wonHere.has(row.signal) || row.moved })),
        null,
        { won: cardWords.so_won, won_only: cardWords.so_won_only, slipped: cardWords.so_slipped, none: cardWords.so_none },
        stillOpen
      );
  const troubled = debriefSeats.filter((seat) => {
    if (room.walkedOut) return walkoutRole === seat.key;
    const posture = seatPostureFor(room, seat.key);
    return posture === 'guarded' || posture === 'checking_out' || posture === 'gone';
  });
  const allIn = !room.walkedOut && debriefSeats.length > 0 && debriefSeats.every((seat) => seatPostureFor(room, seat.key) === 'leaning_in');
  const mover = wonTurn ? nameOf(wonTurn.speakerRole) : walkoutRole ? nameOf(walkoutRole) : null;
  const roomBase = allIn
    ? fillBoard(cardWords.room_all, { n: debriefSeats.length })
    : fillBoard(cardWords.room_some, {
        detail: troubled.map((seat) => `${nameOf(seat.key)} ${room.walkedOut && walkoutRole === seat.key ? curriculum.room.meeting_end.walked_out : curriculum.room.posture[seatPostureFor(room, seat.key)]}`).join(', ') || cardWords.so_slipped.replace('{what}', 'The room')
      });
  const roomLine = mover && !roomBase.includes(mover) ? `${roomBase} · ${fillBoard(cardWords.room_moved, { name: mover })}` : roomBase;
  const barBoard = boardRows;
  const barProven = barBoard.filter((row) => row.state === 'proven').length;
  const barAccount = trajectory ? dealBrief(curriculum, trajectory).account.name : '';
  const barFigure = economics && barBoard.some((row) => row.signal === 'metrics' && row.state === 'proven') ? fillBoard(cardWords.y1, { amount: formatMoneyK(economics.yearOneK) }) : cardWords.year_open;

  return (
    <FocusScreen
      layout="stage"
      top={
        <div className="flow-bar border-b border-hairline">
          <div className="flow-bar-left">
            <Link href="/path" aria-label="Back to path" className="-ml-icon-inset grid h-11 w-11 shrink-0 place-items-center rounded-full text-slate hover:bg-deep lg:hover:bg-paper">
              <X className="h-6 w-6" aria-hidden="true" />
            </Link>
            <p className="t-small font-medium hidden shrink-0 sm:block">{kicker}</p>
          </div>
          <div className="flow-bar-center">
            {room.walkedOut ? (
              <p data-walked-out="" className="t-small font-medium text-ink">
                Walked out at move {room.picks.length}
              </p>
            ) : (
              <ProgressBar
                value={roomProgress(room).max}
                max={roomProgress(room).max}
                label="Drill complete"
                caption={`${roomProgress(room).max} of ${roomProgress(room).max}`}
                tone={grade.passed ? 'profit' : 'leak'}
              />
            )}
          </div>
          <div className="flow-bar-right" />
        </div>
      }
    >
      <div className="mx-auto flex w-full flex-1 flex-col gap-4 py-4">
        {trajectory && (
          <DealHairline
            account={barAccount}
            figure={barFigure}
            stage={after.label}
            proven={barProven}
            total={barBoard.length}
            slipped={Boolean(after.slipped)}
            closedWon={after.label === 'Closed won'}
            ledgerOpen={ledger}
            onLedger={() => setLedger((open) => !open)}
          />
        )}
        <section data-debrief="" aria-label="Debrief" className="lit-set flex flex-col gap-4 rounded-card border border-tableHairline bg-paper p-5 shadow-sm lg:p-8">
          {isBoss ? (
            <p data-debrief-score="" className={`t-small font-medium ${grade.passed ? 'text-profit-ink' : 'text-leak-ink'}`}>
              <span className="tabular-nums">{grade.score}%</span>
              {improvedFrom !== null && <span data-improved=""> · Up from {improvedFrom}% last time</span>}
            </p>
          ) : (
            <div data-debrief-score="" data-deal-desk="" data-debrief-anchor="" className="flex items-start justify-between gap-4">
              <DebriefHeader
                status={`${curriculum.room.deal_desk.label} · ${verdict ?? ''}`}
                title={soWhat}
                tone={verdictBad ? 'leak' : verdictGood ? 'profit' : 'ink'}
              />
              {/* The Deal Desk's inked stamp (2026-12-21, Benney's art): an earned verdict, not a caption. Decorative: the
                  status line above says it for screen readers. */}
              <img
                data-desk-stamp={stamp}
                {...stampArt(stamp)}
                alt=""
                aria-hidden="true"
                className="desk-stamp-art"
              />
            </div>
          )}
          {wonTurn && !hasDeltaQuotes && (
            <WonLine turn={wonTurn} name={nameOf(wonTurn.speakerRole)} role={shortRole(splitSpeaker(wonTurn.speakerRole).role || wonTurn.speakerRole)} cast={castOf(wonTurn.speakerRole) ?? null} />
          )}
          {debriefModule && outcome === 'paid' && (
            <p data-module-paid="" className="t-small font-medium text-profit-ink">
              {fillBoard(curriculum.room.modules.paid, { title: debriefModule.title })}
            </p>
          )}
          {debriefModule && outcome === 'replay' && (
            <Link href={moduleHref(debriefModule.id)} data-module-replay="" className="inline-flex t-small font-medium text-ink hover:underline">
              {fillBoard(curriculum.room.modules.replay, { title: debriefModule.title })}
            </Link>
          )}
          <div data-debrief-deal="" className="flex flex-col gap-3">
            {(() => {
              const stageAdvanced = after.stage > before.stage;
              const gateReadout = stageAdvanced
                ? `${before.label} complete → Deal advanced to ${after.label}`
                : slippedText
                  ? slippedText
                  : after.needs.length > 0
                    ? `Held in ${after.label} · needs ${after.needs.map(signalLabel).join(' and ')}`
                    : `${after.label} cleared`;
              if (deltaRows.length === 0 && !stageAdvanced && !slippedText) return null;
              return (
                <div data-debrief-delta="" className="flex flex-col gap-3 rounded-panel border border-hairline bg-coolPaper p-4">
                  {deltaCue && (
                    <HintStrip id={deltaCue} title={deltaWords.title} body={deltaWords.body} onDismiss={() => completeOnboarding('onb_debrief_delta')} />
                  )}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="t-small font-medium text-ink">MEDDPICC delta</span>
                    <span
                      data-stage-gate-readout=""
                      className={`rounded-full px-3 py-1 text-small font-medium ${
                        stageAdvanced
                          ? 'bg-profit-soft text-profit-ink'
                          : slippedText
                            ? 'bg-caution-soft text-caution-ink'
                            : 'border border-hairline bg-paper text-charcoal'
                      }`}
                    >
                      {gateReadout}
                    </span>
                  </div>
                  {deltaRows.length > 0 && (
                    <ul className="flex flex-col gap-2">
                      {deltaRows.map((row) => {
                        const isRisk = row.state === 'at_risk';
                        const transition = isRisk
                          ? 'Verified → Re-test'
                          : row.previousState === 'at_risk'
                            ? 'Re-test → Verified'
                            : row.previousState === 'proven'
                              ? 'Confirmed'
                              : 'Open → Verified';
                        return (
                          <li
                            key={row.signal}
                            data-debrief-signal={row.signal}
                            className={`flex flex-col gap-1 rounded-tile border px-3 py-2 ${
                              isRisk ? 'border-caution/40 bg-caution-soft/40' : 'border-profit/30 bg-paper'
                            }`}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="inline-flex items-center gap-1.5 t-small font-medium text-ink">
                                {isRisk ? (
                                  <span className="h-2 w-2 shrink-0 rounded-full bg-caution" aria-hidden="true" />
                                ) : (
                                  <Check className="h-3.5 w-3.5 shrink-0 text-profit-ink" strokeWidth={2.75} aria-hidden="true" />
                                )}
                                <span>{row.label}</span>
                              </span>
                              <span
                                className={`rounded-full px-2 py-0.5 text-small font-medium ${
                                  isRisk ? 'bg-caution-soft text-caution-ink' : 'bg-profit-soft text-profit-ink'
                                }`}
                              >
                                {transition}
                              </span>
                            </div>
                            {row.quote && (
                              <div className="flex flex-col gap-0.5">
                                <p className="t-spoken text-ink">“{row.quote}”</p>
                                {row.by && <p className="t-small font-medium text-slate">— {nameOf(row.by)}</p>}
                              </div>
                            )}
                            {isRisk && row.retestReason && (
                              <p className="t-small font-medium text-caution-ink">{row.retestReason}</p>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              );
            })()}
            <details open={ledger} data-board-strip="" className="group">
              <summary
                data-deal-pulse=""
                onClick={(event) => {
                  event.preventDefault();
                  setLedger((open) => !open);
                }}
                className="flex min-h-tap cursor-pointer list-none items-center justify-between gap-3 rounded-tile border border-hairline bg-paper px-4 py-2 transition hover:border-forest"
              >
                <span className="t-small font-medium text-charcoal">View full deal board</span>
                <span className="inline-flex items-center gap-2">
                  <ProofMeter
                    bar
                    accent={COLOR.forest.DEFAULT}
                    label={fillBoard(cardWords.proven_of, { n: barProven, total: barBoard.length })}
                    dots={boardRows.map((row) => ({
                      key: row.signal,
                      proven: row.state === 'proven',
                      fresh: Boolean(row.moved && row.state === 'proven')
                    }))}
                  />
                  <ChevronDown className="h-4 w-4 shrink-0 text-slate transition duration-quick ease-settle group-open:rotate-180" aria-hidden="true" />
                </span>
              </summary>
              <div className="pt-4">
                <DealBoard rows={boardRows} words={curriculum.room.board} nameFor={nameOf} highlight={grade.targetSignals} />
              </div>
            </details>
          </div>
          {debriefSeats.length > 0 && (
            <div className="flex flex-col gap-3">
              <p data-room-line="" className="t-small font-medium text-ink">{roomLine}</p>
              {troubled.length > 0 && (
                <ul className="flex flex-wrap items-end gap-3">
                  {troubled.map((seat) => {
                    const walked = room.walkedOut && walkoutRole === seat.key;
                    const posture = walked ? 'gone' : seatPostureFor(room, seat.key);
                    const postureLabel = walked ? curriculum.room.meeting_end.walked_out : curriculum.room.posture[posture];
                    return (
                      <li key={seat.key} data-light="cool" className="debrief-plate flex items-center gap-3 rounded-panel border border-tableHairline bg-stagePaper px-3 py-2">
                        <RolePortrait assignment={castOf(seat.key) ?? assignmentForRole(seat.key)} size="md" posture={posture === 'checking_out' || posture === 'gone' ? 'guarded' : posture} />
                        <div className="min-w-0">
                          <p className="t-small font-medium text-ink">{nameOf(seat.key)}</p>
                          <p className="text-small font-medium text-slate">{shortRole(seat.role || seat.key)}</p>
                          <p className="text-small font-medium text-leak-ink">{postureLabel}</p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}
          {grade.autoFails.length > 0 && (
            <section className="rounded-panel border border-leak bg-leak-soft p-4" aria-label="Red flags">
              <p className="t-small font-medium">Red flags</p>
              <ul className="mt-2 flex flex-col gap-2">
                {grade.autoFails.map((flag) => (
                  <li key={flag.id} className="flex items-start gap-2 t-body text-leak-ink">
                    <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="font-medium">{flag.label}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <div className="flex flex-col gap-3 border-t border-hairline pt-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-4">
              {!isBoss && <FollowUpCard followUp={followUp} compact />}
              {grade.passed && !isBoss ? (
                <button type="button" data-challenge-share="" onClick={() => void shareMeeting()} className="t-small font-medium text-ink hover:underline">
                  {shared ? curriculum.room.share.done : cardWords.share_label}
                </button>
              ) : !grade.passed ? (
                <Link href="/path" className="t-small font-medium text-ink hover:underline">Back to my path</Link>
              ) : null}
            </div>
            <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center">
              {grade.passed && !canRetry && (
                <span data-next-meeting="" className="t-small font-medium text-slate">
                  {fillBoard(cardWords.up_next, { title: upNext?.title ?? 'Deal review' })}
                </span>
              )}
              {canRetry ? (
                <button type="button" data-debrief-cta="" onClick={() => { completeOnboarding('onb_debrief_delta'); onRetry?.(missedBeats); }} className="btn-primary sm:w-auto sm:px-8">
                  <Repeat className="h-4 w-4" aria-hidden="true" /> Retry {missedBeats.length === 1 ? 'missed move' : `${missedBeats.length} missed moves`}
                </button>
              ) : grade.passed ? (
                <Link href={continueHref} data-debrief-cta="" onClick={() => completeOnboarding('onb_debrief_delta')} className="btn-primary w-full sm:w-auto sm:px-8">
                  Continue <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  <span className="hidden rounded-xs bg-paper/15 px-1.5 py-0.5 t-small font-medium text-paper sm:inline">Enter</span>
                </Link>
              ) : (
                <button type="button" data-debrief-cta="" onClick={() => { completeOnboarding('onb_debrief_delta'); onRetake(); }} className="btn-primary sm:w-auto sm:px-8">
                  <Repeat className="h-4 w-4" aria-hidden="true" /> Try again
                </button>
              )}
            </div>
          </div>
        </section>
      </div>
    </FocusScreen>
  );
}

/**
 * The missed beats of a session, once each, with the failure mode of the last wrong pick. An authored beat is found again
 * by its id; a generated one carries its line and options, under an id unique to this meeting (QA round 5, LU-19: misses
 * on generated paths never came back).
 */
function sessionMisses(picks: Pick[], scope: string | null): SessionMiss[] {
  const misses = new Map<string, SessionMiss>();
  for (const pick of picks) {
    if (pick.kind === 'elite' || !pick.skillId) continue;
    const answer = pick.options?.indexOf(pick.elite) ?? -1;
    const replay = scope && pick.options && answer >= 0 ? { line: pick.prompt, ...(pick.speaker ? { speaker: pick.speaker } : {}), options: pick.options, answer } : undefined;
    if (scope && !replay) continue;
    const beatId = scope ? `${scope}:${pick.beatId}` : pick.beatId;
    misses.set(beatId, { beatId, skillId: pick.skillId, ...(pick.failure ? { failure: pick.failure } : {}), ...(replay ? { replay } : {}) });
  }
  return [...misses.values()];
}

/** The pillar idea for a drill, or the curveball and variant for a capstone. */
function ArcBrief({ scene, color, tint, onFullCapstone }: { scene: ArcScene; color: string; tint: string; onFullCapstone?: () => void }) {
  // A drill's pillar idea sits as one quiet line under the cast, so the mission stays the loudest thing on the brief.
  if (scene.kind === 'drill') return null;
  return (
    <section className="mt-5 flex flex-col gap-3" aria-label="Capstone">
      {scene.curveball && scene.variant !== 'retry' && (
        <div className="flex items-start gap-3 rounded-panel bg-leak-soft p-4">
          <MessageSquareWarning className="mt-0.5 h-5 w-5 shrink-0 text-leak-ink" aria-hidden="true" />
          <p className="flex flex-col gap-0.5">
            <span className="t-small font-medium">Curveball</span>
            <span className="t-body text-charcoal">{scene.curveball}</span>
          </p>
        </div>
      )}
      {scene.variant === 'fast' && (
        <div className="flex items-start gap-3 rounded-panel p-4" style={{ background: tint }}>
          <Zap className="mt-0.5 h-5 w-5 shrink-0" style={{ color }} aria-hidden="true" />
          <p className="flex flex-1 flex-col gap-1">
            <span className="text-body font-medium">Fast track: {scene.beats.length} moves</span>
            <span className="t-small">You landed every drill move first time, so you only play the core moves.</span>
            {onFullCapstone && (
              <button type="button" onClick={onFullCapstone} className="mt-1 self-start t-body font-medium text-ink underline">
                Play the full capstone instead
              </button>
            )}
          </p>
        </div>
      )}
      {scene.variant === 'retry' && (
        <div className="flex items-start gap-3 rounded-panel p-4" style={{ background: tint }}>
          <Repeat className="mt-0.5 h-5 w-5 shrink-0" style={{ color }} aria-hidden="true" />
          <p className="flex flex-col gap-0.5">
            <span className="text-body font-medium">Only the {scene.beats.length === 1 ? 'move' : `${scene.beats.length} moves`} you missed</span>
            <span className="t-small">Land {scene.beats.length === 1 ? 'it' : 'them'} first time to clear the capstone.</span>
          </p>
        </div>
      )}
    </section>
  );
}

/** One line on why a drill did not pass: the open signals first, since they block a pass at any score. */
export function failReason(grade: { score: number; verifiedCount: number; targetSignals: readonly unknown[] }): string {
  const open = grade.targetSignals.length - grade.verifiedCount;
  if (open > 0) return open === 1 ? '1 signal not verified. Every signal must be won to pass.' : `${open} signals not verified. Every signal must be won to pass.`;
  return grade.score < 75 ? 'Score 75% to pass.' : 'Score higher to pass.';
}

/**
 * Voices (R2, E2): each buyer line that lands on the table is spoken, a recorded clip where one exists for the beat and
 * the role's voice otherwise. Follows the room's sound switch; your own line and silence stop it.
 */
function SpokenLine({
  director,
  turn,
  clip,
  enabled,
  speed,
  gender
}: {
  director: AudioDirector | null;
  turn: { id: string; speaker: string; speakerRole: string; content: string } | null;
  clip: { drillId: string; beatId: string } | null;
  enabled: boolean;
  speed: 1 | 1.25;
  gender?: 'feminine' | 'masculine';
}) {
  const spoken = useRef<string | null>(null);
  const id = turn?.id ?? null;
  useEffect(() => {
    if (!director) return;
    if (!enabled || !turn || turn.speaker !== 'buyer') {
      director.stop();
      spoken.current = null;
      return;
    }
    if (spoken.current === turn.id) return;
    spoken.current = turn.id;
    void director.playTurn({
      drillId: clip?.drillId ?? '',
      beatId: clip?.beatId ?? turn.id,
      text: turn.content,
      speakerRole: turn.speakerRole,
      enabled,
      speed,
      gender
    });
    // Speak each line once, when it lands; the speed and clip apply to the next line.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [director, id, enabled]);
  return null;
}

/** The follow-up a seller sends after the call, ready to copy (zero typing). */
function FollowUpCard({ followUp, compact = false }: { followUp: FollowUp; compact?: boolean }) {
  const words = loadCurriculum().room.follow_up;
  const [copied, setCopied] = useState(false);
  // Folded behind Copy for Monday (Round 11, T6): the note is there when you want it, not a wall of text beside the win.
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), MOTION.beat.titleCard);
    return () => window.clearTimeout(timer);
  }, [copied]);
  const copy = () => {
    void navigator.clipboard?.writeText(followUpText(followUp, words)).then(() => setCopied(true));
  };
  const toggle = () => {
    setOpen((current) => !current);
    if (compact) copy();
  };
  return (
    <div data-follow-up="" className={compact ? 'flex flex-col items-start gap-2' : 'flex flex-col gap-3 rounded-panel border border-hairline bg-paper p-5 shadow-sm'}>
      <button
        type="button"
        data-follow-up-toggle=""
        aria-expanded={open}
        onClick={toggle}
        className="t-small font-medium text-ink hover:underline"
      >
        {copied ? words.copied : compact ? loadCurriculum().room.deal_card.follow_email : words.title}
      </button>
      {open && <div className="flex flex-col gap-1.5 t-small text-charcoal">
        <p>{followUp.confirmed.length > 0 ? words.open : words.open_none}</p>
        {followUp.confirmed.map((item) => (
          <p key={item.signal} className="border-l-2 border-profit pl-3">
            <span className="font-medium text-ink">{item.label}:</span> <span className="italic">“{item.quote}”</span> <span className="text-slate">({item.by})</span>
          </p>
        ))}
        {followUp.confirmed.length === 0 && <p className="text-slate">{words.none}</p>}
        {followUp.money && (
          <p data-follow-up-money="">
            {words.money} {followUp.money}
          </p>
        )}
        {followUp.gaps.length > 0 && (
          <p className="border-l-2 border-dashed border-rule-strong pl-3">
            {words.gaps} {followUp.gaps.map((gap) => gap.label).join(', ')}.
          </p>
        )}
        {followUp.next && (
          <p>
            {words.next} {followUp.next}
          </p>
        )}
      </div>}
    </div>
  );
}
