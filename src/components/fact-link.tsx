import { ArrowUpRight } from 'lucide-react';
import type { CompetitionFact } from '@/lib/competition';
import { signalMonth } from '@/lib/field-signals';

/** One cited fact: the claim, then its inline verifiable source and month chip, opening the source in a new tab. */
export function FactLink({ fact }: { fact: CompetitionFact }) {
  return (
    <a href={fact.source.url} target="_blank" rel="noopener noreferrer" className="group flex flex-col items-start gap-1.5 t-small hover:text-ink">
      <span className="font-medium text-ink">{fact.text}</span>
      <span
        data-provenance-chip=""
        className="inline-flex items-center gap-1 rounded-full border border-hairline bg-deep px-3 py-0.5 text-small font-medium tabular-nums text-slate transition-colors duration-quick group-hover:border-rule-strong group-hover:text-ink"
      >
        {fact.source.name} · {signalMonth(fact.date)}
        <ArrowUpRight className="h-3 w-3 shrink-0" aria-hidden="true" />
        <span className="sr-only">(opens in a new tab)</span>
      </span>
    </a>
  );
}
