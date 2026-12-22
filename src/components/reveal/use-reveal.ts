'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { loadCurriculum } from '@/lib/curriculum/load';
import type { Outcome, RoomState } from '@/lib/deal-room';
import {
  beatForElapsed,
  countWords,
  lineOnStage,
  nextRevealChange,
  noteReveal,
  planReveal,
  skipLandsOn,
  revealAnnouncement,
  visibleTurnIds,
  type RevealBeat,
  type RevealPlan
} from '@/lib/reveal';
import type { Turn } from '@/lib/simulator';
import { MOTION } from '@/lib/tokens';
import { track } from '@/lib/telemetry';
import { play } from '../sound';

export interface ReadNote {
  turnId: string;
  by: string;
  thought: string;
  verdict: string;
  good: boolean;
}

export interface CatchNote {
  good: boolean;
  risk: string;
  why?: string;
}

interface Run {
  id: number;
  plan: RevealPlan;
  prev: RoomState;
  outcome: Outcome | null;
  goal: string | null;
  catch: CatchNote | null;
  moves: number;
  startedAt: number;
  skipAt: number;
  skipped: boolean;
  /** Stays set after Continue, so a skip still counts toward brisk. */
  hadSkip: boolean;
  resumed: boolean;
}

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const apply = () => setReduced(media.matches);
    apply();
    media.addEventListener('change', apply);
    return () => media.removeEventListener('change', apply);
  }, []);
  return reduced;
}

/**
 * Plays a reveal plan from timestamps. Skip, a hidden tab, or three skips in a row
 * (brisk, from then on) all land in here. The engine state is already saved.
 */
export function useReveal(opts: { coached: boolean; soundOn: boolean; reduced: boolean; brisk: boolean; onBrisk: () => void }) {
  const { coached, soundOn, reduced, brisk, onBrisk } = opts;
  const [run, setRun] = useState<Run | null>(null);
  const [beat, setBeat] = useState<RevealBeat>('ready');
  const [live, setLive] = useState(true);
  const [showSetup, setShowSetup] = useState(false);
  const [showOptions, setShowOptions] = useState(true);
  const [spotlightId, setSpotlightId] = useState<string | null>(null);
  const [reads, setReads] = useState<Record<string, ReadNote>>({});
  const [announcement, setAnnouncement] = useState('');
  const pace = useRef({ streak: 0, brisk });
  // The pace is remembered from the last meeting; the saved state can land a tick after the room mounts.
  useEffect(() => {
    if (brisk) pace.current = { ...pace.current, brisk: true };
  }, [brisk]);
  const tellBrisk = useRef(onBrisk);
  tellBrisk.current = onBrisk;
  const readyAt = useRef(0);
  const sounded = useRef('');
  const settled = useRef('');
  const ids = useRef(0);

  useEffect(() => {
    if (!run) return;
    let timer = 0;
    const tick = () => {
      const elapsed = run.skipped ? run.plan.plannedMs : performance.now() - run.startedAt;
      const next = beatForElapsed(run.plan, elapsed, { skipped: run.skipped, resumed: run.resumed });
      const unlockAt = run.skipped ? run.skipAt + MOTION.beat.skipGuard : run.startedAt + run.plan.plannedMs;
      setBeat((current) => (current === next ? current : next));
      const spoken = lineOnStage(run.plan.spots, elapsed);
      setSpotlightId((current) => (current === spoken ? current : spoken));
      setShowSetup((current) => {
        const on = run.plan.setupAt !== null && elapsed >= run.plan.setupAt;
        return current === on ? current : on;
      });
      setShowOptions((current) => {
        const on = next === 'ready' || (next === 'next' && elapsed >= run.plan.optionsAt);
        return current === on ? current : on;
      });
      const unlocked = next === 'ready' && performance.now() >= unlockAt;
      setLive((current) => (current === unlocked ? current : unlocked));
      const holding = next !== 'ready' && !(next === 'sheet' && !run.resumed);
      const waiting = holding || (next === 'ready' && performance.now() < unlockAt);
      if (!waiting) return;
      // Sleep until the next beat, line or unlock: the plan already says when each lands.
      const change = run.skipped ? null : nextRevealChange(run.plan, elapsed);
      const wait = change === null ? unlockAt - performance.now() : change - elapsed;
      timer = window.setTimeout(tick, Math.max(1, Math.ceil(wait)));
    };
    timer = window.setTimeout(tick, 0);
    return () => window.clearTimeout(timer);
  }, [run]);

  useEffect(() => {
    if (!run) return;
    const soundAt = run.plan.order.indexOf(run.plan.soundAt);
    const here = run.plan.order.indexOf(beat);
    // A skip jumps to the end, so the tick still plays once when we land past its beat.
    if (soundAt < 0 || here < soundAt) return;
    const key = `${run.id}:sound`;
    if (sounded.current === key) return;
    sounded.current = key;
    const kind = run.catch ? (run.catch.good ? 'elite' : 'weak') : run.outcome?.kind;
    if (kind) play(kind === 'elite' ? 'tick' : 'miss', soundOn);
  }, [beat, run, soundOn]);

  useEffect(() => {
    if (!run) return;
    const reply = run.plan.added.replies[0];
    const heard = run.outcome?.heard;
    const evidence = run.outcome?.evidence;
    const posture = run.outcome ? loadCurriculum().room.posture[run.outcome.posture] : undefined;
    const line = (name: RevealBeat) => {
      if (run.catch && name === 'read') return run.catch.good ? 'Caught it.' : `Missed the risk. ${run.catch.why ?? ''}`.trim();
      return revealAnnouncement({
        beat: name,
        role: reply?.speakerRole ?? heard?.by,
        reply: reply?.content,
        thought: heard?.thought,
        verdict: run.plan.verdict,
        posture,
        signal: evidence ? `${evidence.label} ${evidence.level === 'verbatim' ? 'verified' : 'opened'}` : null,
        goal: run.goal,
        options: name === 'ready' ? run.moves : 0
      });
    };
    // A skip lands on the last beat, so the reader hears the beats it jumped, in order, as one note.
    const landing = run.skipped ? skipLandsOn(run.plan.order, run.resumed) : beat;
    const through = run.plan.order.indexOf(landing);
    const names = run.skipped ? run.plan.order.slice(0, through < 0 ? run.plan.order.length : through + 1) : [beat];
    const text = names.map((name) => line(name)).filter((part): part is string => Boolean(part)).join(' ');
    if (text) setAnnouncement(text);
  }, [beat, run]);

  useEffect(() => {
    if (!run || run.plan.miss) return;
    const readAt = run.plan.order.indexOf('read');
    const here = run.plan.order.indexOf(beat);
    if (readAt < 0 || here < readAt) return;
    const turn = run.plan.added.replies[0];
    if (!turn || run.catch) return;
    const heard = run.outcome?.heard;
    const note: ReadNote = {
      turnId: turn.id,
      by: heard?.by ?? turn.speakerRole,
      thought: heard?.thought ?? '',
      verdict: run.plan.verdict ?? 'Heard.',
      good: true
    };
    setReads((current) => (current[turn.id] ? current : { ...current, [turn.id]: note }));
  }, [beat, run]);

  useEffect(() => {
    if (!run) return;
    if (beat !== 'ready' && beat !== 'sheet') return;
    const key = `${run.id}:${beat}:${run.skipped}`;
    if (settled.current === key) return;
    settled.current = key;
    if (beat === 'ready') {
      readyAt.current = performance.now();
      if (!run.hadSkip) pace.current = noteReveal(pace.current, false);
      track('reveal_completed', { ms: Math.round(performance.now() - run.startedAt), skipped: run.hadSkip });
    } else if (!run.hadSkip) pace.current = noteReveal(pace.current, false);
  }, [beat, run]);

  useEffect(() => {
    const onHide = () => {
      if (document.hidden) skip();
    };
    document.addEventListener('visibilitychange', onHide);
    return () => document.removeEventListener('visibilitychange', onHide);
    // skip is stable.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const begin = useCallback((plan: RevealPlan, prev: RoomState, outcome: Outcome | null, goal: string | null, catchNote: CatchNote | null, moves: number) => {
    const id = ++ids.current;
    const startedAt = performance.now();
    track('reveal_started', {
      beatId: plan.added.learner?.id ?? 'catch',
      outcomeKind: outcome?.kind ?? 'catch',
      replyWords: plan.replyWords,
      plannedMs: plan.plannedMs
    });
    track('move_committed', { msFromReady: readyAt.current ? Math.round(startedAt - readyAt.current) : 0, kind: outcome?.kind ?? 'catch' });
    setLive(false);
    setShowSetup(false);
    setShowOptions(false);
    setBeat('commit');
    setSpotlightId(plan.spots[0]?.id ?? null);
    setRun({ id, plan, prev, outcome, goal, catch: catchNote, moves, startedAt, skipAt: 0, skipped: false, hadSkip: false, resumed: false });
  }, []);

  const start = useCallback(
    (args: { prev: RoomState; next: RoomState; outcome: Outcome; goal: string | null; moves: number; hold?: boolean }) => {
      const plan = planReveal({ ...args, coached, reduced, brisk: pace.current.brisk });
      begin(plan, args.prev, args.outcome, args.goal, null, args.moves);
    },
    [begin, coached, reduced]
  );

  const startCatch = useCallback(
    (args: { prev: RoomState; goal: string | null; note: CatchNote; moves: number }) => {
      const catchWords = countWords(`${args.note.good ? 'Caught it.' : `Missed the risk. It was ${args.note.risk}`} ${args.note.why ?? ''}`);
      const plan = planReveal({ prev: args.prev, next: args.prev, outcome: null, goal: args.goal, coached, reduced, brisk: pace.current.brisk, catch: true, catchWords });
      begin(plan, args.prev, null, args.goal, args.note, args.moves);
    },
    [begin, coached, reduced]
  );

  const skip = useCallback(() => {
    setRun((current) => {
      if (!current || current.skipped) return current;
      const at = beatForElapsed(current.plan, performance.now() - current.startedAt, { resumed: current.resumed });
      if (at === 'ready' || at === 'sheet') return current;
      const was = pace.current.brisk;
      pace.current = noteReveal(pace.current, true);
      if (!was && pace.current.brisk) queueMicrotask(() => tellBrisk.current());
      track('reveal_skipped', { atBeat: at, msSinceCommit: Math.round(performance.now() - current.startedAt), brisk: pace.current.brisk });
      return { ...current, skipped: true, hadSkip: true, skipAt: performance.now() };
    });
  }, []);

  const continueSheet = useCallback(() => {
    setBeat('next');
    setRun((current) => {
      if (!current || current.plan.pauseAt !== 'sheet') return current;
      const atNext = current.plan.at.next ?? current.plan.plannedMs;
      return { ...current, resumed: true, skipped: false, hadSkip: current.hadSkip || current.skipped, startedAt: performance.now() - atNext };
    });
  }, []);

  const metaHeld = Boolean(run && (beat === 'commit' || beat === 'thinking' || beat === 'reply' || beat === 'read'));

  return {
    beat,
    live: run ? live : true,
    busy: Boolean(run && beat !== 'ready' && beat !== 'sheet'),
    brisk: pace.current.brisk,
    sheet: Boolean(run && beat === 'sheet' && run.outcome && !run.resumed),
    outcome: run?.outcome ?? null,
    prev: run?.prev ?? null,
    metaHeld,
    spotlightId,
    showOptions: run ? showOptions || beat === 'ready' : true,
    showCatch: Boolean(run?.catch && run.plan.order.indexOf(beat) >= run.plan.order.indexOf('read')),
    catchNote: run?.catch ?? null,
    reads,
    announcement,
    plan: run?.plan ?? null,
    filterTurns(turns: Turn[]): Turn[] {
      if (!run || beat === 'ready') return turns;
      const ids = visibleTurnIds(turns, run.plan, beat, showSetup);
      if (!ids) return turns;
      const keep = new Set(ids);
      return turns.filter((turn) => keep.has(turn.id));
    },
    start,
    startCatch,
    skip,
    continueSheet
  };
}
