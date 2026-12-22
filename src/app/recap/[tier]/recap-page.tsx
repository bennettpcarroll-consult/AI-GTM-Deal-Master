'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ArrowRight, ChevronDown, ChevronRight, Download, Flag, Repeat, Swords, X } from 'lucide-react';
import { challengeHref } from '@/lib/challenge';
import { RolePortrait } from '@/components/reveal/role-portrait';
import { FocusScreen, Loading } from '@/components/ui';
import { BRAND, categoryStyle } from '@/lib/brand';
import { SECTION_HOME, briefFor, dealBrief, sectionProvenBy } from '@/lib/brief';
import { briefFaces } from '@/components/brief/brief-people';
import { loadCurriculum } from '@/lib/curriculum/load';
import { SIGNAL_IDS, TIERS, type Tier } from '@/lib/curriculum/ids';
import { arcPillar } from '@/lib/deal-room';
import { beatHref, dealMeeting } from '@/lib/path';
import { assignmentForRole } from '@/lib/role-archetypes';
import { queuedSharpen } from '@/lib/sharpen';
import { completePillar, drillsHeld, type SessionRecord } from '@/lib/store';
import { useAppState } from '@/lib/use-app-state';
import { forecastFor, needLabel } from '@/lib/forecast';
import { dealBoard, fillBoard } from '@/lib/deal-board';
import { DealHairline } from '@/components/deal-card';
import { dealEconomics, formatMoneyK } from '@/lib/deal-economics';
import { DealBoard } from '@/components/deal-board';

/**
 * The end of a pillar: one screen that shows what the learner can now do and the buyer proof
 * they won, then moves them straight on. It replaces the old boss fight, which replayed the drills.
 */
export function RecapPage() {
  const params = useParams<{ tier: string }>();
  const { state, update } = useAppState();
  const curriculum = loadCurriculum();
  const tier = Number(params.tier) as Tier;
  const trajectory = state?.trajectories.find((candidate) => candidate.id === state.activeTrajectoryId);
  const validTier = (TIERS as readonly number[]).includes(tier);
  const ready = Boolean(trajectory && validTier && drillsHeld(trajectory, tier) === 3);
  const complete = Boolean(trajectory?.boss[String(tier)]?.passed);
  const [shared, setShared] = useState(false);
  const [ledger, setLedger] = useState(false);
  const [showAllQuotes, setShowAllQuotes] = useState(false);

  useEffect(() => {
    if (ready && !complete && trajectory) update((current) => completePillar(current, trajectory.id, tier));
  }, [ready, complete, trajectory?.id, tier, update]);

  // Enter advances Recap's primary CTA directly (matching the Enter keycap on the button).
  useEffect(() => {
    if (!ready) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Enter' || event.repeat || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'BUTTON' || target.tagName === 'A')) return;
      const cta = document.querySelector<HTMLAnchorElement>('[data-recap-cta]');
      if (!cta) return;
      event.preventDefault();
      cta.click();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [ready]);

  if (!state) return <Loading />;
  if (!trajectory || !validTier || !ready) {
    return (
      <FocusScreen top={<span />} footer={<Link href="/path" className="btn-primary">Back to my path</Link>}>
        <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
          <h1 className="t-title">Deal review locked</h1>
          <p className="t-body text-slate">Play meetings {dealMeeting(tier, 0)} to {dealMeeting(tier, 2)}.</p>
        </div>
      </FocusScreen>
    );
  }

  const rubric = curriculum.rubrics[tier];
  const cluster = curriculum.clusters[trajectory.clusterId];
  const catStyle = categoryStyle(cluster.stack_order);
  const pillar = arcPillar(curriculum, trajectory.clusterId, trajectory.verticalId, tier, trajectory.seatId);
  const color = catStyle.ink;
  const tint = catStyle.tint;
  const sessions = trajectory.sessions.filter((session) => session.tier === tier && session.mode === 'drill');
  const latestPassed = rubric.drills
    .map((drill) => [...sessions].reverse().find((session) => session.drillId === drill.id && session.passed))
    .filter((session): session is SessionRecord => Boolean(session));
  // One quote per signal verified in the passing runs, so the tile and the list count the same thing (R2/A-207).
  const quotes = latestPassed.flatMap((session) => {
    const verified = session.transcript.filter((turn) => turn.speaker === 'buyer' && turn.reveal === 'verbatim');
    return SIGNAL_IDS.flatMap((signal) => {
      if (session.bindings[signal]?.bars !== 4) return [];
      const turn = [...verified].reverse().find((candidate) => candidate.signal === signal);
      return turn ? [turn] : [];
    });
  });
  // Honest progress (QA round 4, A-421): the recap counts drills passed on the first attempt, not the best retry.
  const firstTime = rubric.drills.filter((drill) => sessions.find((session) => session.drillId === drill.id)?.passed).length;
  const queued = queuedSharpen(state, trajectory.id).filter((item) => item.beatId.startsWith(`t${tier}-`) || item.beatId.startsWith(`${tier}:`)).length;
  const last = tier === 4;
  const nextTier = (tier + 1) as Tier;
  const brief = briefFor(curriculum, trajectory);
  const earned = brief ? sectionProvenBy(tier) : undefined;
  const dealCenterHref = beatHref(`/recap/${tier}`);
  // Prep meeting X enters the next meeting directly (no double-click bounce to Deal Center); Back to Deal Center plays the progress beat.
  const nextHref = trajectory.ending ? '/path' : last ? '/review' : `/room/${nextTier}/drill-1`;
  // A colleague gets the same deal on this pillar's first drill, with your first-time count and nothing else (LU-20).
  const challenge = async () => {
    const href = challengeHref({ clusterId: trajectory.clusterId, verticalId: trajectory.verticalId, ...(trajectory.seatId ? { seatId: trajectory.seatId } : {}), tier, firstTime });
    const url = `${window.location.origin}${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}${href}`;
    try {
      if (navigator.share) await navigator.share({ title: 'Deal Master challenge', url });
      else await navigator.clipboard.writeText(url);
      setShared(true);
    } catch {
      // The share sheet was closed: nothing to do.
    }
  };

  const standingFaces = briefFaces(curriculum, trajectory, dealBrief(curriculum, trajectory));
  const forecast = forecastFor(curriculum, trajectory);
  const board = dealBoard(curriculum, trajectory);
  const nameFor = (speakerRole: string) => {
    const comma = speakerRole.indexOf(', ');
    return comma > 0 ? speakerRole.slice(0, comma) : standingFaces[speakerRole]?.firstName ?? speakerRole;
  };
  // A buyer's name and role as the room shows them: an arc speaker is "Name, Role"; a generated one is seated by role.
  const speaker = (speakerRole: string) => {
    const [named, ...rest] = speakerRole.split(', ');
    return rest.length > 0 ? { name: named!.split(' ')[0]!, role: rest.join(', ') } : { name: standingFaces[speakerRole]?.firstName ?? speakerRole, role: speakerRole };
  };
  const standingRoles = [...new Set(quotes.map((q) => q.speakerRole).filter(Boolean))].slice(0, 4);
  const coldInPillar = new Set(latestPassed.flatMap((session) => session.cold ?? []));
  const standingPosture = (role: string) => {
    const named = role.split(', ')[0] ?? role;
    if (coldInPillar.has(role) || coldInPillar.has(named)) {
      return { label: curriculum.room.posture.guarded, dot: 'bg-leak', text: 'text-leak-ink' };
    }
    if (quotes.some((q) => q.speakerRole === role)) {
      return { label: curriculum.room.posture.leaning_in, dot: 'bg-profit', text: 'text-profit-ink' };
    }
    return { label: curriculum.room.posture.open, dot: 'bg-slate', text: 'text-slate' };
  };
  const visibleQuotes = showAllQuotes ? quotes : quotes.slice(0, 3);

  return (
    <FocusScreen
      layout="stage"
      top={
        <div className="flow-bar border-b border-hairline">
          <div className="flow-bar-left">
            <Link href={dealCenterHref} aria-label="Back to path" className="-ml-icon-inset grid h-11 w-11 shrink-0 place-items-center rounded-full text-slate hover:bg-deep lg:hover:bg-paper">
              <X className="h-6 w-6" aria-hidden="true" />
            </Link>
            {/* One label (Round 12, A-021): the three that collided on a phone are now one line. */}
            <p data-allow-truncate="" className="truncate t-small font-medium text-ink">
              Deal review · after meeting {dealMeeting(tier, 2)}
            </p>
          </div>
        </div>
      }
    >
      <div className="room-grid flex-1 items-start py-6">
        <div className="cascade min-w-0 overflow-hidden rounded-card border border-hairline bg-paper shadow-sm">
          {/* Band A: Headline + Unified 3-Column Metric Strip */}
          <div className="p-6 lg:p-8">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-tile" style={{ background: tint, color }} aria-hidden="true">
                <Flag className="h-5 w-5" strokeWidth={2} />
              </span>
              <h1 className="t-display">{pillar?.stage ?? rubric.transition_banner.title}</h1>
            </div>
            {pillar && <p className="mt-2 t-body text-charcoal">{pillar.concept.title}</p>}

            {/* The deal review reads the deal board (Round 12, T1, T3): the stage, what it needs next, the eight signals.
                The report card (drills, first time, a signal count) left. */}
            <div data-review-deal="" className="mt-6 flex flex-col gap-3">
              <DealHairline
                account={dealBrief(curriculum, trajectory).account.name}
                figure={board.some((row) => row.signal === 'metrics' && row.state === 'proven') ? fillBoard(curriculum.room.deal_card.y1, { amount: formatMoneyK(dealEconomics(curriculum, trajectory).yearOneK) }) : curriculum.room.deal_card.year_open}
                stage={forecast.label}
                proven={board.filter((row) => row.state === 'proven').length}
                total={board.length}
                slipped={Boolean(forecast.slipped)}
                closedWon={forecast.label === 'Closed won'}
                ledgerOpen={ledger}
                onLedger={() => setLedger((open) => !open)}
              />
              <p data-review-stage="" className="t-small font-medium text-slate">
                {forecast.needs.length > 0 ? fillBoard(curriculum.room.board.needs, { signals: forecast.needs.map((signal) => needLabel(forecast, signal, board.find((row) => row.signal === signal)?.label ?? signal, curriculum.room.board)).join(', ') }) : ''}
              </p>
              {ledger && <DealBoard rows={board} words={curriculum.room.board} nameFor={nameFor} highlight={rubric.drills.flatMap((drill) => drill.target_signals)} />}
            </div>

            {queued > 0 && (
              <p className="mt-4 flex items-center gap-2 rounded-panel px-4 py-3 t-small font-medium" style={{ background: tint, color }}>
                <Repeat className="h-4 w-4 shrink-0" aria-hidden="true" />
                {queued === 1 ? '1 move you missed comes back' : `${queued} moves you missed come back`} in your daily reps.
              </p>
            )}
          </div>

          {/* Band B: Continuity Strip (Proven brief section + Room Standing) */}
          {(Boolean(brief && earned) || standingRoles.length > 0) && (
            <div className="flex flex-col gap-4 border-t border-hairline px-6 py-4 lg:px-8">
              {brief && earned && (
                <div>
                  <p className="t-small font-medium mb-2">Proven</p>
                  <Link href={SECTION_HOME[earned.tab]} className="flex items-center gap-3 rounded-panel border border-hairline bg-paper p-3 transition hover:border-rule-strong">
                    <span className="text-small font-medium shrink-0 whitespace-nowrap rounded-full bg-profit-soft px-3 py-1 font-medium text-profit-ink">Meetings {dealMeeting(tier, 0)} to {dealMeeting(tier, 2)}</span>
                    <span className="flex min-w-0 flex-1 flex-col leading-tight">
                      <span className="text-small font-medium text-slate">{brief.seat.name}</span>
                      <span className="t-small font-medium text-ink">{earned.title}</span>
                    </span>
                    <ChevronRight className="h-4 w-4 shrink-0 text-slate" aria-hidden="true" />
                  </Link>
                </div>
              )}

              {standingRoles.length > 0 && (
                <div>
                  <p className="t-small font-medium mb-2">Room standing</p>
                  <ul className="flex flex-wrap items-center gap-3">
                    {standingRoles.map((role) => {
                      // The same face and name the brief and the room give this buyer (an arc speaker is "Name, Role").
                      const named = role.split(', ')[0]!;
                      const face = standingFaces[named] ?? standingFaces[role];
                      const posture = standingPosture(role);
                      return (
                        <li key={role} className="flex items-center gap-2 rounded-panel border border-hairline bg-paper px-3 py-1.5">
                          <RolePortrait assignment={face ?? assignmentForRole(role)} size="sm" />
                          <span className="flex flex-col leading-tight">
                            <span className="t-small font-medium text-ink">{speaker(role).name}</span>
                            <span className={`inline-flex items-center gap-1 text-small font-medium ${posture.text}`}>
                              <span className={`h-1.5 w-1.5 rounded-full ${posture.dot}`} aria-hidden="true" />
                              {posture.label}
                            </span>
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Band C: Anchored Action Footer */}
          <div className="flex flex-col gap-3 border-t border-hairline bg-deep/50 px-6 py-4 sm:flex-row sm:items-center sm:justify-between lg:px-8">
            <div className="flex flex-wrap items-center gap-2 print:hidden">
              <Link
                href={dealCenterHref}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-hairline bg-paper px-4 py-2 t-small font-medium text-charcoal transition hover:bg-deep"
              >
                Back to Deal Center
              </Link>
              <button
                type="button"
                onClick={challenge}
                aria-live="polite"
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-hairline bg-paper px-4 py-2 t-small font-medium text-charcoal transition hover:bg-deep"
              >
                <Swords className="h-4 w-4" aria-hidden="true" /> {shared ? 'Link copied' : 'Challenge a colleague'}
              </button>
              {quotes.length > 0 && (
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-hairline bg-paper px-4 py-2 t-small font-medium text-charcoal transition hover:bg-deep"
                >
                  <Download className="h-4 w-4" aria-hidden="true" /> Export PDF
                </button>
              )}
            </div>

            <div className="flex flex-col items-center gap-2 sm:flex-row sm:gap-3">
              <Link
                href={nextHref}
                data-recap-cta=""
                className="btn-primary w-full sm:w-auto sm:px-10"
              >
                {trajectory.ending ? curriculum.room.loss_review.see : last ? 'Take the final review' : `Prep meeting ${dealMeeting(tier + 1, 0)}`} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                <span className="hidden rounded-xs bg-paper/15 px-1.5 py-0.5 t-small font-medium text-paper sm:inline">Enter</span>
              </Link>
            </div>
          </div>
        </div>

        <aside aria-label="Pillar deal memo" className="cascade flex flex-col gap-4">
          {quotes.length > 0 && (
            <section className="print-memo flex flex-col gap-3 rounded-panel border border-hairline bg-paper p-5 shadow-sm" aria-label="Deal memo">
              <div className="flex items-center justify-between gap-3">
                <p className="t-small font-medium">Deal memo</p>
                <span className="text-small font-medium tabular-nums text-slate">{quotes.length} quotes</span>
              </div>
              <p className="hidden t-small print:block">
                {curriculum.clusters[trajectory.clusterId].display_name} · {curriculum.verticals[trajectory.verticalId].display_name} · Deal review after meeting {dealMeeting(tier, 2)} · Deal Master
              </p>
              <ul className="cascade flex flex-col gap-3">
                {visibleQuotes.map((turn) => (
                  <li key={`${turn.id}-${turn.content}`} className="flex flex-col gap-0.5 border-l-2 pl-3" style={{ borderColor: BRAND.profit }}>
                    <span className="t-small text-charcoal">“{turn.content}”</span>
                    <span className="text-small font-medium text-slate">
                      {speaker(turn.speakerRole).name} · {speaker(turn.speakerRole).role}
                    </span>
                  </li>
                ))}
              </ul>
              {quotes.length > 3 && (
                <button
                  type="button"
                  onClick={() => setShowAllQuotes((prev) => !prev)}
                  className="inline-flex items-center gap-1 self-start text-small font-medium text-slate hover:text-ink print:hidden"
                >
                  {showAllQuotes ? 'Show fewer quotes' : `Show all ${quotes.length} quotes`}
                  <ChevronDown className={`h-3.5 w-3.5 transition ${showAllQuotes ? 'rotate-180' : ''}`} aria-hidden="true" />
                </button>
              )}
            </section>
          )}
        </aside>
      </div>
    </FocusScreen>
  );
}
