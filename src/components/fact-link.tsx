import { ArrowUpRight } from 'lucide-react';
import type { CompetitionFact } from '@/lib/competition';
import { signalMonth } from '@/lib/field-signals';

/** One cited fact: the claim, then its source and month, opening the source in a new tab. */
export function FactLink({ fact }: { fact: CompetitionFact }) {
  return (
    <a href={fact.source.url} target="_blank" rel="noopener noreferrer" className="group flex flex-col gap-0.5 t-small hover:text-ink">
      <span className="font-semibold text-ink">{fact.text}</span>
      <span className="inline-flex items-center gap-1">
        {fact.source.name} · {signalMonth(fact.date)}
        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="sr-only">(opens in a new tab)</span>
      </span>
    </a>
  );
}
