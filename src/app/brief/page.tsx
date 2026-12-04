'use client';

import Link from 'next/link';
import { Award, Lock } from 'lucide-react';
import { AppShell } from '@/components/app-shell';
import { FactLink } from '@/components/fact-link';
import { FieldSignalCard } from '@/components/field-signal';
import { PageShellHeader, WorkspacePage } from '@/components/layout/workspace-page';
import { Loading, VendorBadge } from '@/components/ui';
import { briefFor, type BriefSection, type CompanyBrief } from '@/lib/brief';
import { loadCurriculum } from '@/lib/curriculum/load';
import type { Trajectory } from '@/lib/store';
import { useAppState } from '@/lib/use-app-state';

/**
 * The company brief: what the learner would bring into an interview at the company they sell for.
 * The pitch is open from the start; each finished pillar unlocks one section; the final review completes it.
 */
export default function BriefPage() {
  const { state } = useAppState();
  const curriculum = loadCurriculum();
  if (!state) return <Loading />;
  const trajectory = state.trajectories.find((candidate) => candidate.id === state.activeTrajectoryId);
  const brief = trajectory ? briefFor(curriculum, trajectory, undefined, state.reviewer) : null;

  if (!trajectory || !brief) {
    return (
      <AppShell state={state} trajectory={trajectory}>
        <div className="card mt-6 flex flex-col items-start gap-3 p-6">
          <h1 className="t-heading font-medium">Pick your company</h1>
          <Link href={trajectory ? '/path' : '/start'} className="btn-lit mt-2">
            {trajectory ? 'Back to path' : 'Get started'}
          </Link>
        </div>
      </AppShell>
    );
  }

  const pitchSection = brief.sections.find((s) => s.id === 'pitch');
  const chapters = brief.sections.filter((s) => s.id !== 'pitch');
  const verticalName = curriculum.verticals[trajectory.verticalId]?.short_name ?? '';

  return (
    <AppShell state={state} trajectory={trajectory}>
      <WorkspacePage>
        <PageShellHeader
          title={`${brief.seat.name} Brief`}
          context={verticalName}
          actions={
            <span className="rounded-sm bg-deep px-3 py-1 t-chip font-medium tabular-nums text-ink">
              {brief.unlocked}/{brief.sections.length} unlocked
            </span>
          }
        />

        {brief.complete ? (
          <p className="flex items-center gap-2 t-small font-medium text-profit-ink">
            <Award className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" /> Interview ready
          </p>
        ) : (
          brief.unlocked === brief.sections.length && (
            <Link href="/review" className="flex items-center gap-2 t-small font-medium text-ink underline underline-offset-2">
              <Award className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" /> Pass the final review to finish
            </Link>
          )
        )}

        <div className="flex flex-col gap-4">
          {pitchSection && (
            <section className="rounded-card border border-hairline bg-paper p-6 shadow-sm" aria-label="Your pitch">
              <div className="flex items-center gap-2">
                <VendorBadge id={brief.seat.id} alt={brief.seat.name} size="sm" />
                <span className="t-label text-slate">Your pitch</span>
              </div>
              <p className="mt-3 t-heading font-medium text-ink">{brief.seat.value}</p>
              <div className="mt-4 rounded-tile border-l-2 border-l-scale-ink bg-deep/50 px-4 py-3">
                <p className="t-label text-scale-ink">Own the narrative</p>
                <p className="mt-1 t-body font-normal text-charcoal">{brief.seat.narrative}</p>
              </div>
            </section>
          )}

          <section className="divide-y divide-hairline overflow-hidden rounded-card border border-hairline bg-paper shadow-sm" aria-label="Brief chapters">
            {chapters.map((section) => {
              const won = section.unlockTier > 0 ? pillarQuote(trajectory, section.unlockTier) : undefined;
              if (!section.unlocked) {
                return (
                  <div
                    key={section.id}
                    className="flex h-14 items-center justify-between gap-4 px-5"
                    aria-label={`${section.title}, unlocks after Pillar 0${section.unlockTier}`}
                  >
                    <div className="flex items-center gap-3">
                      <Lock className="h-3.5 w-3.5 shrink-0 text-slate/60" strokeWidth={1.5} aria-hidden="true" />
                      <span className="t-small font-medium text-charcoal">{section.title}</span>
                    </div>
                    <span className="rounded-sm bg-deep px-2 py-0.5 t-chip font-medium text-slate">
                      Pillar 0{section.unlockTier}
                    </span>
                  </div>
                );
              }

              return (
                <div key={section.id} className="flex flex-col gap-3 p-5" aria-labelledby={`brief-${section.id}`}>
                  <div className="flex items-center justify-between gap-3">
                    <h2 id={`brief-${section.id}`} className="t-label text-slate">
                      {section.title}
                    </h2>
                    <span className="t-chip font-medium text-profit-ink">Unlocked</span>
                  </div>
                  {won && (
                    <p className="flex flex-col gap-0.5 border-l-2 border-l-scale-ink pl-3">
                      <span className="t-body italic text-ink">“{won.content}”</span>
                      <span className="t-chip text-slate">{won.speakerRole}</span>
                    </p>
                  )}
                  <Body id={section.id} brief={brief} />
                </div>
              );
            })}
          </section>
        </div>
      </WorkspacePage>
    </AppShell>
  );
}

function pillarQuote(trajectory: Trajectory, tier: number): { content: string; speakerRole: string } | undefined {
  const turns = trajectory.sessions
    .filter((session) => session.tier === tier && session.mode === 'drill' && session.passed)
    .flatMap((session) => session.transcript.filter((turn) => turn.speaker === 'buyer' && turn.reveal === 'verbatim'));
  return (
    turns.find((turn) =>
      /\d|\b(one|two|three|four|five|six|seven|eight|nine|ten|twenty|hundred|thousand|million|percent)\b/i.test(turn.content)
    ) ?? turns[0]
  );
}

function Body({ id, brief }: { id: BriefSection['id']; brief: CompanyBrief }) {
  const { seat } = brief;
  if (id === 'win') {
    return (
      <dl className="grid gap-3 t-body">
        <div>
          <dt className="t-label text-profit-ink">Where you win</dt>
          <dd className="mt-1 text-charcoal">{seat.wins}</dd>
        </div>
        <div>
          <dt className="t-label text-leak-ink">Where they&apos;ll hit you</dt>
          <dd className="mt-1 text-charcoal">{seat.exposed}</dd>
        </div>
      </dl>
    );
  }
  if (id === 'rivals') {
    return (
      <ul className="flex flex-col gap-3">
        {brief.rivals.map(({ rival, counter }) => (
          <li key={rival.id} className="flex flex-col gap-0.5">
            <span className="t-small font-medium text-ink">
              {rival.name}
              {rival.id === brief.rival?.id && <span className="t-chip text-slate"> · main rival</span>}
            </span>
            <span className="t-body text-charcoal">{counter}</span>
          </li>
        ))}
      </ul>
    );
  }
  if (id === 'proof') {
    return (
      <div className="flex flex-col gap-3">
        {brief.facts.map((fact) => (
          <FactLink key={fact.text} fact={fact} />
        ))}
        {brief.proof.map((signal) => (
          <FieldSignalCard key={signal.id} signal={signal} />
        ))}
      </div>
    );
  }
  return (
    <ul className="flex flex-col gap-3">
      {brief.rivals.map(({ rival }) => (
        <li key={rival.id} className="flex flex-col gap-0.5">
          <span className="t-label text-slate">vs {rival.name}</span>
          <span className="t-body italic text-ink">“{rival.ask}”</span>
        </li>
      ))}
    </ul>
  );
}
