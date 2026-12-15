'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Check, ChevronDown, ChevronRight, Repeat } from 'lucide-react';
import { AppShell } from '@/components/app-shell';
import { DealCard } from '@/components/deal-card';
import { Glyph } from '@/components/glyph';
import { PageShellHeader, WorkspacePage } from '@/components/layout/workspace-page';
import { play } from '@/components/sound';
import { SeatStrip } from '@/components/seat-strip';
import { Eyebrow, Loading, ProgressionRow, SurfaceCard } from '@/components/ui';
import { loadCompetition, seatsFor, seatVerticals } from '@/lib/competition';
import { arcFor, dealAccount, loadCurriculum } from '@/lib/curriculum/load';
import { CLUSTER_IDS, VERTICAL_IDS, type ClusterId, type MarketVerticalId, type Tier } from '@/lib/curriculum/schema';
import { dealMeeting, pathFor, progressBeat, type PathNode, type ProgressBeat } from '@/lib/path';
import { assignmentForRole, firstNameForRole } from '@/lib/role-archetypes';
import { addOrActivateTrajectory, setReviewer } from '@/lib/store';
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
    const params = new URLSearchParams(window.location.search);
    const done = params.get('done');
    const cluster = params.get('cluster');
    const vertical = params.get('vertical');
    if (cluster && vertical && (CLUSTER_IDS as readonly string[]).includes(cluster) && (VERTICAL_IDS as readonly string[]).includes(vertical)) {
      // The seat is kept only when that company really sells this layer into this industry, as /start allows.
      const seat = seatsFor(loadCompetition(), cluster as ClusterId).find((item) => item.id === params.get('seat') && seatVerticals(item).includes(vertical as MarketVerticalId));
      update((current) => addOrActivateTrajectory(current, cluster as ClusterId, vertical as MarketVerticalId, [], undefined, seat?.id));
    }
    if (!done && !cluster && !vertical) return;
    params.delete('done');
    params.delete('seat');
    params.delete('cluster');
    params.delete('vertical');
    const rest = params.toString();
    window.history.replaceState(null, '', rest ? `${window.location.pathname}?${rest}` : window.location.pathname);
    if (done) {
      setDoneHref(done);
      setRevealed(false);
    }
  }, [update]);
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
            Reviewer mode · all meetings open
            <button type="button" className="underline underline-offset-2" onClick={() => update((current) => setReviewer(current, false))}>
              Exit
            </button>
          </p>
        )}

        <div className="path-grid">
          <div className="flex min-w-0 flex-col gap-4">
            <SeatStrip trajectory={trajectory} update={update} />
            {/* One thread (Round 9, T1): the deal card is read first on every width, then the pillars below it. */}
            {upNext && <DealCard curriculum={curriculum} trajectory={trajectory} tier={upNext.tier} node={upNext.node} played={state.modules} />}
            {/* Deal is the deal only (Round 13, T5): competitive, market and regulation left for Skills. The account brief stays one tap away. */}
            <Link href="/brief" data-brief-link="" className="self-start px-5 t-small font-medium text-ink hover:underline lg:px-8">
              {curriculum.room.modules.brief}
            </Link>
            {dueRow}
            {/* One deal (Round 12, T3; Benney 2026-12-14: "not some artificial four stage plan"): the meetings run 1 to 12
                in one timeline with a deal review after every third, never a pillar card, a role title or a step count.
                What is done folds above, what is ahead folds below, so the stretch you are in is the only open list. */}
            {(() => {
              const flat = allNodes.flatMap(({ tier, nodes }) => nodes.map((node) => ({ tier, node })));
              const current = flat.find(({ node }) => node.state === 'current');
              const windowTier = current?.tier ?? flat.filter(({ node }) => node.state !== 'locked').at(-1)?.tier ?? 1;
              const meetingOf = (tier: Tier, node: PathNode) => {
                const drill = /\/drill-(\d+)$/.exec(node.href);
                return drill ? dealMeeting(tier, Number(drill[1]) - 1) : null;
              };
              const labelOf = (tier: Tier, node: PathNode) => {
                const n = meetingOf(tier, node);
                return n ? `Meeting ${n}` : node.kind === 'concept' ? `Before meeting ${dealMeeting(tier, 0)}` : null;
              };
              const meetings = (rows: typeof flat) => rows.map(({ tier, node }) => meetingOf(tier, node)).filter((n): n is number => n !== null);
              const trail = (rows: typeof flat) => (
                <ol className="relative flex flex-col gap-4 pl-2">
                  {rows.map(({ tier, node }, index) => {
                    const sNode = staged(node);
                    const isLast = index === rows.length - 1;
                    const isCurrent = sNode.state === 'current';
                    const label = labelOf(tier, node);
                    return (
                      <li key={`${tier}-${node.key}`} data-deal-step={node.kind} className={`relative ${isCurrent ? 'path-node-lit' : ''}`}>
                        {!isLast && !isCurrent && <span aria-hidden="true" className="path-route absolute left-5 top-12 -bottom-4" />}
                        <ProgressionRow active={isCurrent}>
                        <PathButton
                          node={sNode}
                          fresh={fresh}
                          beat={beat?.node.key === node.key && beat.tier === tier ? 'done' : node.state === 'current' && beat ? 'next' : undefined}
                        />
                        <div className="flex min-w-0 flex-1 flex-col">
                          {(isCurrent || label) && (
                            <span className={`t-meta font-medium tabular-nums ${isCurrent ? 'text-ink' : 'text-slate'}`}>
                              {[isCurrent ? (fresh ? 'Start' : 'Up next') : null, label].filter(Boolean).join(' · ')}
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
                        </ProgressionRow>
                      </li>
                    );
                  })}
                </ol>
              );
              const done = flat.filter(({ tier }) => tier < windowTier);
              const now = flat.filter(({ tier }) => tier === windowTier);
              const ahead = flat.filter(({ tier }) => tier > windowTier);
              const fold = (rows: typeof flat, mark: string, text: string) => (
                <details data-deal-fold={mark} className="group">
                  <summary className="flex min-h-tap cursor-pointer list-none items-center justify-between gap-3 transition-colors duration-quick ease-settle hover:text-ink [&::-webkit-details-marker]:hidden">
                    <Eyebrow className="tabular-nums text-slate">{text}</Eyebrow>
                    <ChevronDown className="h-4 w-4 shrink-0 transition duration-quick ease-settle group-open:rotate-180" aria-hidden="true" />
                  </summary>
                  <div className="pt-4">{trail(rows)}</div>
                </details>
              );
              const span = (rows: typeof flat) => {
                const list = meetings(rows);
                return list.length > 1 ? `Meetings ${list[0]} to ${list.at(-1)}` : list.length === 1 ? `Meeting ${list[0]}` : '';
              };
              return (
                <SurfaceCard data-deal-timeline="" aria-label="The deal" className="flex flex-col gap-5 py-6 shadow-sm">
                  {done.length > 0 && fold(done, 'done', `${span(done)} · done`)}
                  {trail(now)}
                  {ahead.length > 0 && fold(ahead, 'ahead', `${span(ahead)} · final review`)}
                </SurfaceCard>
              );
            })()}
          </div>

        </div>
      </WorkspacePage>
    </AppShell>
  );
}

function PathButton({ node, fresh, beat }: { node: PathNode; fresh: boolean; beat?: 'done' | 'next' }) {
  const size = 'h-11 w-11 rounded-full shrink-0';
  const kindLabel = { lesson: 'Lesson', concept: 'Concept', drill: 'Drill', recap: 'Deal review', review: 'Final review' }[node.kind];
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
