'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Building2, Check, ChevronDown, Crown, MessageSquareWarning, Repeat, ShieldAlert, Sparkles, Target, Users, X, Zap } from 'lucide-react';
import { Glyph, IconTile, SignalIcon } from './glyph';
import { BRAND, PILLAR_TINT } from '@/lib/brand';
import { loadCurriculum, scenarioFor, signalDefinitions } from '@/lib/curriculum/load';
import { SIGNAL_IDS, type SignalId, type Skill, type Tier } from '@/lib/curriculum/schema';
import { chooseMove, currentBeat, roomDone, roomProgress, setUpRoom, trustLabel, type ArcScene, type Beat, type Outcome, type Pick, type RoomState } from '@/lib/deal-room';
import { dayKey, recordActivity } from '@/lib/engagement';
import { queueMisses } from '@/lib/sharpen';
import { briefingSignals, drillSignal, loadFieldSignals } from '@/lib/field-signals';
import { gradeSession, type GradeResult } from '@/lib/grader';
import { FieldSignalCard } from './field-signal';
import { drillGlyph } from '@/lib/path';
import type { Turn } from '@/lib/simulator';
import { pathDrillSkillIds, pathTierSkillIds, proofCount, skillMastery } from '@/lib/skills';
import { recordSession, type SessionMiss, type SessionRecord, type Trajectory } from '@/lib/store';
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
  const scenario = scenarioFor(curriculum, cluster.id, vertical.id);
  const rubric = curriculum.rubrics[tier];
  const signals = signalDefinitions(curriculum);
  const isBoss = mode === 'boss';
  const color = rubric.text_color;
  const tint = PILLAR_TINT[tier];

  const setup = useMemo(
    () => setUpRoom(curriculum, { clusterId: cluster.id, verticalId: vertical.id, tier, mode, drillIndex, beatIds, fastTrack }),
    // beatIds is a fresh array per retry, so the memo keys on its contents.
    [curriculum, cluster.id, vertical.id, tier, mode, drillIndex, fastTrack, beatIds?.join(',')]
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
    const registry = loadFieldSignals().signals;
    const shown = briefingSignals(registry, cluster.id, vertical.id).map((signal) => signal.id);
    return drillSignal(registry, { clusterId: cluster.id, verticalId: vertical.id, skills: skillIds, exclude: shown });
  }, [isBoss, cluster.id, vertical.id, skillIds]);
  const skills = skillIds.map((id) => curriculum.skills.find((skill) => skill.id === id)).filter((skill): skill is Skill => Boolean(skill));
  const signalSkill = (signal: SignalId) => curriculum.skills.find((skill) => skill.signal === signal);
  const signalLabel = (signal: SignalId) => signals.find((definition) => definition.id === signal)?.label ?? signal;

  const [phase, setPhase] = useState<Phase>('brief');
  const [room, setRoom] = useState<RoomState>(setup.state);
  const [picked, setPicked] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<Outcome | null>(null);
  const [debrief, setDebrief] = useState<{ grade: GradeResult; record: SessionRecord; points: number; room: RoomState } | null>(null);
  const movesRef = useRef<HTMLDivElement>(null);

  const sim = room.sim;
  const beat = currentBeat(rc, room);
  const done = roomDone(room);
  const progress = roomProgress(room);
  const drill = rubric.drills[drillIndex];
  const title = scene ? scene.title : isBoss ? rubric.boss_fight.title.replace(/^Boss fight · /, '') : (drill?.title ?? '');
  const bossLabel = scene ? (scene.variant === 'retry' ? 'Capstone retry' : scene.variant === 'fast' ? 'Capstone fast track' : 'Capstone') : 'Boss fight';
  const kicker = `Pillar ${rubric.pillar} · ${isBoss ? bossLabel : `Drill ${drillIndex + 1} of 3`}`;

  // Turns before this index were on screen before the learner's last move; later ones arrive with a rise.
  const lastLearnerIndex = sim.turns.map((turn) => turn.speaker).lastIndexOf('learner');

  useEffect(() => {
    if (phase !== 'room') return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: reduce ? 'auto' : 'smooth' });
  }, [phase, sim.turns.length, feedback]);

  const check = () => {
    if (picked === null || !beat || feedback) return;
    const { state, outcome } = chooseMove(rc, room, picked);
    setRoom(state);
    setPicked(null);
    // Boss fights run without coaching. Drills show the verdict and why before the next beat.
    if (!isBoss) setFeedback(outcome);
  };

  const finish = () => {
    const result = gradeSession(rubric, room.sim);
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
      ...(scene ? { misses: sessionMisses(room.picks), variant: scene.variant } : {})
    };
    const points = proofCount(record);
    const today = dayKey();
    update((current) => {
      const recorded = recordActivity(recordSession(current, trajectory.id, record), { reps: 1, proofs: points });
      return record.misses ? queueMisses(recorded, trajectory.id, record.misses, today) : recorded;
    });
    setDebrief({ grade: result, record, points, room });
    setPhase('debrief');
    window.scrollTo({ top: 0 });
  };

  // 1, 2, 3 pick a move. Enter checks, continues, or opens the debrief.
  useEffect(() => {
    if (phase !== 'room') return;
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return;
      const number = Number(event.key);
      if (!feedback && beat && Number.isInteger(number) && number >= 1 && number <= beat.moves.length) {
        event.preventDefault();
        setPicked(number - 1);
      } else if (event.key === 'Enter' && !(target instanceof HTMLButtonElement) && !(target instanceof HTMLAnchorElement)) {
        event.preventDefault();
        if (feedback) setFeedback(null);
        else if (done) finish();
        else check();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (phase === 'brief') {
    return (
      <FocusScreen
        top={
          <div className="flex h-11 items-center">
            <Link href="/path" aria-label="Close" className="-ml-2.5 grid h-11 w-11 place-items-center rounded-full text-slate hover:bg-deep">
              <X className="h-6 w-6" aria-hidden="true" />
            </Link>
          </div>
        }
        footer={
          <>
            <p className="t-small mb-3 text-center">
              {scene
                ? isBoss
                  ? 'No coaching. Land the core moves first time, with zero red flags.'
                  : 'Tap your move. A missed move comes back until you land it.'
                : `Pass at ${isBoss ? rubric.boss_pass_min : rubric.core_gate_pass_min}%. ${isBoss ? 'No coaching, zero red flags.' : 'Tap your move. A signal only counts when the buyer says it.'}`}
            </p>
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
          {/* Same intro as every flow screen: icon, kicker, title, lede. */}
          <p className="t-label mt-1" style={{ color }}>
            {kicker}
          </p>
          <h1 className="t-title">{title}</h1>
          <p className="t-lede">{scene ? scene.setting : isBoss ? rubric.boss_fight.learner_brief : drill?.prompt}</p>
        </div>

        {scene && <ArcBrief scene={scene} color={color} tint={tint} onFullCapstone={onFullCapstone} />}

        {sim.targetSignals.length > 0 && <section className="card mt-6 flex flex-col gap-4 p-5" aria-label="Your mission">
          <p className="t-label" style={{ color }}>
            Your mission: get the buyer to say
          </p>
          <ul className="flex flex-col gap-4">
            {sim.targetSignals.map((signal) => (
              <li key={signal} className="flex items-start gap-3">
                <IconTile tint={tint} color={color} size="sm">
                  <SignalIcon signal={signal} className="h-[18px] w-[18px]" />
                </IconTile>
                <span className="flex flex-1 flex-col gap-0.5">
                  <span className="t-item">{signalLabel(signal)}</span>
                  <span className="t-small">{signalSkill(signal)?.talk_track.proof}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>}

        {scene ? (
          // Authored scenes: the setting already tells the story, so the brief adds only who is in the room and the pillar idea.
          <div className="mt-6 flex flex-col gap-5 pb-2">
            <PeopleGrid people={castPeople(scene)} color={color} tint={tint} label={`In the room at ${scene.arc.account.name}`} />
            {scene.kind === 'drill' && (
              <p className="flex items-start gap-2 t-body leading-snug text-charcoal">
                <Sparkles className="mt-0.5 h-4 w-4 shrink-0" style={{ color }} aria-hidden="true" />
                <span>
                  <span className="font-semibold" style={{ color }}>
                    Pillar idea:
                  </span>{' '}
                  {scene.pillar.concept.title}
                </span>
              </p>
            )}
          </div>
        ) : (
          <section className="mt-5 flex flex-col gap-4 pb-2">
            <div className="flex items-start gap-3">
              <IconTile tint="#f4f5f7" color="#5e6672" size="sm">
                <Building2 className="h-[18px] w-[18px]" strokeWidth={1.75} />
              </IconTile>
              <p className="t-body flex-1 text-charcoal">{scenario.situation}</p>
            </div>
            <div className="flex items-start gap-3">
              <IconTile tint="#f4f5f7" color="#5e6672" size="sm">
                <Users className="h-[18px] w-[18px]" strokeWidth={1.75} />
              </IconTile>
              <p className="t-body flex-1 text-charcoal">{meetLine(payload.personas.map((persona) => persona.role))}</p>
            </div>
          </section>
        )}

        {fieldSignal && (
          <section className="mt-2 flex flex-col gap-2 pb-2" aria-label="Field signal">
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
        points={debrief.points}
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

  const footer = feedback ? (
    <FeedbackDrawer outcome={feedback} onContinue={() => setFeedback(null)} />
  ) : done ? (
    <button type="button" onClick={finish} className="btn-lit">
      {room.walkedOut ? 'See what went wrong' : 'See your debrief'}
    </button>
  ) : (
    <button type="button" onClick={check} disabled={picked === null} className="btn-lit">
      Check
    </button>
  );

  return (
    <FocusScreen
      top={
        <div className="flex h-11 items-center gap-3">
          <Link href="/path" aria-label="Leave the room" className="-ml-2.5 grid h-11 w-11 place-items-center rounded-full text-slate hover:bg-deep">
            <X className="h-6 w-6" aria-hidden="true" />
          </Link>
          <ProgressBar value={progress.value} max={progress.max} label="Meeting progress" />
          <SignalTracker turns={sim.turns} bindings={sim.bindings} signals={isBoss ? [...SIGNAL_IDS] : sim.targetSignals} label={isBoss ? 'MEDDPICC' : 'Signals'} signalLabel={signalLabel} />
        </div>
      }
      footer={footer}
    >
      <div className="flex flex-1 flex-col py-6">
        <Conversation turns={sim.turns} freshFrom={lastLearnerIndex} />

        {beat && !feedback && (
          <div ref={movesRef} key={`${beat.id}-${room.attempts}`} className="mt-6 flex animate-rise flex-col gap-2.5 border-t border-rule pt-5" role="group" aria-label="Your move">
            <MoveHeading beat={beat} isBoss={isBoss} retry={room.attempts > 0} color={color} tint={tint} signalLabel={signalLabel} skillLabel={(id) => curriculum.skills.find((skill) => skill.id === id)?.label ?? ''} />
            {beat.moves.map((move, index) => (
              <button key={move.text} type="button" className="choice" aria-pressed={picked === index} onClick={() => setPicked(index)}>
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border-2 border-rule-strong t-small font-bold text-slate" aria-hidden="true">
                  {index + 1}
                </span>
                <span className="t-body">{move.text}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </FocusScreen>
  );
}

/** "Your move" above the options, with the coaching goal beside it while the scaffold is on. */
function MoveHeading({
  beat,
  isBoss,
  retry,
  color,
  tint,
  signalLabel,
  skillLabel
}: {
  beat: Beat;
  isBoss: boolean;
  retry: boolean;
  color: string;
  tint: string;
  signalLabel: (signal: SignalId) => string;
  skillLabel: (id: string) => string;
}) {
  const scaffold = !isBoss && !(beat.speaker && !beat.goal);
  const goal = !scaffold
    ? null
    : (beat.goal ??
      (beat.kind === 'objection'
        ? 'Handle the objection'
        : beat.signal
          ? `${beat.kind === 'pin' ? 'Pin down' : 'Open'}: ${signalLabel(beat.signal)}`
          : beat.kind === 'pin'
            ? `Pin down: ${skillLabel(beat.skillId ?? '')}`
            : skillLabel(beat.skillId ?? '')));
  return (
    <div className="mb-1 flex flex-col gap-1.5">
      <p className="t-label">
        Your move{retry && !isBoss ? ' · Try another line' : ''}
      </p>
      {goal && (
        <p className="flex items-center gap-2 t-body font-bold" style={{ color }}>
          <span className="grid h-6 w-6 place-items-center rounded-md" style={{ background: tint, color }} aria-hidden="true">
            {beat.kind === 'objection' ? (
              <MessageSquareWarning className="h-3.5 w-3.5" />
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

/**
 * The Duolingo reveal, kept lean. A pass shows one verdict, one line on why, and Continue: the
 * buyer's proof is already marked verified in the conversation above. A miss names the mistake
 * in one line and folds the elite move away for the learner who wants it.
 */
function FeedbackDrawer({ outcome, onContinue }: { outcome: Outcome; onContinue: () => void }) {
  const good = outcome.kind === 'elite';
  const headline = !good && outcome.failure ? outcome.failure.label : outcome.verdict;
  const line = good ? outcome.why : (outcome.failure?.lesson ?? outcome.why);
  return (
    <div className={`-mx-5 max-h-[70dvh] animate-rise overflow-y-auto rounded-t-card px-5 pb-2 pt-5 ${good ? 'bg-profit-soft' : 'bg-leak-soft'}`} role="status">
      <div className="mb-2 flex items-center gap-3">
        <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-white ${good ? 'bg-profit-ink' : 'bg-leak-ink'}`}>
          {good ? <Check className="h-5 w-5" aria-hidden="true" /> : <X className="h-5 w-5" aria-hidden="true" />}
        </span>
        <p className={`t-item ${good ? 'text-profit-ink' : 'text-leak-ink'}`}>{headline}</p>
      </div>
      {line && <p className="t-small mb-4 text-charcoal">{line}</p>}
      {!good && (
        <div className="mb-4 rounded-panel bg-paper/70">
          <Disclosure label="See the elite move">
            <span className="flex flex-col gap-1.5">
              <span>“{outcome.elite}”</span>
              {outcome.failure && <span className="t-small">{outcome.why}</span>}
            </span>
          </Disclosure>
        </div>
      )}
      <button type="button" onClick={onContinue} className={good ? 'btn-profit' : 'btn-leak'} autoFocus>
        {good ? 'Continue' : 'Try again'}
      </button>
    </div>
  );
}

function Disclosure({ label, children }: { label: string; children: ReactNode }) {
  return (
    <details className="group px-4">
      <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-2 t-body font-semibold [&::-webkit-details-marker]:hidden">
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
  signalLabel
}: {
  turns: Turn[];
  bindings: RoomState['sim']['bindings'];
  signals: SignalId[];
  label: string;
  signalLabel: (signal: SignalId) => string;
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
    <div ref={ref} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="flex min-h-[44px] items-center gap-1.5 rounded-full border border-rule-strong px-3 t-small font-bold tabular-nums text-ink hover:bg-deep"
      >
        <span className={verified === signals.length ? 'text-profit-ink' : ''}>
          {label} {verified}/{signals.length}
        </span>
        <ChevronDown className={`h-4 w-4 text-slate transition ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      {open && (
        <div className="absolute right-0 top-12 z-30 w-[min(340px,calc(100vw-40px))] animate-rise rounded-panel border border-hairline bg-paper p-2 shadow-float">
          <ul className="flex flex-col">
            {signals.map((signal) => {
              const binding = bindings[signal];
              const quote = binding.bars >= 3 ? turns.find((turn) => turn.signal === signal && turn.reveal === (binding.bars === 4 ? 'verbatim' : 'partial'))?.content : undefined;
              return (
                <li key={signal} className="flex flex-col gap-1 rounded-xl px-3 py-2.5">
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
function Conversation({ turns, freshFrom }: { turns: Turn[]; freshFrom: number }) {
  return (
    <ol className="flex flex-col" aria-label="Conversation" aria-live="polite">
      {turns.map((turn, index) => {
        const previous = turns[index - 1];
        const newSpeaker = !previous || previous.speaker !== turn.speaker || previous.speakerRole !== turn.speakerRole;
        return <ChatTurn key={turn.id} turn={turn} showName={newSpeaker} spaced={index > 0 && newSpeaker} fresh={index > freshFrom} />;
      })}
    </ol>
  );
}

function ChatTurn({ turn, showName, spaced, fresh }: { turn: Turn; showName: boolean; spaced: boolean; fresh: boolean }) {
  const isLearner = turn.speaker === 'learner';
  const tag = turn.objection ? 'Objection' : turn.reveal === 'verbatim' ? 'Verified' : turn.reveal === 'partial' ? 'Partial answer' : null;
  const bubble = isLearner
    ? 'rounded-[20px_20px_4px_20px] bg-work-soft'
    : turn.reveal === 'verbatim'
      ? 'rounded-[4px_20px_20px_20px] bg-profit-soft'
      : turn.objection
        ? 'rounded-[4px_20px_20px_20px] bg-leak-soft'
        : 'rounded-[4px_20px_20px_20px] bg-deep';
  return (
    <li className={`flex flex-col gap-1 ${isLearner ? 'items-end' : 'items-start'} ${spaced ? 'mt-5' : 'mt-1.5'} ${fresh ? 'animate-rise' : ''}`}>
      {showName && <span className="t-small font-semibold text-ink">{isLearner ? 'You' : turn.speakerRole}</span>}
      <p className={`max-w-[85%] px-4 py-2.5 t-body leading-[1.45] ${bubble}`}>{turn.content}</p>
      {tag && (
        <span className={`flex items-center gap-1 t-chip font-semibold ${turn.objection ? 'text-leak-ink' : turn.reveal === 'verbatim' ? 'text-profit-ink' : 'text-slate'}`}>
          {turn.reveal === 'verbatim' && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
          {tag}
        </span>
      )}
    </li>
  );
}

function Debrief({
  grade,
  record,
  points,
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
  points: number;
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
          ) : (
            <Link href="/path" className="btn-lit">
              {grade.passed ? 'Continue' : 'Back to my path'}
            </Link>
          )}
          <button type="button" onClick={onRetake} className="btn-quiet w-full">
            {grade.passed ? 'Practice again' : canRetry ? 'Replay the whole capstone' : 'Try again'}
          </button>
        </div>
      }
    >
      <div className="flex animate-rise flex-col items-center gap-2 pt-6 text-center">
        <p className="t-label">{kicker} · {title}</p>
        <h1 className="t-display">{grade.passed ? (isBoss ? (scene ? 'Capstone cleared.' : 'Boss defeated.') : 'Drill passed.') : 'Not yet.'}</h1>
        <p className="t-stat animate-pop" style={{ color: grade.passed ? BRAND.profitInk : color }}>
          {grade.score}%
        </p>
        <p className="t-small">
          {scene
            ? `${room.sim.authored?.clean ?? 0} of ${room.sim.authored?.beats ?? 0} moves right first time · ${grade.verifiedCount} of ${grade.targetSignals.length} signals proven by the buyer`
            : `Gate ${grade.gate}% · ${grade.verifiedCount} of ${grade.targetSignals.length} signals proven by the buyer`}
        </p>
        {isBoss && grade.passed && tier < 4 && <p className="t-item text-profit-ink">Pillar 0{tier + 1} is now unlocked.</p>}
      </div>

      <dl className="mt-6 grid grid-cols-3 gap-2">
        {[
          ['Proof points', `+${points * 10}`],
          ['Buyer trust', trustLabel(room.mood, room.walkedOut)],
          ['Red flags', String(grade.autoFails.length)]
        ].map(([label, value]) => (
          <div key={label} className="panel flex flex-col items-center gap-0.5 p-3">
            <dt className="t-small order-2">{label}</dt>
            <dd className="order-1 t-figure">{value}</dd>
          </div>
        ))}
      </dl>

      {walkoutRole && (
        <p className="mt-4 rounded-panel bg-leak-soft p-4 t-body font-semibold text-leak-ink" role="status">
          The {walkoutRole} ended the meeting. Too many moves cost trust.
        </p>
      )}

      {grade.autoFails.length > 0 && (
        <section className="mt-4 rounded-panel border border-leak bg-leak-soft p-4" aria-label="Red flags">
          <p className="t-label text-leak-ink">Red flags</p>
          <ul className="mt-2 flex flex-col gap-2">
            {grade.autoFails.map((flag) => (
              <li key={flag.id} className="flex items-start gap-2 t-body text-leak-ink">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  <span className="font-bold">{flag.label}.</span> <span className="text-charcoal">{flag.description}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-6 flex flex-col gap-2.5" aria-label="Evidence">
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
                next: bars === 3 ? 'Acknowledged without a number, name or date. Ask a sharper follow-up.' : (curriculum.skills.find((skill) => skill.signal === signal)?.talk_track.move ?? 'Not probed yet.')
              };
            }),
            ...consumption.map((item) => ({
              key: item.skill,
              label: curriculum.skills.find((candidate) => candidate.id === item.skill)?.label ?? item.skill,
              done: item.level === 'verbatim',
              proof: proofTurn(item.transcript_turn_id),
              next: 'The buyer hinted at it. Ask for the numbers.'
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
                  <span className="mt-0.5 flex flex-col gap-0.5 border-l-[3px] pl-3" style={{ borderColor: BRAND.profit }}>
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
      <summary className="flex min-h-[52px] cursor-pointer list-none items-center justify-between gap-2 px-4 [&::-webkit-details-marker]:hidden">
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

/** The missed beats of a session, once each, with the failure mode of the last wrong pick. */
function sessionMisses(picks: Pick[]): SessionMiss[] {
  const misses = new Map<string, SessionMiss>();
  for (const pick of picks) {
    if (pick.kind === 'elite' || !pick.skillId) continue;
    misses.set(pick.beatId, { beatId: pick.beatId, skillId: pick.skillId, ...(pick.failure ? { failure: pick.failure } : {}) });
  }
  return [...misses.values()];
}

/** Everyone who speaks in this scene, in the order they first speak. */
function castPeople(scene: ArcScene): { name: string; role: string }[] {
  const ids = [...new Set(scene.beats.flatMap((beat) => [beat.speaker, ...beat.options.map((option) => option.reply_by).filter((id): id is string => Boolean(id))]))];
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
  return (
    <section className="card mt-6 flex flex-col gap-4 p-5" aria-label="Recap">
      <div className="flex flex-col gap-1">
        <p className="t-label">The habit to fix</p>
        <p className="t-body text-charcoal">{habit ? `${habit.label}. ${habit.lesson}` : 'Nothing this time. Every move landed first time.'}</p>
      </div>
      {queued > 0 && (
        <p className="flex items-center gap-2 rounded-panel bg-value-soft px-3 py-2.5 t-body font-semibold text-value-ink">
          <Repeat className="h-4 w-4 shrink-0" aria-hidden="true" />
          {queued === 1 ? 'This move comes back' : `These ${queued} moves come back`} in tomorrow&apos;s reps, then again a few days later.
        </p>
      )}
    </section>
  );
}
