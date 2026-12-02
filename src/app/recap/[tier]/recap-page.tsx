'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ArrowRight, ChevronRight, Download, Flag, Repeat, Swords } from 'lucide-react';
import { challengeHref } from '@/lib/challenge';
import { IconTile } from '@/components/glyph';
import { FocusScreen, Loading } from '@/components/ui';
import { BRAND, categoryStyle } from '@/lib/brand';
import { briefFor, sectionUnlockedBy } from '@/lib/brief';
import { loadCurriculum } from '@/lib/curriculum/load';
import { SIGNAL_IDS, TIERS, type Tier } from '@/lib/curriculum/schema';
import { arcPillar } from '@/lib/deal-room';
import { beatHref } from '@/lib/path';
import { queuedSharpen } from '@/lib/sharpen';
import { completePillar, drillsPassed, type SessionRecord } from '@/lib/store';
import { useAppState } from '@/lib/use-app-state';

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
  const ready = Boolean(trajectory && validTier && drillsPassed(trajectory, tier) === 3);
  const complete = Boolean(trajectory?.boss[String(tier)]?.passed);
  const [shared, setShared] = useState(false);

  useEffect(() => {
    if (ready && !complete && trajectory) update((current) => completePillar(current, trajectory.id, tier));
  }, [ready, complete, trajectory?.id, tier, update]);

  if (!state) return <Loading />;
  if (!trajectory || !validTier || !ready) {
    return (
      <FocusScreen top={<span />} footer={<Link href="/path" className="btn-lit">Back to my path</Link>}>
        <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
          <h1 className="t-title">Recap locked</h1>
          <p className="t-lede">Pass all three drills.</p>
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
  const proven = quotes.length;
  // Honest progress (QA round 4, A-421): the recap counts drills passed on the first attempt, not the best retry.
  const firstTime = rubric.drills.filter((drill) => sessions.find((session) => session.drillId === drill.id)?.passed).length;
  const queued = queuedSharpen(state, trajectory.id).filter((item) => item.beatId.startsWith(`t${tier}-`) || item.beatId.startsWith(`${tier}:`)).length;
  const last = tier === 4;
  const nextTier = (tier + 1) as Tier;
  const nextPillar = last ? null : arcPillar(curriculum, trajectory.clusterId, trajectory.verticalId, nextTier, trajectory.seatId);
  const nextRubric = last ? null : curriculum.rubrics[nextTier];
  // Start means start: an authored pillar opens on its big idea, so the learner does not land on the path and tap again.
  // The next pillar opens on the path with a progress beat: this pillar closes and its first step lights up.
  // On a company path the recap names the brief section this pillar just earned.
  const brief = briefFor(curriculum, trajectory, undefined, state.reviewer);
  const earned = brief ? sectionUnlockedBy(tier) : undefined;
  const nextHref = last ? '/review' : beatHref(`/recap/${tier}`);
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

  return (
    <FocusScreen
      layout="stage"
      top={
        <div className="flex h-14 items-center justify-between gap-3 border-b border-hairline">
          <p className="t-label" style={{ color }}>
            Pillar {rubric.pillar} complete
          </p>
          {nextRubric && <span className="t-small text-slate">Next · {nextPillar?.stage ?? nextRubric.role_title}</span>}
        </div>
      }
      footer={
        <div className="room-grid">
          <div className="flex flex-col gap-2 sm:flex-row-reverse sm:items-center sm:justify-between">
            <Link href={nextHref} className="btn-lit sm:w-auto sm:px-10">
              {last ? 'Take the final review' : `Start Pillar 0${tier + 1}`} <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </Link>
            {last ? (
              <Link href="/path" className="btn-quiet w-full sm:w-auto">
                Back to my path
              </Link>
            ) : (
              <span />
            )}
          </div>
        </div>
      }
    >
      <div className="room-grid flex-1 py-6">
        <div className="flex min-w-0 flex-col gap-6 rounded-card bg-paper lg:border lg:border-hairline lg:p-8 lg:shadow-sm">
          <div className="flex animate-rise flex-col items-center gap-2 text-center lg:items-start lg:text-left">
            <IconTile tint={tint} color={color} size="lg">
              <Flag className="h-8 w-8" strokeWidth={1.75} />
            </IconTile>
            <p className="t-label mt-2" style={{ color }}>
              Pillar {rubric.pillar} complete
            </p>
            <h1 className="t-title">{pillar?.stage ?? rubric.transition_banner.title}</h1>
            {pillar && <p className="t-body text-charcoal">{pillar.concept.title}</p>}
          </div>

          <dl className="grid grid-cols-3 gap-3">
            {[
              ['Drills', '3/3'],
              ['Signals', String(proven)],
              ['First time', `${firstTime}/3`]
            ].map(([label, value]) => (
              <div key={label} className="panel flex flex-col items-center gap-0.5 p-4">
                <dt className="t-small order-2">{label}</dt>
                <dd className="order-1 t-figure">{value}</dd>
              </div>
            ))}
          </dl>

          {brief && earned && (
            <Link href="/brief" className="flex items-center gap-3 rounded-panel border border-hairline bg-paper p-4 transition hover:border-rule-strong">
              <span className="t-chip shrink-0 rounded-full bg-profit px-3 py-1 text-white">Brief +1</span>
              <span className="flex min-w-0 flex-1 flex-col leading-tight">
                <span className="t-label">{brief.seat.name}</span>
                <span className="t-body font-bold">{earned.title}</span>
              </span>
              <ChevronRight className="h-4 w-4 shrink-0 text-slate" aria-hidden="true" />
            </Link>
          )}

          {queued > 0 && (
            <p className="flex items-center gap-2 rounded-panel px-4 py-3 t-body font-semibold" style={{ background: tint, color }}>
              <Repeat className="h-4 w-4 shrink-0" aria-hidden="true" />
              {queued === 1 ? '1 move you missed comes back' : `${queued} moves you missed come back`} in your daily reps.
            </p>
          )}
        </div>

        <aside aria-label="Pillar deal memo" className="flex flex-col gap-4">
          {quotes.length > 0 && (
            // The recap is a deal memo (QA round 4, A-420, A-423, B-409): the buyer's own words this pillar won, on one card.
            // It saves as a one-page PDF from the browser's print dialog, so proof can leave the app (QA round 5, LU-10).
            <section className="print-memo flex flex-col gap-3 rounded-panel border border-hairline bg-paper p-5 shadow-sm" aria-label="Deal memo">
              <div className="flex items-center justify-between gap-3">
                <p className="t-label">Deal memo</p>
                <span className="flex items-center gap-4 print:hidden">
                  <button type="button" onClick={challenge} className="flex min-h-tap items-center gap-1.5 t-small font-semibold text-ink hover:text-charcoal" aria-live="polite">
                    <Swords className="h-4 w-4" aria-hidden="true" /> {shared ? 'Link copied' : 'Challenge a colleague'}
                  </button>
                  <button type="button" onClick={() => window.print()} className="flex min-h-tap items-center gap-1.5 t-small font-semibold text-ink hover:text-charcoal">
                    <Download className="h-4 w-4" aria-hidden="true" /> PDF
                  </button>
                </span>
              </div>
              <p className="hidden t-small print:block">
                {curriculum.clusters[trajectory.clusterId].display_name} · {curriculum.verticals[trajectory.verticalId].display_name} · Pillar 0{tier} · Deal Master
              </p>
              <ul className="flex flex-col gap-3">
                {quotes.map((turn) => (
                  <li key={`${turn.id}-${turn.content}`} className="flex flex-col gap-0.5 border-l-2 pl-3" style={{ borderColor: BRAND.profit }}>
                    <span className="t-small text-charcoal">“{turn.content}”</span>
                    <span className="t-chip text-slate">{turn.speakerRole}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </aside>
      </div>
    </FocusScreen>
  );
}
