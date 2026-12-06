'use client';

import { SIGNAL_IDS, type SignalId } from '@/lib/curriculum/schema';

/**
 * The deal at a glance: the eight MEDDPICC rows of the path's deal canvas as one track. Green is known on this
 * path, a dashed cell is in play in this meeting, and a cell this meeting just won fills in place, in order.
 * The same track sits in the room's ledger and on the debrief, so every room visibly moves the one deal.
 */
export function DealTrack({
  known,
  fresh = new Set(),
  targets = [],
  signalLabel,
  fill = true,
  className = ''
}: {
  known: Set<SignalId>;
  fresh?: Set<SignalId>;
  targets?: SignalId[];
  signalLabel: (signal: SignalId) => string;
  /** Cells share the row (ledger, phone pill) or keep a fixed width beside other rows (debrief). */
  fill?: boolean;
  className?: string;
}) {
  const order = SIGNAL_IDS.filter((signal) => fresh.has(signal));
  return (
    <ol className={`flex gap-1 ${className}`} aria-label={`Deal canvas, ${known.size} of ${SIGNAL_IDS.length} known`}>
      {SIGNAL_IDS.map((signal) => {
        const label = signalLabel(signal);
        const isKnown = known.has(signal);
        const isFresh = fresh.has(signal);
        const inPlay = !isKnown && targets.includes(signal);
        const tone = isKnown
          ? 'border-profit-soft bg-profit-soft text-profit-ink'
          : inPlay
            ? 'border-dashed border-ink bg-paper text-ink'
            : 'border-deep bg-deep text-slate';
        return (
          <li
            key={signal}
            title={label}
            data-track={isFresh ? 'fresh' : isKnown ? 'known' : inPlay ? 'in-play' : 'open'}
            style={isFresh ? ({ '--d': `${order.indexOf(signal) * 120}ms` } as React.CSSProperties) : undefined}
            className={`grid h-6 place-items-center ${fill ? 'min-w-0 flex-1' : 'w-8'} rounded-xs border t-chip font-medium tabular-nums ${tone} ${isFresh ? 'track-fill' : ''}`}
          >
            <span aria-hidden="true">{label.charAt(0)}</span>
            <span className="sr-only">
              {label}: {isKnown ? 'known' : inPlay ? 'in play' : 'open'}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
