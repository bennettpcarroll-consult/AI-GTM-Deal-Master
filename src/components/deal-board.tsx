import { Check } from 'lucide-react';
import { boardChrome, type BoardRow } from '@/lib/deal-board';
import type { SignalId } from '@/lib/curriculum/schema';

/**
 * The deal board (Round 12, T1): eight cells, one per MEDDPICC signal, each naming the buyer who proved it, or Heard,
 * or Open. The Deal page, the debrief and the deal review draw the same board, so the deal is one object on every
 * screen. Dashed edges are this meeting's targets only. A slipped or at-risk signal is red. A cell proven in the
 * latest meeting rises once.
 */
export function DealBoard({
  rows,
  words,
  nameFor,
  highlight = [],
  risk = []
}: {
  rows: BoardRow[];
  words: { label: string; open: string; heard: string };
  nameFor: (speakerRole: string) => string;
  /** This meeting's targets. The dashed highlight, and nothing else. */
  highlight?: SignalId[];
  /** Slipped or at risk. Red, and still dashed only when the signal is also a target. */
  risk?: SignalId[];
}) {
  return (
    <ol data-deal-board="" aria-label={words.label} className="grid grid-cols-2 gap-2 xl:grid-cols-4">
      {rows.map((row) => {
        const focus = highlight.includes(row.signal);
        const chrome = boardChrome(row.state, focus, risk.includes(row.signal));
        const edge = `${chrome.dashed ? 'border-dashed' : ''} ${chrome.danger ? 'border-leak' : row.state === 'proven' ? 'border-profit/40' : chrome.dashed ? 'border-ink' : 'border-hairline'}`;
        const tone = `${edge} ${chrome.danger ? 'bg-leak-soft/40' : row.state === 'proven' ? 'bg-profit-soft/30' : 'bg-paper'}`;
        return (
          <li
            key={row.signal}
            data-signal={row.signal}
            data-state={row.state}
            {...(chrome.dashed ? { 'data-highlight': '' } : {})}
            {...(chrome.danger ? { 'data-risk': '' } : {})}
            {...(row.moved ? { 'data-moved': '' } : {})}
            title={row.quote ? `“${row.quote}”` : undefined}
            className={`flex min-w-0 flex-col gap-0.5 rounded-tile border px-3 py-2 ${tone} ${row.moved ? 'animate-rise' : ''}`}
          >
            <span className={`flex items-center gap-1.5 t-small font-medium ${chrome.danger ? 'text-leak-ink' : 'text-ink'}`}>
              {row.state === 'proven' && <Check className="h-3.5 w-3.5 shrink-0 text-profit-ink" strokeWidth={3} aria-hidden="true" />}
              <span className="min-w-0 break-words">{row.label}</span>
            </span>
            <span className="truncate t-small text-slate">
              {row.state === 'proven' && row.by ? nameFor(row.by) : row.state === 'heard' ? words.heard : words.open}
            </span>
            {row.quote && <span className="sr-only">“{row.quote}”</span>}
          </li>
        );
      })}
    </ol>
  );
}
