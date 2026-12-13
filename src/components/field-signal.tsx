import { ArrowUpRight } from 'lucide-react';
import { KIND_LABEL, signalMonth, type FieldSignal } from '@/lib/field-signals';

/** "Customer win · Sep 2026". Undated case studies say so instead of inventing a month. */
export function signalStamp(signal: FieldSignal): string {
  return `${KIND_LABEL[signal.kind]} · ${signal.undated ? 'Case study' : signalMonth(signal.date)}`;
}

/** One cited proof point: badge and date, a headline of 12 words or fewer, and the source. The whole card opens the source. */
export function FieldSignalCard({ signal }: { signal: FieldSignal }) {
  return (
    <a
      href={signal.source.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex flex-col gap-1.5 rounded-panel border border-hairline bg-paper p-4 transition hover:border-rule-strong"
    >
      <span className="t-label text-profit-ink">{signalStamp(signal)}</span>
      <span className="t-body font-medium leading-snug text-ink">{signal.headline}</span>
      <span className="t-small inline-flex items-center gap-1 group-hover:text-ink">
        {signal.source.name}
        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="sr-only">(opens in a new tab)</span>
      </span>
    </a>
  );
}

/** The field signal on one line, for the brief's CTA row (UX teardown R1, UX-09): stamp, headline, source link. */
export function FieldSignalLine({ signal }: { signal: FieldSignal }) {
  return (
    <a
      href={signal.source.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex min-w-0 items-baseline gap-2 t-small text-charcoal hover:text-ink"
    >
      <span className="t-label shrink-0 text-profit-ink">{signalStamp(signal)}</span>
      <span data-allow-truncate="" className="truncate font-medium text-ink">{signal.headline}</span>
      <ArrowUpRight className="h-3.5 w-3.5 shrink-0 self-center text-slate group-hover:text-ink" aria-hidden="true" />
      <span className="sr-only">{signal.source.name} (opens in a new tab)</span>
    </a>
  );
}
