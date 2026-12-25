'use client';

import Link from 'next/link';
import { useLayoutEffect, useMemo, useState } from 'react';
import { Dumbbell, Flame } from 'lucide-react';
import { QuestionFlow } from '@/components/question-flow';
import { FocusScreen, Loading } from '@/components/ui';
import { acumenToQuestion, loadAcumen, pickAcumenCards } from '@/lib/acumen';
import { loadCurriculum } from '@/lib/curriculum/load';
import { currentEngagement, dayKey, recordActivity } from '@/lib/engagement';
import { nextHref } from '@/lib/path';
import { replayQuestion, repToQuestion, sharpenQuestion } from '@/lib/questions';
import { addDays, dueSharpen, findArcBeat, reviewSharpen } from '@/lib/sharpen';
import { dailyReps, familyOf, masteryMap } from '@/lib/skills';
import { useAppState } from '@/lib/use-app-state';

export default function RepsPage() {
  const { state, update } = useAppState();
  const curriculum = loadCurriculum();
  const acumen = loadAcumen();
  const [round, setRound] = useState(0);
  const [result, setResult] = useState<{ correct: number; total: number; trust: number } | null>(null);
  const [rivalMode, setRivalMode] = useState<{ active: boolean; name?: string }>({ active: false });

  // Read before the first paint: the screen opens on its state at once, so it never shows one frame without the link.
  useLayoutEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('mode') === 'rival') {
      setRivalMode({ active: true, name: params.get('rival') ?? undefined });
    }
  }, []);

  const trajectory = state?.trajectories.find((candidate) => candidate.id === state.activeTrajectoryId);
  const questions = useMemo(() => {
    if (!state) return [];
    const mastery = masteryMap(curriculum, state, trajectory);
    const day = dayKey();
    const seed = `${day}-${round}${rivalMode.name ? `-${rivalMode.name}` : ''}`;
    const focusPath = trajectory ?? {
      clusterId: state.targetFocus?.clusters[0],
      verticalId: state.targetFocus?.verticals[0]
    };

    if (rivalMode.active) {
      const counterCards = pickAcumenCards(acumen, focusPath, seed, 3, 'competitor_dynamics').map((card) => {
        const q = acumenToQuestion(card, seed);
        return rivalMode.name ? { ...q, kicker: `Counter-FUD · vs ${rivalMode.name}` } : q;
      });
      return counterCards;
    }

    // Missed deal-room moves that are due come first (spaced retrieval), capped so a set stays short and mixed.
    const due = trajectory && round === 0 ? dueSharpen(state, trajectory.id, day) : [];
    const sharpen = due.flatMap((item) => {
      const found = findArcBeat(curriculum, item.trajectoryId, item.beatId);
      if (found) return [sharpenQuestion(found, day, item.failure ? curriculum.failureModes[item.failure]?.lesson : undefined)];
      const skill = curriculum.skills.find((candidate) => candidate.id === item.skillId);
      return item.replay ? [replayQuestion(item.beatId, item.replay, day, skill)] : [];
    });
    const remaining = Math.max(0, 5 - sharpen.length);
    const acumenCount = Math.min(2, remaining);
    const acumenQuestions = pickAcumenCards(acumen, focusPath, seed, acumenCount).map((card) => acumenToQuestion(card, seed));
    const reps = dailyReps(curriculum, mastery, seed, Math.max(0, remaining - acumenQuestions.length)).map((rep) =>
      repToQuestion(rep, curriculum.families.find((family) => family.id === familyOf(curriculum, rep.skill.id))?.display_name ?? '')
    );
    // Interleave: missed deal move, commercial acumen flash, then skill curveball.
    const mixed = [];
    const maxLen = Math.max(sharpen.length, acumenQuestions.length, reps.length);
    for (let i = 0; i < maxLen; i += 1) {
      if (sharpen[i]) mixed.push(sharpen[i]!);
      if (acumenQuestions[i]) mixed.push(acumenQuestions[i]!);
      if (reps[i]) mixed.push(reps[i]!);
    }
    return mixed;
    // Picked once per round, so the set does not reshuffle while the learner answers.
  }, [Boolean(state), round, rivalMode.active, rivalMode.name]);

  if (!state) return <Loading />;

  // Regular reps sharpen what the room taught, so they open after the first drill; Counter-FUD drills open directly from Brief > Rivals.
  if (!rivalMode.active && state.trajectories.every((candidate) => candidate.sessions.length === 0)) {
    return (
      <FocusScreen
        layout="board"
        top={<span />}
        footer={
          <div className="mx-auto flex w-full max-w-options sm:justify-end">
            <Link href={nextHref(curriculum, state)} className="btn-primary sm:w-auto sm:px-10">
              Continue my path
            </Link>
          </div>
        }
      >
        <div className="mx-auto flex w-full max-w-options flex-1 flex-col py-6">
          <div className="flex flex-1 animate-rise flex-col items-center justify-center gap-4 rounded-card bg-paper text-center lg:my-auto lg:flex-none lg:border lg:border-hairline lg:p-10 lg:shadow-sm">
            <span className="grid h-20 w-20 place-items-center rounded-full bg-deep text-slate" aria-hidden="true">
              <Dumbbell className="h-9 w-9" />
            </span>
            <h1 className="t-title">Reps open after your first drill</h1>
          </div>
        </div>
      </FocusScreen>
    );
  }

  if (result) {
    const engagement = currentEngagement(state);
    // The streak is a weekday habit, so after Friday the next day that counts is Monday.
    const nextDay = [5, 6].includes(new Date().getDay()) ? 'Monday' : 'Tomorrow';
    const tomorrow = trajectory ? (state.sharpen ?? []).filter((item) => item.trajectoryId === trajectory.id && item.due <= addDays(dayKey(), 1)).length : 0;
    return (
      <FocusScreen
        layout="board"
        top={<span />}
        footer={
          <div className="mx-auto flex w-full max-w-options flex-col gap-2 sm:flex-row-reverse sm:justify-between">
            <Link href="/path" className="btn-primary sm:w-auto sm:px-10">
              Back to my path
            </Link>
            <button
              type="button"
              className="btn-quiet w-full sm:w-auto"
              onClick={() => {
                setResult(null);
                setRound(round + 1);
              }}
            >
              Another set
            </button>
          </div>
        }
      >
        <div className="mx-auto flex w-full max-w-options flex-1 flex-col py-6">
          <div className="flex flex-1 animate-rise flex-col items-center justify-center gap-4 rounded-card bg-paper text-center lg:my-auto lg:flex-none lg:border lg:border-hairline lg:p-10 lg:shadow-sm">
            <span className="grid h-20 w-20 animate-pop place-items-center rounded-full bg-profit-soft text-profit-ink" aria-hidden="true">
              <Flame className="h-10 w-10" fill="currentColor" />
            </span>
            <p className="t-small font-medium">Set complete</p>
            <h1 className="t-display">
              {result.correct}/{result.total}
            </h1>
            <p className="t-small">
              {engagement.streak}-day streak
            </p>
            {/* One line on tomorrow, so the set ends on a reason to come back (QA round 5, LU-13). */}
            <p className="t-small font-medium text-ink">{tomorrow > 0 ? `${nextDay}: ${tomorrow} ${tomorrow === 1 ? 'miss comes' : 'misses come'} back` : `${nextDay}: day ${engagement.streak + 1}`}</p>
          </div>
        </div>
      </FocusScreen>
    );
  }

  return (
    <QuestionFlow
      key={round}
      questions={questions}
      exitHref="/skills"
      progressLabel="Reps progress"
      onDone={(answers, { trustLost }) => {
        const beats = Object.fromEntries(
          Object.entries(answers)
            .filter(([id]) => id.startsWith('beat:'))
            .map(([id, value]) => [id.slice('beat:'.length), value])
        );
        // A missed move answered right counts as a recall of its skill, like a skill rep (QA round 5, LU-11).
        const beatSkill = new Map<string, string>((state.sharpen ?? []).map((item) => [`beat:${item.beatId}`, item.skillId] as const));
        const correctSkills = Object.entries(answers)
          .filter(([id, value]) => value && !id.startsWith('acumen:'))
          .map(([id]) => (id.startsWith('beat:') ? beatSkill.get(id) : id))
          .filter((skill): skill is string => Boolean(skill));
        const correct = Object.values(answers).filter(Boolean).length;
        update((current) => {
          const reviewed = trajectory ? reviewSharpen(current, trajectory.id, beats, dayKey()) : current;
          return recordActivity(reviewed, { reps: questions.length, proofs: 0, skills: correctSkills });
        });
        setResult({ correct, total: questions.length, trust: Math.max(0, 100 - trustLost) });
      }}
    />
  );
}
