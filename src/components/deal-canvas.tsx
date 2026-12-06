'use client';

import { CircleCheck } from 'lucide-react';
import { SignalIcon } from '@/components/glyph';
import type { DealCanvas as Canvas } from '@/lib/canvas';
import type { SignalId } from '@/lib/curriculum/schema';

/**
 * The deal canvas: what this account has told you so far, across every pillar of the path.
 * The forecast stage already shows in the sidebar, so the canvas says only what is known.
 * A row fills only from a buyer's verified words; the quote sits behind a tap. Shows nothing
 * until the first signal is verified, so a fresh path never opens on an empty board.
 */
export function DealCanvas({ canvas, signalLabel, fresh }: { canvas: Canvas; signalLabel: (signal: SignalId) => string; fresh?: Set<SignalId> }) {
  const order = canvas.rows.filter((row) => fresh?.has(row.signal)).map((row) => row.signal);
  if (canvas.known === 0) return null;
  return (
    <section aria-label="Deal canvas" className="rounded-card border border-hairline bg-paper shadow-sm">
      <div className="flex items-center justify-between gap-2 px-4 py-3">
        <span className="t-label">Deal canvas</span>
        <span key={canvas.known} className={`t-chip font-medium tabular-nums ${fresh?.size ? 'animate-pop text-profit-ink' : 'text-slate'}`}>
          {canvas.known}/{canvas.rows.length}
        </span>
      </div>
      <ul className="flex flex-col border-t border-hairline px-4 py-2">
        {canvas.rows.map((row) =>
          row.quote ? (
            <li
              key={row.signal}
              data-canvas-fresh={fresh?.has(row.signal) ? 'true' : undefined}
              className={fresh?.has(row.signal) ? 'canvas-fresh -mx-2 rounded-tile px-2' : undefined}
              style={fresh?.has(row.signal) ? ({ '--d': `${order.indexOf(row.signal) * 120}ms` } as React.CSSProperties) : undefined}
            >
              <details className="group">
                <summary className="flex cursor-pointer list-none items-center gap-2 py-1.5 [&::-webkit-details-marker]:hidden">
                  <SignalIcon signal={row.signal} className="h-4 w-4 shrink-0 text-profit-ink" />
                  <span className="flex-1 t-small font-medium text-ink">{signalLabel(row.signal)}</span>
                  <CircleCheck className="h-3.5 w-3.5 shrink-0 text-profit-ink" strokeWidth={2.25} aria-label="Verified" />
                </summary>
                <blockquote className="mb-2 mt-1 rounded-sm border-l-2 border-profit bg-profit-soft/50 px-3 py-2 t-chip leading-relaxed text-charcoal">
                  “{row.quote.content}”
                  <span className="mt-1 block not-italic text-slate">
                    {row.quote.by} · Pillar 0{row.quote.tier}
                  </span>
                </blockquote>
              </details>
            </li>
          ) : (
            <li key={row.signal} className="flex items-center gap-2 py-1.5">
              <SignalIcon signal={row.signal} className="h-4 w-4 shrink-0 text-slate" />
              <span className="flex-1 t-small text-slate">{signalLabel(row.signal)}</span>
            </li>
          )
        )}
      </ul>
    </section>
  );
}
