'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ArrowRight, Check, Landmark, LayoutGrid, Shuffle } from 'lucide-react';
import { CompanyLogo } from '@/components/company-logo';
import { Glyph } from '@/components/glyph';
import { DealArena } from '@/components/start/deal-arena';
import { FocusScreen, Loading, StepBar } from '@/components/ui';
import { completeOnboarding } from '@/components/onboarding';
import { fillCue } from '@/lib/onboarding';
import { DEAL_MEETINGS } from '@/lib/constants';
import { SegmentedProgressBar } from '@/components/segmented-progress-bar';
import { caseTracks, casesFor } from '@/lib/cases';
import { loadCompetition, playerById, seatsFor, seatVerticals } from '@/lib/competition';
import { preloadDeal } from '@/lib/curriculum/deals';
import { dealAccount, loadCurriculum, sharedDealName } from '@/lib/curriculum/load';
import { CLUSTER_IDS, SIGNAL_IDS, type ClusterId, type GlyphId, type VerticalId } from '@/lib/curriculum/ids';
import { buildDealCatalog, pickChallengeDeal, type CatalogDeal } from '@/lib/deal-catalog';
import { addOrActivateTrajectory } from '@/lib/store';
import { useAppState } from '@/lib/use-app-state';
import { emblemArt } from '@/lib/art';
import { SceneBackdrop } from '@/components/scene-backdrop';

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
  const [mode, setMode] = useState<'guided' | 'arena'>('guided');
  const [step, setStep] = useState<Step>('cluster');
  const [clusterId, setClusterId] = useState<ClusterId | null>(null);
  const [seatId, setSeatId] = useState<string | null>(null);
  const [verticalId, setVerticalId] = useState<VerticalId | null>(null);
  const competition = loadCompetition();
  const catalog = useMemo(() => buildDealCatalog(curriculum, competition), [curriculum, competition]);
  const playedKeys = useMemo(
    () =>
      new Set(
        (state?.trajectories ?? [])
          .filter((t) => Boolean(t.seatId))
          .map((t) => `${t.clusterId}__${t.verticalId}__${t.seatId}`)
      ),
    [state?.trajectories]
  );

  const advanceTimerRef = useRef<number | null>(null);
  const clearAdvance = () => {
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
  };
  useEffect(() => clearAdvance, []);

  // A layer tapped on the front door ("Which room is yours?") arrives picked, so setup opens on the company step
  // (Grok teardown HT-018). Back still returns to the layer step. ?mode=arena opens the full multi-attribute catalog.
  // Read before the first paint: the screen opens on its state at once, so it never shows one frame without the link.
  useLayoutEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('mode') === 'arena') {
      setMode('arena');
      return;
    }
    const id = params.get('cluster');
    if (id && (CLUSTER_IDS as readonly string[]).includes(id)) {
      setClusterId(id as ClusterId);
      setStep('seat');
    }
  }, []);

  // The deal is fetched as its industry is picked, so Start my path opens on it.
  useEffect(() => {
    if (clusterId && seatId && verticalId) preloadDeal({ clusterId, seatId, verticalId });
  }, [clusterId, seatId, verticalId]);

  // A seller who already runs a deal and opens setup has found parallel deals: the switcher tip never needs to fire.
  const hasDeal = Boolean(state && state.trajectories.length > 0);
  useEffect(() => {
    if (hasDeal) completeOnboarding('onb_deal_switcher');
  }, [hasDeal]);

  if (!state) return <Loading />;
  const isArena = mode === 'arena';
  const isCluster = step === 'cluster';
  const index = STEPS.indexOf(step);
  // The bar moves on the tap, not 260ms later when the next step slides in (Round 7, B-022).
  const picked = Boolean(step === 'cluster' ? clusterId : step === 'seat' ? seatId : verticalId);
  const seats = clusterId ? seatsFor(competition, clusterId) : [];
  const seat = seats.find((player) => player.id === seatId);
  // The rival this deal is played against: the picked case's, else the company's deal for the industry, else its usual rival.
  const rivalId = (verticalId ? casesFor(seatId, verticalId)[0]?.rival : undefined) ?? (clusterId && verticalId && seatId ? curriculum.seatDeals[`${clusterId}__${verticalId}__${seatId}`]?.rival : undefined) ?? seat?.rival;
  const rival = clusterId ? playerById(competition, clusterId, rivalId) : undefined;
  // Industries where the company's own deal is written (lines and traps theirs), else the layer's shared deal.
  const ownDeal = (id: VerticalId) =>
    Boolean(clusterId && seatId && (curriculum.seatDeals[`${clusterId}__${id}__${seatId}`] || curriculum.arcs[`${clusterId}__${id}__${seatId}`]));
  // "Tailored" means a bespoke case built for this company in this industry (the CBA case), never a reworded shared deal
  // (Benney, 2026-12-06: Insurance is not tailored).
  const tailored = (id: VerticalId) => casesFor(seatId, id).length > 0;
  const tracks = caseTracks(seatId);
  // One tap on steps 1 and 2: the pick shows its tick for a beat, then the next step slides in. No Continue button.
  const pickCluster = (id: ClusterId) => {
    clearAdvance();
    if (id !== clusterId) setSeatId(null);
    setClusterId(id);
    advanceTimerRef.current = window.setTimeout(() => {
      advanceTimerRef.current = null;
      setStep('seat');
    }, 260);
  };
  const pickSeat = (id: string) => {
    clearAdvance();
    setSeatId(id);
    // A company that sells into one industry only (Harvey: law firms) arrives with it picked.
    const only = seatVerticals(seats.find((player) => player.id === id));
    setVerticalId(only.length === 1 ? only[0]! : null);
    advanceTimerRef.current = window.setTimeout(() => {
      advanceTimerRef.current = null;
      setStep('vertical');
    }, 260);
  };

  const launchDeal = (deal: CatalogDeal) => {
    clearAdvance();
    update((current) => addOrActivateTrajectory(current, deal.clusterId, deal.verticalId, [], undefined, deal.seatId));
    router.push('/path');
  };

  const launchChallenge = () => {
    const pick = pickChallengeDeal(catalog, playedKeys);
    if (pick) launchDeal(pick);
  };

  const finish = () => {
    clearAdvance();
    if (!clusterId || !seatId || !verticalId) return;
    update((current) => addOrActivateTrajectory(current, clusterId, verticalId, [], undefined, seatId));
    router.push('/path');
  };

  return (
    // Setup opens on the threshold of the building (2026-12-21): the same scene pattern as the huddle.
    <div className="scene relative isolate bg-deep">
    <SceneBackdrop scene="start" />
    <FocusScreen
      layout="board"
      pinFooter
      top={
        <StepBar
          exitHref={isArena || isCluster ? (state.trajectories.length > 0 ? '/path' : '/') : undefined}
          onBack={
            isArena
              ? () => setMode('guided')
              : isCluster
                ? undefined
                : () => {
                    clearAdvance();
                    setStep(STEPS[index - 1]!);
                  }
          }
          center={
            // flow-progress holds a real width in the bar's auto-sized centre column; a bare w-full collapsed to 0px
            // there, so the desktop setup showed no progress at all (audit 2026-12-05).
            <div className="flow-progress">
              {isArena ? (
                <span className="text-small font-medium tabular-nums text-slate">All {catalog.length} deals</span>
              ) : (
                <SegmentedProgressBar completed={index + (picked ? 1 : 0)} total={STEPS.length} variant="green" className="flex-1" />
              )}
            </div>
          }
        />
      }
      footer={
        isArena || step !== 'vertical' ? undefined : (
          <div className="mx-auto w-full max-w-stage sm:flex sm:justify-end">
            <button type="button" className="btn-primary sm:w-auto sm:px-10" disabled={!verticalId} onClick={finish}>
              Start my path <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        )
      }
    >
      <div className={`mx-auto flex w-full ${isArena ? 'max-w-options' : 'max-w-stage'} flex-1 flex-col justify-center py-4 lg:py-8`}>
        <div className="lit-set flex flex-col rounded-card border border-tableHairline p-5 shadow-sm lg:p-8">
          <div key={isArena ? 'arena' : step} data-measure="" className="flex animate-rise flex-col gap-2">
            <h1 className="t-title max-w-column">{isArena ? `Explore all ${catalog.length} deals` : TITLES[step]}</h1>
            <p className="t-small max-w-column text-slate">
              {isArena ? 'Filter by stack layer, industry, or rival — or drop cold into an unplayed room.' : SUBTITLES[step]}
            </p>
            {/* Frames the loop before the first pick (onboarding, 2026-12-19): the deal arc, its signals, where it saves. */}
            {!isArena && step === 'cluster' && (
              <p data-start-loop="" className="t-small max-w-column font-medium tabular-nums text-charcoal">
                {fillCue(curriculum.room.onboarding.start_line, { meetings: DEAL_MEETINGS, signals: SIGNAL_IDS.length })}
              </p>
            )}
          </div>

          {!isArena && step === 'vertical' && seat && (
            <div className="mt-4 flex animate-rise flex-col gap-1.5 rounded-panel border border-hairline bg-deep p-3 xl:flex-row xl:flex-wrap xl:items-baseline xl:gap-x-8" aria-label="Your seat">
              <span className="t-small font-medium text-ink">Your seat · {seat.name}</span>
              <p className="text-body font-medium">{seat.value}</p>
              {rival && <span className="t-small">Main rival: {rival.name}</span>}
              {verticalId && clusterId && !ownDeal(verticalId) && <span className="t-small">Shared {sharedDealName(curriculum, clusterId, verticalId, seat.id)} deal</span>}
            </div>
          )}

          {isArena ? (
            <DealArena
              catalog={catalog}
              playedKeys={playedKeys}
              onLaunch={launchDeal}
              onChallenge={launchChallenge}
              onBackToGuided={() => setMode('guided')}
            />
          ) : isCluster ? (
            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2" role="group" aria-label="AI categories">
              {CLUSTER_IDS.map((id, idx) => {
                const item = curriculum.clusters[id];
                const pressed = clusterId === id;
                const orphan = CLUSTER_IDS.length % 2 === 1 && idx === CLUSTER_IDS.length - 1;
                return (
                  <button
                    key={id}
                    type="button"
                    className={`choice ${orphan ? 'sm:col-span-2' : ''}`}
                    aria-pressed={pressed}
                    onClick={() => pickCluster(id)}
                  >
                    <ChoiceTile>
                      {/* The layer's inked emblem (2026-12-21, Benney's Nano Banana batch 2). */}
                      <img {...emblemArt(id)} alt="" data-emblem={id} className="h-9 w-9 object-contain" />
                    </ChoiceTile>
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="t-heading text-ink">{item.display_name}</span>
                    </span>
                    {pressed ? <Tick pressed /> : <span className="h-6 w-6 shrink-0" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          ) : step === 'seat' ? (
            <div className="seat-grid mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2" role="group" aria-label="Companies">
              {seats.map((player) => {
                const pressed = seatId === player.id;
                const industries = seatVerticals(player);
                return (
                  <button
                    key={player.id}
                    type="button"
                    className="choice"
                    aria-pressed={pressed}
                    onClick={() => pickSeat(player.id)}
                  >
                    <ChoiceTile>
                      <CompanyLogo id={player.id} name={player.name} size="tile" />
                    </ChoiceTile>
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="t-heading text-ink">{player.name}</span>
                      <span className="t-small text-slate">{player.tagline}</span>
                      {industries.length === 1 && (
                        <span className="t-small text-slate">
                          {curriculum.verticals[industries[0]!]?.short_name} only
                        </span>
                      )}
                    </span>
                    {pressed ? <Tick pressed /> : <span className="h-6 w-6 shrink-0" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="choice-board mt-5" role="group" aria-label="Industries" data-count={seatVerticals(seat).length + tracks.length}>
              {seatVerticals(seat).map((id) => {
                const item = curriculum.verticals[id];
                return (
                  <IndustryChoice
                    key={id}
                    glyph={item.glyph}
                    title={item.short_name}
                    tags={casesFor(seatId, id).map((own) => own.tag)}
                    veto={clusterId ? dealAccount(curriculum, clusterId, id, seatId ?? undefined).veto.role : item.veto_holder.role}
                    tailored={tailored(id)}
                    pressed={verticalId === id}
                    onPick={() => setVerticalId(id)}
                  />
                );
              })}
              {/* A company's case track (Mistral: Public Sector), right after its live case and tagged: each live case is a one-tap
                  pick that opens its own path; a case still in build says it opens next. Tailored first, so bespoke cases lead. */}
              {tracks.map(({ track, cases }) => {
                const inTrack = cases.some((item) => item.vertical === verticalId);
                // A track holding one live case (Wonderful: Telco, Telstra) is one industry: it gets the same tile as Banking or
                // Insurance, not a nested card (Benney, 2026-12-07: "formatting is buggy on telco").
                const solo = cases.length === 1 && cases[0]!.status === 'live' && cases[0]!.vertical ? cases[0]! : null;
                if (solo) {
                  return (
                    <IndustryChoice
                      key={track}
                      glyph={solo.track_glyph}
                      title={track}
                      tags={[solo.tag]}
                      veto={dealAccount(curriculum, solo.cluster, solo.vertical!, solo.seat).veto.role}
                      tailored
                      pressed={inTrack}
                      onPick={() => setVerticalId(solo.vertical!)}
                    />
                  );
                }
                return (
                  <div key={track} className="choice order-1" data-tailored="true" role="group" aria-label={track} data-pressed={inTrack ? 'true' : undefined}>
                    <span className="flex w-full items-start justify-between gap-3">
                      <ChoiceTile>
                        {cases[0]?.track_glyph ? (
                          <Glyph name={cases[0].track_glyph} className="h-6 w-6" strokeWidth={1.5} />
                        ) : (
                          <Landmark className="h-6 w-6" strokeWidth={1.5} />
                        )}
                      </ChoiceTile>
                      <span className="text-small font-medium whitespace-nowrap rounded-full bg-profit-soft px-3 py-1 text-profit-ink">Tailored</span>
                    </span>
                    <span className="flex w-full min-w-0 flex-1 flex-col gap-2">
                      <span className="t-heading text-ink">{track}</span>
                      {cases.map((item) =>
                        item.status === 'live' && item.vertical ? (
                          <button
                            key={item.id}
                            type="button"
                            aria-pressed={verticalId === item.vertical}
                            onClick={() => setVerticalId(item.vertical!)}
                            className={`flex min-h-tap w-full items-center justify-between gap-2 rounded-panel border bg-paper px-3 py-2 text-left transition hover:border-ink ${verticalId === item.vertical ? 'border-ink' : 'border-hairline'}`}
                          >
                            <span className="flex min-w-0 flex-col">
                              <span className="t-small font-medium">{item.label}</span>
                              <span className="text-small font-medium text-slate">{dealAccount(curriculum, item.cluster, item.vertical, item.seat).veto.role} holds the veto</span>
                            </span>
                            {verticalId === item.vertical && <Tick pressed />}
                          </button>
                        ) : (
                          <span key={item.id} className="flex min-h-tap items-center justify-between gap-2 rounded-panel border border-dashed border-rule-strong px-3 py-2">
                            <span className="t-small font-medium text-slate">{item.label}</span>
                            <span className="text-small font-medium text-slate">Opens next</span>
                          </span>
                        )
                      )}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          {!isArena && (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-4">
              <button
                type="button"
                data-open-arena=""
                onClick={() => {
                  clearAdvance();
                  setMode('arena');
                }}
                className="btn-quiet btn-small sm:w-auto"
              >
                <LayoutGrid className="h-4 w-4" aria-hidden="true" />
                Explore all {catalog.length} deals
              </button>
              <button
                type="button"
                data-challenge-me=""
                onClick={launchChallenge}
                className="btn-quiet btn-small sm:w-auto"
              >
                <Shuffle className="h-4 w-4" aria-hidden="true" />
                Challenge me
              </button>
            </div>
          )}
        </div>
      </div>
    </FocusScreen>
    </div>
  );
}

/** One line under every title, so the three steps read as one flow. */
const SUBTITLES: Record<Step, string> = {
  cluster: 'Pick the layer of the AI stack you sell.',
  seat: 'Sets your rival and buying committee.',
  vertical: 'Start with one. Add more industries any time from your path.'
};

const TITLES: Record<Step, string> = {
  cluster: 'What are you selling?',
  seat: 'Who do you sell for?',
  vertical: 'Who are you selling into?'
};

/**
 * One selection grammar on every pick in setup (audit 2026-12-05): ink border and an ink tick on paper. Ink marks
 * selection everywhere in the app; pillar and category colours are identity only.
 */
/** The pick's tick. An unpicked card holds an empty slot of the same size, so picking never rewraps the label. */
function Tick({ pressed }: { pressed: boolean }) {
  return (
    <span
      className={`choice-tick grid h-6 w-6 shrink-0 place-items-center rounded-full ${pressed ? 'bg-ink text-white' : 'border-2 border-rule-strong'}`}
      aria-hidden="true"
    >
      {pressed && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
    </span>
  );
}

/** One 48px tile for every symbol in setup: category glyphs, company marks and industry glyphs alike. */
function ChoiceTile({ children }: { children: ReactNode }) {
  return (
    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-tile border border-hairline bg-deep text-ink" aria-hidden="true">
      {children}
    </span>
  );
}

/** One industry tile on the setup board: a layer industry, or a case track with a single live case. */
function IndustryChoice({
  glyph,
  title,
  tags,
  veto,
  tailored,
  pressed,
  onPick
}: {
  glyph?: GlyphId;
  title: string;
  tags: string[];
  veto: string;
  tailored: boolean;
  pressed: boolean;
  onPick: () => void;
}) {
  return (
    <button
      type="button"
      className={`choice ${tailored ? 'order-first' : 'order-2'}`}
      data-tailored={tailored ? 'true' : undefined}
      aria-pressed={pressed}
      onClick={onPick}
    >
      <span className="flex w-full items-start justify-between gap-3">
        <ChoiceTile>
          {glyph ? <Glyph name={glyph} className="h-6 w-6" strokeWidth={1.5} /> : <Landmark className="h-6 w-6" strokeWidth={1.5} />}
        </ChoiceTile>
        <span className="flex items-center gap-2">
          {tailored && <span className="text-small font-medium whitespace-nowrap rounded-full bg-profit-soft px-3 py-1 text-profit-ink">Tailored</span>}
          {pressed ? <Tick pressed /> : <span className="h-6 w-6 shrink-0" aria-hidden="true" />}
        </span>
      </span>
      <span className="flex w-full min-w-0 flex-1 flex-col gap-1.5">
        <span className="t-heading text-ink">{title}</span>
        {/* A company's own case names its account in one short line; the full story waits on the path. */}
        {tags.map((tag) => (
          <span key={tag} className="t-small font-medium">{tag}</span>
        ))}
        {/* The veto holder of this layer's deal in the industry, who really sits in the room (QA 2026-11-30, A-004, A-005). */}
        <span className="t-small">{veto} holds the veto</span>
      </span>
    </button>
  );
}
