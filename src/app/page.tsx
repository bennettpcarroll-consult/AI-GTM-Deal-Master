'use client';

import Link from 'next/link';
import { ArrowRight, CheckCircle2, Crown, ShieldAlert, Zap } from 'lucide-react';
import { Loading } from '@/components/ui';
import { useAppState } from '@/lib/use-app-state';
import { Masthead } from '@/components/masthead';
import { HeroSandbox } from '@/components/home/hero-sandbox';
import { Mark } from '@/components/logo';
import { loadCurriculum } from '@/lib/curriculum/load';
import { forecastFor } from '@/lib/forecast';
import { trajectoryLabel } from '@/lib/views';

export default function FrontDoor() {
  const { state } = useAppState();
  if (!state) return <Loading />;

  const curriculum = loadCurriculum();
  const active = state.trajectories.find((t) => t.id === state.activeTrajectoryId) ?? state.trajectories[0];
  const forecast = active ? forecastFor(curriculum, active) : null;
  const verifiedSignals = forecast?.verified ?? 0;
  const showReturningPill = Boolean(active && verifiedSignals > 0);
  const clusters = Object.values(curriculum.clusters);
  const verticals = Object.values(curriculum.verticals);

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

      {/* BEAT 1: Centered Monumental Hero + Full-Width Living Table Stage */}
      <section className="flex flex-col items-center gap-6 py-8 text-center">
        {showReturningPill && active && (
          <Link
            href="/path"
            className="inline-flex items-center gap-2 rounded-full border border-hairline bg-paper px-4 py-1.5 t-chip font-semibold text-ink shadow-sm transition hover:bg-deep"
          >
            <span className="h-2 w-2 rounded-full bg-profit" aria-hidden="true" />
            <span>{trajectoryLabel(active)}</span>
            <span className="tabular-nums text-slate">
              · {verifiedSignals}/{forecast?.slots ?? 22} Signals
            </span>
            <span className="text-profit-ink">Resume →</span>
          </Link>
        )}

        <div className="flex max-w-column flex-col items-center gap-4">
          <h1 className="t-display font-bold tracking-tight text-ink">
            Own the room in the AI era.
          </h1>
          <p className="t-body text-slate">
            The dream roles of the next decade belong to those who can lead an AI buying room. Build AI-era instincts, master enterprise buying behaviors and compliance vetoes, and rehearse the moves that close the workload.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <Link
              href="/path"
              className="inline-flex min-h-tap items-center gap-2 rounded-full bg-ink px-5 py-3 t-small font-semibold text-white transition hover:bg-charcoal"
            >
              {showReturningPill && active ? `Resume ${trajectoryLabel(active)}` : 'Step Into a Live Room'}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <a
              href="#section-composer"
              className="inline-flex min-h-tap items-center rounded-full border border-hairline bg-paper px-5 py-3 t-small font-semibold text-ink transition hover:bg-deep"
            >
              Explore Buyer Situations
            </a>
          </div>
        </div>

        <div className="w-full text-left">
          <HeroSandbox />
        </div>
      </section>

      {/* BEAT 2: Abstracted Visual Proof */}
      <section id="section-why" className="border-t border-hairline py-10">
        <p className="mb-2 text-center t-label text-slate">Built for your next career leap</p>
        <h2 className="mb-6 text-center t-title font-bold text-ink">
          Train for the room you want to lead.
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-card border border-hairline bg-paper p-5 shadow-sm">
            <div className="mb-3 flex items-center gap-2">
              <span className="rounded-full bg-leak-soft px-2 py-0.5 t-chip font-semibold text-leak-ink">Guarded</span>
              <span className="t-chip text-slate">→</span>
              <span className="rounded-full bg-deep px-2 py-0.5 t-chip font-semibold text-ink">Warming up</span>
              <span className="t-chip text-slate">→</span>
              <span className="rounded-full bg-profit-soft px-2 py-0.5 t-chip font-semibold text-profit-ink">Leaning in</span>
            </div>
            <p className="t-small text-slate">
              Every move shifts buyer posture live across the committee.
            </p>
          </div>

          <div className="rounded-card border border-hairline bg-paper p-5 shadow-sm">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-deep px-2 py-0.5 t-chip font-semibold text-ink">
                <Zap className="h-3 w-3" aria-hidden="true" />
                Catch the line
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-leak-soft px-2 py-0.5 t-chip font-semibold text-leak-ink">
                <ShieldAlert className="h-3 w-3" aria-hidden="true" />
                2am P1 Escalation
              </span>
            </div>
            <p className="t-small text-slate">
              Spot hidden production risks and lock shared responsibility on the table.
            </p>
          </div>

          <div className="rounded-card border border-hairline bg-paper p-5 shadow-sm">
            <div className="mb-3 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 t-chip font-bold text-profit-ink">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                22 / 22 Signals · 4 Pillars
              </span>
              <Crown className="h-4 w-4 text-ink" aria-hidden="true" />
            </div>
            <p className="t-small text-slate">
              Only verbatim buyer proof advances your forecast to Closed Won.
            </p>
          </div>
        </div>
      </section>

      {/* BEAT 3: 5x6 Composable Path Builder */}
      <section id="section-composer" className="border-t border-hairline py-10">
        <div className="mb-6 text-center">
          <h2 className="t-title font-bold text-ink">Where are you winning next?</h2>
          <p className="mt-1 t-small text-slate">
            {clusters.length} AI stack layers × {verticals.length} enterprise verticals. {clusters.length * verticals.length} live deal paths—free, no login.
          </p>
        </div>

        <div className="rounded-card border border-hairline bg-paper p-6 shadow-sm">
          <div className="mb-4 flex flex-wrap gap-2">
            {clusters.map((c) => (
              <span key={c.id} className="rounded-full border border-hairline bg-deep/50 px-3 py-1 t-chip font-semibold text-ink">
                {c.display_name}
              </span>
            ))}
          </div>
          <div className="mb-5 flex flex-wrap gap-2">
            {verticals.map((v) => (
              <span key={v.id} className="rounded-full border border-hairline bg-paper px-3 py-1 t-chip text-slate">
                {v.display_name}
              </span>
            ))}
          </div>
          <div className="flex justify-end border-t border-hairline pt-4">
            <Link
              href="/start"
              className="inline-flex min-h-10 items-center gap-2 rounded-full bg-ink px-5 py-2 t-small font-semibold text-white transition hover:bg-charcoal"
            >
              Enter Deal Room
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
