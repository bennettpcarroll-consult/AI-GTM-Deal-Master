'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import { Building2, Check, ChevronDown, Crown, MessageSquareWarning, Repeat, ShieldAlert, Target, Users, X, Zap } from 'lucide-react';
import { Glyph, IconTile, SignalIcon } from './glyph';
import { BRAND, PILLAR_TINT } from '@/lib/brand';
import { loadCurriculum, scenarioFor, seatDealFor, signalDefinitions } from '@/lib/curriculum/load';
import { seatVendor } from '@/lib/competition';
import { SIGNAL_IDS, type SignalId, type Skill, type Tier } from '@/lib/curriculum/schema';
import { carryFrom, chooseMove, currentBeat, firstPickScore, missedSkillIds, playedSkillIds, objectionsHeard, postureFor, roomDone, roomProgress, setUpRoom, trustLabel, whoIsNext, type ArcScene, type Beat, type Outcome, type Pick, type Posture, type RoomState } from '@/lib/deal-room';
import { coachingGoal } from '@/lib/reveal';
import { MOTION } from '@/lib/tokens';
import { track } from '@/lib/telemetry';
import { ReadLine, RevealAnnouncer, ThinkingBubble } from './reveal/thinking-bubble';
import { useReducedMotion, useReveal, type ReadNote } from './reveal/use-reveal';
import { useBeatScroll } from './reveal/use-beat-scroll';
import { forecastFor, type Forecast } from '@/lib/forecast';
import { play } from './sound';
import { dayKey, recordActivity } from '@/lib/engagement';
import { queueMisses } from '@/lib/sharpen';
import { loadFieldSignals, planForPath, signalKey } from '@/lib/field-signals';
import { gradeSession, type GradeResult } from '@/lib/grader';
import { FieldSignalCard } from './field-signal';
import { beatHref, drillGlyph, nextStep, pathFor } from '@/lib/path';
import type { Turn } from '@/lib/simulator';
import { pathDrillSkillIds, pathTierSkillIds, proofCount, skillMastery } from '@/lib/skills';
import { drillKey, recordSession, type SessionMiss, type SessionRecord, type Trajectory } from '@/lib/store';
import { loadMeeting, saveMeeting } from '@/lib/persistence';
import { useAppState, type UpdateAppState } from '@/lib/use-app-state';
import { FocusScreen, MasteryBadge, PeopleGrid, ProgressBar, SignalState } from './ui';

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

type Phase = 'brief' | 'room' | 'debrief';


export function RoomSession({ trajectory, tier, mode, drillIndex, update, onRetake, beatIds, fastTrack, onRetry, onFullCapstone }: RoomSessionProps) {
  const curriculum = loadCurriculum();
  const cluster = curriculum.clusters[trajectory.clusterId];
  const vertical = curriculum.verticals[trajectory.verticalId];
  // The company the learner sells for: it plays the account its company really sells to, and its seat deal retells it.
  const seatId = trajectory.seatId;
  const scenario = scenarioFor(curriculum, cluster.id, vertical.id, seatId);
  const situation = seatDealFor(curriculum, cluster.id, vertical.id, seatId)?.situation ?? scenario.situation;
  const rubric = curriculum.rubrics[tier];
  const signals = signalDefinitions(curriculum);
  const isBoss = mode === 'boss';
  const color = rubric.text_color;
  const tint = PILLAR_TINT[tier];

  // Objections the path's buyers already raised, read once as the room opens, so saving this meeting never reshapes it.
  const [heardObjections] = useState(() => objectionsHeard(trajectory.sessions));
  // Earlier tries at this meeting. A retry turns each beat's option order, so it tests the skill, not memory (QA round 4, A-410).
  const [attempt] = useState(() => trajectory.sessions.filter((session) => session.tier === tier && session.mode === mode && (mode === 'boss' || session.drillId === (rubric.drills[drillIndex]?.id ?? null))).length);
  // The next meeting remembers (QA round 4, selection 4): the last drill's proof opens this one, and anyone it left cold
  // walks in Guarded. Read once as the room opens, like the objections.
  const [carry] = useState(() => (mode === 'drill' ? carryFrom(trajectory.sessions, tier, rubric.drills.map((candidate) => candidate.id), drillIndex) : undefined));
  const setup = useMemo(
    () => setUpRoom(curriculum, { clusterId: cluster.id, verticalId: vertical.id, seatId, tier, mode, drillIndex, beatIds, fastTrack, heardObjections, attempt, carry }),
    // beatIds is a fresh array per retry, so the memo keys on its contents.
    [curriculum, cluster.id, vertical.id, seatId, tier, mode, drillIndex, fastTrack, beatIds?.join(','), heardObjections, attempt, carry]
  );
  const { payload, rc } = setup;
  const scene = rc.arc;
  const skillIds = useMemo(
    () => (isBoss ? pathTierSkillIds(curriculum, trajectory, tier) : pathDrillSkillIds(curriculum, trajectory, tier, drillIndex)),
    [curriculum, trajectory, tier, drillIndex, isBoss]
  );
  // One cited proof point before a drill, tied to the skills it practices. Never inside the room itself.
  const fieldSignal = useMemo(() => {
    if (isBoss) return undefined;
    const plan = planForPath(loadFieldSignals().signals, curriculum, { clusterId: cluster.id, verticalId: vertical.id, seatVendor: seatVendor(cluster.id, seatId) });
    return plan.drills[signalKey(tier, drillIndex)];
  }, [isBoss, curriculum, cluster.id, vertical.id, seatId, tier, drillIndex]);
  const skills = skillIds.map((id) => curriculum.skills.find((skill) => skill.id === id)).filter((skill): skill is Skill => Boolean(skill));
  const signalLabel = (signal: SignalId) => signals.find((definition) => definition.id === signal)?.label ?? signal;

  const [phase, setPhase] = useState<Phase>('brief');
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
    setRoom(rs);
    setPhase('room');
    // Runs once, as the room opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // "Catch the line": on an interrupt, the learner taps the risky sentence first. Not scored, so it never changes a grade.
  const [leaving, setLeaving] = useState(false);
  const [caught, setCaught] = useState<{ beatId: string; pick: number; seen: boolean } | null>(null);
  const [debrief, setDebrief] = useState<{ grade: GradeResult; record: SessionRecord; room: RoomState; before: Forecast; after: Forecast; firstPass: boolean } | null>(null);
  const { state: appState } = useAppState();
  const soundOn = appState?.sound !== false;
  const reduced = useReducedMotion();
  const reveal = useReveal({ coached: !isBoss, soundOn, reduced });
  const finger = useRef<DOMRect | null>(null);
  const ghost = useRef<string[] | null>(null);
  const movesRef = useRef<HTMLDivElement>(null);
  const scroll = useBeatScroll(reveal.beat, phase === 'room', reduced, finger);

  const view = reveal.metaHeld && reveal.prev ? reveal.prev : room;
  const sim = room.sim;
  const transcript = reveal.filterTurns(sim.turns);
  const beat = currentBeat(rc, room);
  const done = roomDone(room);
  const catching = Boolean(beat?.catchLine && beat.catchLine.risk >= 0 && !(caught?.beatId === beat.id && caught.seen));
  const progress = roomProgress(view);
  const drill = rubric.drills[drillIndex];
  const title = scene ? scene.title : isBoss ? rubric.boss_fight.title.replace(/^Boss fight · /, '') : (drill?.title ?? '');
  const bossLabel = scene ? (scene.variant === 'retry' ? 'Capstone retry' : scene.variant === 'fast' ? 'Capstone fast track' : 'Capstone') : 'Boss fight';
  const kicker = `Pillar ${rubric.pillar} · ${isBoss ? bossLabel : `Drill ${drillIndex + 1} of 3`}`;

  // Turns before this index were on screen before the learner's last move; later ones arrive with a rise.
  const lastLearnerIndex = transcript.map((turn) => turn.speaker).lastIndexOf('learner');
  // The ledger behind the signals pill: everyone met so far, each with their posture, and where the deal stands.
  // Meta (posture, signals, progress) stays on the previous room until the reply has been read.
  const seats = [...new Set(view.sim.turns.filter((turn) => turn.speaker === 'buyer').map((turn) => turn.speakerRole))].map((role) => ({ role, posture: postureFor(view, role) }));
  const stage = isBoss ? undefined : forecastFor(curriculum, trajectory).label;
  const skillLabel = (id: string) => curriculum.skills.find((skill) => skill.id === id)?.label ?? '';
  const goalFor = (candidate: Beat | null) => coachingGoal(candidate, signalLabel, skillLabel, !isBoss);

  const commit = (index: number, source?: HTMLElement) => {
    if (!beat || reveal.busy || !reveal.live || reveal.sheet) return;
    if (source) finger.current = source.getBoundingClientRect();
    if (catching && beat.catchLine) {
      setCaught({ beatId: beat.id, pick: index, seen: true });
      reveal.startCatch({ prev: room, goal: goalFor(beat), note: { good: index === beat.catchLine.risk, risk: beat.catchLine.sentences[beat.catchLine.risk] ?? '', why: beat.catchLine.why }, moves: beat.moves.length });
      return;
    }
    ghost.current = beat.moves.map((move) => move.text);
    const { state, outcome } = chooseMove(rc, room, index);
    played.current = [...played.current, index];
    saveMeeting({ key: meetingKey, moves: played.current });
    const nextBeat = currentBeat(rc, state);
    setRoom(state);
    // The tick waits until the buyer has spoken. A miss sound waits until the posture drops.
    reveal.start({ prev: room, next: state, outcome, goal: goalFor(nextBeat), moves: nextBeat?.moves.length ?? beat.moves.length });
  };

  useEffect(() => {
    if (!reveal.live || !reveal.plan || reveal.beat !== 'ready' || reveal.sheet) return;
    document.querySelector<HTMLButtonElement>('[data-reveal="ready"] [role="group"] button')?.focus({ preventScroll: true });
  }, [reveal.live, reveal.beat, reveal.plan, reveal.sheet]);

  const finish = () => {
    saveMeeting(null);
    const result = gradeSession(rubric, room.sim, isBoss ? undefined : { firstPick: firstPickScore(room), walkedOut: room.walkedOut });
    const record: SessionRecord = {
      id: `s-${Date.now().toString(36)}`,
      tier,
      mode,
      drillId: isBoss ? null : (drill?.id ?? null),
      score: result.score,
      passed: result.passed,
      autoFailIds: result.autoFails.map((flag) => flag.id),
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

  // 1, 2, 3 play a move once the options are live. Space, Enter or Escape skip a reveal. Enter on a miss continues.
  useEffect(() => {
    if (phase !== 'room' || leaving) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return;
      if (reveal.busy) {
        event.preventDefault();
        reveal.skip();
        return;
      }
      if (event.key === 'Enter' && reveal.sheet) {
        event.preventDefault();
        reveal.continueSheet();
        return;
      }
      const number = Number(event.key);
      const options = catching ? (beat?.catchLine?.sentences.length ?? 0) : (beat?.moves.length ?? 0);
      if (reveal.live && !reveal.sheet && beat && Number.isInteger(number) && number >= 1 && number <= options) {
        event.preventDefault();
        commit(number - 1);
      } else if (event.key === 'Enter' && done && reveal.live && !(target instanceof HTMLButtonElement) && !(target instanceof HTMLAnchorElement)) {
        event.preventDefault();
        finish();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (phase === 'brief') {
    // The brief carries only what is new for this drill: its objective, the signals to win and any new faces.
    // Static rules and the account story show once, on the learner's first room in this path, then fold away.
    const firstRoom = trajectory.sessions.length === 0;
    // After a miss the pass rule shows again, since it is what the learner needs on the retry (R2/A-210).
    const retry = !isBoss && trajectory.sessions.some((session) => session.tier === tier && session.drillId === (drill?.id ?? null) && !session.passed);
    const rules = isBoss ? 'No coaching. Zero red flags.' : `Every move stands. Win every signal, score ${rubric.core_gate_pass_min}%.`;
    const newPeople = scene ? newFaces(scene, tier, drillIndex) : [];
    return (
      <FocusScreen
        top={
          <div className="flex h-11 items-center">
            <Link href="/path" aria-label="Close" className="-ml-icon-inset grid h-11 w-11 place-items-center rounded-full text-slate hover:bg-deep">
              <X className="h-6 w-6" aria-hidden="true" />
            </Link>
          </div>
        }
        footer={
          <>
            {(firstRoom || isBoss || retry) && <p className="t-small mb-3 text-center">{rules}</p>}
            <button type="button" className="btn-lit" onClick={() => setPhase('room')}>
              Enter the room
            </button>
          </>
        }
      >
        <div className="flex animate-rise flex-col gap-3 pt-6">
          <IconTile tint={tint} color={color} size="lg">
            {isBoss ? <Crown className="h-8 w-8" strokeWidth={1.75} /> : <Glyph name={drillGlyph(curriculum, trajectory, tier, drillIndex)} className="h-8 w-8" />}
          </IconTile>
          <p className="t-label mt-1" style={{ color }}>
            {kicker}
          </p>
          <h1 className="t-title">{title}</h1>
          <p className="t-lede">{scene ? scene.setting : isBoss ? rubric.boss_fight.learner_brief : drill?.prompt}</p>
        </div>

        {scene && <ArcBrief scene={scene} color={color} tint={tint} onFullCapstone={onFullCapstone} />}

        {sim.targetSignals.length > 0 && (
          <section className="mt-6 flex flex-col gap-3" aria-label="Win these signals">
            <p className="t-label">Win</p>
            <ul className="flex flex-wrap gap-2">
              {sim.targetSignals.map((signal) => (
                <li key={signal} className="flex items-center gap-2 rounded-full py-1.5 pl-2 pr-4 t-body font-semibold text-ink" style={{ background: tint }}>
                  <span style={{ color }}>
                    <SignalIcon signal={signal} className="h-5 w-5" />
                  </span>
                  {signalLabel(signal)}
                </li>
              ))}
            </ul>
            {/* The stake carried in from the last drill: who walks in already cooled (QA round 5, LU-21). */}
            {(setup.state.cold ?? []).length > 0 && (
              <p className="flex items-center gap-2 t-small font-semibold text-leak-ink">
                <span className="h-2 w-2 rounded-full bg-leak" aria-hidden="true" />
                {listOf((setup.state.cold ?? []).map((role, index) => `${index === 0 ? 'The' : 'the'} ${role.split(',')[0]}`))} {(setup.state.cold ?? []).length === 1 ? 'walks' : 'walk'} in Guarded.
              </p>
            )}
          </section>
        )}

        {scene ? (
          newPeople.length > 0 && (
            <div className="mt-6 pb-2">
              <PeopleGrid people={newPeople} color={color} tint={tint} label={firstRoom ? `In the room at ${scene.arc.account.name}` : 'New in the room'} />
            </div>
          )
        ) : firstRoom ? (
          <AccountBrief situation={situation} roles={openerFirst(payload.personas.map((persona) => persona.role), setup.state.sim.turns[0]?.speakerRole)} />
        ) : (
          <>
            {/* Who is in the room stays visible; only the account story folds away after the first room (R2/A-210). */}
            <p className="mt-6 flex items-start gap-3 t-body text-charcoal">
              <Users className="mt-0.5 h-5 w-5 shrink-0 text-slate" strokeWidth={1.75} aria-hidden="true" />
              {meetLine(openerFirst(payload.personas.map((persona) => persona.role), setup.state.sim.turns[0]?.speakerRole))}
            </p>
            <details className="group mt-4 border-t border-rule pt-3">
              <summary className="flex min-h-tap cursor-pointer list-none items-center justify-between t-label [&::-webkit-details-marker]:hidden">
                Account
                <ChevronDown className="h-4 w-4 transition group-open:rotate-180" aria-hidden="true" />
              </summary>
              <AccountBrief situation={situation} roles={[]} />
            </details>
          </>
        )}

        {fieldSignal && (
          <section className="mt-6 flex flex-col gap-2 pb-2" aria-label="Field signal">
            <p className="t-label">Field signal</p>
            <FieldSignalCard signal={fieldSignal} />
          </section>
        )}
      </FocusScreen>
    );
  }

  if (phase === 'debrief' && debrief) {
    return (
      <Debrief
        grade={debrief.grade}
        record={debrief.record}
        before={debrief.before}
        after={debrief.after}
        firstPass={debrief.firstPass}
        drillIndex={drillIndex}
        room={debrief.room}
        title={title}
        kicker={kicker}
        isBoss={isBoss}
        tier={tier}
        skills={skills}
        trajectoryId={trajectory.id}
        signalLabel={signalLabel}
        color={color}
        onRetake={onRetake}
        scene={scene}
        onRetry={onRetry}
      />
    );
  }

  // Leaving mid-meeting drops the moves made so far, so the close button asks once before it discards them.
  const footer = leaving ? (
    <div className="-mx-5 animate-rise rounded-t-card bg-deep px-5 pb-2 pt-5" role="alertdialog" aria-label="Leave the meeting">
      <p className="t-heading mb-4">Leave the meeting?</p>
      <div className="flex flex-col gap-2">
        <button type="button" onClick={() => setLeaving(false)} className="btn-lit" autoFocus>
          Stay in the room
        </button>
        <Link href="/path" onClick={() => saveMeeting(null)} className="btn-quiet w-full">
          Leave without saving
        </Link>
      </div>
    </div>
  ) : reveal.sheet && reveal.outcome ? (
    <div data-room-footer>
      <FeedbackDrawer outcome={reveal.outcome} onContinue={() => reveal.continueSheet()} />
    </div>
  ) : done && (reveal.beat === 'state' || reveal.beat === 'ready') ? (
    <div data-room-footer>
      <button type="button" onClick={finish} className="btn-lit" autoFocus>
        {room.walkedOut ? 'See what went wrong' : 'See your debrief'}
      </button>
    </div>
  ) : null;

  const priorBuyer = lastBuyerRole((reveal.prev ?? room).sim.turns);
  const postureBuyer = reveal.metaHeld ? lastBuyerRole(view.sim.turns) : (reveal.outcome?.heard?.by ?? priorBuyer);
  const learnerId = reveal.plan?.added.learner?.id;
  const replyId = reveal.plan?.added.replies.at(-1)?.id;
  const onRoomPointer = (event: ReactPointerEvent) => {
    if (!reveal.busy) return;
    const target = event.target as HTMLElement | null;
    if (target?.closest('[data-no-skip]')) return;
    reveal.skip();
  };

  return (
    <div data-reveal={reveal.beat} data-input={reveal.live ? 'live' : 'locked'} aria-busy={reveal.busy || undefined} onPointerDown={onRoomPointer}>
      <RevealAnnouncer text={reveal.announcement} />
      <FocusScreen
        top={
          // Pinned, so meeting progress and the signals pill stay in view as the conversation grows.
          <div data-room-header className="sticky top-0 z-30 -mx-5 -mt-4 box-content flex h-tap items-center gap-3 bg-paper px-5 pt-4">
            {room.picks.length === 0 ? (
              <Link href="/path" aria-label="Leave the room" data-no-skip className="-ml-icon-inset grid h-11 w-11 place-items-center rounded-full text-slate hover:bg-deep">
                <X className="h-6 w-6" aria-hidden="true" />
              </Link>
            ) : (
              <button type="button" data-no-skip onClick={() => setLeaving(true)} aria-label="Leave the room" className="-ml-icon-inset grid h-11 w-11 place-items-center rounded-full text-slate hover:bg-deep">
                <X className="h-6 w-6" aria-hidden="true" />
              </button>
            )}
            <div className="min-w-16 flex-1">
              <ProgressBar value={progress.value} max={progress.max} label="Meeting progress" />
            </div>
            <PostureChip posture={postureFor(view, postureBuyer)} buyer={postureBuyer} />
            <SignalTracker seats={seats} stage={stage} turns={view.sim.turns} bindings={view.sim.bindings} signals={isBoss ? [...SIGNAL_IDS] : view.sim.targetSignals} label={isBoss ? 'MEDDPICC' : 'Signals'} signalLabel={signalLabel} signalShort={(signal) => signals.find((definition) => definition.id === signal)?.short ?? signalLabel(signal)} named={!isBoss} />
          </div>
        }
        footer={footer}
      >
        <div className="flex flex-1 flex-col py-6">
          {!isBoss && <QuoteDock turns={view.sim.turns} />}
          {carry?.quote && <LastMeeting quote={carry.quote} />}
          <Conversation
            turns={transcript}
            freshFrom={lastLearnerIndex}
            reads={reveal.reads}
            learnerId={learnerId}
            replyId={replyId}
            anchorCommit={reveal.beat === 'commit'}
            reduced={reduced}
            onFold={(turnId) => track('fold_opened', { turnId })}
          />
          {reveal.thinkingRole && <ThinkingBubble role={reveal.thinkingRole} reduced={reduced} />}

          {reveal.beat === 'commit' && ghost.current && (
            <div aria-hidden="true" className={`pointer-events-none mt-6 flex flex-col gap-3 ${reduced ? '' : 'animate-settle-out'}`}>
              {ghost.current.map((text) => (
                <div key={text} className="choice">
                  <span className="t-body">{text}</span>
                </div>
              ))}
            </div>
          )}

          {beat?.catchLine && catching && reveal.live && (
            <div key={`catch-${beat.id}`} className="mt-6 flex animate-rise flex-col gap-3 border-t border-rule pt-5" role="group" aria-label="Catch the line">
              <div className="mb-1 flex flex-col gap-0.5">
                <p className="flex items-center gap-2 t-body font-bold" style={{ color }}>
                  <span className="grid h-6 w-6 place-items-center rounded-sm" style={{ background: tint, color }} aria-hidden="true">
                    <Zap className="h-3.5 w-3.5" />
                  </span>
                  Catch the line
                </p>
                <p className="t-small">Tap the sentence that puts the deal at risk.</p>
              </div>
              {beat.catchLine.sentences.map((sentence, index) => (
                <button key={sentence} type="button" className="choice" onClick={(event) => commit(index, event.currentTarget)}>
                  <span className="t-body italic">“{sentence}”</span>
                </button>
              ))}
            </div>
          )}

          {beat && reveal.showOptions && !catching && !reveal.sheet && (
            <div ref={movesRef} key={`${beat.id}-${room.attempts}`} data-anchor="options" className="mt-6 flex animate-rise flex-col gap-3 border-t border-rule pt-5" role="group" aria-label="Your move" aria-describedby="move-goal">
              {reveal.showCatch && reveal.catchNote && <CatchVerdict good={reveal.catchNote.good} risk={reveal.catchNote.risk} why={reveal.catchNote.why} />}
              <MoveHeading beat={beat} isBoss={isBoss} color={color} tint={tint} signalLabel={signalLabel} skillLabel={skillLabel} />
              {beat.moves.map((move, index) => (
                <button
                  key={move.text}
                  type="button"
                  className={`choice ${reveal.live ? '' : 'pointer-events-none'}`}
                  style={reduced ? undefined : { animationDelay: `${index * MOTION.beat.stagger}ms` }}
                  aria-disabled={!reveal.live}
                  onClick={(event) => {
                    if (!reveal.live) return;
                    commit(index, event.currentTarget);
                  }}
                >
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-sm border-2 border-rule-strong t-small font-bold text-slate" aria-hidden="true">
                    {index + 1}
                  </span>
                  <span className="t-body">{move.text}</span>
                </button>
              ))}
            </div>
          )}
          {scroll.userScrolledUp && reveal.busy && (
            <div className="sticky bottom-0 z-20 flex justify-center pt-3">
              <button type="button" className="btn-quiet btn-small" onClick={scroll.jumpLatest}>
                Latest ↓
              </button>
            </div>
          )}
        </div>
      </FocusScreen>
    </div>
  );
}

/** "Your move" above the options, with the coaching goal beside it while the scaffold is on. */
function MoveHeading({
  beat,
  isBoss,
  color,
  tint,
  signalLabel,
  skillLabel
}: {
  beat: Beat;
  isBoss: boolean;
  color: string;
  tint: string;
  signalLabel: (signal: SignalId) => string;
  skillLabel: (id: string) => string;
}) {
  const goal = coachingGoal(beat, signalLabel, skillLabel, !isBoss);
  return (
    <div className="mb-1 flex flex-col gap-1.5">
      <p className="t-label">Your move</p>
      {goal && (
        <p id="move-goal" className="flex items-center gap-2 t-body font-bold" style={{ color }}>
          <span className="grid h-6 w-6 place-items-center rounded-sm" style={{ background: tint, color }} aria-hidden="true">
            {beat.kind === 'objection' ? (
              <MessageSquareWarning className="h-3.5 w-3.5" />
            ) : beat.kind === 'interrupt' ? (
              <Zap className="h-3.5 w-3.5" />
            ) : beat.signal ? (
              <SignalIcon signal={beat.signal} className="h-3.5 w-3.5" />
            ) : (
              <Target className="h-3.5 w-3.5" />
            )}
          </span>
          {goal}
        </p>
      )}
    </div>
  );
}

/** The verdict on "Catch the line", inline above the moves it leads to. No extra tap. */
function CatchVerdict({ good, risk, why }: { good: boolean; risk: string; why?: string }) {
  return (
    <p className={`flex animate-pop items-start gap-2 rounded-panel px-3 py-2 t-small ${good ? 'bg-profit-soft text-profit-ink' : 'bg-leak-soft text-leak-ink'}`}>
      {good ? <Check className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> : <X className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />}
      <span>
        <span className="font-bold">{good ? 'Caught it.' : 'Missed the risk.'}</span>
        {!good && <span className="text-charcoal"> It was “{risk}”</span>}
        {/* The reason, in one clause, caught or not (QA round 4, A-416: a bare "Missed the risk." taught nothing). */}
        {why && <span className="text-charcoal"> {why}</span>}
      </span>
    </p>
  );
}

/**
 * The Duolingo reveal, kept lean. A pass shows one verdict, one line on why, and Continue: the
 * buyer's proof is already marked verified in the conversation above. A miss names the mistake
 * in one line and folds the elite move away for the learner who wants it.
 */
function FeedbackDrawer({ outcome, onContinue }: { outcome: Outcome; onContinue: () => void }) {
  const good = outcome.kind === 'elite';
  const headline = !good && outcome.failure ? outcome.failure.label : outcome.verdict;
  // What the buyer heard is the lesson in the buyer's own head. A named failure keeps its lesson beside it (QA round 4, A-405).
  const heard = outcome.heard;
  // A miss says what was missing, not only that it missed (QA round 4, A-414): the named lesson, or the move's own rule.
  const line = good ? (heard ? null : outcome.why) : (outcome.failure?.lesson ?? outcome.why);
  return (
    <div data-anchor="sheet" data-no-skip className={`-mx-5 max-h-sheet animate-rise overflow-y-auto rounded-t-card px-5 pb-2 pt-5 ${good ? 'bg-profit-soft' : 'bg-leak-soft'}`} role="status">
      <div className="mb-2 flex items-center gap-3">
        <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-white ${good ? 'bg-profit-ink' : 'bg-leak-ink'}`}>
          {good ? <Check className="h-5 w-5" aria-hidden="true" /> : <X className="h-5 w-5" aria-hidden="true" />}
        </span>
        <p className={`t-item ${good ? 'text-profit-ink' : 'text-leak-ink'}`}>{headline}</p>
      </div>
      {heard && (
        <p className="mb-4 flex flex-col gap-0.5">
          <span className="t-label">{heard.by} hears</span>
          <span className="t-body italic text-charcoal">“{heard.thought}”</span>
        </p>
      )}
      {line && <p className="t-small mb-4 text-charcoal">{line}</p>}
      {!good && (
        <div className="mb-4 rounded-panel bg-paper/70">
          <Disclosure label="See the elite move">
            <span>“{outcome.elite}”</span>
          </Disclosure>
        </div>
      )}
      <button type="button" onClick={onContinue} className={good ? 'btn-profit' : 'btn-leak'} autoFocus>
        Continue
      </button>
    </div>
  );
}

function Disclosure({ label, children }: { label: string; children: ReactNode }) {
  return (
    <details className="group px-4">
      <summary className="flex min-h-tap cursor-pointer list-none items-center justify-between gap-2 t-body font-semibold [&::-webkit-details-marker]:hidden">
        {label}
        <ChevronDown className="h-4 w-4 text-slate transition group-open:rotate-180" aria-hidden="true" />
      </summary>
      <div className="t-body pb-3 text-charcoal">{children}</div>
    </details>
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
        className="flex min-h-tap max-w-full items-center gap-1.5 rounded-full border border-rule-strong px-3 t-small font-bold tabular-nums text-ink hover:bg-deep"
      >
        {named ? (
          <span className="flex min-w-0 items-center gap-2">
            {signals.map((signal) => {
              const won = bindings[signal].bars === 4;
              return (
                <span key={`${signal}-${won}`} data-signal-pill={signal} className={`flex min-w-0 items-center gap-1 ${won ? 'animate-pop text-profit-ink' : 'text-slate'}`}>
                  {won ? <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /> : <span className="h-2.5 w-2.5 shrink-0 rounded-full border border-dashed border-slate" aria-hidden="true" />}
                  <span className="truncate">{signalShort(signal)}</span>
                  <span className="sr-only">{won ? 'verified' : 'open'}</span>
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
          {stage && <p className="px-3 pt-2 t-label">Deal · {stage}</p>}
          {seats.length > 0 && (
            <ul className="flex flex-col gap-1 border-b border-hairline px-3 py-2" aria-label="In the room">
              {seats.map((seat) => (
                <li key={seat.role} className="flex items-center justify-between gap-3 t-small">
                  <span className="truncate text-ink">{seat.role.split(',')[0]}</span>
                  <span className="flex shrink-0 items-center gap-1.5 font-semibold text-ink">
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

function lastBuyerRole(turns: Turn[]): string | undefined {
  return [...turns].reverse().find((turn) => turn.speaker === 'buyer')?.speakerRole;
}

const POSTURE_DOT: Record<Posture, string> = {
  leaning_in: 'bg-profit',
  open: 'bg-rule-strong',
  guarded: 'bg-leak',
  checking_out: 'bg-leak-ink',
  gone: 'bg-leak-ink'
};

/** The buyer's posture in one word. It re-animates whenever it changes, so every move visibly lands. */
function PostureChip({ posture: mood, buyer }: { posture: Posture; buyer: string | undefined }) {
  const label = loadCurriculum().room.posture[mood];
  return (
    <span key={mood} className="flex min-w-0 shrink animate-pop items-center gap-1.5 t-small font-semibold text-ink">
      <span className={`h-2 w-2 shrink-0 rounded-full ${POSTURE_DOT[mood]}`} aria-hidden="true" />
      <span className="truncate">
        {buyer ? <span className="text-slate">{buyer.split(',')[0]} · </span> : null}
        {label}
      </span>
    </span>
  );
}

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
      const to = document.querySelector(`[data-signal-pill="${proof.signal}"]`)?.getBoundingClientRect();
      if (!from || !to) return;
      const text = proof.content.split(/\s+/).slice(0, 5).join(' ');
      setFlight({ key: proof.id, text: `“${text}…”`, from, to, landed: false });
      window.requestAnimationFrame(() => setFlight((current) => (current ? { ...current, landed: true } : current)));
      window.setTimeout(() => setFlight(null), MOTION.dur.dock + MOTION.dur.morph);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [turns]);
  if (!flight) return null;
  const { from, to, landed } = flight;
  return (
    <span
      key={flight.key}
      aria-hidden="true"
      className="pointer-events-none fixed z-40 max-w-bubble truncate rounded-full bg-profit-soft px-3 py-1 t-small font-semibold text-profit-ink shadow-float transition-all duration-dock ease-out"
      style={{
        left: landed ? to.left : from.left + 16,
        top: landed ? to.top : from.top + 8,
        opacity: landed ? 0.2 : 1,
        transform: landed ? 'scale(0.6)' : 'scale(1)',
        transformOrigin: 'left center'
      }}
    >
      {flight.text}
    </span>
  );
}

/** "Paper", "Paper and Process", "Paper, Process and Pain". */
function listOf(items: string[]): string {
  return items.length <= 1 ? (items[0] ?? '') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`;
}

/** The proof the last drill won, said by the buyer who gave it. It opens drills 2 and 3 and is never graded again. */
function LastMeeting({ quote }: { quote: { content: string; speakerRole: string } }) {
  return (
    <figure className="mb-5 flex flex-col gap-1 border-l-2 border-profit pl-3" aria-label="From the last meeting">
      <figcaption className="flex items-center gap-1 t-chip font-semibold text-profit-ink">
        <Check className="h-3.5 w-3.5" aria-hidden="true" />
        Last meeting · {quote.speakerRole.split(',')[0]}
      </figcaption>
      <blockquote className="t-small text-charcoal">“{quote.content}”</blockquote>
    </figure>
  );
}

/** The person who speaks first is named first (QA round 4, A-426: the intro named the COO, then the Medical Director opened). */
function openerFirst(roles: string[], opener: string | undefined): string[] {
  return opener && roles.includes(opener) ? [opener, ...roles.filter((role) => role !== opener)] : roles;
}

/** "You'll meet the CMO, the CFO and 2 others." Names at most two roles so the line stays short. */
function meetLine(roles: string[]): string {
  if (roles.length === 0) return 'You will meet the buying committee.';
  if (roles.length === 1) return `You will meet the ${roles[0]}.`;
  if (roles.length === 2) return `You will meet the ${roles[0]} and the ${roles[1]}.`;
  const rest = roles.length - 2;
  return `You will meet the ${roles[0]}, the ${roles[1]} and ${rest} other${rest === 1 ? '' : 's'} from the buying committee.`;
}

/**
 * The meeting as one chat thread. Every line appears once, in the same bubble style, with the
 * speaker named once per run of consecutive lines. Evidence and objections carry a small tag
 * instead of a different layout, so nothing on screen competes with the conversation.
 */
function Conversation({
  turns,
  freshFrom,
  reads,
  learnerId,
  replyId,
  anchorCommit,
  reduced,
  onFold
}: {
  turns: Turn[];
  freshFrom: number;
  reads: Record<string, ReadNote>;
  learnerId?: string;
  replyId?: string;
  anchorCommit: boolean;
  reduced: boolean;
  onFold: (turnId: string) => void;
}) {
  return (
    <ol className="flex flex-col" aria-label="Conversation">
      {turns.map((turn, index) => {
        const previous = turns[index - 1];
        const newSpeaker = !previous || previous.speaker !== turn.speaker || previous.speakerRole !== turn.speakerRole;
        // Lines from before the learner's last move fold to one quiet line each, so the moves stay above the fold on a
        // phone (QA round 4, A-412). A tap opens a folded line again.
        const anchor = turn.id === learnerId && anchorCommit ? 'commit' : turn.id === replyId ? 'reply' : undefined;
        const keep = turn.id === learnerId ? 'you' : turn.id === replyId ? 'reply' : undefined;
        return (
          <ChatTurn
            key={turn.id}
            turn={turn}
            showName={newSpeaker}
            spaced={index > 0 && newSpeaker}
            fresh={index > freshFrom && turn.id !== learnerId && !reduced}
            folded={index < freshFrom}
            read={reads[turn.id] ?? null}
            anchor={anchor}
            keep={keep}
            onFold={() => onFold(turn.id)}
          />
        );
      })}
    </ol>
  );
}

function ChatTurn({
  turn,
  showName,
  spaced,
  fresh,
  folded,
  read,
  anchor,
  keep,
  onFold
}: {
  turn: Turn;
  showName: boolean;
  spaced: boolean;
  fresh: boolean;
  folded: boolean;
  read: ReadNote | null;
  anchor?: string;
  keep?: string;
  onFold: () => void;
}) {
  const isLearner = turn.speaker === 'learner';
  const [open, setOpen] = useState(false);
  // A name never renders without the bubble it belongs to. An empty line was the suspect behind a stray "Daniel:" label.
  if (!turn.content.trim()) return null;
  if (folded && !open) {
    const name = isLearner ? 'You' : turn.speakerRole.split(',')[0];
    return (
      <li className={`flex ${isLearner ? 'justify-end' : 'justify-start'} ${spaced ? 'mt-3' : 'mt-1'}`}>
        <button
          type="button"
          onClick={() => {
            setOpen(true);
            onFold();
          }}
          className="max-w-bubble truncate text-left t-small text-slate hover:text-ink"
          aria-label={`${name}, ${turn.content}`}
        >
          <span className="font-semibold">{name}</span> · {turn.content}
        </button>
      </li>
    );
  }
  const tag = turn.objection ? 'Objection' : turn.interrupt ? loadCurriculum().room.interrupt.tag : turn.reveal === 'verbatim' ? 'Verified' : turn.reveal === 'partial' ? 'Opened' : null;
  const bubble = isLearner
    ? 'rounded-bubble rounded-br-xs bg-work-soft'
    : turn.reveal === 'verbatim'
      ? 'rounded-bubble rounded-tl-xs bg-profit-soft'
      : turn.objection
        ? 'rounded-bubble rounded-tl-xs bg-leak-soft'
        : 'rounded-bubble rounded-tl-xs bg-deep';
  return (
    <li className={`flex flex-col gap-1 ${isLearner ? 'items-end' : 'items-start'} ${spaced ? 'mt-5' : 'mt-1.5'} ${fresh && !reducedMotionSafe(anchor) ? 'animate-rise' : ''}`}>
      {showName && <span className="t-small font-semibold text-ink">{isLearner ? 'You' : turn.speakerRole}</span>}
      <p data-turn-id={turn.id} data-anchor={anchor} data-keep={keep} className={`max-w-bubble px-4 py-3 t-body ${bubble}`}>
        {turn.content}
      </p>
      {read && <ReadLine turnId={read.turnId} by={read.by} thought={read.thought} verdict={read.verdict} good={read.good} />}
      {tag && (
        <span className={`flex items-center gap-1 t-chip font-semibold ${turn.objection ? 'text-leak-ink' : turn.reveal === 'verbatim' ? 'text-profit-ink' : 'text-slate'}`}>
          {turn.reveal === 'verbatim' && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
          {turn.interrupt && <Zap className="h-3.5 w-3.5" aria-hidden="true" />}
          {tag}
        </span>
      )}
    </li>
  );
}

/** The commit bubble morphs instead of rising. Every other fresh line still rises. */
function reducedMotionSafe(anchor: string | undefined): boolean {
  return anchor === 'commit';
}

function Debrief({
  grade,
  record,
  before,
  after,
  firstPass,
  drillIndex,
  room,
  title,
  kicker,
  isBoss,
  tier,
  skills,
  trajectoryId,
  signalLabel,
  color,
  onRetake,
  scene,
  onRetry
}: {
  grade: GradeResult;
  record: SessionRecord;
  before: Forecast;
  after: Forecast;
  firstPass: boolean;
  drillIndex: number;
  room: RoomState;
  title: string;
  kicker: string;
  isBoss: boolean;
  tier: Tier;
  skills: Skill[];
  trajectoryId: string;
  signalLabel: (signal: SignalId) => string;
  color: string;
  onRetake: () => void;
  scene: ArcScene | null;
  onRetry?: (beatIds: string[]) => void;
}) {
  const curriculum = loadCurriculum();
  const missedBeats = [...new Set((record.misses ?? []).map((miss) => miss.beatId))];
  const canRetry = Boolean(scene && isBoss && !grade.passed && missedBeats.length > 0 && onRetry && !room.walkedOut);
  const consumption = Object.values(grade.skillEvidence);
  // Misses worth replaying: the last miss on each beat, newest first. Drills repeat a missed beat, so one beat can hold several.
  const misses = [...new Map(room.picks.filter((pick) => pick.kind !== 'elite').map((pick) => [pick.beatId, pick] as const)).values()].reverse();
  const walkoutRole = room.walkedOut ? record.transcript.at(-1)?.speakerRole : undefined;
  // The move that lost the room, so a walkout reads as the learner's own choice, not bad luck.
  const lostOn = room.walkedOut ? room.picks.filter((pick) => pick.kind !== 'elite').at(-1) : undefined;
  // One more turn: a passed room names the next step and goes straight to it.
  const { state: appState } = useAppState();
  const trajectory = appState?.trajectories.find((candidate) => candidate.id === trajectoryId);
  const upNext = grade.passed && appState && trajectory ? nextStep(pathFor(curriculum, appState, trajectory)) : undefined;
  const signalShort = (signal: SignalId) => signalDefinitions(curriculum).find((definition) => definition.id === signal)?.short ?? signalLabel(signal);
  // One sealed line on who is waiting in the next meeting, so a pass pulls toward the next drill (QA round 4, selection 4).
  const next = useMemo(
    () => (grade.passed && !isBoss && trajectory ? whoIsNext(curriculum, { clusterId: trajectory.clusterId, verticalId: trajectory.verticalId, ...(trajectory.seatId ? { seatId: trajectory.seatId } : {}), tier, mode: 'drill', drillIndex }) : null),
    [grade.passed, isBoss, trajectory, curriculum, tier, drillIndex]
  );
  const proofTurn = (id: string | null | undefined) => (id ? record.transcript.find((turn) => turn.id === id && turn.speaker === 'buyer') : undefined);

  return (
    <FocusScreen
      top={<span />}
      footer={
        <div className="flex flex-col gap-2">
          {canRetry ? (
            <button type="button" onClick={() => onRetry?.(missedBeats)} className="btn-lit">
              <Repeat className="h-5 w-5" aria-hidden="true" /> Retry the {missedBeats.length === 1 ? 'missed move' : `${missedBeats.length} missed moves`}
            </button>
          ) : grade.passed ? (
            <>
              {/* One line on what comes next: who is waiting in the next meeting and on what, or the next step (QA round 5). */}
              {next ? (
                <p className="t-small mb-1 text-center text-charcoal">
                  Next meeting · the {next.role.split(',')[0]} {next.joins ? 'joins' : 'is waiting'}
                  {next.signals.length > 0 ? ` on ${listOf(next.signals.map((signal) => signalShort(signal)))}` : ''}.
                </p>
              ) : (
                upNext && <p className="t-small mb-1 text-center">Up next · {upNext.title}</p>
              )}
              {/* A first pass goes to the path for the progress beat; a replay goes straight on. */}
              <Link href={firstPass ? beatHref(`/room/${tier}/drill-${drillIndex + 1}`) : (upNext?.href ?? '/path')} className="btn-lit">
                Continue
              </Link>
            </>
          ) : (
            // A miss is where a new seller quits, so the way back into the room is the one action (QA 2026-11-30, A-071).
            <button type="button" onClick={onRetake} className="btn-lit">
              <Repeat className="h-5 w-5" aria-hidden="true" /> Try again
            </button>
          )}
          {grade.passed || canRetry ? (
            <button type="button" onClick={onRetake} className="btn-quiet w-full">
              {grade.passed ? 'Practice again' : 'Replay the whole capstone'}
            </button>
          ) : (
            <Link href="/path" className="btn-quiet w-full">
              Back to my path
            </Link>
          )}
        </div>
      }
    >
      <div className="flex animate-rise flex-col items-center gap-2 pt-6 text-center">
        <p className="t-label">{kicker} · {title}</p>
        <h1 className="t-display">{grade.passed ? (isBoss ? (scene ? 'Capstone cleared.' : 'Boss defeated.') : 'Drill passed.') : 'Not yet.'}</h1>
        <p className="t-stat animate-pop" style={{ color: grade.passed ? BRAND.profitInk : color }}>
          {grade.score}%
        </p>
        {isBoss && grade.passed && tier < 4 && <p className="t-item text-profit-ink">Pillar 0{tier + 1} unlocked</p>}
        {/* A miss always says why, so 80% "Not yet." never reads as arbitrary (R2/A-209). */}
        {!grade.passed && !room.walkedOut && <p className="t-small text-charcoal">{failReason(grade)}</p>}
      </div>

      <dl className="mt-6 grid grid-cols-3 gap-2">
        {[
          // Each number says something new: where the deal is forecast, the buyer's trust and the signals the buyer proved.
          ['Forecast', after.label],
          ['Trust', trustLabel(room.mood, room.walkedOut)],
          ['Signals', `${grade.verifiedCount}/${grade.targetSignals.length}`]
        ].map(([label, value]) => {
          // The forecast tile lights up only when this session moved the deal up a stage. A "+N" beside an unchanged
          // stage read as noise (QA round 4, A-408), so the stage word stands alone until it really moves.
          const moved = label === 'Forecast' && after.stage > before.stage;
          const note = moved ? `Up from ${before.label}` : label;
          return (
            <div key={label} className={`panel flex flex-col items-center gap-0.5 p-3 ${moved ? 'animate-pop' : ''}`}>
              <dt className={`t-small order-2 ${moved ? 'font-semibold text-profit-ink' : ''}`}>{note}</dt>
              {/* A stage name is a word, not a number, so it sits a step down the ramp to fit the tile. */}
              <dd className={`order-1 ${label === 'Forecast' ? 't-heading flex min-h-10 items-center text-center font-bold' : 't-figure'} ${moved ? 'text-profit-ink' : ''}`}>{value}</dd>
            </div>
          );
        })}
      </dl>

      {walkoutRole && (
        <div className="mt-4 flex flex-col gap-1 rounded-panel bg-leak-soft p-4" role="status">
          <p className="t-body font-semibold text-leak-ink">The {walkoutRole} ended the meeting.</p>
          {lostOn && <p className="t-small text-leak-ink">Lost on “{lostOn.text}”</p>}
        </div>
      )}

      {grade.autoFails.length > 0 && (
        <section className="mt-4 rounded-panel border border-leak bg-leak-soft p-4" aria-label="Red flags">
          <p className="t-label text-leak-ink">Red flags</p>
          <ul className="mt-2 flex flex-col gap-2">
            {grade.autoFails.map((flag) => (
              <li key={flag.id} className="flex items-start gap-2 t-body text-leak-ink">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  <span className="font-bold">{flag.label}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-6 flex flex-col gap-3" aria-label="Evidence">
        <p className="t-label">Buyer proof</p>
        <ul className="card divide-y divide-rule px-4">
          {[
            ...grade.targetSignals.map((signal) => {
              const bars = grade.bindings[signal].bars;
              return {
                key: signal,
                label: signalLabel(signal),
                done: bars === 4,
                proof: proofTurn(grade.bindings[signal].transcript_turn_id),
                next: bars === 3 ? 'Not verified. Blocks a pass.' : (curriculum.skills.find((skill) => skill.signal === signal)?.talk_track.move ?? 'Not probed.')
              };
            }),
            // Only the drill's own signals are graded here; consumption proof shows once won, never as an extra miss (R2/A-227).
            ...consumption.filter((item) => item.level === 'verbatim').map((item) => ({
              key: item.skill,
              label: curriculum.skills.find((candidate) => candidate.id === item.skill)?.label ?? item.skill,
              done: item.level === 'verbatim',
              proof: proofTurn(item.transcript_turn_id),
              next: 'Hinted, not quantified.'
            }))
          ].map((row) => (
            <li key={row.key} className="flex items-start gap-3 py-3">
              <span
                className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full ${row.done ? 'bg-profit text-white' : 'border-2 border-dashed border-rule-strong'}`}
                aria-hidden="true"
              >
                {row.done && <Check className="h-3 w-3" strokeWidth={3.5} />}
              </span>
              <div className="flex flex-col gap-0.5">
                <span className="t-body font-semibold">
                  {row.label}
                  <span className="sr-only">{row.done ? ', verified' : ', not verified'}</span>
                </span>
                {!row.done && <span className="t-small">{row.next}</span>}
                {/* The buyer's words sit under the signal they prove, so the debrief quotes each line once. */}
                {row.done && row.proof && (
                  <span className="mt-0.5 flex flex-col gap-0.5 border-l-3 pl-3" style={{ borderColor: BRAND.profit }}>
                    <span className="t-quote">“{row.proof.content}”</span>
                    <span className="t-small">{row.proof.speakerRole}</span>
                  </span>
                )}
              </div>
            </li>
          ))}
        </ul>
      </section>

      {scene && <Recap room={room} record={record} />}

      {misses.length > 0 && <MovesToSharpen misses={misses} />}

      {/* Signal skills already appear under buyer proof, so list only the other skills this drill built. */}
      <SkillsBuilt skills={skills.filter((skill) => !skill.signal || !grade.targetSignals.includes(skill.signal))} trajectoryId={trajectoryId} />
    </FocusScreen>
  );
}

/** Folded by default: each miss with what the buyer said, what you said and the elite move. */
function MovesToSharpen({ misses }: { misses: Pick[] }) {
  return (
    <details className="group mt-6 rounded-panel border border-hairline">
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-2 px-4 [&::-webkit-details-marker]:hidden">
        <span className="t-item">Moves to sharpen ({misses.length})</span>
        <ChevronDown className="h-4 w-4 text-slate transition group-open:rotate-180" aria-hidden="true" />
      </summary>
      <ul className="flex flex-col divide-y divide-rule border-t border-hairline">
        {misses.map((pick) => (
          <li key={pick.beatId} className="flex flex-col gap-2 px-4 py-3">
            {pick.failure && <p className="t-label text-leak-ink">{loadCurriculum().failureModes[pick.failure]?.label}</p>}
            <p className="t-small italic">“{pick.prompt}”</p>
            <p className="flex items-start gap-2 t-body text-leak-ink">
              <X className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{pick.text}</span>
            </p>
            <p className="flex items-start gap-2 t-body font-semibold text-profit-ink">
              <Check className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{pick.elite}</span>
            </p>
          </li>
        ))}
      </ul>
    </details>
  );
}

function SkillsBuilt({ skills, trajectoryId }: { skills: Skill[]; trajectoryId: string }) {
  const curriculum = loadCurriculum();
  const { state } = useAppState();
  const trajectory = state?.trajectories.find((candidate) => candidate.id === trajectoryId);
  const levels: Record<string, number> = state
    ? Object.fromEntries(skills.map((skill) => [skill.id, skillMastery(curriculum, state, trajectory, skill.id)]))
    : {};

  return (
    <section className="mb-2 mt-6 flex flex-col gap-2" aria-label="Skills built">
      <p className="t-label">Skills you built</p>
      <ul className="flex flex-col divide-y divide-rule rounded-panel border border-hairline">
        {skills.map((skill) => {
          const level = (levels[skill.id] ?? 1) as 1 | 2 | 3 | 4;
          return (
            <li key={skill.id} className="flex items-center gap-3 px-4 py-3">
              <span className="flex-1 t-body font-semibold">{skill.label}</span>
              <MasteryBadge level={level} />
            </li>
          );
        })}
      </ul>
    </section>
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

/** The account story and who is in the room, in two short lines. */
function AccountBrief({ situation, roles }: { situation: string; roles: string[] }) {
  return (
    <section className="mt-6 flex flex-col gap-3 pb-2">
      <p className="flex items-start gap-3 t-body text-charcoal">
        <Building2 className="mt-0.5 h-5 w-5 shrink-0 text-slate" strokeWidth={1.75} aria-hidden="true" />
        {situation}
      </p>
      {roles.length > 0 && (
        <p className="flex items-start gap-3 t-body text-charcoal">
          <Users className="mt-0.5 h-5 w-5 shrink-0 text-slate" strokeWidth={1.75} aria-hidden="true" />
          {meetLine(roles)}
        </p>
      )}
    </section>
  );
}

/** People in this scene who have not spoken in any earlier drill or pillar of the arc. */
function newFaces(scene: ArcScene, tier: number, drillIndex: number): { name: string; role: string }[] {
  const speakers = (beats: ArcScene['beats']) => beats.flatMap((beat) => [beat.speaker, ...beat.options.map((option) => option.reply_by).filter((id): id is string => Boolean(id))]);
  const earlier = new Set(
    scene.arc.pillars.flatMap((pillar) =>
      pillar.tier < tier ? pillar.drills.flatMap((drill) => speakers(drill.beats)) : pillar.tier === tier ? pillar.drills.slice(0, scene.kind === 'drill' ? drillIndex : 3).flatMap((drill) => speakers(drill.beats)) : []
    )
  );
  const ids = [...new Set(speakers(scene.beats))].filter((id) => !earlier.has(id));
  return ids.map((id) => scene.cast[id]).filter((member): member is NonNullable<typeof member> => Boolean(member)).map(({ name, role }) => ({ name, role }));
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
            <span className="t-label text-leak-ink">Curveball</span>
            <span className="t-body text-charcoal">{scene.curveball}</span>
          </p>
        </div>
      )}
      {scene.variant === 'fast' && (
        <div className="flex items-start gap-3 rounded-panel p-4" style={{ background: tint }}>
          <Zap className="mt-0.5 h-5 w-5 shrink-0" style={{ color }} aria-hidden="true" />
          <p className="flex flex-1 flex-col gap-1">
            <span className="t-item">Fast track: {scene.beats.length} moves</span>
            <span className="t-small">You landed every drill move first time, so you only play the core moves.</span>
            {onFullCapstone && (
              <button type="button" onClick={onFullCapstone} className="mt-1 self-start t-body font-semibold text-ink underline">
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
            <span className="t-item">Only the {scene.beats.length === 1 ? 'move' : `${scene.beats.length} moves`} you missed</span>
            <span className="t-small">Land {scene.beats.length === 1 ? 'it' : 'them'} first time to clear the capstone.</span>
          </p>
        </div>
      )}
    </section>
  );
}

/** The recap card: the one habit to fix, and what comes back in daily reps. The buyer's words sit under buyer proof. */
function Recap({ room, record }: { room: RoomState; record: SessionRecord }) {
  const curriculum = loadCurriculum();
  const counts = new Map<string, number>();
  for (const pick of room.picks) if (pick.failure) counts.set(pick.failure, (counts.get(pick.failure) ?? 0) + 1);
  const top = [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
  const habit = top ? curriculum.failureModes[top] : undefined;
  const queued = record.misses?.length ?? 0;
  // A clean run has nothing to fix, so the card does not appear.
  if (!habit && queued === 0) return null;
  return (
    <section className="card mt-6 flex flex-col gap-3 p-5" aria-label="Recap">
      {habit && (
        <div className="flex flex-col gap-1">
          <p className="t-label">Fix</p>
          <p className="t-body font-semibold text-ink">{habit.label}</p>
          <p className="t-small">{habit.lesson}</p>
        </div>
      )}
      {queued > 0 && (
        <p className="flex items-center gap-2 t-small font-semibold text-value-ink">
          <Repeat className="h-4 w-4 shrink-0" aria-hidden="true" />
          {queued === 1 ? '1 move' : `${queued} moves`} back in reps
        </p>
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
