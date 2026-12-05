'use client';

import { Plus } from 'lucide-react';
import { upcomingTracks } from '@/lib/cases';
import { loadCompetition, seatById, seatVerticals } from '@/lib/competition';
import { loadCurriculum } from '@/lib/curriculum/load';
import { addOrActivateTrajectory, type AppState, type Trajectory } from '@/lib/store';

/**
 * Add an industry without setup again (Benney, 2026-12-06): the same company, a new set of buyers, one tap. Progress on
 * the current path stays. Tracks with cases but no path yet (Mistral's Public Sector) show as coming next, so the
 * learner sees them without the path filling up with content from another industry.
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
  const upcoming = upcomingTracks(seat.id);
  if (open.length === 0 && upcoming.length === 0) return null;

  return (
    <section aria-label="Add an industry" className="flex flex-col gap-2">
      <p className="t-label text-slate">Add an industry for {seat.name}</p>
      <ul className="flex flex-wrap gap-2">
        {open.map((id) => (
          <li key={id}>
            <button
              type="button"
              onClick={() => {
                update((current) => addOrActivateTrajectory(current, trajectory.clusterId, id, [], undefined, seat.id));
                onDone?.();
              }}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-hairline bg-paper px-3 t-chip font-medium text-ink transition hover:border-ink"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              {curriculum.verticals[id].short_name}
            </button>
          </li>
        ))}
        {upcoming.map(({ track, cases }) => (
          <li key={track}>
            <span
              title={cases.map((item) => item.title).join(', ')}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-dashed border-rule-strong px-3 t-chip font-medium text-slate"
            >
              {track} · coming next
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
