import { ProvenanceChip } from '@/components/provenance-chip';
import type { CompetitionFact } from '@/lib/competition';

/** What is public about the company this deal is played on: each fact with its source and month, apart from the simulated setup. */
export function OnRecord({ facts, className = '' }: { facts: readonly CompetitionFact[]; className?: string }) {
  if (facts.length === 0) return null;
  return (
    <section aria-label="On the record" className={`flex flex-col gap-3 ${className}`}>
      <p className="t-small font-medium text-ink">On the record</p>
      <ul className="flex flex-col gap-3">
        {facts.map((fact) => (
          <li key={fact.text} className="flex flex-col gap-1">
            <span className="t-small text-charcoal">{fact.text}</span>
            <ProvenanceChip sourceName={fact.source.name} date={fact.date} url={fact.source.url} />
          </li>
        ))}
      </ul>
    </section>
  );
}
