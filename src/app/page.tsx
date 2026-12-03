'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Loading } from '@/components/ui';
import { useAppState } from '@/lib/use-app-state';
import { Masthead } from '@/components/masthead';
import { HeroSandbox } from '@/components/home/hero-sandbox';
import { Mark } from '@/components/logo';
import { loadCurriculum } from '@/lib/curriculum/load';
import { forecastFor } from '@/lib/forecast';
import { trajectoryLabel } from '@/lib/views';

const PROOF_STRIP = [
  { stat: '90s', label: 'Per drill' },
  { stat: '1–3', label: 'Zero-typing keys' },
  { stat: '22', label: 'MEDDPICC signals' },
  { stat: '$0', label: 'Free, no login' }
] as const;

export default function FrontDoor() {
  const { state } = useAppState();
  if (!state) return <Loading />;

  const curriculum = loadCurriculum();
  const active = state.trajectories.find((t) => t.id === state.activeTrajectoryId) ?? state.trajectories[0];
  const forecast = active ? forecastFor(curriculum, active) : null;
  const verifiedSignals = forecast?.verified ?? 0;
  const showReturningBar = Boolean(active && verifiedSignals > 0);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-page flex-col px-4 py-6 sm:px-8">
      <Masthead
        start={
          <p className="t-label inline-flex min-w-0 items-center gap-3">
            <Mark className="h-8 w-8" /> Deal Master
          </p>
        }
        end={{ href: '/connect', label: 'Connect' }}
      />

      {showReturningBar && active && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-panel border border-hairline bg-paper px-4 py-3 shadow-sm">
          <div className="flex flex-wrap items-center gap-3">
            <span className="h-2 w-2 rounded-full bg-profit" aria-hidden="true" />
            <span className="t-small font-semibold text-ink">
              {trajectoryLabel(active)}
            </span>
            <span className="t-chip tabular-nums text-slate">
              {verifiedSignals} / {forecast?.slots ?? 22} Verified Signals
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/start"
              className="rounded-full border border-hairline bg-paper px-3 py-1.5 t-chip font-semibold text-charcoal transition hover:bg-deep"
            >
              Switch Territory
            </Link>
            <Link
              href="/path"
              className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-1.5 t-chip font-semibold text-white transition hover:bg-charcoal"
            >
              Resume Drill
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      )}

      {/* Side-by-side 12-column Above-the-Fold Hero */}
      <section className="grid flex-1 grid-cols-1 items-center gap-8 py-6 lg:grid-cols-12">
        <div className="flex flex-col gap-5 lg:col-span-4">
          <span className="inline-flex w-fit items-center rounded-full border border-hairline bg-paper px-3 py-1 t-chip font-semibold text-slate">
            Enterprise AI Deal Simulator
          </span>
          <h1 className="t-display font-bold tracking-tight text-ink">
            Close the deal, then close the workload.
          </h1>
          <p className="t-body text-slate">
            Practice live MEDDPICC discovery, executive objections, and consumption pricing against a reactive buying committee.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href="/path"
              className="inline-flex min-h-tap items-center gap-2 rounded-full bg-ink px-5 py-3 t-small font-semibold text-white transition hover:bg-charcoal"
            >
              Start 90-Second Drill
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/start"
              className="inline-flex min-h-tap items-center rounded-full border border-hairline bg-paper px-5 py-3 t-small font-semibold text-ink transition hover:bg-deep"
            >
              Pick a Territory
            </Link>
          </div>

          <dl className="grid grid-cols-4 gap-3 border-t border-hairline pt-4">
            {PROOF_STRIP.map((item) => (
              <div key={item.stat}>
                <dt className="t-heading font-bold tabular-nums text-ink">{item.stat}</dt>
                <dd className="t-chip text-slate">{item.label}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="lg:col-span-8">
          <HeroSandbox />
        </div>
      </section>
    </main>
  );
}
