'use client';

import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { briefFor } from '@/lib/brief';
import { loadCompetition, seatsFor } from '@/lib/competition';
import type { Curriculum } from '@/lib/curriculum/load';
import { assignSeat, type AppState, type Trajectory } from '@/lib/store';
import type { UpdateAppState } from '@/lib/use-app-state';

/**
 * The company strip at the top of the path. With a company: who you sell for, its value line and how much of
 * the company brief you have earned, one tap from the brief. A path made before the company pick shows the
 * layer's companies instead: one tap gives the path its company and keeps every bit of progress.
 */
export function SeatStrip({ curriculum, state, trajectory, update }: { curriculum: Curriculum; state: AppState; trajectory: Trajectory; update: UpdateAppState }) {
  const competition = loadCompetition();
  const brief = briefFor(curriculum, trajectory, competition, state.reviewer);

  if (!brief) {
    return (
      <section className="card mb-6 flex flex-col gap-3 p-4" aria-labelledby="seat-pick">
        <h2 id="seat-pick" className="t-item">
          Who do you sell for?
        </h2>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Companies">
          {seatsFor(competition, trajectory.clusterId).map((player) => (
            <button
              key={player.id}
              type="button"
              className="t-chip min-h-10 rounded-full border border-hairline bg-paper px-4 text-charcoal transition hover:border-rule-strong"
              onClick={() => update((current) => assignSeat(current, trajectory.id, player.id))}
            >
              {player.name}
            </button>
          ))}
        </div>
      </section>
    );
  }

  return (
    <Link href="/brief" className="card mb-6 flex items-center gap-3 p-4 transition hover:border-rule-strong" aria-label={`${brief.seat.name} brief, ${brief.unlocked} of ${brief.sections.length} sections`}>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="t-label">You sell for {brief.seat.name}</span>
        <span className="t-body font-semibold text-charcoal">{brief.seat.value}</span>
      </span>
      <span className={`t-chip shrink-0 rounded-full px-3 py-1 tabular-nums ${brief.complete ? 'bg-profit text-white' : 'bg-deep text-ink'}`}>
        Brief {brief.unlocked}/{brief.sections.length}
      </span>
      <ChevronRight className="h-4 w-4 shrink-0 text-slate" aria-hidden="true" />
    </Link>
  );
}
