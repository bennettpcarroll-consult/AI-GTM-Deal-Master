import { ArrowUpRight } from 'lucide-react';
import { signalMonth } from '@/lib/field-signals';

interface ProvenanceChipProps {
  sourceName: string;
  date?: string;
  url: string;
  /** Optional extra data attribute for existing rubric hooks (e.g. data-module-source). */
  moduleSource?: boolean;
}

/**
 * Inline verifiable provenance chip (Wave 3): pairs a primary source name with its verified date
 * in tabular numerals so sellers can audit regulatory rules and field claims at a glance.
 */
export function ProvenanceChip({ sourceName, date, url, moduleSource = false }: ProvenanceChipProps) {
  const stamp = date ? (/^\d{4}-\d{2}/.test(date) ? signalMonth(date) : date) : null;
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      data-provenance-chip=""
      data-module-source={moduleSource ? '' : undefined}
      className="inline-flex items-center gap-1 self-start rounded-full border border-hairline bg-deep px-3 py-0.5 text-small font-medium tabular-nums text-slate transition-colors duration-quick hover:border-rule-strong hover:text-ink"
    >
      <span>
        {sourceName}
        {stamp ? ` · ${stamp}` : ''}
      </span>
      <ArrowUpRight className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}
