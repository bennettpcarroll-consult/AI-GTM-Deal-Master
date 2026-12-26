'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { ArrowRight, Check, Lightbulb, LightbulbOff, Volume2, VolumeX, X } from 'lucide-react';
import { loadCurriculum, signalDefinitions } from '@/lib/curriculum/load';
import { seatVendor } from '@/lib/competition';
import { SIGNAL_IDS, type SignalId, type Tier } from '@/lib/curriculum/ids';
import { carryFrom, championOf, chooseMove, commitmentOf, committeeSeats, seated, currentBeat, meetingSpeakers, firstPickScore, missedSkillIds, playedSkillIds, objectionsHeard, postureFor, roomDone, roomProgress, setUpRoom, whoIsNext, prepReach, withPrep, type Beat } from '@/lib/deal-room';
import { REVEAL_BEATS, addedTurns, coachingGoal, enterAdvances, splitSpeaker, type RevealBeat } from '@/lib/reveal';
import { BEAT_ATTENTION, COLOR, MOTION, type AttentionBeat } from '@/lib/tokens';
import { PriorWhisper, RevealAnnouncer, StageLine } from './reveal/thinking-bubble';
import { proofSpan } from '@/lib/proof-span';
import { DealSheet } from './reveal/deal-sheet';
import { BriefSheet } from './brief/brief-sheet';
import { RolePortrait } from './reveal/role-portrait';
import { CarriedChip, DealTelemetryRibbon, type CarriedPick } from './reveal/deal-telemetry-ribbon';
import type { SeatTagInfo } from './reveal/seat-tag';
import { TeamAside, TeamAsideDrawer, type TeamAsideMode } from './reveal/team-aside';
import { anchorFor } from '@/lib/anchor';
import { meetingMission } from '@/lib/deal-mission';
import {
  allocateAccountPod,
  deriveDelegationOptions,
  derivePreCallPlays
} from '@/lib/account-pod';
import { cutInForBeat, deriveBackchannelThread, deriveSignalLedgerStatuses, discountBand, priceMoveFor, pushbackForBeat, squeezeFor, type PushbackChoice } from '@/lib/anti-quiz';
import { deriveDealDebts } from '@/lib/deal-debt';
import { assignmentForRole, castLookup, seatMatchesSpeaker } from '@/lib/role-archetypes';
import { listenerCues } from '@/lib/listeners';
import { agendaPhase } from '@/lib/agenda';
import { Presences } from './reveal/presences';
import { useReducedMotion, useReveal } from './reveal/use-reveal';
import { forecastFor, forecastWithMeeting, provenOutside } from '@/lib/forecast';
import { dealBoard, liveLevel } from '@/lib/deal-board';
import { dealBrief } from '@/lib/brief';
import { costSheet, dealEconomics, formatMoneyK, moneyLine } from '@/lib/deal-economics';
import { play } from './sound';
import { dayKey, recordActivity } from '@/lib/engagement';
import { queueMisses } from '@/lib/sharpen';
import { loadFieldSignals, planForPath, signalKey } from '@/lib/field-signals';
import { gradeSession, type GradeResult } from '@/lib/grader';
import { DEAL_MEETINGS, dealMeeting } from '@/lib/path';
import { proofCount } from '@/lib/skills';
import { drillKey, recordSession, setPodDelegatedAsset, setPodPreCallPlay, type SessionRecord, type Trajectory } from '@/lib/store';
import { gradePlan, planDue, planRows, type PlanStep } from '@/lib/mutual-plan';
import { loadAppState, loadMeeting, saveMeeting } from '@/lib/persistence';
import { useAppState, type UpdateAppState } from '@/lib/use-app-state';
import { moduleForMeeting } from '@/lib/modules';
import { isLiving, LIVING } from '@/lib/living';
import { FocusScreen, Loading, ProgressBar } from './ui';
import { Coachmark, completeOnboarding, HintStrip, useMinWidth, useOnboardingCue } from './onboarding';
import { fillCue } from '@/lib/onboarding';
import { resolveRoomStage } from '@/lib/room-stages';
import { publicAsset } from '@/lib/logos';

import { CatchVerdict, MissLesson, ReactionCard, YouStatus } from './room/dock';
import { HuddleView } from './room/huddle-view';
import { meetingReducer, openMeeting, sessionMisses } from './room/meeting';
import { CatchTheLine, createMoveHover, TargetedTable, YourMoves } from './room/moves';
import { PlanBeat } from './room/plan-beat';
import { LastMeeting, QuoteDock, SignalTracker, SignalVerdict } from './room/table';

/** The debrief is its own download, fetched while the meeting plays, so the room opens sooner. */
const loadDebrief = () => import('./room/debrief').then((module) => module.Debrief);
const Debrief = dynamic(loadDebrief, { loading: () => <Loading /> });
/** The living meeting trial (src/lib/living.ts): fetched only on that one meeting. */
const SayIt = dynamic(() => import('./room/say-it').then((module) => module.SayIt));
const AfterScene = dynamic(() => import('./room/after-scene').then((module) => module.AfterScene), { loading: () => <Loading /> });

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
  const [between] = useState(() => (mode === 'drill' ? trajectory.between?.find((made) => made.meeting === dealMeeting(tier, drillIndex)) : undefined));
  const [carry] = useState(() => {
    if (mode !== 'drill') return undefined;
    const last = carryFrom(trajectory.sessions, tier, rubric.drills.map((candidate) => candidate.id), drillIndex);
    // An event left unanswered since then leaves its buyer guarded too.
    const cold = [...new Set([...(last?.cold ?? []), ...(between?.cold ?? [])])];
    return cold.length > 0 ? { ...last, cold } : last;
  });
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
  const { payload } = setup;
  const scene = setup.rc.arc;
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
  const signalLabel = (signal: SignalId) => signals.find((definition) => definition.id === signal)?.label ?? signal;

  const accountSeed = `${trajectory.clusterId}__${trajectory.verticalId}`;
  const slotKey = `${tier}:${drillIndex}`;
  // Everyone who speaks in this meeting sits at the table from the start (Round 11, A-013): a joiner keeps one face and
  // name from the last debrief to the huddle and the room, and no face changes when a new voice speaks.
  const castSpeakers = useMemo(() => meetingSpeakers(setup.rc, setup.state), [setup]);
  const briefSeats = useMemo(() => committeeSeats(scene, payload.personas, castSpeakers, setup.rc.away), [scene, payload.personas, castSpeakers, setup]);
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

  // The pick changes the meeting (2026-12-26): it wins the person it was for and leaves the others their question.
  const prep = isBoss ? null : drillIndex > 0 ? (activeDelegatedOption?.covers ?? null) : huddlePicked ? selectedPlay.covers : null;
  const rc = useMemo(() => withPrep(setup.rc, prep), [setup.rc, prep]);

  // One stop before every meeting (Round 8, T2): the huddle replaces the Strategy Room and the briefing.
  // The one price squeeze this meeting can bring (wave 6): one a pillar, from the signer or the seat that guards the money.
  const [squeeze] = useState(() =>
    squeezeFor({
      tier,
      sessions: trajectory.sessions,
      meeting: { tier, mode, drillId: rubric.drills[drillIndex]?.id ?? null },
      seats: seated(briefSeats),
      signer: rc.vertical.buyer_reveals.economic_buyer.speaker,
      coSigner: economics.coSigner,
      coSigned: economics.coSigned,
      yearOneK: economics.yearOneK,
      lines: rc.vertical.squeezes
    })
  );
  // Everything the meeting itself changes moves through one reducer (src/components/room/meeting.ts).
  const [meeting, dispatch] = useReducer(meetingReducer, null, () =>
    openMeeting(setup.state, squeeze === null)
  );
  const { phase, room, reaction, price, plan, planning, debrief } = meeting;
  const pushbackChoice = meeting.priceAnswer;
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
    dispatch({ type: 'resume', room: rs, price: saved.price ?? null, plan: saved.plan ?? null });
    // Runs once, as the room opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // "Catch the line": on an interrupt, the learner taps the risky sentence first. Not scored, so it never changes a grade.
  const [leaving, setLeaving] = useState(false);
  // Living meeting trial: the move waiting to be said aloud, and the scene once you have left. Neither changes a grade.
  const [living] = useState(() => mode === 'drill' && isLiving(trajectory.id, dealMeeting(tier, drillIndex), window.location.search));
  const [saying, setSaying] = useState<number | null>(null);
  const [left, setLeft] = useState(false);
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
  const effectiveSound = soundOn && !muted;
  const reduced = useReducedMotion();
  const reveal = useReveal({
    coached: !isBoss,
    soundOn: effectiveSound,
    reduced,
    // Three skips in a row set a brisk pace, and the next meeting opens at it.
    brisk: appState?.brisk === true,
    onBrisk: () => update((current) => ({ ...current, brisk: true }))
  });
  const finger = useRef<DOMRect | null>(null);
  const [hover] = useState(createMoveHover);
  const parkedPointer = useRef<{ x: number; y: number } | null>(null);
  const dockRef = useRef<HTMLDivElement>(null);
  const [dockRest, setDockRest] = useState<number | null>(null);

  // No timed title card (2026-12-15, Benney): a screen that leaves on a clock broke reading control and was the
  // product's one timer. The room opens on the table; what the title card said (who joins, what you carried in) is one
  // line above the first buyer line, there until your first move.

  const view = room;
  const beat = currentBeat(rc, room);
  const done = roomDone(room);
  useEffect(() => {
    hover.set(null);
  }, [hover, beat?.id, room.attempts]);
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
  const catching = Boolean(!reaction && beat?.catchLine && beat.catchLine.risk >= 0 && meeting.caughtBeat !== beat.id);
  const progress = roomProgress(view);
  const drill = rubric.drills[drillIndex];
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

  const pickInHuddle = (id: string) => {
    setHuddlePicked(true);
    if (drillIndex > 0) {
      setSelectedDelegationId(id);
      play('tick', effectiveSound);
    } else selectPreCallPlay(id);
  };

  // Walk in from the huddle: after meeting 1 the asset the SE brings is saved, then the room opens.
  const walkIn = () => {
    if (!huddlePicked) return;
    completeOnboarding('onb_huddle_strategy');
    if (!isBoss && drillIndex > 0) {
      setBreakoutConfirmed(true);
      update((current) => setPodDelegatedAsset(current, trajectory.id, slotKey, selectedDelegationId));
    }
    dispatch({ type: 'enter' });
  };

  const priorBoard = useMemo(() => dealBoard(curriculum, trajectory), [curriculum, trajectory]);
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
  const activeCutIn = useMemo(() => (!catching && beat ? cutInForBeat(beat, tier, castSpeakers) : null), [beat, catching, tier, castSpeakers]);
  const resolvePushback = (decision: PushbackChoice) => {
    if (!reaction?.pushback || pushbackChoice !== null) return;
    // The answer goes on the meeting's record, and the deal's price is read from there.
    const move = priceMoveFor(decision, squeeze?.band ?? discountBand(economics.yearOneK));
    dispatch({ type: 'price', move });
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
    dispatch({ type: 'continue' });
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
      dispatch({ type: 'caught', beatId: beat.id });
      // The verdict holds for its reading time before the moves rise (Round 11): skipping here flashed it for one frame.
      reveal.startCatch({ prev: room, goal: goalFor(beat), note: { good: index === beat.catchLine.risk, risk: beat.catchLine.sentences[beat.catchLine.risk] ?? '', why: beat.catchLine.why }, moves: beat.moves.length });
      return;
    }
    if (living && beat.id === LIVING.sayBeat && saying === null) {
      setSaying(index);
      return;
    }
    setSaying(null);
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
      !meeting.priceAsked && !state.walkedOut && !state.objection && outcome.kind === 'elite' ? pushbackForBeat(beat, squeeze, curriculum.room.pushback) : null;
    if ((state.cold?.length ?? 0) > (room.cold?.length ?? 0)) {
      play('tension', effectiveSound);
    }
    dispatch({
      type: 'play',
      room: state,
      reaction: {
        learnerTurn: added.learner,
        replyTurns: added.replies,
        outcome,
        prevRoom: room,
        upgraded,
        postureUp,
        pushback: maybePushback
      }
    });
    // The reveal plays its beats (commit, thinking, reply, read, state): skipping it here landed every consequence in one
    // frame (UX teardown R1, G7). Enter or a tap on Continue still skips to the end.
    reveal.start({ prev: room, next: state, outcome, goal: goalFor(nextBeat), moves: nextBeat?.moves.length ?? beat.moves.length, hold: Boolean(maybePushback) });
  };

  // One graded record per meeting: the room's last beat previews it and the debrief saves it.
  const gradeRoom = (): { result: GradeResult; record: SessionRecord } => {
    const result = gradeSession(rubric, room.sim, isBoss ? undefined : { firstPick: firstPickScore(room), walkedOut: room.walkedOut });
    const commitment = isBoss ? undefined : commitmentOf(rc, room);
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
      ...(plan ? { plan } : {}),
      bindings: room.sim.bindings,
      transcript: room.sim.turns,
      createdAt: new Date().toISOString(),
      skillEvidence: room.sim.skillEvidence,
      hintsUsed: 0,
      missedSkills: missedSkillIds(room.picks),
      playedSkills: playedSkillIds(room.picks),
      misses: sessionMisses(room.picks, `${tier}:${mode}:${drill?.id ?? 'boss'}`, Boolean(scene)),
      ...(scene ? { variant: scene.variant } : {}),
      ...(room.cold?.length ? { cold: room.cold } : {}),
      ...(room.walkedOut ? { walkedOut: true as const } : {}),
      ...(commitment !== undefined ? { commitment } : {}),
      live: true
    };
    return { result, record };
  };

  // Once a deal, before the debrief: the champion asks for the plan to go-live. A buyer who walked out asks for nothing.
  const asksPlan = !isBoss && !room.walkedOut && planDue(trajectory, dealMeeting(tier, drillIndex));
  const placePlan = (order: PlanStep[]) => {
    const graded = gradePlan(curriculum, trajectory, order);
    dispatch({ type: 'plan', plan: graded });
    saveMeeting({ key: meetingKey, moves: played.current, ...(price ? { price } : {}), plan: graded });
    play(graded.late ? 'tension' : 'bell', effectiveSound);
  };

  const finish = () => {
    if (asksPlan && !plan) {
      dispatch({ type: 'plan', plan: null });
      return;
    }
    if (living && !left) {
      setLeft(true);
      window.scrollTo({ top: 0 });
      return;
    }
    saveMeeting(null);
    const { result, record } = gradeRoom();
    const points = proofCount(record);
    const today = dayKey();
    update((current) => {
      const recorded = recordActivity(recordSession(current, trajectory.id, record), { reps: 1, proofs: points });
      return record.misses ? queueMisses(recorded, trajectory.id, record.misses, today) : recorded;
    });
    const before = forecastFor(curriculum, trajectory);
    const after = forecastWithMeeting(curriculum, trajectory, record);
    if (after.stage > before.stage) play('bell', soundOn);
    const firstPass = record.passed && !isBoss && Boolean(drill) && !trajectory.drills[drillKey(tier, drill!.id)]?.passed;
    dispatch({ type: 'finish', debrief: { grade: result, record, room, before, after, firstPass } });
    window.scrollTo({ top: 0 });
  };

  // Keyboard order starts at the hot element (UX-13): when a move waits, focus sits on its first choice, so the
  // first Tab never lands on Exit. Esc and the top bar stay reachable. preventScroll keeps the stage still.
  useEffect(() => {
    if (phase === 'room') loadDebrief().catch(() => undefined);
  }, [phase]);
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
    if (leaving || saying !== null || left) return;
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
          pickInHuddle(optionId);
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
  // Not on a phone: the strip pushed the buyer's first line off the top.
  const roomCue = useOnboardingCue(movesUp && room.picks.length === 0 && briefAnchorShown ? 'onb_room_controls' : null);
  const briefCue = useOnboardingCue(phase === 'room' && meetingNumber === 1 && room.picks.length === 2 && briefAnchorShown ? 'onb_brief_drawer' : null);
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
    return (
      <HuddleView
        trajectory={trajectory}
        tier={tier}
        drillIndex={drillIndex}
        isBoss={isBoss}
        coldName={coldName}
        carry={carry}
        between={between}
        memoryName={memoryName}
        lastMeeting={lastMeeting}
        meetingModule={meetingModule}
        modulePlayed={modulePlayed}
        delegationOptions={delegationOptions}
        preCallPlays={preCallPlays}
        selectedDelegationId={selectedDelegationId}
        selectedPlay={selectedPlay}
        yearOne={yearOne}
        huddlePicked={huddlePicked}
        economics={economics}
        briefTip={briefTip}
        roomControls={roomControls}
        signalLabel={signalLabel}
        setup={setup}
        briefSeats={briefSeats}
        accountSeed={accountSeed}
        tagsFor={tagsFor}
        pod={pod}
        headline={headline}
        fieldSignal={fieldSignal}
        scene={scene}
        color={color}
        tint={tint}
        onFullCapstone={onFullCapstone}
        hints={hints}
        mission={mission}
        huddleCue={huddleCue}
        podNames={podNames}
        onSelect={pickInHuddle}
        onWalkIn={walkIn}
      />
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
        away={rc.away}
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
  const table = committeeSeats(scene, payload.personas, [...castSpeakers, ...spoken], rc.away);
  const atTable = seated(table);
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
  const roomSheet = activeDelegatedOption?.id.startsWith('del-roi') && yearOne && roomEb ? costSheet(economics, memoryName(roomEb), curriculum.room.cost_sheet, curriculum.room.deal_desk) : null;
  const carried: CarriedPick | null = isBoss
    ? null
    : activeDelegatedOption
      ? {
          label: activeDelegatedOption.title,
          title: `${pod.members.se.shortName} · ${pod.members.se.roleTag}`,
          ...(roomSheet ? { rows: roomSheet.fixed, short: curriculum.room.cost_sheet.chip } : { line: activeDelegatedOption.proof })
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
    pushbackOutcome: pushbackChoice,
    ...(squeeze ? { band: squeeze.band } : {}),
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
  const heardOut =
    reaction && reactionSettled && lastPick && !view.walkedOut
      ? listenerCues(curriculum.room.listener_cues, atTable, replier, lastPick).filter(
          (cue) => !seatMatchesSpeaker(table.find((seat) => seat.key === cue.key)!, reaction.prevRoom.sim.turns.at(-1)?.speakerRole)
        )
      : [];
  // The person your pick was for keeps reading it until your next move: a strong reaction clears in half a second.
  const firstStrong = lastPick?.kind === 'elite' && view.picks.filter((pick) => pick.kind === 'elite').length === 1;
  const reader = firstStrong && rc.prep && !done && (!reaction || reactionSettled) ? prepReach(rc, rc.prep).ready : null;
  const readied = reader && view.warm?.includes(reader) ? reader : undefined;
  const listening = readied ? [{ key: readied, cue: curriculum.room.prep.cue, tone: 'up' as const }, ...heardOut.filter((cue) => cue.key !== readied)].slice(0, 2) : heardOut;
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
      ? (([before, after]) => ({ before: before.label, after: after.label, fell: after.stage < before.stage || Boolean(after.ended) }))([
          forecastFor(curriculum, trajectory),
          forecastWithMeeting(curriculum, trajectory, gradeRoom().record)
        ] as const)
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

  if (left && phase === 'room') {
    return <AfterScene room={room} seats={table} accountSeed={accountSeed} stage={paintedStage} reduced={reduced} onFinish={finish} />;
  }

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
                  lead={meetingLabel}
                  caption={`${done && (!reaction || reactionSettled) ? (view.walkedOut ? `${curriculum.room.meeting_end.walked_out} at move ${view.picks.length}` : curriculum.room.meeting_end.closed) : curriculum.room.agenda[agendaPhase(progress.value, progress.max)]}`}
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
              tags={tagsFor(atTable)}
            />
          </div>
        }
      >
        {!isBoss && <QuoteDock turns={shownRoom.sim.turns} />}

        {/* On a phone the quote you walked in on opens the meeting, then gives its space to the table. */}
        {carry?.quote && shownRoom.sim.turns.every((turn) => turn.speaker !== 'learner') && (
          <div className="mt-3 lg:hidden">
            <LastMeeting quote={carry.quote} />
          </div>
        )}

        {/* Row 3: Boardroom Gravity Well Stage (flex-1, exact 24–28px orbital proximity, zero clipping) */}
        <TargetedTable
          hover={hover}
          beat={youLit ? beat : null}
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
          tags={tagsFor(atTable)}
          absentNames={table.filter((seat) => seat.away).map((seat) => roomCast(seat.key)?.firstName ?? seat.name.split(' ')[0]!)}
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
          {tableTurn && (
            <section aria-label="Active statement" className="mx-auto max-w-stage">
              {openingLine && (
                <p data-opening-line="" className="mb-3 text-center t-small font-medium text-slate">
                  {openingLine}
                </p>
              )}
              {heldLine && (
                <p data-your-line="held" className="mb-3 border-l-2 border-tableHairline pl-4 text-left t-small text-slate">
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
                  // Catch the line: the risky sentence is tapped where the buyer said it, never on a reprint of it.
                  sentences={catching && reveal.showOptions && beat?.catchLine ? beat.catchLine.sentences : null}
                  onSentence={reveal.live ? commit : undefined}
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
                  <span>{curriculum.room.board.heard} · {signalLabel(reaction.upgraded.signal)}</span>
                </div>
              )}
              {reaction && reactionSettled && (
                <SignalVerdict reaction={reaction} meetingNumber={meetingNumber} roomSignals={roomSignals} signalStatuses={signalStatuses} shownBindings={shownBindings} priorBoard={priorBoard} signalLabel={signalLabel} nameFor={memoryName} />
              )}
            </section>
          )}
        </TargetedTable>

        {/* Row 4: Flex-Aware Auto-Height Action Dock (zero internal scrollbars across all beats, P0-2 / P0-3) */}
        {/* While a line plays the dock is one slim row. The space its cards need stays reserved, so the table never moves. */}
        <div className="mt-3 sm:mt-4 lg:mt-0" style={dockRest ? { minHeight: dockRest } : undefined}>
          <div
            ref={dockRef}
            data-dock=""
            data-attn={attn.dock}
            onPointerMove={stirred}
            onKeyDown={stirred}
            className={`room-action-dock p-3 sm:p-4 lg:px-5 lg:py-3 ${!youLit && !catching ? 'justify-center' : ''}`}
          >
            {planning && done ? (
              <PlanBeat
                rows={planRows(trajectory, [...trajectory.sessions, gradeRoom().record])}
                nameFor={memoryName}
                champion={memoryName(championOf(rc))}
                plan={plan}
                onPlan={placePlan}
                onFinish={finish}
              />
            ) : saying !== null && beat ? (
              <SayIt line={beat.moves[saying]!.text} name={activeSpeaker ? memoryName(activeSpeaker) : ''} onDone={() => commit(saying)} />
            ) : reaction ? (
              <ReactionCard
                reaction={reaction}
                status={youStatus}
                settled={reactionSettled}
                speakerName={reaction.pushback ? memoryName(reaction.pushback.asker) : (tableSpeaker?.name ?? null)}
                lessonReady={reactionSettled && (reveal.plan?.pauseAt !== 'sheet' || shown('sheet'))}
                completion={completion}
                done={done}
                walkedOut={room.walkedOut}
                finishLabel={asksPlan ? curriculum.room.plan.cta : undefined}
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
                {reveal.showOptions && beat?.catchLine && catching && <CatchTheLine key={`catch-${beat.id}`} count={beat.catchLine.sentences.length} reduced={reduced} />}

                {reveal.showCatch && reveal.catchNote && (
                  <CatchVerdict good={reveal.catchNote.good} risk={reveal.catchNote.risk} why={reveal.catchNote.why} />
                )}

                {/* The slider and stance mechanics were retired in R2: each mapped one fixed control to the elite move on every
                    path, and the player committed a line they never read (docs/ux-teardown-r2-output.md, I.1). */}
                {!reveal.showOptions ? null : beat && !catching && (
                  <YourMoves
                    key={`${beat.id}-${room.attempts}`}
                    beat={beat}
                    table={table}
                    accountSeed={accountSeed}
                    hints={hints && !isBoss}
                    reduced={reduced}
                    live={reveal.live}
                    hover={hover}
                    parkedPointer={parkedPointer}
                    aside={carried?.rows?.length ? <CarriedChip carried={carried} /> : undefined}
                    onCommit={commit}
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
                    ) : null}
                  </YourMoves>
                )}

                {done && !beat && (
                  <div className="flex items-center justify-end py-2">
                    <button type="button" data-finish="" onClick={finish} className="btn-ink-cta">
                      {room.walkedOut ? 'See what went wrong' : asksPlan ? curriculum.room.plan.cta : 'See your debrief'}
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      <span className="rounded-xs bg-paper/15 px-1.5 py-0.5 text-small font-medium text-paper">Enter</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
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
              proofLevels={Object.fromEntries(roomSignals.map((signal) => [signal, liveLevel(priorBoard, signal, meetingNumber)]))}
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
