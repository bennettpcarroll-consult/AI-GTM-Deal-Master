'use client';

import Link from 'next/link';
import { Award, Lock } from 'lucide-react';
import { AppShell } from '@/components/app-shell';
import { FactLink } from '@/components/fact-link';
import { FieldSignalCard } from '@/components/field-signal';
import { Loading } from '@/components/ui';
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
          <h1 className="t-heading">Pick your company</h1>
          <Link href={trajectory ? '/path' : '/start'} className="btn-lit mt-2">
            {trajectory ? 'Back to path' : 'Get started'}
          </Link>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell state={state} trajectory={trajectory}>
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-3 rounded-card bg-paper lg:border lg:border-hairline lg:p-6 lg:shadow-sm">
          <div className="flex items-baseline justify-between gap-3">
            <h1 className="t-title">{brief.seat.name} brief</h1>
            <span className={`t-chip shrink-0 rounded-full px-3 py-1 tabular-nums ${brief.complete ? 'bg-profit text-white' : 'bg-deep text-ink'}`}>
              {brief.unlocked}/{brief.sections.length}
            </span>
          </div>
          {brief.complete ? (
            <p className="flex items-center gap-2 t-item text-profit-ink">
              <Award className="h-5 w-5" aria-hidden="true" /> Interview ready
            </p>
          ) : (
            brief.unlocked === brief.sections.length && (
              <Link href="/review" className="flex items-center gap-2 t-item text-ink underline underline-offset-2">
                <Award className="h-5 w-5" aria-hidden="true" /> Pass the final review to finish
              </Link>
            )
          )}
        </div>
        <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-2">
          {brief.sections.map((section) => (
            <Section key={section.id} section={section} won={section.unlockTier > 0 ? pillarQuote(trajectory, section.unlockTier) : undefined}>
              <Body id={section.id} brief={brief} />
            </Section>
          ))}
        </div>
      </div>
    </AppShell>
  );
}

/**
 * The buyer line this pillar won that a seller would quote in an interview: verified proof from the pillar's passing
 * drills, a figure first (QA round 4, A-420: the unlocked section was a static card with none of the proof won).
 */
function pillarQuote(trajectory: Trajectory, tier: number): { content: string; speakerRole: string } | undefined {
  const turns = trajectory.sessions
    .filter((session) => session.tier === tier && session.mode === 'drill' && session.passed)
    .flatMap((session) => session.transcript.filter((turn) => turn.speaker === 'buyer' && turn.reveal === 'verbatim'));
  return turns.find((turn) => /\d|\b(one|two|three|four|five|six|seven|eight|nine|ten|twenty|hundred|thousand|million|percent)\b/i.test(turn.content)) ?? turns[0];
}

function Section({ section, won, children }: { section: BriefSection; won?: { content: string; speakerRole: string }; children: React.ReactNode }) {
  if (!section.unlocked) {
    return (
      <section className="flex items-center gap-4 rounded-panel border-2 border-dashed border-rule-strong p-4" aria-label={`${section.title}, unlocks after Pillar 0${section.unlockTier}`}>
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-tile bg-deep text-slate" aria-hidden="true">
          <Lock className="h-4 w-4" />
        </span>
        <span className="flex flex-1 flex-col leading-tight">
          <span className="t-label">Unlocks after Pillar 0{section.unlockTier}</span>
          <span className="t-body font-bold text-charcoal">{section.title}</span>
        </span>
      </section>
    );
  }
  return (
    <section className="card flex flex-col gap-3 p-4" aria-labelledby={`brief-${section.id}`}>
      <h2 id={`brief-${section.id}`} className="t-label">
        {section.title}
      </h2>
      {won && (
        <p className="flex flex-col gap-0.5 border-l-3 border-profit pl-3">
          <span className="t-quote">“{won.content}”</span>
          <span className="t-small">{won.speakerRole}</span>
        </p>
      )}
      {children}
    </section>
  );
}

function Body({ id, brief }: { id: BriefSection['id']; brief: CompanyBrief }) {
  const { seat } = brief;
  if (id === 'pitch') {
    return (
      <>
        <p className="t-item">{seat.value}</p>
        <div className="rounded-tile bg-profit-soft p-3">
          <p className="t-label text-profit-ink">Own the narrative</p>
          <p className="t-body mt-1">{seat.narrative}</p>
        </div>
      </>
    );
  }
  if (id === 'win') {
    return (
      <dl className="grid gap-2 t-body">
        <div>
          <dt className="t-label">You win</dt>
          <dd className="mt-0.5">{seat.wins}</dd>
        </div>
        <div>
          <dt className="t-label">They’ll hit you on</dt>
          <dd className="mt-0.5">{seat.exposed}</dd>
        </div>
      </dl>
    );
  }
  if (id === 'rivals') {
    return (
      <ul className="flex flex-col gap-3">
        {brief.rivals.map(({ rival, counter }) => (
          <li key={rival.id} className="flex flex-col gap-0.5">
            <span className="t-body font-bold">
              {rival.name}
              {rival.id === brief.rival?.id && <span className="t-small font-semibold"> · main rival</span>}
            </span>
            <span className="t-body">{counter}</span>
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
          <span className="t-label">vs {rival.name}</span>
          <span className="t-body">“{rival.ask}”</span>
        </li>
      ))}
    </ul>
  );
}
