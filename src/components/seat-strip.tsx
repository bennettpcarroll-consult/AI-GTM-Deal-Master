'use client';

import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { CompanyLogo } from '@/components/company-logo';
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
      <section className="card flex flex-col gap-3 p-4" aria-labelledby="seat-pick">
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

  const pct = brief.sections.length > 0 ? Math.round((brief.unlocked / brief.sections.length) * 100) : 0;

  return (
    <Link
      href="/brief"
      className="card flex flex-col gap-3 p-4 transition hover:border-rule-strong"
      aria-label={`${brief.seat.name} brief, ${brief.unlocked} of ${brief.sections.length} sections`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="flex min-w-0 items-center gap-2">
          <CompanyLogo id={brief.seat.id} name={brief.seat.name} />
          <span className="truncate t-item text-ink" data-allow-truncate>
            {brief.seat.name}
          </span>
        </span>
        <span className="inline-flex shrink-0 items-center gap-1.5">
          <span className={`t-chip rounded-full px-3 py-0.5 tabular-nums ${brief.complete ? 'bg-profit text-white' : 'bg-deep text-ink'}`}>
            Brief · {brief.unlocked}/{brief.sections.length}
          </span>
          <ChevronRight className="h-3.5 w-3.5 text-slate" aria-hidden="true" />
        </span>
      </div>
      <span className="t-small leading-relaxed text-slate">{brief.seat.value}</span>
      <span className="h-1 w-full overflow-hidden rounded-full bg-deep" aria-hidden="true">
        <span className="block h-full rounded-full bg-ink transition-all duration-rise" style={{ width: `${pct}%` }} />
      </span>
    </Link>
  );
}
