'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { preload } from 'react-dom';
import { Check, ChevronDown, Flag } from 'lucide-react';
import { AppShell } from '@/components/app-shell';
import { DealEntryBrief } from '@/components/deal-entry-brief';
import { DealCard, type DealActiveStepSlot } from '@/components/deal-card';
import { PageShellHeader, WorkspacePage } from '@/components/layout/workspace-page';
import { play } from '@/components/sound';
import { SeatStrip } from '@/components/seat-strip';
import { Eyebrow, Loading, ProgressionRow, SurfaceCard } from '@/components/ui';
import { categoryStyle, type CategoryPalette } from '@/lib/brand';
import { casesFor } from '@/lib/cases';
import { loadCompetition, seatsFor, seatVerticals } from '@/lib/competition';
import { loadCurriculum } from '@/lib/curriculum/load';
import { ALL_VERTICAL_IDS, CLUSTER_IDS, VERTICAL_IDS, type ClusterId, type MarketVerticalId, type Tier, type VerticalId } from '@/lib/curriculum/ids';
import { drillIdOf, meetingState, meetingStateWord } from '@/lib/meeting-state';
import { dealMeeting, pathFor, progressBeat, type PathNode, type ProgressBeat } from '@/lib/path';
import { addOrActivateTrajectory, markSignalsSeen, setReviewer } from '@/lib/store';
import { dayKey } from '@/lib/engagement';
import { dueSharpen } from '@/lib/sharpen';
import { useAppState } from '@/lib/use-app-state';
import { publicAsset } from '@/lib/logos';
import { resolveRoomStage } from '@/lib/room-stages';

/** Only a deal that is over needs these pages, so an open one never downloads them. */
const LossReview = dynamic(() => import('@/components/loss-review').then((module) => module.LossReview), { loading: () => <Loading /> });
const CareerRecord = dynamic(() => import('@/components/career-record').then((module) => module.CareerRecord));
const WinReview = dynamic(() => import('@/components/win-review').then((module) => module.WinReview), { loading: () => <Loading /> });

export default function PathPage() {
  const { state, update } = useAppState();
  const curriculum = loadCurriculum();
  // The progress beat: a finished step arrives here as ?done=<its href>. The link is read once and
  // cleared, so a refresh or a back tap never replays it.
  const [doneHref, setDoneHref] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(true);
  // Read before the first paint: the screen opens on its state at once, so it never shows one frame without the link.
  useLayoutEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const done = params.get('done');
    const cluster = params.get('cluster');
    const vertical = params.get('vertical');
    if (cluster && vertical && (CLUSTER_IDS as readonly string[]).includes(cluster) && (ALL_VERTICAL_IDS as readonly string[]).includes(vertical)) {
      const requestedSeat = params.get('seat');
      const verticalKey = vertical as VerticalId;
      const isMarket = (VERTICAL_IDS as readonly string[]).includes(vertical);
      // The seat is kept only when that company really sells this layer into this industry, or owns a live bespoke case here.
      const seat = seatsFor(loadCompetition(), cluster as ClusterId).find(
        (item) =>
          item.id === requestedSeat &&
          ((isMarket && seatVerticals(item).includes(vertical as MarketVerticalId)) ||
            casesFor(item.id, verticalKey).some((own) => own.status === 'live'))
      );
      if (isMarket || seat) {
        update((current) => addOrActivateTrajectory(current, cluster as ClusterId, verticalKey, [], undefined, seat?.id));
      }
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
  const allNodes = useMemo(() => (state && activeTrajectory ? pathFor(curriculum, state, activeTrajectory) : null), [curriculum, state, activeTrajectory]);
  const beat: ProgressBeat | null = allNodes ? progressBeat(allNodes, doneHref) : null;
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
  // Every path's room thumbnail loads ahead, so switching deals never shows an empty frame (2026-12-21 audit).
  useEffect(() => {
    if (!state) return;
    for (const candidate of state.trajectories) {
      preload(publicAsset(resolveRoomStage({ dealId: candidate.id, verticalId: candidate.verticalId }).background.mobile), { as: 'image', fetchPriority: 'low' });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state?.trajectories]);
  // No scroll to the trail's current step: the Deal Center at the top answers "where am I".
  if (!state) return <Loading />;
  const trajectory = activeTrajectory;

  if (!trajectory || !allNodes) {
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

  const cluster = curriculum.clusters[trajectory.clusterId];
  const palette = categoryStyle(cluster?.stack_order);
  // One deal is its own record: the page above it already says all of it.
  const over = state.trajectories.filter((deal) => deal.ending || deal.finalReview?.passed).length;

  // The one step up next, and its pillar: the Deal Center's active action.
  const upNext = allNodes.flatMap(({ tier, nodes }) => nodes.filter((node) => node.state === 'current').map((node) => ({ tier, node })))[0];

  // Before the beat plays, the finished step still looks open and the next step still looks locked.
  const held = Boolean(beat) && !revealed;
  const staged = (node: PathNode): PathNode =>
    !held || !beat ? node : node.key === beat.node.key && node.href === beat.node.href ? { ...node, state: 'open' } : node.state === 'current' ? { ...node, state: 'locked' } : node;
  // "Start" only before the first step is played. After that the marker says "Up next".
  const fresh = !allNodes.some(({ nodes }) => nodes.some((node) => node.state === 'done'));

  // Today's pull: the moves you missed come back here when they are due.
  const due = dueSharpen(state, trajectory.id, dayKey()).length;
  const dealWords = curriculum.room.deal_card;

  const flat = allNodes.flatMap(({ tier, nodes }) => nodes.map((node) => ({ tier, node })));
  const current = flat.find(({ node }) => node.state === 'current');
  const windowTier = current?.tier ?? flat.filter(({ node }) => node.state !== 'locked').at(-1)?.tier ?? 1;
  const meetingOf = (tier: Tier, node: PathNode) => {
    const drill = /\/drill-(\d+)$/.exec(node.href);
    return drill ? dealMeeting(tier, Number(drill[1]) - 1) : null;
  };
  const labelOf = (tier: Tier, node: PathNode) => {
    const n = meetingOf(tier, node);
    if (n) return `Meeting ${n}`;
    if (node.kind === 'concept') return `Before meeting ${dealMeeting(tier, 0)}`;
    if (node.kind === 'recap' || node.kind === 'review') return 'Milestone';
    return null;
  };
  const meetings = (rows: typeof flat) => rows.map(({ tier, node }) => meetingOf(tier, node)).filter((n): n is number => n !== null);
  const trail = (rows: typeof flat, activeSlot?: DealActiveStepSlot) => (
    <ol className="relative flex flex-col gap-3">
      {rows.map(({ tier, node }, index) => {
        const sNode = staged(node);
        const isLast = index === rows.length - 1;
        const isCurrent = sNode.state === 'current';
        const isDone = sNode.state === 'done';
        const n = meetingOf(tier, node);
        const label = labelOf(tier, node);
        const currentWord = isCurrent
          ? meetingStateWord(dealWords, meetingState(trajectory, tier, drillIdOf(curriculum, tier, node), fresh))
          : null;
        const statusLabel = isDone ? (sNode.soft ? curriculum.room.loss_review.open : dealWords.status_complete) : isCurrent ? currentWord : dealWords.status_upcoming;

        if (isCurrent && activeSlot) {
          return (
            <li key={`${tier}-${node.key}`} data-deal-step={node.kind} data-active-step="" className="path-node-lit rounded-panel p-4 sm:p-5">
              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex min-w-0 items-start gap-3">
                    <PathButton
                      node={sNode}
                      meetingNumber={n}
                      palette={palette}
                      fresh={fresh}
                      beat={beat?.node.key === node.key && beat.tier === tier ? 'done' : node.state === 'current' && beat ? 'next' : undefined}
                    />
                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                      {label && (
                        <span className="t-small font-medium tabular-nums text-forest-ink">
                          {label}
                          {currentWord ? ` · ${currentWord}` : ''}
                        </span>
                      )}
                      <h3 className="t-heading leading-snug text-ink">{node.title}</h3>
                      {activeSlot.goalNode}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-3 sm:pt-1">
                    {node.kind === 'drill' && (
                      // The room this meeting is held in (2026-12-20): the same painting the room opens on, so the deal and the room read as one place.
                      <img
                        data-room-thumb=""
                        src={publicAsset(resolveRoomStage({ dealId: trajectory.id, verticalId: trajectory.verticalId }).background.mobile)}
                        alt=""
                        aria-hidden="true"
                        width={80}
                        height={44}
                        decoding="async"
                        className="hidden h-tap w-20 shrink-0 rounded-sm border border-tableHairline bg-deep object-cover sm:block"
                      />
                    )}
                    {activeSlot.actionButton}
                  </div>
                </div>
                {activeSlot.tableNode}
                {activeSlot.prepFooter}
              </div>
            </li>
          );
        }

        return (
          <li key={`${tier}-${node.key}`} data-deal-step={node.kind} className={`relative ${isCurrent ? 'path-node-lit rounded-panel' : ''}`}>
            {!isLast && !isCurrent && <span aria-hidden="true" className="path-route absolute left-8 top-12 -bottom-3 opacity-30" />}
            <ProgressionRow
              active={isCurrent}
              className={`rounded-panel transition-colors duration-quick ${
                isCurrent ? 'py-3' : 'border-transparent py-2 hover:bg-coolPaper'
              }`}
            >
              <PathButton
                node={sNode}
                meetingNumber={n}
                palette={palette}
                fresh={fresh}
                beat={beat?.node.key === node.key && beat.tier === tier ? 'done' : node.state === 'current' && beat ? 'next' : undefined}
              />
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                {label && (
                  <span className="t-small font-medium tabular-nums text-slate">
                    {label}
                  </span>
                )}
                {sNode.state === 'locked' ? (
                  <span className="t-body font-medium leading-snug text-charcoal">{node.title}</span>
                ) : (
                  <Link
                    href={node.href}
                    tabIndex={-1}
                    aria-hidden="true"
                    className={`t-body font-medium leading-snug ${isCurrent ? 'text-ink' : 'text-ink/90 hover:text-ink'}`}
                  >
                    {node.title}
                  </Link>
                )}
              </div>
              {statusLabel && (
                <span
                  className={`shrink-0 whitespace-nowrap rounded-sm px-3 py-1 t-small font-medium ${
                    isDone
                      ? sNode.soft
                        ? 'bg-caution-soft text-caution-ink'
                        : 'bg-profit-soft text-profit-ink'
                      : isCurrent
                        ? 'bg-forest-soft text-forest-ink'
                        : 'bg-deep text-slate'
                  }`}
                >
                  {statusLabel}
                </span>
              )}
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
      <summary className="flex min-h-tap cursor-pointer list-none items-center justify-between gap-3 rounded-panel bg-coolPaper px-4 py-2 transition-colors duration-quick ease-settle hover:bg-deep hover:text-ink [&::-webkit-details-marker]:hidden">
        <Eyebrow className="tabular-nums text-charcoal">{text}</Eyebrow>
        <ChevronDown className="h-4 w-4 shrink-0 text-slate transition duration-quick ease-settle group-open:rotate-180" aria-hidden="true" />
      </summary>
      <div className="pt-3">{trail(rows)}</div>
    </details>
  );
  const span = (rows: typeof flat) => {
    const list = meetings(rows);
    return list.length > 1 ? `Meetings ${list[0]} to ${list.at(-1)}` : list.length === 1 ? `Meeting ${list[0]}` : '';
  };

  const renderTimeline = (activeSlot?: DealActiveStepSlot) => (
    <SurfaceCard data-deal-timeline="" aria-label={dealWords.sequence_title} className="flex flex-col gap-4 py-6 shadow-sm">
      <div className="flex flex-col gap-1">
        <h2 className="t-heading text-ink">{dealWords.sequence_title}</h2>
        {trajectory.ending && (
          <Link href="/deal" data-deal-brief="" className="self-start t-small font-medium text-forest-ink underline-offset-2 hover:underline">
            {curriculum.room.deal_brief.open}
          </Link>
        )}
      </div>
      {done.length > 0 && fold(done, 'done', `${span(done)} · Done`)}
      {trail(now, activeSlot)}
      {ahead.length > 0 && fold(ahead, 'ahead', `${span(ahead)} · Final review`)}
    </SurfaceCard>
  );

  return (
    <AppShell state={state} trajectory={trajectory} backdrop="dealCenter">
      <WorkspacePage>
        <PageShellHeader title="Deal" hidden={Boolean(upNext || trajectory.ending || trajectory.finalReview?.passed)} />

        {state.reviewer && (
          <p className="t-small flex items-center justify-between gap-3 rounded-full bg-deep px-4 py-2 font-medium text-ink lg:border lg:border-hairline lg:bg-paper">
            Reviewer mode · all meetings open
            <button type="button" className="underline underline-offset-2" onClick={() => update((current) => setReviewer(current, false))}>
              Exit
            </button>
          </p>
        )}

        <div className={`path-grid ${upNext && !trajectory.ending ? 'has-phone-dock' : ''}`}>
          <div className="flex min-w-0 flex-col gap-4">
            <DealEntryBrief state={state} trajectory={trajectory} />
            {!trajectory.ending && <SeatStrip trajectory={trajectory} update={update} />}
            {trajectory.ending ? (
              <>
                <LossReview curriculum={curriculum} trajectory={trajectory} ending={trajectory.ending} />
                {over > 1 && <CareerRecord curriculum={curriculum} trajectories={state.trajectories} />}
                {renderTimeline()}
              </>
            ) : trajectory.finalReview?.passed ? (
              <>
                <WinReview curriculum={curriculum} trajectory={trajectory} />
                {over > 1 && <CareerRecord curriculum={curriculum} trajectories={state.trajectories} />}
                {renderTimeline()}
              </>
            ) : upNext ? (
              <DealCard
                curriculum={curriculum}
                trajectory={trajectory}
                tier={upNext.tier}
                node={upNext.node}
                played={state.modules}
                due={due}
                justReturned={Boolean(doneHref)}
                onMarkSignalsSeen={(seen) => update((current) => markSignalsSeen(current, trajectory.id, seen))}
                renderSequence={renderTimeline}
              />
            ) : (
              renderTimeline()
            )}
          </div>
        </div>
      </WorkspacePage>
    </AppShell>
  );
}

function PathButton({
  node,
  meetingNumber,
  palette,
  fresh,
  beat
}: {
  node: PathNode;
  meetingNumber: number | null;
  palette: CategoryPalette;
  fresh: boolean;
  beat?: 'done' | 'next';
}) {
  const size = 'h-10 w-10 rounded-panel shrink-0';
  const kindLabel = { lesson: 'Lesson', concept: 'Concept', drill: 'Drill', recap: 'Deal review', review: 'Final review' }[node.kind];
  const label = `${kindLabel}: ${node.title}, ${node.state === 'current' ? (fresh ? 'start here' : 'up next') : node.state === 'open' ? 'open' : node.state}`;
  const badgeContent =
    meetingNumber !== null ? (
      String(meetingNumber).padStart(2, '0')
    ) : (
      <Flag className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
    );

  if (node.state === 'locked') {
    return (
      <span
        className={`relative grid place-items-center bg-deep t-small font-medium tabular-nums text-slate ${size}`}
        role="img"
        aria-label={label}
      >
        {badgeContent}
      </span>
    );
  }
  if (node.state === 'done') {
    return (
      <Link href={node.href} aria-label={`${label}, practice again`} className={`group block ${size} ${beat === 'done' ? 'animate-pop' : ''}`}>
        <span className={`relative grid h-full w-full place-items-center ${node.soft ? 'bg-caution-soft text-caution-ink' : 'bg-profit-soft text-profit-ink'} transition duration-quick ease-settle group-hover:opacity-90 active:scale-press ${size}`}>
          {node.soft && meetingNumber !== null ? badgeContent : <Check className="h-4 w-4" strokeWidth={2.25} />}
        </span>
      </Link>
    );
  }
  if (node.state === 'open') {
    return (
      <Link href={node.href} aria-label={label} className={`group block ${size}`}>
        <span className={`grid h-full w-full place-items-center bg-deep t-small font-medium tabular-nums text-charcoal transition duration-quick ease-settle group-hover:bg-deep-hover group-hover:text-ink active:scale-press ${size}`}>
          {badgeContent}
        </span>
      </Link>
    );
  }
  return (
    <span className={`relative flex scroll-mb-nav scroll-mt-20 items-center ${beat === 'next' ? 'animate-rise' : ''}`} data-current="true">
      <Link href={node.href} aria-label={label} className={`group relative block ${size}`}>
        <span
          className={`grid h-full w-full place-items-center bg-forest t-small font-medium tabular-nums text-paper shadow-sm transition duration-quick ease-settle group-hover:bg-forest-hover active:scale-press ${size}`}
        >
          {badgeContent}
        </span>
      </Link>
    </span>
  );
}
