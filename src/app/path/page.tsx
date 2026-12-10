'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowRight, Check, ChevronDown, ChevronRight, Lock } from 'lucide-react';
import { AppShell } from '@/components/app-shell';
import { Glyph } from '@/components/glyph';
import { PageShellHeader, WorkspacePage } from '@/components/layout/workspace-page';
import { play } from '@/components/sound';
import { PillarIcon } from '@/components/pillar-icon';
import { RolePortrait } from '@/components/reveal/role-portrait';
import { SeatStrip } from '@/components/seat-strip';
import { Loading, VendorBadge } from '@/components/ui';
import { loadCompetition, seatById } from '@/lib/competition';
import { loadCurriculum } from '@/lib/curriculum/load';
import { pathFor, progressBeat, type PathNode, type ProgressBeat } from '@/lib/path';
import { DealTrophyPlaque } from '@/components/trophy/deal-trophy-plaque';
import { deriveDealTrophy, loadSellerProfile } from '@/lib/trophy';
import { assignRoomArchetypes, assignmentForRole, firstNameForRole } from '@/lib/role-archetypes';
import { setReviewer, tierUnlocked } from '@/lib/store';
import { useAppState } from '@/lib/use-app-state';

export default function PathPage() {
  const { state, update } = useAppState();
  const curriculum = loadCurriculum();
  const ready = Boolean(state);
  const [doneHref, setDoneHref] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(true);

  useEffect(() => {
    const done = new URLSearchParams(window.location.search).get('done');
    if (!done) return;
    window.history.replaceState(null, '', window.location.pathname);
    setDoneHref(done);
    setRevealed(false);
  }, []);

  const activeTrajectory = state?.trajectories.find((candidate) => candidate.id === state.activeTrajectoryId);
  const beat: ProgressBeat | null = state && activeTrajectory ? progressBeat(pathFor(curriculum, state, activeTrajectory), doneHref) : null;
  const playing = Boolean(beat);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      setRevealed(true);
      play('tick', state?.sound !== false);
    }, 450);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing]);

  useEffect(() => {
    if (!ready) return;
    const current = document.querySelector('[data-current="true"]');
    if (!current) return;
    const { top, bottom } = current.getBoundingClientRect();
    if (top < 80 || bottom > window.innerHeight - 96) current.scrollIntoView({ block: 'nearest' });
  }, [ready]);

  if (!state) return <Loading />;
  const trajectory = state.trajectories.find((candidate) => candidate.id === state.activeTrajectoryId);

  if (!trajectory) {
    return (
      <AppShell state={state}>
        <div className="card mt-6 flex flex-col items-start gap-3 p-6">
          <h1 className="t-heading font-medium">No path yet</h1>
          <p className="t-body text-slate">Pick what you sell and who you sell to, and your path appears here.</p>
          <Link href="/start" className="btn-lit mt-2">
            Get started
          </Link>
        </div>
      </AppShell>
    );
  }

  const allNodes = pathFor(curriculum, state, trajectory);
  const scenario = curriculum.scenarios[`${trajectory.clusterId}__${trajectory.verticalId}`];
  const cluster = curriculum.clusters[trajectory.clusterId];
  const vertical = curriculum.verticals[trajectory.verticalId];
  const comp = loadCompetition();
  const activeSeat = trajectory.seatId ? seatById(comp, trajectory.clusterId, trajectory.seatId) : undefined;
  const headerContext = `${activeSeat?.name ?? cluster.display_name} × ${vertical.short_name}`;

  const held = Boolean(beat) && !revealed;
  const staged = (node: PathNode): PathNode =>
    !held || !beat ? node : node.key === beat.node.key && node.href === beat.node.href ? { ...node, state: 'open' } : node.state === 'current' ? { ...node, state: 'locked' } : node;
  const fresh = !allNodes.some(({ nodes }) => nodes.some((node) => node.state === 'done'));

  return (
    <AppShell state={state} trajectory={trajectory}>
      <WorkspacePage>
        <PageShellHeader title="Path" context={headerContext} />

        {state.reviewer && (
          <p className="t-small flex items-center justify-between gap-3 rounded-full bg-deep px-4 py-2 font-medium text-ink lg:border lg:border-hairline lg:bg-paper">
            Reviewer mode · all pillars open
            <button type="button" className="underline underline-offset-2" onClick={() => update((current) => setReviewer(current, false))}>
              Exit
            </button>
          </p>
        )}

        <div className="path-grid">
          <div className="flex min-w-0 flex-col gap-4">
            <div className="xl:hidden">
              <SeatStrip curriculum={curriculum} state={state} trajectory={trajectory} update={update} />
            </div>

            {allNodes.map(({ tier, pillar, nodes }) => {
              const rubric = curriculum.rubrics[tier];
              const unlocked = tierUnlocked(trajectory, tier, state.reviewer);
              const passedSteps = nodes.filter((node) => node.state === 'done').length;
              const shownSteps = held && beat?.tier === tier ? beat.before : passedSteps;
              const complete = passedSteps === nodes.length;
              const stage = pillar?.stage ?? rubric.transition_banner.title;

              const trail = (
                <ol className="flex flex-col">
                  {nodes.map((node, index) => {
                    const sNode = staged(node);
                    const isLast = index === nodes.length - 1;
                    const beatKind =
                      beat?.node.key === node.key && beat.tier === tier
                        ? 'done'
                        : node.state === 'current' && beat
                          ? 'next'
                          : undefined;

                    return (
                      <StepSpineRow
                        key={node.key}
                        node={sNode}
                        fresh={fresh}
                        isLast={isLast}
                        beat={beatKind}
                      />
                    );
                  })}
                </ol>
              );

              if (!unlocked || complete) {
                return (
                  <details key={tier} className="group">
                    <summary
                      className="flex cursor-pointer list-none items-center gap-4 rounded-panel border border-hairline bg-paper p-4 shadow-sm [&::-webkit-details-marker]:hidden"
                      aria-label={`Pillar ${rubric.pillar}, ${rubric.role_title}, ${complete ? 'complete' : 'locked'}`}
                    >
                      <span
                        className={`relative grid h-10 w-10 shrink-0 place-items-center rounded-tile border ${
                          complete ? 'border-profit bg-profit-soft text-profit-ink' : 'border-hairline bg-deep/50 text-slate'
                        }`}
                        aria-hidden="true"
                      >
                        {complete ? <Check className="h-4 w-4" strokeWidth={1.75} /> : <PillarIcon name={rubric.icon} className="h-4 w-4" />}
                        {!complete && (
                          <span className="absolute -bottom-1 -right-1 grid h-4 w-4 place-items-center rounded-full border border-hairline bg-paper text-slate">
                            <Lock className="h-2.5 w-2.5" strokeWidth={1.75} />
                          </span>
                        )}
                      </span>
                      <span className="flex flex-1 flex-col leading-tight">
                        <span className="t-label text-slate">Pillar {rubric.pillar}</span>
                        <span className="t-body font-medium text-ink">{rubric.role_title}</span>
                      </span>
                      <ChevronDown className="h-4 w-4 text-slate transition group-open:rotate-180" strokeWidth={1.5} aria-hidden="true" />
                    </summary>
                    <div className="px-6 py-4">{trail}</div>
                  </details>
                );
              }

              return (
                <section
                  key={tier}
                  className="overflow-hidden rounded-card border border-hairline bg-paper shadow-sm"
                  aria-labelledby={`pillar-${tier}`}
                >
                  {/* Unboxed Pillar Header */}
                  <header className="border-b border-hairline px-6 pb-5 pt-6">
                    <div className="flex items-center justify-between gap-4">
                      <p className="t-label text-slate">
                        Pillar {rubric.pillar} · {rubric.role_title}
                      </p>
                      <span className="t-chip font-medium tabular-nums text-scale-ink">
                        {shownSteps} / {nodes.length}
                      </span>
                    </div>
                    <h2 id={`pillar-${tier}`} className="mt-1.5 t-heading font-medium text-ink">
                      {stage}
                    </h2>
                    <div
                      className="mt-4 flex gap-1.5"
                      role="progressbar"
                      aria-label={`Pillar 0${tier} progress`}
                      aria-valuenow={shownSteps}
                      aria-valuemin={0}
                      aria-valuemax={nodes.length}
                    >
                      {nodes.map((n, idx) => (
                        <span
                          key={n.key}
                          className={`h-1 flex-1 rounded-full transition-colors ${
                            idx < shownSteps ? 'bg-scale-ink' : 'bg-deep'
                          }`}
                        />
                      ))}
                    </div>
                  </header>

                  <div className="px-6 py-5">{trail}</div>
                </section>
              );
            })}

            <DealTrophyPlaque
              trophy={deriveDealTrophy(curriculum, trajectory)}
              seller={loadSellerProfile()}
            />
          </div>

          <aside aria-label="Deal context" className="hidden xl:sticky xl:top-6 xl:flex xl:flex-col xl:gap-4">
            <SeatStrip curriculum={curriculum} state={state} trajectory={trajectory} update={update} />
            <section className="overflow-hidden rounded-card border border-hairline bg-paper divide-y divide-hairline shadow-sm" aria-label="Account overview">
              <div className="px-5 py-4">
                <p className="t-label text-slate">ACCOUNT</p>
                <p className="mt-1.5 t-small font-medium text-ink">{vertical.display_name}</p>
                <p className="mt-1 flex items-center gap-1.5 t-chip text-slate">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-scale-ink" aria-hidden="true" />
                  {cluster.display_name}
                </p>
              </div>

              {scenario?.deal?.veto_holder?.role && (() => {
                const vetoRole = scenario.deal.veto_holder.role;
                const committee = (scenario.deal.buying_committee ?? []).map((m) => ({
                  key: m.role,
                  name: m.role,
                  role: m.role
                }));
                if (!committee.some((m) => m.role === vetoRole)) {
                  committee.push({ key: vetoRole, name: vetoRole, role: vetoRole });
                }
                const assigned = assignRoomArchetypes(committee, scenario.id)[vetoRole];
                const portrait = assigned ?? assignmentForRole(vetoRole);
                const vetoName = assigned?.firstName ?? firstNameForRole(scenario.id, vetoRole);
                return (
                  <div className="px-5 py-4">
                    <p className="t-label text-slate">VETO</p>
                    <div className="mt-2 flex items-center gap-2">
                      <RolePortrait assignment={portrait} size="md" />
                      <div className="min-w-0">
                        <p className="t-small font-medium text-ink">{vetoName}</p>
                        <p className="t-chip text-slate">{vetoRole}</p>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {(() => {
                const rivalId = activeSeat
                  ? (curriculum.seatDeals[`${trajectory.clusterId}__${trajectory.verticalId}__${activeSeat.id}`]?.rival ?? activeSeat.rival)
                  : undefined;
                const rival = rivalId
                  ? comp.layers[trajectory.clusterId]?.find((p) => p.id === rivalId)
                  : comp.layers[trajectory.clusterId]?.[0];
                if (!rival) return null;
                return (
                  <Link
                    href="/competition"
                    className="flex flex-col px-5 py-4 transition hover:bg-deep/40"
                  >
                    <span className="t-label text-slate">COMPETITOR</span>
                    <span className="mt-2 flex items-center justify-between gap-2">
                      <span className="flex min-w-0 items-center gap-2">
                        <VendorBadge id={rival.id} alt={rival.name} size="sm" />
                        <span className="truncate t-small font-medium text-ink">{rival.name}</span>
                      </span>
                      <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate" strokeWidth={1.5} aria-hidden="true" />
                    </span>
                  </Link>
                );
              })()}
            </section>
          </aside>
        </div>
      </WorkspacePage>
    </AppShell>
  );
}

function StepSpineRow({
  node,
  fresh,
  isLast,
  beat
}: {
  node: PathNode;
  fresh: boolean;
  isLast: boolean;
  beat?: 'done' | 'next';
}) {
  const kindLabel = { lesson: 'Lesson', concept: 'Concept', drill: 'Drill', recap: 'Recap', review: 'Final review' }[node.kind];
  const label = `${kindLabel}: ${node.title}, ${node.state === 'current' ? (fresh ? 'start here' : 'next step') : node.state === 'open' ? 'open' : node.state}`;

  if (node.state === 'done') {
    return (
      <li className="relative pb-5 last:pb-0">
        {!isLast && (
          <span
            aria-hidden="true"
            className="absolute left-5 top-10 bottom-0 w-0.5 -translate-x-1/2 bg-scale-ink"
          />
        )}
        <Link
          href={node.href}
          aria-label={`${label}, practice again`}
          className={`group flex items-center justify-between gap-4 rounded-panel px-0.5 py-1 transition ${
            beat === 'done' ? 'animate-pop' : ''
          }`}
        >
          <span className="flex min-w-0 items-center gap-4">
            <span className="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-scale-ink bg-scale-soft text-scale-ink">
              <Check className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            </span>
            <span className="t-body font-normal text-charcoal group-hover:text-ink">{node.title}</span>
          </span>
          <span className="mr-3 h-1.5 w-1.5 shrink-0 rounded-full bg-scale-ink opacity-70 group-hover:opacity-100" aria-hidden="true" />
        </Link>
      </li>
    );
  }

  if (node.state === 'current') {
    return (
      <li
        data-current="true"
        className={`relative scroll-mb-nav scroll-mt-20 pb-5 last:pb-0 ${beat === 'next' ? 'animate-rise' : ''}`}
      >
        {!isLast && (
          <span
            aria-hidden="true"
            className="absolute left-5 top-12 bottom-0 -translate-x-1/2 border-l border-dashed border-rule-strong"
          />
        )}
        <Link
          href={node.href}
          aria-label={label}
          className="group relative -mx-3 flex items-center justify-between gap-4 rounded-panel border border-scale-ink/25 bg-scale-soft/40 px-3 py-3 shadow-sm transition-all hover:border-scale-ink/50 hover:bg-scale-soft/70"
        >
          <span className="flex min-w-0 items-center gap-4">
            <span className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center">
              <span
                aria-hidden="true"
                className="node-pulse-ring absolute inset-0 rounded-full bg-scale-ink/30"
              />
              <span className="relative flex h-10 w-10 items-center justify-center rounded-full bg-scale-ink text-white shadow-sm">
                <Glyph name={node.glyph} className="h-4 w-4" strokeWidth={1.75} />
              </span>
            </span>
            <span className="t-body font-medium text-ink">{node.title}</span>
          </span>
          <ArrowRight className="h-4 w-4 shrink-0 text-scale-ink transition-transform duration-quick group-hover:translate-x-0.5" strokeWidth={1.75} aria-hidden="true" />
        </Link>
      </li>
    );
  }

  if (node.state === 'open') {
    return (
      <li className="relative pb-5 last:pb-0">
        {!isLast && (
          <span
            aria-hidden="true"
            className="absolute left-5 top-10 bottom-0 -translate-x-1/2 border-l border-dashed border-rule-strong"
          />
        )}
        <Link
          href={node.href}
          aria-label={label}
          className="group flex items-center gap-4 py-1 pl-1"
        >
          <span className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-rule-strong bg-paper text-slate transition group-hover:border-ink group-hover:text-ink">
            <Glyph name={node.glyph} className="h-4 w-4" strokeWidth={1.5} />
          </span>
          <span className="t-body font-normal text-charcoal group-hover:text-ink">{node.title}</span>
        </Link>
      </li>
    );
  }

  // Upcoming / Locked (Recessed Runway)
  return (
    <li className="relative pb-5 last:pb-0">
      {!isLast && (
        <span
          aria-hidden="true"
          className="absolute left-5 top-10 bottom-0 -translate-x-1/2 border-l border-dashed border-rule-strong"
        />
      )}
      <div className="flex items-center gap-4 py-1 pl-1" role="img" aria-label={label}>
        <span className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-hairline bg-deep/50 text-slate/60">
          <Glyph name={node.glyph} className="h-4 w-4" strokeWidth={1.5} />
        </span>
        <span className="t-body font-normal text-slate">{node.title}</span>
      </div>
    </li>
  );
}
