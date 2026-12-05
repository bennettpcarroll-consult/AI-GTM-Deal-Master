import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { casesFor } from '@/lib/cases';

/**
 * The case on this path, one tap from Path: only this company in this industry (Mistral × Banking shows the CBA case,
 * never the federal or defence cases). Nothing shows on a path without a case.
 */
export function CaseBanner({ seatId, verticalId }: { seatId?: string | null; verticalId?: string | null }) {
  const cases = casesFor(seatId, verticalId);
  if (cases.length === 0) return null;
  const lead = cases[0]!;
  return (
    <Link
      href="/cases"
      className="group flex items-center gap-4 rounded-panel border border-hairline bg-paper px-4 py-3 shadow-sm transition hover:border-ink"
    >
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="flex items-center gap-1.5 t-label text-profit-ink">
          {lead.status === 'live' && <span className="live-dot h-2 w-2 rounded-full bg-profit" aria-hidden="true" />}
          Your case file · {lead.tag}
        </p>
        <p className="t-small text-charcoal">
          <span className="font-medium text-ink">{lead.title}</span> · {lead.subtitle}. The play, the evidence and who is in the room.
        </p>
      </div>
      <ChevronRight className="h-5 w-5 shrink-0 text-slate transition group-hover:text-ink" aria-hidden="true" />
    </Link>
  );
}
