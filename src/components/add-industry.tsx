'use client';

import { Plus } from 'lucide-react';
import { caseTracks } from '@/lib/cases';
import { loadCompetition, seatById, seatVerticals } from '@/lib/competition';
import { loadCurriculum } from '@/lib/curriculum/load';
import { addOrActivateTrajectory, type AppState, type Trajectory } from '@/lib/store';

/**
 * Add an industry without setup again (Benney, 2026-12-06): the same company, a new set of buyers, one tap. Progress on
 * the current path stays. Case industries join under their track (Mistral's Public Sector: Federal live, Defence next),
 * so the learner sees them without the path filling up with content from another industry.
 */
export function AddIndustry({
  state,
  trajectory,
  update,
  onDone
}: {
  state: AppState;
  trajectory: Trajectory;
  update: (fn: (current: AppState) => AppState) => void;
  onDone?: () => void;
}) {
  const curriculum = loadCurriculum();
  const seat = trajectory.seatId ? seatById(loadCompetition(), trajectory.clusterId, trajectory.seatId) : undefined;
  if (!seat) return null;
  const have = new Set(
    state.trajectories.filter((candidate) => candidate.clusterId === trajectory.clusterId && candidate.seatId === seat.id).map((candidate) => candidate.verticalId)
  );
  const open = seatVerticals(seat).filter((id) => !have.has(id));
  // Case industries (Public Sector: Federal, Defence) join under their track: live ones open in one tap, the rest show as next.
  const tracks = caseTracks(seat.id);
  const caseOpen = tracks.flatMap(({ cases }) => cases.filter((item) => item.status === 'live' && item.vertical && !have.has(item.vertical)));
  const caseNext = tracks.flatMap(({ track, cases }) => cases.filter((item) => item.status === 'next').map((item) => ({ track, item })));
  const add = [...open, ...caseOpen.map((item) => item.vertical!)];
  if (add.length === 0 && caseNext.length === 0) return null;

  return (
    <section aria-label="Add an industry" className="flex flex-col gap-2">
      <p className="t-small font-medium text-slate">Add an industry for {seat.name}</p>
      <ul className="flex flex-wrap gap-2">
        {add.map((id) => (
          <li key={id}>
            <button
              type="button"
              onClick={() => {
                update((current) => addOrActivateTrajectory(current, trajectory.clusterId, id, [], undefined, seat.id));
                onDone?.();
              }}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-hairline bg-paper px-3 text-small font-medium text-ink transition hover:border-ink"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              {curriculum.verticals[id].short_name}
            </button>
          </li>
        ))}
        {caseNext.map(({ track, item }) => (
          <li key={item.id}>
            <span
              title={`${track}: ${item.title}`}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-dashed border-rule-strong px-3 text-small font-medium text-slate"
            >
              {item.label} · coming next
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
