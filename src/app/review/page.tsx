'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { GraduationCap } from 'lucide-react';
import { QuestionFlow } from '@/components/question-flow';
import { SceneBackdrop } from '@/components/scene-backdrop';
import { play } from '@/components/sound';
import { FocusScreen, Loading, StepBar } from '@/components/ui';
import { WinReview } from '@/components/win-review';
import { loadCurriculum } from '@/lib/curriculum/load';
import { dayKey, recordActivity } from '@/lib/engagement';
import { FINAL_REVIEW_PASS, pathFor } from '@/lib/path';
import { finalReviewQuestions } from '@/lib/review';
import { findArcBeat, queueMisses } from '@/lib/sharpen';
import { bossesPassed, recordFinalReview } from '@/lib/store';
import { useAppState } from '@/lib/use-app-state';

/** The one bigger review at the end of the course: eight new situations across all four pillars. */
export default function ReviewPage() {
  const { state, update } = useAppState();
  const curriculum = loadCurriculum();
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{ correct: number; total: number } | null>(null);
  const trajectory = state?.trajectories.find((candidate) => candidate.id === state.activeTrajectoryId);
  const questions = useMemo(() => (trajectory ? finalReviewQuestions(curriculum, trajectory) : []), [curriculum, trajectory?.id]);

  if (!state) return <Loading />;
  // Nobody signs on open proof, or after the deal has ended (deal-life.ts): the path says what comes first.
  const reviewStep = trajectory ? pathFor(curriculum, state, trajectory).flatMap(({ nodes }) => nodes).find((node) => node.kind === 'review') : undefined;
  if (!trajectory || trajectory.ending || bossesPassed(trajectory) < 4 || (!result && reviewStep?.state === 'locked')) {
    return (
      <FocusScreen
        layout="board"
        top={<span />}
        footer={
          <div className="mx-auto flex w-full max-w-options sm:justify-end">
            <Link href="/path" className="btn-primary sm:w-auto sm:px-10">Back to my path</Link>
          </div>
        }
      >
        <div className="mx-auto flex w-full max-w-options flex-1 flex-col py-6">
          <div className="flex flex-1 flex-col items-center justify-center gap-3 rounded-card bg-paper text-center lg:my-auto lg:flex-none lg:border lg:border-hairline lg:p-10 lg:shadow-sm">
            <h1 className="t-title">Final review is locked</h1>
            <p className="t-body text-slate">{trajectory?.ending ? curriculum.room.loss_review.locked : trajectory && bossesPassed(trajectory) >= 4 ? curriculum.room.deal_desk.soft : 'Finish all four pillars.'}</p>
          </div>
        </div>
      </FocusScreen>
    );
  }

  // Signed: the page the whole deal was for. Opening the review again shows it, never the questions twice.
  if (trajectory.finalReview?.passed) {
    return (
      <div className="scene relative isolate bg-deep">
        <SceneBackdrop scene="dealCenter" />
        <FocusScreen layout="board" top={<StepBar exitHref="/path" center={<span />} />}>
          <div className="mx-auto w-full max-w-options flex-1 py-6">
            <WinReview curriculum={curriculum} trajectory={trajectory} score={trajectory.finalReview.bestScore} />
          </div>
        </FocusScreen>
      </div>
    );
  }

  if (result) {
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
                setAttempt(attempt + 1);
              }}
            >
              Try the review again
            </button>
          </div>
        }
      >
        <div className="mx-auto flex w-full max-w-options flex-1 flex-col py-6">
          <div className="flex flex-1 animate-rise flex-col items-center justify-center gap-3 rounded-card bg-paper text-center lg:my-auto lg:flex-none lg:border lg:border-hairline lg:p-10 lg:shadow-sm">
            <span className="grid h-20 w-20 animate-pop place-items-center rounded-full bg-deep text-ink" aria-hidden="true">
              <GraduationCap className="h-10 w-10" />
            </span>
            <p className="t-small font-medium">Final review</p>
            <h1 className="t-display">
              {result.correct} of {result.total}
            </h1>
            <p className="t-body text-slate">{Math.ceil(result.total * FINAL_REVIEW_PASS)} to pass. Misses return in reps.</p>
          </div>
        </div>
      </FocusScreen>
    );
  }

  return (
    <QuestionFlow
      key={attempt}
      questions={questions}
      exitHref="/path"
      progressLabel="Final review progress"
      stepLabel="Final review"
      onDone={(answers) => {
        const correct = Object.values(answers).filter(Boolean).length;
        const total = questions.length;
        const passed = correct >= Math.ceil(total * FINAL_REVIEW_PASS);
        const misses = Object.entries(answers)
          .filter(([id, value]) => !value && id.startsWith('beat:'))
          .flatMap(([id]) => {
            const found = findArcBeat(curriculum, trajectory.id, id.slice('beat:'.length));
            return found ? [{ beatId: found.beat.id, skillId: found.beat.skill }] : [];
          });
        update((current) =>
          recordActivity(queueMisses(recordFinalReview(current, trajectory.id, Math.round((100 * correct) / total), passed), trajectory.id, misses, dayKey()), { reps: 1, proofs: 0 })
        );
        if (passed) play('close', state.sound !== false);
        window.scrollTo({ top: 0 });
        setResult({ correct, total });
      }}
    />
  );
}
