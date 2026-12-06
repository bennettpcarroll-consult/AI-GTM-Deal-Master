'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Check, ChevronDown, ChevronRight, Lock } from 'lucide-react';
import { AppShell } from '@/components/app-shell';
import { AddIndustry } from '@/components/add-industry';
import { CaseBanner } from '@/components/case-banner';
import { DealCanvas } from '@/components/deal-canvas';
import { canvasMove } from '@/lib/canvas';
import { Glyph } from '@/components/glyph';
import { PageShellHeader, WorkspacePage } from '@/components/layout/workspace-page';
import { play } from '@/components/sound';
import { PillarIcon } from '@/components/pillar-icon';
import { RolePortrait } from '@/components/reveal/role-portrait';
import { SeatStrip } from '@/components/seat-strip';
import { Loading, VendorBadge } from '@/components/ui';
import { loadCompetition, seatById } from '@/lib/competition';
import { dealCanvas } from '@/lib/canvas';
import { arcFor, dealAccount, loadCurriculum, signalDefinitions } from '@/lib/curriculum/load';
import type { Tier } from '@/lib/curriculum/schema';
import { pathFor, progressBeat, type PathNode, type PillarPath, type ProgressBeat } from '@/lib/path';
import { DealTrophyPlaque } from '@/components/trophy/deal-trophy-plaque';
import { deriveDealTrophy, loadSellerProfile } from '@/lib/trophy';
import { assignRoomArchetypes, assignmentForRole, firstNameForRole } from '@/lib/role-archetypes';
import { setReviewer, tierUnlocked } from '@/lib/store';
import { useAppState } from '@/lib/use-app-state';

export default function PathPage() {
  const { state, update } = useAppState();
  const curriculum = loadCurriculum();
  const ready = Boolean(state);
  // The progress beat: a finished step arrives here as ?done=<its href>. The link is read once and
  // cleared, so a refresh or a back tap never replays it.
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
    // A beat to see where you were, then the step fills, the bar moves and the next step unlocks.
    const timer = window.setTimeout(() => {
      setRevealed(true);
      play('tick', state?.sound !== false);
    }, 450);
    return () => window.clearTimeout(timer);
    // Runs once per beat.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing]);
  useEffect(() => {
    // Land on the step that is up next, so returning to the path always answers "where am I".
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
          <h1 className="t-heading">No path yet</h1>
          <p className="t-body text-slate">Pick what you sell and who you sell to, and your path appears here.</p>
          <Link href="/start" className="btn-lit mt-2">
            Get started
          </Link>
        </div>
      </AppShell>
    );
  }

  const allNodes = pathFor(curriculum, state, trajectory);
  // The account this path plays: a company's own arc (Commonwealth Bank for Mistral) names its account and veto.
  const account = dealAccount(curriculum, trajectory.clusterId, trajectory.verticalId, trajectory.seatId ?? undefined);
  const scenario = account.scenario;
  const ownArc = account.name ? arcFor(curriculum, trajectory.clusterId, trajectory.verticalId, trajectory.seatId ?? undefined) : null;
  const cluster = curriculum.clusters[trajectory.clusterId];
  const vertical = curriculum.verticals[trajectory.verticalId];
  const comp = loadCompetition();
  const activeSeat = trajectory.seatId ? seatById(comp, trajectory.clusterId, trajectory.seatId) : undefined;
  // What the buyers have told you on this path so far, across pillars.
  // A drill's progress beat lights the rows that meeting won: before the beat they still read open, then they fill.
  const roomBeat = Boolean(beat?.node.href.startsWith('/room/')) && trajectory.sessions.length > 0;
  const canvas = dealCanvas(roomBeat && !revealed ? trajectory.sessions.slice(0, -1) : trajectory.sessions);
  const canvasFresh = roomBeat && revealed ? canvasMove(trajectory.sessions.slice(0, -1), trajectory.sessions.at(-1) ?? null).fresh : undefined;
  const signalDefs = signalDefinitions(curriculum);
  const signalLabel = (id: string) => signalDefs.find((definition) => definition.id === id)?.label ?? id;
  const canvasCard = <DealCanvas canvas={canvas} signalLabel={signalLabel} fresh={canvasFresh} />;
  const headerContext = `${activeSeat?.name ?? cluster.display_name} × ${vertical.short_name}`;

  // Before the beat plays, the finished step still looks open and the next step still looks locked.
  const held = Boolean(beat) && !revealed;
  const staged = (node: PathNode): PathNode =>
    !held || !beat ? node : node.key === beat.node.key && node.href === beat.node.href ? { ...node, state: 'open' } : node.state === 'current' ? { ...node, state: 'locked' } : node;
  // "Start" only before the first step is played. After that the marker says "Up next".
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
            <CaseBanner seatId={trajectory.seatId} verticalId={trajectory.verticalId} />
            <div className="xl:hidden">
              <SeatStrip curriculum={curriculum} state={state} trajectory={trajectory} update={update} />
            </div>
            {allNodes.map(({ tier, pillar, nodes }) => {
              const rubric = curriculum.rubrics[tier];
              const unlocked = tierUnlocked(trajectory, tier, state.reviewer);
              const passedSteps = nodes.filter((node) => node.state === 'done').length;
              const complete = passedSteps === nodes.length;
              const stage = pillar?.stage ?? rubric.transition_banner.title;

              const trail = (
                <ol className="relative mt-6 flex flex-col gap-5 pl-2">
                  {nodes.map((node, index) => {
                    const sNode = staged(node);
                    const isLast = index === nodes.length - 1;
                    return (
                      <li key={node.key} className="relative flex items-center gap-4">
                        {!isLast && (
                          <span
                            aria-hidden="true"
                            className="absolute left-5 top-12 -bottom-5 w-px bg-hairline"
                          />
                        )}
                        <PathButton
                          node={sNode}
                          fresh={fresh}
                          beat={beat?.node.key === node.key && beat.tier === tier ? 'done' : node.state === 'current' && beat ? 'next' : undefined}
                        />
                        <div className="flex min-w-0 flex-1 flex-col">
                          {sNode.state === 'current' && (
                            <span className="t-label text-scale-ink">
                              {fresh ? 'Start' : 'Up next'}
                            </span>
                          )}
                          {sNode.state === 'locked' ? (
                            <span className="t-body font-normal leading-snug text-slate">{node.title}</span>
                          ) : (
                            <Link
                              href={node.href}
                              tabIndex={-1}
                              aria-hidden="true"
                              className={`t-body leading-snug ${sNode.state === 'current' ? 'font-medium text-ink' : 'font-normal text-charcoal hover:text-ink'}`}
                            >
                              {node.title}
                            </Link>
                          )}
                        </div>
                      </li>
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
                        {complete ? <Check className="h-4 w-4" strokeWidth={2} /> : <PillarIcon name={rubric.icon} className="h-4 w-4" />}
                        {!complete && (
                          <span className="absolute -bottom-1 -right-1 grid h-4 w-4 place-items-center rounded-full border border-hairline bg-paper text-slate">
                            <Lock className="h-2.5 w-2.5" strokeWidth={2} />
                          </span>
                        )}
                      </span>
                      <span className="flex flex-1 flex-col leading-tight">
                        <span className="t-label text-slate">Pillar {rubric.pillar}</span>
                        <span className="t-body font-medium text-ink">{rubric.role_title}</span>
                      </span>
                      <ChevronDown className="h-4 w-4 text-slate transition group-open:rotate-180" aria-hidden="true" />
                    </summary>
                    <div className="px-4 pb-4">{trail}</div>
                  </details>
                );
              }

              return (
                <section
                  key={tier}
                  className="rounded-card border border-hairline bg-paper p-6 shadow-sm"
                  aria-labelledby={`pillar-${tier}`}
                >
                  <header className="rounded-panel border border-hairline border-l-4 border-l-scale-ink bg-paper p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex min-w-0 flex-1 flex-col gap-1">
                        <p className="t-label text-slate">
                          Pillar {rubric.pillar} · {rubric.role_title} ·{' '}
                          <span className="tabular-nums text-ink">
                            {held && beat?.tier === tier ? beat.before : passedSteps}/{nodes.length}
                          </span>
                        </p>
                        <h2 id={`pillar-${tier}`} className="t-heading font-medium text-ink">
                          {stage}
                        </h2>
                      </div>
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-tile border border-hairline bg-deep/40 text-slate" aria-hidden="true">
                        <PillarIcon name={rubric.icon} className="h-4 w-4" />
                      </span>
                    </div>
                    <CourseSegments pillars={allNodes} held={held && beat ? { tier: beat.tier, value: beat.before } : undefined} />
                  </header>
                  {trail}
                </section>
              );
            })}

            <div className="xl:hidden empty:hidden">{canvasCard}</div>
            <DealTrophyPlaque
              trophy={deriveDealTrophy(curriculum, trajectory)}
              seller={loadSellerProfile()}
            />
            <div className="xl:hidden">
              <AddIndustry state={state} trajectory={trajectory} update={update} />
            </div>
          </div>

          <aside aria-label="Deal context" className="hidden xl:sticky xl:top-6 xl:flex xl:flex-col xl:gap-3">
            <SeatStrip curriculum={curriculum} state={state} trajectory={trajectory} update={update} />
            <section className="overflow-hidden rounded-card border border-hairline bg-paper divide-y divide-hairline shadow-sm" aria-label="Account overview">
              <div className="px-4 py-3">
                <p className="t-label text-slate">Account</p>
                <p className="mt-1 t-small font-medium text-ink">{account.name ? (account.name.toLowerCase().includes(vertical.short_name.toLowerCase()) ? account.name : `${account.name} · ${vertical.short_name}`) : vertical.display_name}</p>
                {account.summary && <p className="mt-1 t-chip text-slate">{account.summary}</p>}
                {account.disclosure && <p className="mt-1 t-chip italic text-slate">{account.disclosure}</p>}
                {account.value && (
                  <p className="mt-2 t-chip text-slate" title={account.value.basis}>
                    <span className="font-medium text-ink">{account.value.amount}</span> · deal value
                  </p>
                )}
                <p className="mt-1 flex items-center gap-1.5 t-chip text-slate">
                  <span className="h-1.5 w-1.5 rounded-full bg-scale-ink" aria-hidden="true" />
                  {cluster.display_name}
                </p>
              </div>

              {account.veto.role && (() => {
                const vetoRole = account.veto.role;
                // An own arc seats its named cast, the same seats and seed the room draws, so the face matches the room.
                const committee = ownArc
                  ? ownArc.pillars[0]!.cast.map((m) => ({ key: `${m.name}, ${m.role}`, name: m.name, role: m.role }))
                  : (scenario.deal.buying_committee ?? []).map((m) => ({ key: m.role, name: m.role, role: m.role }));
                const vetoKey = account.veto.name ? `${account.veto.name}, ${vetoRole}` : vetoRole;
                if (!committee.some((m) => m.key === vetoKey)) {
                  committee.push({ key: vetoKey, name: vetoRole, role: vetoRole });
                }
                const assigned = assignRoomArchetypes(committee, ownArc ? `${trajectory.clusterId}__${trajectory.verticalId}` : scenario.id)[vetoKey];
                const portrait = assigned ?? assignmentForRole(vetoRole);
                const vetoName = assigned?.firstName ?? firstNameForRole(scenario.id, vetoRole);
                return (
                  <div className="px-4 py-3">
                    <p className="mb-2 t-label text-slate">Veto</p>
                    <div className="flex items-center gap-2">
                      <RolePortrait assignment={portrait} size="sm" />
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
                const rival = rivalId ? comp.layers[trajectory.clusterId]?.find((p) => p.id === rivalId) : undefined;
                if (!rival) return null;
                return (
                  <Link
                    href="/competition"
                    className="flex items-center justify-between gap-2 px-4 py-3 transition hover:bg-deep/40"
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <VendorBadge id={rival.id} alt={rival.name} size="sm" />
                      <span className="truncate t-small font-medium text-ink">{rival.name}</span>
                    </span>
                    <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate" aria-hidden="true" />
                  </Link>
                );
              })()}
            </section>
            {canvasCard}
            <div className="rounded-card border border-hairline bg-paper px-4 py-3 shadow-sm empty:hidden">
              <AddIndustry state={state} trajectory={trajectory} update={update} />
            </div>
          </aside>
        </div>
      </WorkspacePage>
    </AppShell>
  );
}

/** Course progress inside the unit header: one segment per pillar, filled by the steps done. */
function CourseSegments({ pillars, held }: { pillars: PillarPath[]; held?: { tier: Tier; value: number } }) {
  return (
    <div className="mt-4 flex gap-1.5">
      {pillars.map(({ tier, nodes }) => {
        const done = held?.tier === tier ? held.value : nodes.filter((node) => node.state === 'done').length;
        return (
          <span
            key={tier}
            className="block h-1.5 flex-1 overflow-hidden rounded-full bg-deep"
            role="progressbar"
            aria-label={`Pillar 0${tier}`}
            aria-valuenow={done}
            aria-valuemin={0}
            aria-valuemax={nodes.length}
          >
            <span
              className="block h-full rounded-full bg-scale-ink transition-[width] duration-bar ease-out"
              style={{ width: `${Math.round((done / nodes.length) * 100)}%` }}
            />
          </span>
        );
      })}
    </div>
  );
}

function PathButton({ node, fresh, beat }: { node: PathNode; fresh: boolean; beat?: 'done' | 'next' }) {
  const size = 'h-11 w-11 rounded-full shrink-0';
  const kindLabel = { lesson: 'Lesson', concept: 'Concept', drill: 'Drill', recap: 'Recap', review: 'Final review' }[node.kind];
  const label = `${kindLabel}: ${node.title}, ${node.state === 'current' ? (fresh ? 'start here' : 'up next') : node.state === 'open' ? 'open' : node.state}`;
  const glyph = <Glyph name={node.glyph} className="h-5 w-5" strokeWidth={1.5} />;

  if (node.state === 'locked') {
    return (
      <span className={`relative grid place-items-center border border-dashed border-rule-strong bg-deep/40 text-slate ${size}`} role="img" aria-label={label}>
        {glyph}
      </span>
    );
  }
  if (node.state === 'done') {
    return (
      <Link href={node.href} aria-label={`${label}, practice again`} className={`group block ${size} ${beat === 'done' ? 'animate-pop' : ''}`}>
        <span className={`relative grid h-full w-full place-items-center border border-profit bg-paper text-profit-ink transition group-hover:bg-profit-soft/40 ${size}`}>
          <Check className="h-5 w-5" strokeWidth={2} />
        </span>
      </Link>
    );
  }
  if (node.state === 'open') {
    return (
      <Link href={node.href} aria-label={label} className={`group block ${size}`}>
        <span className={`grid h-full w-full place-items-center border border-rule-strong bg-paper text-slate transition group-hover:border-ink group-hover:text-ink ${size}`}>
          {glyph}
        </span>
      </Link>
    );
  }
  return (
    <span className={`relative flex scroll-mb-nav scroll-mt-20 items-center ${beat === 'next' ? 'animate-rise' : ''}`} data-current="true">
      <Link href={node.href} aria-label={label} className={`group block ${size}`}>
        <span className={`next-ring grid h-full w-full place-items-center bg-scale-ink text-white shadow-sm transition group-hover:opacity-95 ${size}`}>
          {glyph}
        </span>
      </Link>
    </span>
  );
}
