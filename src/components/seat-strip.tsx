'use client';

import { loadCompetition, seatById, seatsFor } from '@/lib/competition';
import type { Curriculum } from '@/lib/curriculum/load';
import { assignSeat, type AppState, type Trajectory } from '@/lib/store';
import type { UpdateAppState } from '@/lib/use-app-state';

/**
 * The company pick for a path made before onboarding asked it: one tap gives the path its company and keeps every bit
 * of progress. A path with a company shows nothing here; its brief is one tap away on the Brief card.
 */
export function SeatStrip({ trajectory, update }: { curriculum?: Curriculum; state?: AppState; trajectory: Trajectory; update: UpdateAppState }) {
  const competition = loadCompetition();
  if (seatById(competition, trajectory.clusterId, trajectory.seatId)) return null;
  return (
    <section className="card flex flex-col gap-3 p-4" aria-labelledby="seat-pick">
      <h2 id="seat-pick" className="text-body font-medium">
        Who do you sell for?
      </h2>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Companies">
        {seatsFor(competition, trajectory.clusterId).map((player) => (
          <button
            key={player.id}
            type="button"
            className="text-small font-medium min-h-10 rounded-full border border-hairline bg-paper px-4 text-charcoal transition hover:border-rule-strong"
            onClick={() => update((current) => assignSeat(current, trajectory.id, player.id))}
          >
            {player.name}
          </button>
        ))}
      </div>
    </section>
  );
}
