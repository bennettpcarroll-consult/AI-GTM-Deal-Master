'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { CompanyLogo } from '@/components/company-logo';
import { Glyph, IconTile } from '@/components/glyph';
import { FocusScreen, Loading, StepBar } from '@/components/ui';
import { SegmentedProgressBar } from '@/components/segmented-progress-bar';
import { categoryStyle } from '@/lib/brand';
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
          center={
            <div className="mx-auto w-full max-w-progress">
              <SegmentedProgressBar completed={index + 1} total={3} variant="green" />
            </div>
          }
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
      <div className="mx-auto flex w-full max-w-stage flex-1 flex-col justify-center py-8 lg:py-16">
        <div className="flex flex-col rounded-card border border-hairline bg-paper p-6 shadow-sm lg:p-10">
          <div key={step} data-measure="" className="flex animate-rise flex-col gap-2">
            <h1 className="t-title max-w-column">{TITLES[step]}</h1>
            {step === 'seat' && <p className="t-small max-w-column text-slate">Sets your rival and buying committee.</p>}
          </div>

          {step === 'vertical' && seat && (
            <div className="mt-5 flex animate-rise flex-col gap-2 rounded-panel border border-hairline bg-deep p-4 xl:flex-row xl:flex-wrap xl:items-baseline xl:gap-x-8" aria-label="Your seat">
              <span className="t-label text-ink">Your seat · {seat.name}</span>
              <p className="t-item">{seat.value}</p>
              {rival && <span className="t-small">Main rival: {rival.name}</span>}
              {verticalId && clusterId && !tailored(verticalId) && <span className="t-small">Shared {sharedDealName(curriculum, clusterId, verticalId, seat.id)} deal</span>}
            </div>
          )}

          {isCluster ? (
            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2" role="group" aria-label="AI categories">
              {CLUSTER_IDS.map((id) => {
                const item = curriculum.clusters[id];
                const style = categoryStyle(item.stack_order);
                const pressed = clusterId === id;
                return (
                  <button
                    key={id}
                    type="button"
                    className={`flex min-h-tap items-center gap-4 rounded-panel border bg-paper p-4 text-left transition-all duration-quick ${
                      pressed ? 'border-ink shadow-sm' : 'border-hairline hover:border-rule-strong'
                    }`}
                    aria-pressed={pressed}
                    onClick={() => pickCluster(id)}
                  >
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-tile border border-hairline bg-deep/40 text-slate">
                      <Glyph name={item.glyph} className="h-4 w-4" strokeWidth={1.5} />
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="t-heading font-medium text-ink">{item.display_name}</span>
                    </span>
                    {pressed && <Tick pressed={true} accent={style.ink} />}
                  </button>
                );
              })}
            </div>
          ) : step === 'seat' ? (
            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2" role="group" aria-label="Companies">
              {seats.map((player) => {
                const pressed = seatId === player.id;
                const industries = seatVerticals(player);
                return (
                  <button
                    key={player.id}
                    type="button"
                    className="flex min-h-tap items-center gap-4 rounded-panel border border-rule bg-paper p-4 text-left transition-all duration-quick hover:border-rule-strong hover:shadow-lift"
                    aria-pressed={pressed}
                    onClick={() => pickSeat(player.id)}
                  >
                    <CompanyLogo id={player.id} name={player.name} />
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="t-heading text-ink">{player.name}</span>
                      <span className="t-small text-slate">{player.tagline}</span>
                      {industries.length === 1 && (
                        <span className="t-small text-slate">
                          {curriculum.verticals[industries[0]!]?.short_name} only
                        </span>
                      )}
                    </span>
                    {pressed && <Tick pressed={true} />}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="choice-board mt-6" role="group" aria-label="Industries" data-count={seatVerticals(seat).length}>
              {seatVerticals(seat).map((id) => {
                const item = curriculum.verticals[id];
                const style = categoryStyle(cluster?.stack_order);
                const pressed = verticalId === id;
                return (
                  <button
                    key={id}
                    type="button"
                    className="choice"
                    aria-pressed={pressed}
                    style={pressed ? { borderColor: style.ink, background: style.tint } : undefined}
                    onClick={() => setVerticalId(id)}
                  >
                    <span className="flex w-full items-start justify-between gap-3">
                      <IconTile tint={style.tint} color={style.ink}>
                        <Glyph name={item.glyph} className="h-6 w-6" />
                      </IconTile>
                      <span className="flex items-center gap-2">
                        {tailored(id) && (
                          <span className="t-chip rounded-full bg-profit-soft px-3 py-1 text-profit-ink">Tailored</span>
                        )}
                        <Tick pressed={pressed} accent={style.ink} />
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

function Tick({ pressed, accent }: { pressed: boolean; accent?: string }) {
  return (
    <span
      className={`choice-tick grid h-6 w-6 shrink-0 place-items-center rounded-full ${pressed ? 'bg-ink text-white' : 'border-2 border-rule-strong'}`}
      style={pressed && accent ? { background: accent } : undefined}
      aria-hidden="true"
    >
      {pressed && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
    </span>
  );
}
