'use client';

import Link from 'next/link';
import { ArrowRight, Check, ChevronDown, Landmark, Swords, TrendingUp, type LucideIcon } from 'lucide-react';
import { AppShell } from '@/components/app-shell';
import { PageShellHeader, WorkspacePage } from '@/components/layout/workspace-page';
import { Loading } from '@/components/ui';
import { loadCurriculum } from '@/lib/curriculum/load';
import { dayKey } from '@/lib/engagement';
import { catalogueFor, moduleForMeeting, moduleHref, nextMeeting, type MarketModule, type ModuleKind } from '@/lib/modules';
import { dueSharpen } from '@/lib/sharpen';
import type { AppState } from '@/lib/store';
import { useAppState } from '@/lib/use-app-state';

const fill = (template: string, values: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ''));

const SHELF_ICON: Record<ModuleKind, LucideIcon> = { competition: Swords, regulation: Landmark, market: TrendingUp };


/** One module row: title and subject, then done (with the score) or Start. */
function ModuleRow({ module, state, label }: { module: MarketModule; state: AppState; label: { done: string; start: string; inDeal: string } }) {
  const result = state.modules?.[module.id];
  return (
    <li>
      <Link
        href={moduleHref(module.id)}
        data-module-row={module.kind}
        data-done={result ? '' : undefined}
        className="flex min-h-tap items-center justify-between gap-4 rounded-panel px-3 py-3 hover:bg-deep"
      >
        <span className="flex min-w-0 flex-col">
          <span className="t-body font-medium text-ink">{module.title}</span>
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
          <span className="inline-flex shrink-0 items-center gap-1 t-small font-medium text-ink">
            {label.start}
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        )}
      </Link>
    </li>
  );
}

/**
 * Skills is the market (Round 13, T1: Grok and Claude 2 of 2; Benney 2026-12-14: "the skills tab is where you really
 * deeply understand the regulation of the market, the compliance and competitive dynamics"). The deal lives on the
 * Deal tab; this tab holds only what is true in the market the deal is sold into: the module the next meeting needs,
 * what is due again, then three shelves (Competition, Regulation, Market). Progress scoreboards left with Round 13.
 */
export default function SkillsPage() {
  const { state } = useAppState();
  const curriculum = loadCurriculum();
  const words = curriculum.room.modules;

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

  const catalogue = catalogueFor(curriculum, trajectory);
  const meeting = nextMeeting(curriculum, state, trajectory);
  const next = meeting ? moduleForMeeting(curriculum, trajectory, meeting.targets) : undefined;
  const label = { done: words.done, start: words.start, inDeal: curriculum.room.deal_intel.in_deal };

  const shelf = (kind: ModuleKind, modules: MarketModule[]) => {
    const Icon = SHELF_ICON[kind];
    // Rivals are all this path's own; rules and buying lead with this path's industry, the rest fold away.
    const own = kind === 'competition' ? modules : modules.filter((item) => item.id.endsWith(`:${trajectory.verticalId}`));
    const rest = kind === 'competition' ? [] : modules.filter((item) => !own.includes(item));
    return (
      <section key={kind} data-shelf={kind} aria-label={words[kind]} className="flex flex-col gap-2 rounded-card border border-hairline bg-paper p-4 shadow-sm">
        <h2 className="flex items-center gap-2 t-heading">
          <Icon className="h-5 w-5 text-slate" aria-hidden="true" />
          {words[kind]}
        </h2>
        {kind === 'competition' && own.length === 0 ? (
          <Link href="/path" className="t-small font-medium text-ink hover:underline">
            {words.pick_company}
          </Link>
        ) : (
          <ul className="flex flex-col">
            {own.map((item) => (
              <ModuleRow key={item.id} module={item} state={state} label={label} />
            ))}
          </ul>
        )}
        {rest.length > 0 && (
          <details className="group border-t border-hairline pt-2">
            <summary className="flex cursor-pointer list-none items-center gap-2 px-3 py-2 t-small font-medium text-slate [&::-webkit-details-marker]:hidden">
              {fill(words.other, { n: rest.length })}
              <ChevronDown className="h-4 w-4 transition duration-quick ease-settle group-open:rotate-180" aria-hidden="true" />
            </summary>
            <ul className="flex flex-col">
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
    <AppShell state={state} trajectory={trajectory}>
      <WorkspacePage>
        <PageShellHeader title={words.label} />

        {next && meeting && (
          <section data-next-module={next.id} aria-label={fill(words.next, { n: meeting.n })} className="lit-set flex flex-col gap-3 rounded-card border border-tableHairline px-5 py-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 flex-col gap-0.5">
              <p className="t-small font-medium text-slate">
                {fill(words.next, { n: meeting.n })}
                {' · '}
                <span className="font-medium text-ink">{next.title}</span>
              </p>
              <p className="t-small text-slate">{next.subject}</p>
            </div>
            <Link href={moduleHref(next.id)} className="btn-primary shrink-0 sm:w-auto sm:px-6">
              {state.modules?.[next.id] ? words.again : words.start}
            </Link>
          </section>
        )}

        {repsOpen && due > 0 && (
          <Link href="/reps" data-due="" className="flex min-h-tap items-center justify-between gap-4 rounded-card border border-hairline bg-paper px-5 py-4 shadow-sm hover:bg-deep">
            <span className="t-body font-medium text-ink">{fill(words.due, { n: due })}</span>
            <ArrowRight className="h-4 w-4 text-slate" aria-hidden="true" />
          </Link>
        )}

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 lg:items-start">
          {shelf('competition', catalogue.competition)}
          {shelf('regulation', catalogue.regulation)}
          {shelf('market', catalogue.market)}
        </div>
      </WorkspacePage>
    </AppShell>
  );
}
