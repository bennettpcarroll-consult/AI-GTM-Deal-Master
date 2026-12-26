'use client';

import Link from 'next/link';
import { lazy, Suspense } from 'react';
import { ArrowRight, Check, ChevronDown } from 'lucide-react';
import { AppShell } from '@/components/app-shell';
import { PageShellHeader, WorkspacePage } from '@/components/layout/workspace-page';
import { Loading } from '@/components/ui';
import { completeOnboarding, HintStrip, useOnboardingCue } from '@/components/onboarding';
import { loadCurriculum } from '@/lib/curriculum/load';
import { dayKey } from '@/lib/engagement';
import { forecastAccuracy } from '@/lib/forecast-call';
import { catalogueFor, moduleForMeeting, moduleHref, nextMeeting, type MarketModule, type ModuleKind } from '@/lib/modules';
import { dueSharpen } from '@/lib/sharpen';
import type { AppState } from '@/lib/store';
import { useAppState } from '@/lib/use-app-state';
import { spotArt } from '@/lib/art';

/** Only a seller with a deal behind them has a record, so nobody else downloads it. */
const CareerRecord = lazy(() => import('@/components/career-record').then((module) => ({ default: module.CareerRecord })));

const fill = (template: string, values: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ''));




/** One module row: title and subject, optional inline Up Next tag, then done (with the score) or Start. */
function ModuleRow({
  module,
  state,
  label,
  upNextLabel
}: {
  module: MarketModule;
  state: AppState;
  label: { done: string; start: string; inDeal: string };
  upNextLabel?: string;
}) {
  const result = state.modules?.[module.id];
  return (
    <li data-next-module={upNextLabel ? module.id : undefined}>
      <Link
        href={moduleHref(module.id)}
        onClick={() => completeOnboarding('onb_skills_intro')}
        data-module-row={module.kind}
        data-done={result ? '' : undefined}
        data-deal-linked={upNextLabel || module.inDeal ? '' : undefined}
        // What the live deal needs carries a forest editorial rule (2026-12-21 audit; was violet), so high-leverage prep reads first.
        className={`flex min-h-tap items-center justify-between gap-4 rounded-panel px-3 py-3 transition duration-quick ease-settle ${
          upNextLabel
            ? 'border border-l-2 border-forest/25 border-l-forest bg-forest-soft/40 hover:bg-forest-soft/70'
            : module.inDeal
              ? 'border-l-2 border-l-forest bg-deep/90 hover:bg-deep'
              : 'hover:bg-deep'
        }`}
      >
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="flex flex-wrap items-center gap-2">
            <span className="t-body font-medium text-ink">{module.title}</span>
            {upNextLabel && (
              <span className="rounded-full bg-forest-soft px-2 py-0.5 text-small font-medium text-forest-ink">
                {upNextLabel}
              </span>
            )}
          </span>
          <span className="t-small line-clamp-2 text-slate">
            {module.inDeal && <span data-in-deal="" className="font-medium text-ink">{label.inDeal} · </span>}
            {module.subject}
          </span>
        </span>
        {result ? (
          <span className="inline-flex shrink-0 items-center gap-1 t-small tabular-nums text-profit-ink">
            <Check className="h-4 w-4" aria-hidden="true" />
            {result.right}/{result.of}
          </span>
        ) : (
          <span className="inline-flex shrink-0 items-center gap-1 t-small font-medium text-forest-ink">
            {label.start}
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        )}
      </Link>
    </li>
  );
}

/**
 * Skills is the market (Round 13, T1): regulation, competition and how each industry buys as focused training modules.
 * Balanced two-column library: Competition on the left, Regulation and Market stacked on the right. The module the next
 * meeting needs is highlighted inline inside its shelf so nothing is duplicated in a billboard above it.
 */
export default function SkillsPage() {
  const { state } = useAppState();
  const curriculum = loadCurriculum();
  const words = curriculum.room.modules;
  // What Skills is for, once, under the title (onboarding, 2026-12-19); starting any module retires it.
  const introCue = useOnboardingCue(state?.trajectories.some((candidate) => candidate.id === state.activeTrajectoryId) ? 'onb_skills_intro' : null);
  const intro = curriculum.room.onboarding.skills_intro;

  if (!state) return <Loading />;

  const trajectory = state.trajectories.find((candidate) => candidate.id === state.activeTrajectoryId);
  const repsOpen = state.trajectories.some((candidate) => candidate.sessions.length > 0);
  const due = trajectory ? dueSharpen(state, trajectory.id, dayKey()).length : 0;

  if (!trajectory) {
    return (
      <AppShell state={state} trajectory={trajectory}>
        <WorkspacePage>
          <PageShellHeader title={words.label} />
          <Link href="/start" className="btn-primary self-start sm:px-10">
            {words.start}
          </Link>
        </WorkspacePage>
      </AppShell>
    );
  }

  // The headline skill: calls that matched the evidence, across every deal.
  const accuracy = forecastAccuracy(state.trajectories);
  // Once a deal is over the record below carries it.
  const career = state.trajectories.some((deal) => deal.ending || deal.finalReview?.passed);
  const catalogue = catalogueFor(curriculum, trajectory);
  const meeting = nextMeeting(curriculum, state, trajectory);
  const next = meeting ? moduleForMeeting(curriculum, trajectory, meeting.targets) : undefined;
  const nextLabel = meeting ? fill(words.next, { n: meeting.n }) : undefined;
  const label = { done: words.done, start: words.start, inDeal: curriculum.room.deal_intel.in_deal };

  const shelf = (kind: ModuleKind, modules: MarketModule[]) => {
        // Rivals are all this path's own; rules and buying lead with this path's industry, the rest fold away.
    const own = kind === 'competition' ? modules : modules.filter((item) => item.id.endsWith(`:${trajectory.verticalId}`));
    const rest = kind === 'competition' ? [] : modules.filter((item) => !own.includes(item));
    return (
      <section key={kind} data-shelf={kind} aria-label={words[kind]} className="flex flex-col gap-2 rounded-card border border-hairline bg-paper p-5 shadow-sm">
        <h2 className="flex items-center gap-3 t-heading text-ink">
          {/* Each shelf's painted spot (2026-12-21, Benney's Nano Banana batches). */}
          <img data-shelf-spot={kind} {...spotArt(kind)} alt="" aria-hidden="true" className="h-12 w-16 shrink-0 object-contain" />
          {words[kind]}
        </h2>
        {kind === 'competition' && own.length === 0 ? (
          <Link href="/path" className="t-small font-medium text-forest-ink hover:underline">
            {words.pick_company}
          </Link>
        ) : (
          <ul className="flex flex-col gap-1">
            {own.map((item) => (
              <ModuleRow
                key={item.id}
                module={item}
                state={state}
                label={label}
                upNextLabel={next?.id === item.id ? nextLabel : undefined}
              />
            ))}
          </ul>
        )}
        {rest.length > 0 && (
          <details className="group border-t border-hairline pt-2">
            <summary className="flex cursor-pointer list-none items-center gap-2 px-3 py-2 t-small font-medium text-slate hover:text-ink [&::-webkit-details-marker]:hidden">
              {fill(words.other, { n: rest.length })}
              <ChevronDown className="h-4 w-4 transition duration-quick ease-settle group-open:rotate-180" aria-hidden="true" />
            </summary>
            <ul className="flex flex-col gap-1">
              {rest.map((item) => (
                <ModuleRow key={item.id} module={item} state={state} label={label} />
              ))}
            </ul>
          </details>
        )}
      </section>
    );
  };

  return (
    <AppShell state={state} trajectory={trajectory} backdrop="skills">
      <WorkspacePage>
        <PageShellHeader
          title={words.label}
          actions={accuracy.of > 0 && !career && <span data-forecast-accuracy="" className="t-body font-medium tabular-nums text-ink">{fill(curriculum.room.forecast_call.accuracy, accuracy)}</span>}
        />
        {introCue && <HintStrip id={introCue} title={intro.title} body={intro.body} onDismiss={() => completeOnboarding('onb_skills_intro')} />}

        {repsOpen && due > 0 && (
          <Link href="/reps" data-due="" className="flex min-h-tap items-center justify-between gap-4 rounded-card border border-forest/25 bg-forest-soft/50 px-5 py-3 shadow-sm transition duration-quick ease-settle hover:bg-forest-soft">
            <span className="flex min-w-0 items-center gap-3">
              <img data-reps-spot="" {...spotArt('cadence-ledger')} alt="" aria-hidden="true" className="h-10 w-14 shrink-0 object-contain" />
              <span className="t-body font-medium text-forest-ink">{fill(words.due, { n: due })}</span>
            </span>
            <ArrowRight className="h-4 w-4 text-forest-ink" aria-hidden="true" />
          </Link>
        )}

        {career && (
          <Suspense fallback={null}>
            <CareerRecord curriculum={curriculum} trajectories={state.trajectories} />
          </Suspense>
        )}

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:items-start">
          {shelf('competition', catalogue.competition)}
          <div className="flex flex-col gap-5">
            {shelf('regulation', catalogue.regulation)}
            {shelf('market', catalogue.market)}
          </div>
        </div>
      </WorkspacePage>
    </AppShell>
  );
}
