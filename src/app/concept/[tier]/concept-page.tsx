'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useState } from 'react';
import { ArrowRight, Check, Lightbulb, X } from 'lucide-react';
import { IconTile } from '@/components/glyph';
import { QuestionFlow } from '@/components/question-flow';
import { FocusScreen, Loading, StepBar } from '@/components/ui';
import { categoryStyle } from '@/lib/brand';
import { arcFor, loadCurriculum } from '@/lib/curriculum/load';
import { TIERS, type Tier } from '@/lib/curriculum/schema';
import { arcPillar } from '@/lib/deal-room';
import { recordActivity } from '@/lib/engagement';
import { beatHref } from '@/lib/path';
import { useAppState } from '@/lib/use-app-state';

/**
 * The worked example that opens a pillar: one idea, a weak line beside a strong one, then a
 * single retrieval check. It takes under a minute, so the drills start from a clear model.
 */
export function ConceptPage() {
  const params = useParams<{ tier: string }>();
  const router = useRouter();
  const { state, update } = useAppState();
  const [step, setStep] = useState<'card' | 'check'>('card');
  const curriculum = loadCurriculum();
  const tier = Number(params.tier) as Tier;
  const trajectory = state?.trajectories.find((candidate) => candidate.id === state.activeTrajectoryId);

  if (!state) return <Loading />;
  const pillar = trajectory && (TIERS as readonly number[]).includes(tier) ? arcPillar(curriculum, trajectory.clusterId, trajectory.verticalId, tier, trajectory.seatId) : null;
  if (!trajectory || !pillar) {
    return (
      <FocusScreen top={<span />} footer={<Link href="/path" className="btn-primary">Back to my path</Link>}>
        <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
          <h1 className="t-title">No concept card here</h1>
          <p className="t-body text-slate">Not available on this path yet.</p>
        </div>
      </FocusScreen>
    );
  }
  const rubric = curriculum.rubrics[tier];
  const cluster = curriculum.clusters[trajectory.clusterId];
  const catStyle = categoryStyle(cluster.stack_order);
  const color = catStyle.ink;
  const tint = catStyle.tint;
  const { concept } = pillar;
  const arc = arcFor(curriculum, trajectory.clusterId, trajectory.verticalId, trajectory.seatId);
  const finish = () => {
    update((current) =>
      recordActivity({ ...current, conceptsDone: [...new Set([...(current.conceptsDone ?? []), `${trajectory.id}:${tier}`])] }, { reps: 1, proofs: 0 })
    );
    // Back to the path for the progress beat: the card fills, and drill 1 lights up.
    router.push(beatHref(`/concept/${tier}`));
  };

  if (step === 'check') {
    // One retrieval question: spot the strong line in a fresh pairing, so the idea is used, not just read.
    return (
      <QuestionFlow
        questions={[
          {
            id: `concept-${tier}`,
            kicker: `Pillar ${rubric.pillar} · The big idea`,
            prompt: concept.title,
            ask: 'Which line puts this idea to work?',
            options: tier % 2 === 1 ? [concept.strong, concept.weak] : [concept.weak, concept.strong],
            answer: tier % 2 === 1 ? 0 : 1,
            kind: 'move',
            // The idea is on the card the learner just read. A pass needs one line; a miss gets the idea again.
            why: 'The other line sounds fine and earns nothing.',
            missWhy: concept.body
          }
        ]}
        onBack={() => setStep('card')}
        progressLabel="Concept progress"
        onDone={finish}
      />
    );
  }

  return (
    <FocusScreen
      layout="board"
      top={
        <StepBar
          exitHref="/path"
          value={1}
          max={2}
          label="Concept progress"
          caption="Step 1 of 2"
          detail="Concept"
          right={<span className="t-small text-slate">Pillar {rubric.pillar}</span>}
        />
      }
      footer={
        <div className="mx-auto flex w-full max-w-card sm:justify-end">
          <button type="button" className="btn-primary sm:w-auto sm:px-10" onClick={() => setStep('check')}>
            Check the idea <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      }
    >
      <div className="mx-auto flex w-full max-w-card flex-1 flex-col py-6">
        <div className="flex flex-col gap-6 rounded-card bg-paper lg:my-auto lg:border lg:border-hairline lg:p-8 lg:shadow-sm">
          <div className="flex animate-rise flex-col gap-3">
            <IconTile tint={tint} color={color} size="lg">
              <Lightbulb className="h-8 w-8" strokeWidth={1.75} />
            </IconTile>
            <p className="t-small font-medium mt-1" style={{ color }}>
              Pillar {rubric.pillar} · {pillar.stage}
            </p>
            <h1 className="t-title">{concept.title}</h1>
            <p className="t-body text-charcoal">{concept.body}</p>
          </div>
          <section className="grid grid-cols-1 gap-4 lg:grid-cols-2" aria-label="Worked example">
            <div className="rounded-panel bg-leak-soft p-5">
              <p className="t-small font-medium flex items-center gap-1.5">
                <X className="h-4 w-4" aria-hidden="true" /> Sounds fine, earns nothing
              </p>
              <p className="t-body italic mt-2">“{concept.weak}”</p>
            </div>
            <div className="rounded-panel bg-profit-soft p-5">
              <p className="t-small font-medium flex items-center gap-1.5">
                <Check className="h-4 w-4" aria-hidden="true" /> Elite
              </p>
              <p className="t-body italic mt-2">“{concept.strong}”</p>
            </div>
          </section>
          {/* The account is introduced once, on the first pillar. Who is in the room shows on each drill brief, new faces only. */}
          {tier === 1 && arc && (
            <p className="border-t border-hairline pt-5 t-body text-charcoal">
              <span className="font-medium text-ink">{arc.account.name}.</span> {arc.account.summary}
            </p>
          )}
        </div>
      </div>
    </FocusScreen>
  );
}
