'use client';

import Link from 'next/link';
import { useLayoutEffect, useState } from 'react';
import { Check, ChevronRight } from 'lucide-react';
import { AppShell } from '@/components/app-shell';
import { BriefTabs } from '@/components/brief/brief-tabs';
import { OnRecord } from '@/components/brief/on-record';
import { PersonRow, briefFaces } from '@/components/brief/brief-people';
import { firstTable } from '@/lib/brief-faces';
import { PageShellHeader, WorkspacePage } from '@/components/layout/workspace-page';
import { ProvenanceChip } from '@/components/provenance-chip';
import { RolePortrait } from '@/components/reveal/role-portrait';
import { SeatStrip } from '@/components/seat-strip';
import { Eyebrow, Loading, PageTitle, SectionTitle, SurfaceCard, VendorBadge } from '@/components/ui';
import { dealBrief, type DealBrief } from '@/lib/brief';
import { dealBook } from '@/lib/follow-up';
import { loadCurriculum, signalDefinitions } from '@/lib/curriculum/load';
import { nextHref, pathFor } from '@/lib/path';
import type { ArchetypeAssignment } from '@/lib/role-archetypes';
import type { SignalId } from '@/lib/curriculum/schema';
import { useAppState } from '@/lib/use-app-state';

function splitSpeaker(speakerRole: string): { name: string; role: string } {
  const comma = speakerRole.indexOf(', ');
  return comma > 0 ? { name: speakerRole.slice(0, comma), role: speakerRole.slice(comma + 2) } : { name: speakerRole, role: '' };
}

/**
 * Brief › Account: the pre-call read on every path, open from day one (Benney, 2026-12-06). Who the account is, the
 * situation, the veto and why, who is in the first meeting, and on a case path the play and its cited evidence.
 * One action: back into the deal at the next step.
 */
export default function BriefAccountPage() {
  const { state, update } = useAppState();
  const curriculum = loadCurriculum();
  // Opened from a case link (/challenge?to=brief): the context comes first, then one tap into that meeting.
  const [meeting, setMeeting] = useState<number | null>(null);
  // Read before the first paint: the screen opens on its state at once, so it never shows one frame without the link.
  useLayoutEffect(() => {
    const tier = Number(new URLSearchParams(window.location.search).get('meeting'));
    if ([1, 2, 3, 4].includes(tier)) setMeeting(tier);
  }, []);
  if (!state) return <Loading />;
  const trajectory = state.trajectories.find((candidate) => candidate.id === state.activeTrajectoryId);

  if (!trajectory) {
    return (
      <AppShell state={state}>
        <WorkspacePage>
          <PageShellHeader title="Brief" />
          <Link href="/start" className="btn-primary sm:w-auto sm:self-start sm:px-8">
            Get started
          </Link>
        </WorkspacePage>
      </AppShell>
    );
  }

  const brief = dealBrief(curriculum, trajectory);
  const faces = briefFaces(curriculum, trajectory, brief);
  const veto = brief.people.find((person) => person.veto);
  const rival = brief.company?.rival;
  const table = firstTable(curriculum, trajectory, brief);
  const first = brief.people.filter((person) => table.has(person.name));
  const later = brief.people.filter((person) => !table.has(person.name));
  const nameOf = (role: string) => {
    const person = brief.people.find((candidate) => candidate.role === role);
    return person ? (person.name === person.role ? (faces[person.name]?.firstName ?? role) : person.name.split(' ')[0]!) : role;
  };
  const pillarStates = pathFor(curriculum, state, trajectory).map(({ nodes }) => {
    const done = nodes.every((node) => node.state === 'done');
    const active = nodes.some((node) => node.state === 'current');
    return done ? 'done' : active ? 'active' : 'upcoming';
  });
  // The four things a seller needs before the call lead the page: the thesis, the size, who can stop it, who else is in it.
  const glance: GlanceCell[] = ([
    brief.account.value && { label: 'Deal value', value: brief.account.value.amount, sub: brief.account.value.basis },
    // One cast: a committee seated by role is named by its face, exactly as the meeting list and the room name them.
    veto && {
      label: 'Who can stop it',
      value: veto.name === veto.role ? (faces[veto.name]?.firstName ?? veto.role) : veto.name,
      sub: veto.role,
      face: faces[veto.name]
    },
    rival && { label: 'Main rival', value: rival.name, sub: 'Battlecard', href: '/skills', badge: rival.id }
  ] as (GlanceCell | null | undefined | false | '')[]).filter((cell): cell is GlanceCell => Boolean(cell));

  return (
    <AppShell state={state} trajectory={trajectory} readingProgress>
      <WorkspacePage>
        <PageShellHeader title="Brief" />
        <BriefTabs active="account" />
        {!brief.company && <SeatStrip curriculum={curriculum} state={state} trajectory={trajectory} update={update} />}

        <SurfaceCard pad={false} aria-label="Account" className="overflow-hidden shadow-sm">
          <div className="flex flex-col gap-3 p-6">
            <Eyebrow>Account · {brief.account.layer}</Eyebrow>
            <PageTitle as="h2">{brief.account.name}</PageTitle>
            <p className="t-body text-charcoal">{brief.account.situation}</p>
            {brief.account.intel.length > 0 && (
              <ul className="flex flex-col gap-1.5">
                {brief.account.intel.map((line) => (
                  <li key={line} className="flex gap-2 t-small text-charcoal">
                    <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-slate" aria-hidden="true" />
                    {line}
                  </li>
                ))}
              </ul>
            )}
            <OnRecord facts={brief.account.record} className="mt-2" />
          </div>
          {glance.length > 0 && (
            <dl className="grid grid-cols-1 divide-y divide-hairline border-t border-hairline sm:auto-cols-fr sm:grid-flow-col sm:divide-x sm:divide-y-0">
              {glance.map((cell) => (
                <Glance key={cell.label} cell={cell} />
              ))}
            </dl>
          )}
          {veto && brief.veto.reason && (
            <p className="border-t border-hairline px-6 py-4 t-small text-charcoal">
              <span className="font-medium text-ink">Why they can stop it: </span>
              {brief.veto.reason}
            </p>
          )}
          {brief.account.disclosure && <p className="border-t border-hairline px-6 py-3 text-small font-medium italic text-slate">{brief.account.disclosure}</p>}
        </SurfaceCard>

        {brief.case && <CasePlay play={brief.case} disclosed={Boolean(brief.account.disclosure)} pillarStates={pillarStates} />}

        <section aria-label="The people" className="flex flex-col gap-3 rounded-card border border-hairline bg-paper p-6 shadow-sm">
          <p className="t-small font-medium text-slate">In the first meeting</p>
          <ul className="cascade grid grid-cols-1 gap-4 sm:grid-cols-2">
            {first.map((person) => (
              <PersonRow key={person.name} person={person} face={faces[person.name]} nameOf={nameOf} detail />
            ))}
          </ul>
          {later.length > 0 && (
            <details className="group mt-2">
              <summary className="cursor-pointer list-none t-small font-medium text-ink hover:underline [&::-webkit-details-marker]:hidden">
                Later in the deal ({later.length})
              </summary>
              <ul className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {later.map((person) => (
                  <PersonRow key={person.name} person={person} face={faces[person.name]} nameOf={nameOf} detail={person.pillar === 1} />
                ))}
              </ul>
            </details>
          )}
        </section>

        <CallNotes trajectory={trajectory} faces={faces} />

        {/* The market briefing is reference now, one tap from the Brief, never a step (Round 9, T5). */}
        <Link href="/briefing" data-market-link="" className="btn-quiet btn-small sm:w-auto sm:self-start">
          {curriculum.room.deal_card.market}
        </Link>

        <Link href={meeting ? `/room/${meeting}/drill-1` : nextHref(curriculum, state)} className="btn-primary sm:w-auto sm:self-start sm:px-8">
          {meeting ? (meeting === 1 ? 'Start the first meeting' : `Start pillar 0${meeting}`) : 'Continue the deal'}
        </Link>
      </WorkspacePage>
    </AppShell>
  );
}

type GlanceCell = {
  label: string;
  value: string;
  sub?: string;
  href?: string;
  badge?: string;
  face?: ArchetypeAssignment;
};

function Glance({ cell }: { cell: GlanceCell }) {
  const inner = (
    <>
      <dt className="t-small font-medium text-slate">{cell.label}</dt>
      <dd className="flex items-center gap-2 t-section-title text-ink">
        {cell.badge && <VendorBadge id={cell.badge} alt={cell.value} size="sm" />}
        {cell.face && <RolePortrait assignment={cell.face} size="sm" />}
        {cell.value}
      </dd>
      {cell.sub && (
        <dd className={`flex items-center gap-0.5 text-small font-medium ${cell.href ? 'font-medium text-ink group-hover:underline' : 'text-slate'}`}>
          {cell.sub}
          {cell.href && <ChevronRight className="h-3 w-3" aria-hidden="true" />}
        </dd>
      )}
    </>
  );
  return cell.href ? (
    <Link href={cell.href} className="group flex flex-col gap-1 px-6 py-4 transition-colors duration-quick ease-settle hover:bg-deep/40">
      {inner}
    </Link>
  ) : (
    <div className="flex flex-col gap-1 px-6 py-4">{inner}</div>
  );
}

/** The play leads; the dated, cited evidence behind it folds away until asked for. The disclaimer is said once per page. */
function CasePlay({
  play,
  disclosed,
  pillarStates
}: {
  play: NonNullable<DealBrief['case']>;
  disclosed: boolean;
  pillarStates: ('done' | 'active' | 'upcoming')[];
}) {
  return (
    <section aria-label="The play" className="flex flex-col divide-y divide-hairline overflow-hidden rounded-card border border-hairline bg-paper shadow-sm">
      <div className="flex flex-col gap-3 p-6">
        <Eyebrow>The play</Eyebrow>
        <SectionTitle>{play.play}</SectionTitle>
        <ol className="cascade flex flex-col gap-2">
          {play.moves.map((move, index) => {
            const status = pillarStates[index] ?? 'upcoming';
            return (
              <li key={move} className="flex items-start justify-between gap-3 t-small text-charcoal">
                <span className="flex items-start gap-3">
                  <span
                    className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border text-small font-medium ${
                      status === 'done'
                        ? 'border-profit bg-profit-soft text-profit-ink'
                        : status === 'active'
                          ? 'border-ink bg-ink text-white'
                          : 'border-hairline text-ink'
                    }`}
                  >
                    {status === 'done' ? <Check className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" /> : index + 1}
                  </span>
                  <span className={`pt-0.5 ${status === 'active' ? 'font-medium text-ink' : ''}`}>{move}</span>
                </span>
                {status === 'active' && (
                  <Link href="/path" className="shrink-0 pt-0.5 text-small font-medium hover:underline">
                    Play →
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </div>
      <details className="group px-6 py-4">
        <summary className="cursor-pointer list-none t-small font-medium text-ink hover:underline [&::-webkit-details-marker]:hidden">
          The evidence · {play.evidence.length} {play.evidence.length === 1 ? 'source' : 'sources'}
        </summary>
        <div className="mt-3 flex flex-wrap gap-1.5" aria-label="Cited sources">
          {play.evidence.slice(0, 3).map((fact) => (
            <ProvenanceChip key={`chip-${fact.text}`} sourceName={fact.source.name} date={fact.date} url={fact.source.url} />
          ))}
        </div>
        <ul className="mt-4 flex flex-col gap-3">
          {play.evidence.map((fact) => (
            <li key={fact.text} className="flex flex-col gap-1">
              <span className="t-small text-charcoal">{fact.text}</span>
              <ProvenanceChip sourceName={fact.source.name} date={fact.date} url={fact.source.url} />
            </li>
          ))}
        </ul>
        {!disclosed && <p className="mt-4 text-small font-medium italic text-slate">{play.modelled_on}</p>}
      </details>
    </section>
  );
}

/**
 * Call notes (R2, the Deal Book): what each meeting put on the record, newest first, from the sessions the path already
 * saved. The buyer's own words where a signal was verified, the gaps where it was only opened. Read only.
 */
function CallNotes({ trajectory, faces }: { trajectory: { sessions: Parameters<typeof dealBook>[0] }; faces: Record<string, { firstName: string } | undefined> }) {
  const curriculum = loadCurriculum();
  const definitions = signalDefinitions(curriculum);
  const label = (signal: string) => definitions.find((definition) => definition.id === signal)?.label ?? signal;
  const entries = dealBook(
    trajectory.sessions,
    (tier, drillId) => Math.max(0, curriculum.rubrics[tier as 1 | 2 | 3 | 4]?.drills.findIndex((drill) => drill.id === drillId) ?? 0),
    label as Parameters<typeof dealBook>[2],
    // One cast: a person is named as the room named them (arc cast by name, a generated committee by its face).
    (role) => {
      const split = splitSpeaker(role);
      return split.role ? split.name : (faces[role]?.firstName ?? split.name);
    },
    (tier, drillId) => (curriculum.rubrics[tier as 1 | 2 | 3 | 4]?.drills.find((drill) => drill.id === drillId)?.target_signals ?? []) as SignalId[]
  );
  if (entries.length === 0) return null;
  const words = curriculum.room.follow_up;
  return (
    <section data-call-notes="" aria-label={words.book} className="flex flex-col gap-3 rounded-card border border-hairline bg-paper p-6 shadow-sm">
      <p className="t-small font-medium text-slate">{words.book}</p>
      <ol className="flex flex-col gap-3">
        {entries.map((entry) => (
          <li key={entry.key} className="paper-note flex flex-col gap-1.5 rounded-panel border border-tableHairline px-4 py-3">
            <p className="text-small font-medium text-slate">
              Meeting {(entry.tier - 1) * 3 + entry.drillIndex + 1}
            </p>
            {entry.confirmed.map((item) => (
              <p key={item.signal} className="border-l-2 border-profit pl-3 t-small text-charcoal">
                <span className="font-medium text-ink">{item.label}:</span> <span className="italic">“{item.quote}”</span>{' '}
                <span className="text-slate">({item.by})</span>
              </p>
            ))}
            {entry.gaps.length > 0 && (
              <p className="border-l-2 border-dashed border-rule-strong pl-3 t-small text-charcoal">
                {words.gaps} {entry.gaps.map((gap) => gap.label).join(', ')}.
              </p>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}
