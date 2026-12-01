'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { CompanyLogo } from '@/components/company-logo';
import { Glyph, IconTile } from '@/components/glyph';
import { FocusScreen, Loading, StepBar } from '@/components/ui';
import { LAYER_STYLE } from '@/lib/brand';
import { companiesLine, loadCompetition, playerById, seatsFor, seatVerticals } from '@/lib/competition';
import { loadCurriculum, scenarioFor, sharedDealName } from '@/lib/curriculum/load';
import { CLUSTER_IDS, type ClusterId, type VerticalId } from '@/lib/curriculum/schema';
import { addOrActivateTrajectory } from '@/lib/store';
import { useAppState } from '@/lib/use-app-state';

type Step = 'cluster' | 'seat' | 'vertical';
const STEPS: Step[] = ['cluster', 'seat', 'vertical'];

/**
 * Three-step onboarding: the category you sell in, the company you sell for, then who you sell to
 * (Benney, 2026-11-30: category first, because the company only means something next to its rivals).
 * Steps 1 and 2 are one tap each. Step 3 opens on the seat card: the company's value line and the rival
 * it meets most, so the learner sees at once that the path is theirs, not a generic one.
 */
export default function StartPage() {
  const router = useRouter();
  const { state, update } = useAppState();
  const curriculum = loadCurriculum();
  const [step, setStep] = useState<Step>('cluster');
  const [clusterId, setClusterId] = useState<ClusterId | null>(null);
  const [seatId, setSeatId] = useState<string | null>(null);
  const [verticalId, setVerticalId] = useState<VerticalId | null>(null);
  const competition = loadCompetition();

  if (!state) return <Loading />;
  const isCluster = step === 'cluster';
  const index = STEPS.indexOf(step);
  const seats = clusterId ? seatsFor(competition, clusterId) : [];
  const seat = seats.find((player) => player.id === seatId);
  // The rival this deal is played against: the company's deal for the picked industry, else its usual rival.
  const rivalId = (clusterId && verticalId && seatId ? curriculum.seatDeals[`${clusterId}__${verticalId}__${seatId}`]?.rival : undefined) ?? seat?.rival;
  const rival = clusterId ? playerById(competition, clusterId, rivalId) : undefined;
  // Industries where the company's own deal is written: objections, lines and traps all theirs.
  const tailored = (id: VerticalId) => Boolean(clusterId && seatId && curriculum.seatDeals[`${clusterId}__${id}__${seatId}`]);
  const layer = clusterId ? (LAYER_STYLE[curriculum.clusters[clusterId].stack_order] ?? LAYER_STYLE[1]!) : LAYER_STYLE[1]!;
  const cluster = clusterId ? curriculum.clusters[clusterId] : null;
  const crumb =
    step === 'seat' && cluster
      ? cluster.display_name
      : step === 'vertical' && cluster && seat
        ? `${cluster.display_name} › ${seat.name}`
        : null;

  // One tap on steps 1 and 2: the pick shows its tick for a beat, then the next step slides in. No Continue button.
  const pickCluster = (id: ClusterId) => {
    if (id !== clusterId) setSeatId(null);
    setClusterId(id);
    window.setTimeout(() => setStep('seat'), 260);
  };
  const pickSeat = (id: string) => {
    setSeatId(id);
    // A company that sells into one industry only (Harvey: law firms) arrives with it picked.
    const only = seatVerticals(seats.find((player) => player.id === id));
    setVerticalId(only.length === 1 ? only[0]! : null);
    window.setTimeout(() => setStep('vertical'), 260);
  };

  const finish = () => {
    if (!clusterId || !seatId || !verticalId) return;
    update((current) => addOrActivateTrajectory(current, clusterId, verticalId, [], undefined, seatId));
    router.push('/path');
  };

  return (
    <FocusScreen
      layout="board"
      top={
        <StepBar
          exitHref={isCluster ? (state.trajectories.length > 0 ? '/path' : '/') : undefined}
          onBack={isCluster ? undefined : () => setStep(STEPS[index - 1]!)}
          value={index + 1}
          max={STEPS.length}
          label="Setup progress"
          right={crumb ? <span className="t-small text-right text-ink">{crumb}</span> : undefined}
        />
      }
      footer={
        step !== 'vertical' ? undefined : (
          <div className="sm:flex sm:justify-end">
            <button type="button" className="btn-lit sm:w-auto sm:px-10" disabled={!verticalId} onClick={finish}>
              Start my path <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        )
      }
    >
      <div className="flex flex-1 flex-col">
      <div className="flex flex-col lg:my-auto">
      {/* The bar already says which step this is, so there is no "Step 1 of 2" line above the title. */}
      <div key={step} data-measure="" className="flex animate-rise flex-col gap-3 pt-8 lg:pt-0">
        <h1 className="t-title max-w-column">{TITLES[step]}</h1>
        {/* QA 2026-11-30 (A-001, B-016): the value of the pick lands before the pick, in one line. */}
        {step === 'seat' && <p className="t-lede max-w-column">Sets your rival, your pitch and your interview brief.</p>}
      </div>

      {step === 'vertical' && seat && (
        <div className="card mt-5 flex animate-rise flex-col gap-2 p-4 xl:flex-row xl:flex-wrap xl:items-baseline xl:gap-x-8" style={{ background: layer.tint }} aria-label="Your seat">
          <span className="t-label" style={{ color: layer.ink }}>
            Your seat · {seat.name}
          </span>
          <p className="t-item">{seat.value}</p>
          {rival && <span className="t-small">Main rival: {rival.name}</span>}
          {/* QA 2026-11-30 (A-003, B-021): an industry not yet written for this company plays the layer's shared deal, and says so. */}
          {verticalId && clusterId && !tailored(verticalId) && <span className="t-small">Shared {sharedDealName(curriculum, clusterId, verticalId, seat.id)} deal</span>}
        </div>
      )}

      {isCluster ? (
        <div className="choice-board mt-6" role="group" aria-label="AI categories" data-count={CLUSTER_IDS.length}>
          {CLUSTER_IDS.map((id) => {
            const item = curriculum.clusters[id];
            const style = LAYER_STYLE[item.stack_order] ?? LAYER_STYLE[1]!;
            const pressed = clusterId === id;
            return (
              <div key={id} className="flex flex-col gap-2">
                <button type="button" className="choice" aria-pressed={pressed} onClick={() => pickCluster(id)}>
                  <IconTile tint={style.tint} color={style.ink}>
                    <Glyph name={item.glyph} className="h-6 w-6" />
                  </IconTile>
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="t-item">{item.display_name}</span>
                    <span className="t-small">{companiesLine(seatsFor(competition, id).map((player) => player.name))}</span>
                  </span>
                  <Tick pressed={pressed} />
                </button>
              </div>
            );
          })}
        </div>
      ) : step === 'seat' ? (
        <div className="choice-board mt-6" role="group" aria-label="Companies" data-count={seats.length}>
          {seats.map((player) => {
            const pressed = seatId === player.id;
            return (
              <button key={player.id} type="button" className="choice" aria-pressed={pressed} onClick={() => pickSeat(player.id)}>
                <CompanyLogo id={player.id} name={player.name} tint={layer.tint} color={layer.ink} />
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="t-item">{player.name}</span>
                  <span className="t-small">{player.tagline}</span>
                </span>
                <Tick pressed={pressed} />
              </button>
            );
          })}
        </div>
      ) : (
        <div className="choice-board mt-6" role="group" aria-label="Industries" data-count={seatVerticals(seat).length}>
          {seatVerticals(seat).map((id) => {
            const item = curriculum.verticals[id];
            const pressed = verticalId === id;
            return (
              <div key={id} className="flex flex-col gap-2">
                <button type="button" className="choice" aria-pressed={pressed} onClick={() => setVerticalId(id)}>
                  {/* Step 2 carries the colour of the market picked on step 1, so the pair reads as one deal. */}
                  <IconTile tint={layer.tint} color={layer.ink}>
                    <Glyph name={item.glyph} className="h-6 w-6" />
                  </IconTile>
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="flex items-center gap-2">
                      <span className="t-item">{item.short_name}</span>
                      {tailored(id) && (
                        <span className="t-chip rounded-full bg-profit-soft px-2 py-0.5 text-profit-ink">Tailored</span>
                      )}
                    </span>
                    {/* The veto holder of this layer's deal in the industry, who really sits in the room (QA 2026-11-30, A-004, A-005). */}
                    <span className="t-small">{clusterId ? scenarioFor(curriculum, clusterId, id, seatId ?? undefined).deal.veto_holder.role : item.veto_holder.role} holds the veto</span>
                  </span>
                  <Tick pressed={pressed} />
                </button>
              </div>
            );
          })}
        </div>
      )}
      </div>
      </div>
    </FocusScreen>
  );
}

const TITLES: Record<Step, string> = {
  cluster: 'What are you selling?',
  seat: 'Who do you sell for?',
  vertical: 'Who are you selling into?'
};

function Tick({ pressed }: { pressed: boolean }) {
  return (
    <span className={`choice-tick grid h-6 w-6 shrink-0 place-items-center rounded-full ${pressed ? 'bg-ink text-white' : 'border-2 border-rule-strong'}`} aria-hidden="true">
      {pressed && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
    </span>
  );
}
