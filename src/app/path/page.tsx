'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Check, ChevronDown, ChevronRight, Lock, Repeat } from 'lucide-react';
import { AppShell } from '@/components/app-shell';
import { AddIndustry } from '@/components/add-industry';
import { BriefCard } from '@/components/brief/brief-card';
import { DealCanvas } from '@/components/deal-canvas';
import { Glyph } from '@/components/glyph';
import { PageShellHeader, WorkspacePage } from '@/components/layout/workspace-page';
import { play } from '@/components/sound';
import { PillarIcon } from '@/components/pillar-icon';
import { RolePortrait } from '@/components/reveal/role-portrait';
import { SeatStrip } from '@/components/seat-strip';
import { Loading, VendorBadge } from '@/components/ui';
import { dealCanvas } from '@/lib/canvas';
import { arcFor, dealAccount, loadCurriculum, signalDefinitions } from '@/lib/curriculum/load';
import type { Tier } from '@/lib/curriculum/schema';
import { pathFor, progressBeat, type PathNode, type ProgressBeat } from '@/lib/path';
import { DealTrophyPlaque } from '@/components/trophy/deal-trophy-plaque';
import { deriveDealTrophy, loadSellerProfile } from '@/lib/trophy';
import { assignRoomArchetypes, assignmentForRole, firstNameForRole } from '@/lib/role-archetypes';
import { setReviewer, tierUnlocked } from '@/lib/store';
import { dayKey } from '@/lib/engagement';
import { dueSharpen } from '@/lib/sharpen';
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
          <Link href="/start" className="btn-primary mt-2">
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
  // What the buyers have told you on this path so far, across pillars.
  const canvas = dealCanvas(trajectory.sessions);
  const signalDefs = signalDefinitions(curriculum);
  const signalLabel = (id: string) => signalDefs.find((definition) => definition.id === id)?.label ?? id;
  const canvasCard = <DealCanvas canvas={canvas} signalLabel={signalLabel} />;

  // Before the beat plays, the finished step still looks open and the next step still looks locked.
  const held = Boolean(beat) && !revealed;
  const staged = (node: PathNode): PathNode =>
    !held || !beat ? node : node.key === beat.node.key && node.href === beat.node.href ? { ...node, state: 'open' } : node.state === 'current' ? { ...node, state: 'locked' } : node;
  // "Start" only before the first step is played. After that the marker says "Up next".
  const fresh = !allNodes.some(({ nodes }) => nodes.some((node) => node.state === 'done'));

  // Today's pull: the moves you missed come back here when they are due, so the path is the one place to start a day (Round 7, T5).
  const due = dueSharpen(state, trajectory.id, dayKey()).length;
  const dueRow = due > 0 && (
    <Link
      href="/reps"
      data-path-due
      className="flex items-center gap-3 rounded-panel border border-hairline bg-paper px-4 py-3 transition duration-quick ease-settle hover:border-ink"
    >
      <Repeat className="h-4 w-4 shrink-0 text-ink" strokeWidth={1.75} aria-hidden="true" />
      <span className="min-w-0 flex-1 t-small font-medium text-ink">
        Today&apos;s reps · {due} missed {due === 1 ? 'move' : 'moves'} due
      </span>
      <ChevronRight className="h-4 w-4 shrink-0 text-slate" aria-hidden="true" />
    </Link>
  );

  const dealArcCard = (
    <section
      aria-label="Deal arc"
      className="flex flex-col overflow-hidden rounded-panel border border-hairline bg-paper shadow-sm"
    >
      <p className="t-label px-4 pb-2 pt-4">Deal arc</p>
      <nav aria-label="Deal arc pillars" className="flex flex-col pb-2">
        {allNodes.map(({ tier, pillar, nodes }) => {
          const rubric = curriculum.rubrics[tier];
          const unlocked = tierUnlocked(trajectory, tier, state.reviewer);
          const passedSteps = nodes.filter((node) => node.state === 'done').length;
          const complete = passedSteps === nodes.length;
          const isCurrent = unlocked && !complete;
          // The rail names the rung (Deal Inspector, Value Challenger...), which fits; the promise stays in the column (Round 7, T8).
          const stage = rubric.role_title;
          return (
            <a
              key={tier}
              href={`#arc-pillar-${tier}`}
              className={`flex items-center gap-2 border-l-2 px-4 py-2 transition ${
                isCurrent
                  ? 'border-profit bg-deep/60 text-ink'
                  : 'border-transparent text-slate hover:bg-deep/40 hover:text-ink'
              }`}
            >
              <span className="shrink-0 t-chip font-medium tabular-nums text-slate">
                P{rubric.pillar}
              </span>
              <span data-allow-truncate="" className={`min-w-0 flex-1 truncate t-small ${isCurrent ? 'font-medium text-ink' : 'font-normal'}`}>
                {stage}
              </span>
              {complete ? (
                <Check className="h-3.5 w-3.5 shrink-0 text-profit-ink" strokeWidth={2.25} aria-hidden="true" />
              ) : !unlocked ? (
                <Lock className="h-3 w-3 shrink-0 text-slate" strokeWidth={1.75} aria-hidden="true" />
              ) : (
                <span className="shrink-0 t-chip tabular-nums text-ink">
                  {passedSteps}/{nodes.length}
                </span>
              )}
            </a>
          );
        })}
      </nav>
      {dueRow && <div className="px-3 pb-3">{dueRow}</div>}
    </section>
  );

  return (
    <AppShell state={state} trajectory={trajectory} railExtra={dealArcCard}>
      <WorkspacePage>
        <PageShellHeader title="Path" />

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
            <div className="flex flex-col gap-4 lg:hidden">
              <SeatStrip trajectory={trajectory} update={update} />
              <BriefCard curriculum={curriculum} trajectory={trajectory} />
              {dueRow}
            </div>
            {allNodes.map(({ tier, pillar, nodes }) => {
              const rubric = curriculum.rubrics[tier];
              const unlocked = tierUnlocked(trajectory, tier, state.reviewer);
              const passedSteps = nodes.filter((node) => node.state === 'done').length;
              const complete = passedSteps === nodes.length;
              const stage = pillar?.stage ?? rubric.transition_banner.title;

              const trail = (
                <ol className="relative mt-6 flex flex-col gap-4 pl-2">
                  {nodes.map((node, index) => {
                    const sNode = staged(node);
                    const isLast = index === nodes.length - 1;
                    const isCurrent = sNode.state === 'current';
                    return (
                      <li
                        key={node.key}
                        className={`relative flex items-center gap-4 ${
                          isCurrent
                            ? 'path-node-lit -mx-2 rounded-panel border border-tableHairline px-3 py-3 transition duration-quick ease-settle hover:border-ink'
                            : 'py-1'
                        }`}
                      >
                        {!isLast && !isCurrent && (
                          <span
                            aria-hidden="true"
                            className="path-route absolute left-5 top-12 -bottom-4"
                          />
                        )}
                        <PathButton
                          node={sNode}
                          fresh={fresh}
                          beat={beat?.node.key === node.key && beat.tier === tier ? 'done' : node.state === 'current' && beat ? 'next' : undefined}
                        />
                        <div className="flex min-w-0 flex-1 flex-col">
                          {isCurrent && (
                            <span className="t-label text-ink">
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
                              className={`t-body leading-snug ${isCurrent ? 'font-medium text-ink' : 'font-normal text-charcoal hover:text-ink'}`}
                            >
                              {node.title}
                            </Link>
                          )}
                        </div>
                        {isCurrent && (
                          <Link
                            href={node.href}
                            tabIndex={-1}
                            aria-hidden="true"
                            className="inline-flex shrink-0 items-center gap-1 t-chip font-medium text-ink"
                          >
                            {fresh ? 'Start' : 'Continue'}
                            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </Link>
                        )}
                      </li>
                    );
                  })}
                </ol>
              );

              if (!unlocked || complete) {
                return (
                  <details key={tier} id={`arc-pillar-${tier}`} className="group scroll-mt-20">
                    <summary
                      className="flex cursor-pointer list-none items-center gap-4 rounded-panel border border-hairline bg-paper p-4 shadow-sm transition-colors duration-quick ease-settle hover:bg-deep/40 [&::-webkit-details-marker]:hidden"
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
                      <span className="flex min-w-0 flex-1 flex-col leading-tight">
                        <span className="t-label text-slate">Pillar {rubric.pillar} · {rubric.role_title}</span>
                        <span data-allow-truncate="" className="truncate t-body font-medium text-ink">{stage}</span>
                      </span>
                      <span className="shrink-0 t-chip tabular-nums text-slate">
                        {passedSteps}/{nodes.length}
                      </span>
                      <ChevronDown className="h-4 w-4 shrink-0 text-slate transition duration-quick ease-settle group-open:rotate-180" aria-hidden="true" />
                    </summary>
                    <div className="px-4 pb-4">{trail}</div>
                  </details>
                );
              }

              return (
                <section
                  key={tier}
                  id={`arc-pillar-${tier}`}
                  className="scroll-mt-20 rounded-card border border-hairline bg-paper p-6 shadow-sm"
                  aria-labelledby={`pillar-${tier}`}
                >
                  <header className="rounded-panel border border-hairline border-l-4 border-l-ink bg-paper p-5">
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
                    <StepSegments nodes={nodes} done={held && beat?.tier === tier ? beat.before : passedSteps} />
                  </header>
                  {trail}
                </section>
              );
            })}

            <div className="lg:hidden empty:hidden">{canvasCard}</div>
            <DealTrophyPlaque
              trophy={deriveDealTrophy(curriculum, trajectory)}
              seller={loadSellerProfile()}
            />
            <div className="lg:hidden">
              <AddIndustry state={state} trajectory={trajectory} update={update} />
            </div>
          </div>

          <aside aria-label="Deal context" className="hidden lg:sticky lg:top-20 lg:flex lg:flex-col lg:gap-3">
            <SeatStrip trajectory={trajectory} update={update} />
            <BriefCard curriculum={curriculum} trajectory={trajectory} />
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

/**
 * Pillar progress inside the unit header: one segment per step, so the bar and its "2/5" always agree
 * (blueprint audit 2026-12-09: four pillar segments beside a step count read as broken maths). The progress beat
 * holds the old count, then the newly done segment fills.
 */
function StepSegments({ nodes, done }: { nodes: PathNode[]; done: number }) {
  return (
    <div className="mt-4 flex gap-1.5" role="progressbar" aria-label="Pillar steps" aria-valuenow={done} aria-valuemin={0} aria-valuemax={nodes.length}>
      {nodes.map((node, index) => (
        <span key={`${node.key}-${index}`} className="block h-1.5 flex-1 overflow-hidden rounded-full bg-deep">
          <span
            className="block h-full rounded-full bg-profit transition-[width] duration-bar ease-out"
            style={{ width: index < done ? '100%' : '0%' }}
          />
        </span>
      ))}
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
        <span className={`relative grid h-full w-full place-items-center border border-profit bg-paper text-profit-ink transition duration-quick ease-settle group-hover:bg-profit-soft/40 active:scale-press ${size}`}>
          <Check className="h-5 w-5" strokeWidth={2} />
        </span>
      </Link>
    );
  }
  if (node.state === 'open') {
    return (
      <Link href={node.href} aria-label={label} className={`group block ${size}`}>
        <span className={`grid h-full w-full place-items-center border border-rule-strong bg-paper text-slate transition duration-quick ease-settle group-hover:border-ink group-hover:text-ink active:scale-press ${size}`}>
          {glyph}
        </span>
      </Link>
    );
  }
  return (
    <span className={`relative flex scroll-mb-nav scroll-mt-20 items-center ${beat === 'next' ? 'animate-rise' : ''}`} data-current="true">
      <Link href={node.href} aria-label={label} className={`group relative block ${size}`}>
        <span className={`next-ring grid h-full w-full place-items-center bg-tableInkBorder text-canvasPaper ring-2 ring-tableInkBorder/15 shadow-sm transition duration-quick ease-settle group-hover:bg-tableInkHover active:scale-press ${size}`}>
          {glyph}
        </span>
        <span
          className="live-dot absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full bg-profit ring-2 ring-paper"
          aria-hidden="true"
        />
      </Link>
    </span>
  );
}
