import { SurfaceCard } from '@/components/ui';
import { careerRecord } from '@/lib/career';
import type { Curriculum } from '@/lib/curriculum/load';
import { fillBoard } from '@/lib/deal-board';
import { formatMoneyK } from '@/lib/deal-economics';
import type { Trajectory } from '@/lib/store';

/** The seller's own record across the deals that are over (career.ts). Nothing shows until one is. */
export function CareerRecord({ curriculum, trajectories }: { curriculum: Curriculum; trajectories: readonly Trajectory[] }) {
  const record = careerRecord(curriculum, trajectories);
  if (!record) return null;
  const words = curriculum.room.career;
  const { won, closed, calls, price } = record;
  // A fact with nothing behind it yet stays out, so the row never reads 0 of 0.
  const facts = [
    { id: 'won', label: words.won, value: fillBoard(words.of, { n: won, of: closed }) },
    ...(won > 0 ? [{ id: 'on_time', label: words.on_time, value: fillBoard(words.of, { n: record.onTime, of: won }) }] : []),
    ...(calls.of > 0 ? [{ id: 'calls', label: words.calls, value: fillBoard(words.of, { n: calls.right, of: calls.of }) }] : []),
    ...(price.of > 0 ? [{ id: 'price', label: words.price, value: fillBoard(words.of, { n: price.kept, of: price.of }) }] : []),
    ...(record.hostile > 0 ? [{ id: 'hostile', label: words.hostile, value: String(record.hostile) }] : [])
  ];
  return (
    <SurfaceCard data-career="" aria-label={words.title} className="flex flex-col gap-5 py-6 shadow-sm">
      <div className="flex flex-col gap-1">
        <h2 className="t-heading text-ink">{words.title}</h2>
        {record.yearOneK > 0 && (
          <p data-career-value="" className="t-body tabular-nums text-charcoal">
            {fillBoard(words.closed, { year: formatMoneyK(record.yearOneK), three: formatMoneyK(record.threeYearK) })} <span className="t-small text-slate">{curriculum.room.economics.simulated}</span>
          </p>
        )}
      </div>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-4 border-t border-hairline pt-5 sm:grid-cols-3 lg:grid-cols-5">
        {facts.map((fact) => (
          <div key={fact.id} data-career-fact={fact.id} className="flex min-w-0 flex-col gap-0.5">
            <dt className="t-small text-slate">{fact.label}</dt>
            <dd className="t-body font-medium tabular-nums text-ink">{fact.value}</dd>
          </div>
        ))}
      </dl>
    </SurfaceCard>
  );
}
