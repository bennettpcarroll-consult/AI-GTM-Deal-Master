'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ExternalLink } from 'lucide-react';
import { AddIndustry } from '@/components/add-industry';
import { AppShell } from '@/components/app-shell';
import { PageShellHeader, WorkspacePage } from '@/components/layout/workspace-page';
import { RolePortrait } from '@/components/reveal/role-portrait';
import { Loading } from '@/components/ui';
import { casesFor, type CaseFile } from '@/lib/cases';
import { seatById, loadCompetition } from '@/lib/competition';
import { arcFor, loadCurriculum } from '@/lib/curriculum/load';
import { assignRoomArchetypes } from '@/lib/role-archetypes';
import { addOrActivateTrajectory } from '@/lib/store';
import { useAppState } from '@/lib/use-app-state';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const monthOf = (date: string) => `${MONTHS[Number(date.slice(5, 7)) - 1]} ${date.slice(0, 4)}`;

/**
 * Case files: the bespoke deals written for the company on the learner's path, each on cited public facts
 * (Benney, 2026-12-05). One page a reviewer can open and see what was built, what it rests on, and play it.
 */
export default function CasesPage() {
  const { state, update } = useAppState();
  const router = useRouter();
  if (!state) return <Loading />;
  const trajectory = state.trajectories.find((candidate) => candidate.id === state.activeTrajectoryId);
  const seat = trajectory?.seatId ? seatById(loadCompetition(), trajectory.clusterId, trajectory.seatId) : undefined;
  // Only this path's cases: the company the learner sells for, in the industry they picked.
  const cases = casesFor(seat?.id, trajectory?.verticalId);
  const vertical = trajectory ? loadCurriculum().verticals[trajectory.verticalId] : undefined;

  return (
    <AppShell state={state} trajectory={trajectory}>
      <WorkspacePage>
        <PageShellHeader title="Case files" context={seat && vertical ? `${seat.name} × ${vertical.short_name}` : undefined} />
        {cases.length === 0 ? (
          <section className="rounded-card border border-hairline bg-paper p-6 shadow-sm">
            <p className="t-body text-charcoal">No case file for {seat?.name ?? 'this path'} in {vertical?.short_name ?? 'this industry'} yet. Its deals are on the path, and its rivals on Competition.</p>
            <Link href="/competition" className="mt-3 inline-block t-small font-medium text-ink hover:underline">
              Open Competition →
            </Link>
          </section>
        ) : (
          <>
            <p className="t-small text-slate">Built from cited public facts. The account and its people are simulated; every fact links to its source.</p>
            {cases.map((item) => (
              <CaseCard
                key={item.id}
                item={item}
                onPlay={() => {
                  update((current) => addOrActivateTrajectory(current, item.cluster, item.vertical!, [], undefined, item.seat));
                  router.push('/path');
                }}
              />
            ))}
            {trajectory && (
              <div className="rounded-card border border-hairline bg-paper px-6 py-4 shadow-sm empty:hidden">
                <AddIndustry state={state} trajectory={trajectory} update={update} />
              </div>
            )}
          </>
        )}
      </WorkspacePage>
    </AppShell>
  );
}

function CaseCard({ item, onPlay }: { item: CaseFile; onPlay: () => void }) {
  const curriculum = loadCurriculum();
  const arc = item.status === 'live' && item.vertical ? arcFor(curriculum, item.cluster, item.vertical, item.seat) : null;
  // Everyone the learner meets across the four pillars, with the faces the room draws.
  // Everyone the learner meets: each pillar's cast, then the people who cut in (the interrupts), with the room's faces.
  const interrupters = arc
    ? Object.values(curriculum.interrupts[arc.id] ?? {}).map((cut) => {
        const [name, ...role] = cut.speaker.split(', ');
        return { id: name!, name: name!, role: role.join(', ') || name! };
      })
    : [];
  const cast = arc ? [...new Map([...arc.pillars.flatMap((pillar) => pillar.cast), ...interrupters].map((member) => [member.name, member])).values()] : [];
  const seats = cast.map((member) => ({ key: `${member.name}, ${member.role}`, name: member.name, role: member.role }));
  const faces = arc ? assignRoomArchetypes(seats, `${item.cluster}__${item.vertical}`) : {};
  const veto = arc?.account.veto ? arc.pillars[0]?.cast.find((member) => member.id === arc.account.veto) : undefined;

  return (
    <section id={item.id} aria-label={item.title} className="scroll-mt-6 overflow-hidden rounded-card border border-hairline bg-paper shadow-sm">
      <div className="flex flex-col gap-3 border-b border-hairline p-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="t-chip rounded-full bg-deep px-3 py-1 font-medium text-ink">{item.label}</span>
          <span className={`t-chip rounded-full px-3 py-1 font-medium ${item.status === 'live' ? 'bg-profit-soft text-profit-ink' : 'bg-deep text-slate'}`}>
            {item.status === 'live' ? 'Room live' : 'Room in build'}
          </span>
        </div>
        <h2 className="t-title">
          {item.title}
          <span className="text-slate">: {item.subtitle}</span>
        </h2>
        <p className="t-small text-slate">{item.modelled_on}</p>
        <p className="t-body text-charcoal">{item.situation}</p>
      </div>

      <div className="grid grid-cols-1 divide-y divide-hairline md:grid-cols-2 md:divide-x md:divide-y-0">
        <div className="flex flex-col gap-3 p-6">
          <p className="t-label text-profit-ink">The play</p>
          <p className="t-heading font-medium text-ink">{item.play}</p>
          <ol className="flex flex-col gap-2">
            {item.moves.map((move, index) => (
              <li key={move} className="flex items-start gap-3 t-small text-charcoal">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-hairline t-chip font-medium text-ink">{index + 1}</span>
                <span className="pt-0.5">{move}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="flex flex-col gap-3 p-6">
          <p className="t-label">The evidence</p>
          <ul className="flex flex-col gap-3">
            {item.facts.map((fact) => (
              <li key={fact.text} className="flex flex-col gap-0.5">
                <span className="t-chip font-medium text-slate">{monthOf(fact.date)}</span>
                <span className="t-small text-charcoal">{fact.text}</span>
                <a href={fact.source.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 t-chip font-medium text-ink hover:underline">
                  {fact.source.name}
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {cast.length > 0 && (
        <div className="flex flex-col gap-3 border-t border-hairline p-6">
          <p className="t-label">In the room · simulated people</p>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {cast.map((member) => {
              const key = `${member.name}, ${member.role}`;
              return (
                <li key={key} className="flex items-center gap-2">
                  <RolePortrait assignment={faces[key]!} size="md" />
                  <span className="flex min-w-0 flex-col">
                    <span className="t-small font-medium text-ink">
                      {member.name}
                      {veto?.name === member.name && <span className="ml-1.5 t-chip text-leak-ink">Veto</span>}
                    </span>
                    <span className="truncate t-chip text-slate">{member.role}</span>
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <div className="flex flex-col gap-3 border-t border-hairline bg-deep/50 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="t-small text-slate">
          {item.status === 'live' ? 'Four pillars, zero typing. Every move stands.' : 'This room is being written next, on the same evidence.'}
        </p>
        {item.status === 'live' && item.vertical ? (
          <button type="button" className="btn-lit sm:w-auto sm:px-8" onClick={onPlay}>
            Play {item.title}
          </button>
        ) : (
          <button type="button" className="btn-lit sm:w-auto sm:px-8" disabled>
            Room opens next
          </button>
        )}
      </div>
    </section>
  );
}
