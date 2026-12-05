import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { casesFor } from '@/lib/cases';

/** The company's case files, one tap from Path and Competition, so the bespoke deals are never hidden (Benney, 2026-12-05). */
export function CaseBanner({ seatId, seatName }: { seatId?: string | null; seatName?: string }) {
  const cases = casesFor(seatId);
  if (cases.length === 0) return null;
  const live = cases.filter((item) => item.status === 'live');
  return (
    <Link
      href="/cases"
      className="group flex items-center gap-4 rounded-panel border border-hairline bg-paper px-4 py-3 shadow-sm transition hover:border-ink"
    >
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="t-label text-profit-ink">
          {seatName} {cases[0]!.region} case files
        </p>
        <p className="t-small text-charcoal">
          {cases.map((item) => item.title).join(' · ')}
        </p>
      </div>
      {live.length > 0 && (
        <span className="hidden shrink-0 items-center gap-1.5 t-chip font-medium text-profit-ink sm:inline-flex">
          <span className="live-dot h-2 w-2 rounded-full bg-profit" aria-hidden="true" />
          {live.length} live
        </span>
      )}
      <ChevronRight className="h-5 w-5 shrink-0 text-slate transition group-hover:text-ink" aria-hidden="true" />
    </Link>
  );
}
