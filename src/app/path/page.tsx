'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Check, ChevronDown, ChevronRight, Lock, Repeat } from 'lucide-react';
import { AppShell } from '@/components/app-shell';
import { DealCard } from '@/components/deal-card';
import { DealIntel } from '@/components/deal-intel';
import { Glyph } from '@/components/glyph';
import { PageShellHeader, WorkspacePage } from '@/components/layout/workspace-page';
import { play } from '@/components/sound';
import { PillarIcon } from '@/components/pillar-icon';
import { RolePortrait } from '@/components/reveal/role-portrait';
import { SeatStrip } from '@/components/seat-strip';
import { Loading, VendorBadge } from '@/components/ui';
import { arcFor, dealAccount, loadCurriculum, signalDefinitions } from '@/lib/curriculum/load';
import type { Tier } from '@/lib/curriculum/schema';
import { pathFor, progressBeat, type PathNode, type ProgressBeat } from '@/lib/path';
import { assignRoomArchetypes, assignmentForRole, firstNameForRole } from '@/lib/role-archetypes';
import { setReviewer, tierUnlocked } from '@/lib/store';
import { dayKey } from '@/lib/engagement';
import { dueSharpen } from '@/lib/sharpen';
import { useAppState } from '@/lib/use-app-state';

export default function PathPage() {
  const { state, update } = useAppState();
  const curriculum = loadCurriculum();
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
  // No scroll to the trail's current step: the deal card at the top answers "where am I" (Round 9, T1).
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

  // The one step up next, and its pillar: the deal card's action.
  const upNext = allNodes.flatMap(({ tier, nodes }) => nodes.filter((node) => node.state === 'current').map((node) => ({ tier, node })))[0];

  // Before the beat plays, the finished step still looks open and the next step still looks locked.
  const held = Boolean(beat) && !revealed;
  const staged = (node: PathNode): PathNode =>
    !held || !beat ? node : node.key === beat.node.key && node.href === beat.node.href ? { ...node, state: 'open' } : node.state === 'current' ? { ...node, state: 'locked' } : node;
  // "Start" only before the first step is played. After that the marker says "Up next".
  const fresh = !allNodes.some(({ nodes }) => nodes.some((node) => node.state === 'done'));

  // Today's pull: the moves you missed come back here when they are due, so the path is the one place to start a day (Round 7, T5).
  // Maintenance, not the mission (Benney, 2026-12-14): a quiet link under the deal card, so the card has one action.
  const due = dueSharpen(state, trajectory.id, dayKey()).length;
  const dueRow = due > 0 && (
    <Link
      href="/reps"
      data-path-due
      className="inline-flex min-h-tap items-center gap-2 self-start px-1 t-small font-medium text-charcoal transition duration-quick ease-settle hover:text-ink"
    >
      <Repeat className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
      <span>
        Today&apos;s reps · <span className="tabular-nums">{due}</span> missed {due === 1 ? 'move' : 'moves'} due
      </span>
      <ChevronRight className="h-4 w-4 shrink-0 text-slate" aria-hidden="true" />
    </Link>
  );

  return (
    <AppShell state={state} trajectory={trajectory}>
      <WorkspacePage>
        <PageShellHeader title="Deal" />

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
            <SeatStrip trajectory={trajectory} update={update} />
            {/* One thread (Round 9, T1): the deal card is read first on every width, then the pillars below it. */}
            {upNext && <DealCard curriculum={curriculum} trajectory={trajectory} tier={upNext.tier} node={upNext.node} />}
            {/* Intel one toggle away (Round 10, T4): competitive, market and regulation open in place under mission control. */}
            <DealIntel curriculum={curriculum} trajectory={trajectory} />
            {dueRow}
            {allNodes.map(({ tier, pillar, nodes }) => {
              const rubric = curriculum.rubrics[tier];
              const unlocked = tierUnlocked(trajectory, tier, state.reviewer);
              const passedSteps = nodes.filter((node) => node.state === 'done').length;
              const complete = passedSteps === nodes.length;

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
                            <span className="t-small font-medium text-ink">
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
                      {/* One pillar header in both states (Benney, 2026-12-14): Pillar NN over the pillar's name, the count on the right. */}
                      <span data-pillar-head="" className="flex min-w-0 flex-1 flex-col gap-1">
                        <span className="t-small font-medium text-slate">Pillar {rubric.pillar}</span>
                        <span data-allow-truncate="" className="truncate t-heading font-medium text-ink">{rubric.role_title}</span>
                      </span>
                      <span data-pillar-count="" className="shrink-0 t-small font-medium tabular-nums text-slate">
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
                  <header className="border-b border-hairline pb-5">
                    <div className="flex items-start justify-between gap-4">
                      <div data-pillar-head="" className="flex min-w-0 flex-1 flex-col gap-1">
                        <p className="t-small font-medium text-slate">Pillar {rubric.pillar}</p>
                        {/* One headline per pillar (Round 9, C-011): the role title; the deal card above carries the position. */}
                        <h2 id={`pillar-${tier}`} className="t-heading font-medium text-ink">
                          {rubric.role_title}
                        </h2>
                      </div>
                      <span data-pillar-count="" className="shrink-0 self-center t-small font-medium tabular-nums text-slate">
                        {held && beat?.tier === tier ? beat.before : passedSteps}/{nodes.length}
                      </span>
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

          </div>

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
