'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { CompanyLogo } from '@/components/company-logo';
import { Glyph, IconTile } from '@/components/glyph';
import { FocusScreen, Loading, StepBar } from '@/components/ui';
import { BRAND } from '@/lib/brand';
import { loadCompetition, playerById, seatsFor, seatVerticals } from '@/lib/competition';
import { loadCurriculum, scenarioFor, sharedDealName } from '@/lib/curriculum/load';
import { CLUSTER_IDS, type ClusterId, type VerticalId } from '@/lib/curriculum/schema';
import { addOrActivateTrajectory } from '@/lib/store';
import { useAppState } from '@/lib/use-app-state';

type Step = 'cluster' | 'seat' | 'vertical';
const STEPS: Step[] = ['cluster', 'seat', 'vertical'];
const STEP_LABELS: Record<Step, string> = {
  cluster: 'Category',
  seat: 'Company',
  vertical: 'Industry'
};

/**
 * Three-step onboarding: the category you sell in, the company you sell for, then who you sell to
 * (Benney, 2026-11-30: category first, because the company only means something next to its rivals).
 * U4 (2026-12-01): anchored top-down workspace card, generous 3-col / 2-col card grids, and every
 * single company visible by name on step 1 with zero "+2" truncation or vertical dead space.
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
  const cluster = clusterId ? curriculum.clusters[clusterId] : null;
  const crumb =
    step === 'seat' && cluster
      ? cluster.display_name
      : step === 'vertical' && cluster && seat
        ? `${cluster.display_name} › ${seat.name}`
        : `${index + 1} of ${STEPS.length}`;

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
          right={<span className="t-small text-right font-semibold text-ink">{crumb}</span>}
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
      <div className="flex flex-1 flex-col py-6 lg:py-8">
        <div className="flex flex-col rounded-card bg-paper lg:border lg:border-hairline lg:p-8 lg:shadow-sm">
          {/* Crisp 3-step rail so the learner always sees the whole setup flow and can jump back to earlier picks. */}
          <ol className="mb-6 flex flex-wrap items-center gap-4 border-b border-hairline pb-4" aria-label="Setup steps">
            {STEPS.map((item, stepIndex) => {
              const done = stepIndex < index;
              const active = stepIndex === index;
              const pickedLabel =
                item === 'cluster' && cluster
                  ? cluster.display_name
                  : item === 'seat' && seat
                    ? seat.name
                    : null;
              return (
                <li key={item} className="flex items-center gap-2">
                  {done ? (
                    <button
                      type="button"
                      onClick={() => setStep(item)}
                      className="flex items-center gap-2 rounded-full bg-deep px-3 py-1 t-chip font-semibold text-ink transition hover:bg-deep-hover"
                    >
                      <span className="grid h-4 w-4 place-items-center rounded-full bg-profit text-white" aria-hidden="true">
                        <Check className="h-3 w-3" strokeWidth={3} />
                      </span>
                      <span>{pickedLabel ?? STEP_LABELS[item]}</span>
                    </button>
                  ) : (
                    <span
                      className={`flex items-center gap-2 t-chip ${
                        active ? 'font-bold text-ink' : 'font-semibold text-slate'
                      }`}
                    >
                      <span
                        className={`grid h-5 w-5 place-items-center rounded-full tabular-nums ${
                          active ? 'bg-ink text-white' : 'bg-deep text-slate'
                        }`}
                        aria-hidden="true"
                      >
                        {stepIndex + 1}
                      </span>
                      <span>{STEP_LABELS[item]}</span>
                    </span>
                  )}
                </li>
              );
            })}
          </ol>

          <div key={step} data-measure="" className="flex animate-rise flex-col gap-2">
            <h1 className="t-title max-w-column">{TITLES[step]}</h1>
            {/* QA 2026-11-30 (A-001, B-016): the value of the pick lands before the pick, in one line. */}
            {step === 'seat' && <p className="t-lede max-w-column">Sets your rival, your pitch and your interview brief.</p>}
          </div>

          {step === 'vertical' && seat && (
            <div className="mt-5 flex animate-rise flex-col gap-2 rounded-panel border border-hairline bg-deep p-4 xl:flex-row xl:flex-wrap xl:items-baseline xl:gap-x-8" aria-label="Your seat">
              <span className="t-label text-ink">Your seat · {seat.name}</span>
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
                const layerSeats = seatsFor(competition, id);
                const pressed = clusterId === id;
                return (
                  <button key={id} type="button" className="choice" aria-pressed={pressed} onClick={() => pickCluster(id)}>
                    <span className="flex w-full items-start justify-between gap-3">
                      <IconTile tint={BRAND.deep} color={BRAND.ink}>
                        <Glyph name={item.glyph} className="h-6 w-6" />
                      </IconTile>
                      <Tick pressed={pressed} />
                    </span>
                    <span className="flex w-full min-w-0 flex-1 flex-col gap-3">
                      <span className="t-heading text-ink">{item.display_name}</span>
                      <span className="flex flex-wrap gap-1.5">
                        {layerSeats.map((player) => (
                          <span
                            key={player.id}
                            className={`rounded-full px-3 py-1 t-chip font-semibold ${
                              pressed ? 'bg-paper text-ink' : 'bg-deep text-charcoal'
                            }`}
                          >
                            {player.name}
                          </span>
                        ))}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          ) : step === 'seat' ? (
            <div className="choice-board mt-6" role="group" aria-label="Companies" data-count={seats.length}>
              {seats.map((player) => {
                const pressed = seatId === player.id;
                const industries = seatVerticals(player);
                return (
                  <button key={player.id} type="button" className="choice" aria-pressed={pressed} onClick={() => pickSeat(player.id)}>
                    <span className="flex w-full items-start justify-between gap-3">
                      <CompanyLogo id={player.id} name={player.name} />
                      <Tick pressed={pressed} />
                    </span>
                    <span className="flex w-full min-w-0 flex-1 flex-col gap-1.5">
                      <span className="t-heading text-ink">{player.name}</span>
                      <span className="t-small">{player.tagline}</span>
                      {industries.length === 1 && (
                        <span className="t-chip mt-1 font-semibold text-slate">
                          {curriculum.verticals[industries[0]!]?.short_name} only
                        </span>
                      )}
                    </span>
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
                  <button key={id} type="button" className="choice" aria-pressed={pressed} onClick={() => setVerticalId(id)}>
                    <span className="flex w-full items-start justify-between gap-3">
                      <IconTile tint={BRAND.deep} color={BRAND.ink}>
                        <Glyph name={item.glyph} className="h-6 w-6" />
                      </IconTile>
                      <span className="flex items-center gap-2">
                        {tailored(id) && (
                          <span className="t-chip rounded-full bg-profit-soft px-3 py-1 text-profit-ink">Tailored</span>
                        )}
                        <Tick pressed={pressed} />
                      </span>
                    </span>
                    <span className="flex w-full min-w-0 flex-1 flex-col gap-1.5">
                      <span className="t-heading text-ink">{item.short_name}</span>
                      {/* The veto holder of this layer's deal in the industry, who really sits in the room (QA 2026-11-30, A-004, A-005). */}
                      <span className="t-small">{clusterId ? scenarioFor(curriculum, clusterId, id, seatId ?? undefined).deal.veto_holder.role : item.veto_holder.role} holds the veto</span>
                    </span>
                  </button>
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
