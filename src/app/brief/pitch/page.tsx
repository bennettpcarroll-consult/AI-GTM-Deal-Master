'use client';

import Link from 'next/link';
import { Award } from 'lucide-react';
import { AppShell } from '@/components/app-shell';
import { BriefTabs } from '@/components/brief/brief-tabs';
import { ProvenStamp } from '@/components/brief/proven-stamp';
import { FactLink } from '@/components/fact-link';
import { FieldSignalCard } from '@/components/field-signal';
import { PageShellHeader, WorkspacePage } from '@/components/layout/workspace-page';
import { SeatStrip } from '@/components/seat-strip';
import { Loading, VendorBadge } from '@/components/ui';
import { briefFor, newestFact } from '@/lib/brief';
import { loadCurriculum } from '@/lib/curriculum/load';
import { useAppState } from '@/lib/use-app-state';

/** Customer proof leads; the newest dated facts follow, and the rest fold under "More proof". */
const PROOF_SHOWN = 3;

/**
 * Brief › Pitch: what you sell and why you win, open from day one on every company path. A passed pillar stamps the
 * section it tested with the buyer's own words; the final review marks the brief interview ready.
 */
export default function BriefPitchPage() {
  const { state, update } = useAppState();
  const curriculum = loadCurriculum();
  if (!state) return <Loading />;
  const trajectory = state.trajectories.find((candidate) => candidate.id === state.activeTrajectoryId);
  const brief = trajectory ? briefFor(curriculum, trajectory) : null;
  const industry = trajectory ? curriculum.verticals[trajectory.verticalId]?.short_name : undefined;
  const facts = brief ? [...brief.facts].sort(newestFact) : [];

  return (
    <AppShell state={state} trajectory={trajectory}>
      <WorkspacePage>
        <PageShellHeader
          title="Brief"
          context={brief && industry ? `${brief.seat.name} × ${industry}` : industry}
          actions={
            brief?.complete ? (
              <span className="flex items-center gap-2 t-small font-medium text-profit-ink">
                <Award className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" /> Interview ready
              </span>
            ) : undefined
          }
        />
        <BriefTabs active="pitch" />

        {!trajectory ? (
          <Link href="/start" className="btn-lit sm:w-auto sm:self-start sm:px-8">
            Get started
          </Link>
        ) : !brief ? (
          <SeatStrip curriculum={curriculum} state={state} trajectory={trajectory} update={update} />
        ) : (
          <>
            <section className="rounded-card border border-hairline bg-paper p-6 shadow-sm" aria-label="Your pitch">
              <div className="flex items-center gap-2">
                <VendorBadge id={brief.seat.id} alt={brief.seat.name} size="sm" />
                <span className="t-label text-slate">Your pitch</span>
              </div>
              <p className="mt-3 t-heading font-medium text-ink">{brief.seat.value}</p>
              <div className="mt-4 border-l-2 border-l-scale-ink pl-4">
                <p className="t-label text-scale-ink">Own the narrative</p>
                <p className="mt-1 t-body text-charcoal">{brief.narrative}</p>
              </div>
            </section>

            <section aria-labelledby="brief-win" className="flex flex-col gap-4 rounded-card border border-hairline bg-paper p-6 shadow-sm">
              <h2 id="brief-win" className="t-label text-slate">
                Where you win
              </h2>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <p className="t-label text-profit-ink">You win</p>
                  <p className="mt-1 t-body text-charcoal">{brief.seat.wins}</p>
                </div>
                <div>
                  <p className="t-label text-leak-ink">Where you&apos;re exposed</p>
                  <p className="mt-1 t-body text-charcoal">{brief.seat.exposed}</p>
                </div>
              </div>
              <ProvenStamp trajectory={trajectory} tier={1} />
            </section>

            <section aria-labelledby="brief-proof" className="flex flex-col gap-4 rounded-card border border-hairline bg-paper p-6 shadow-sm">
              <h2 id="brief-proof" className="t-label text-slate">
                Your proof
              </h2>
              {brief.proof.length > 0 && (
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {brief.proof.map((signal) => (
                    <FieldSignalCard key={signal.id} signal={signal} />
                  ))}
                </div>
              )}
              <div className="flex flex-col gap-3">
                {facts.slice(0, PROOF_SHOWN).map((fact) => (
                  <FactLink key={fact.text} fact={fact} />
                ))}
              </div>
              {facts.length > PROOF_SHOWN && (
                <details className="group">
                  <summary className="cursor-pointer list-none t-small font-medium text-ink hover:underline [&::-webkit-details-marker]:hidden">
                    More proof ({facts.length - PROOF_SHOWN})
                  </summary>
                  <div className="mt-3 flex flex-col gap-3">
                    {facts.slice(PROOF_SHOWN).map((fact) => (
                      <FactLink key={fact.text} fact={fact} />
                    ))}
                  </div>
                </details>
              )}
              <ProvenStamp trajectory={trajectory} tier={3} />
            </section>

            {!brief.complete && brief.proven === brief.sections.length && (
              <Link href="/review" className="btn-lit sm:w-auto sm:self-start sm:px-8">
                Pass the final review
              </Link>
            )}
          </>
        )}
      </WorkspacePage>
    </AppShell>
  );
}
