'use client';

import { useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { loadCurriculum } from '@/lib/curriculum/load';
import type { Exchange } from '@/lib/record';
import { splitSpeaker } from '@/lib/reveal';

function initials(label: string): string {
  const parts = label.split(/[\s,]+/).filter((word) => word && !/^(of|the|and)$/i.test(word));
  if (parts.length === 0) return '';
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ''}${parts[parts.length - 1]![0] ?? ''}`.toUpperCase();
}

function Mark({ exchange }: { exchange: Exchange }) {
  const solid = exchange.buyers.length > 0;
  return (
    <span className="relative grid h-3 w-3 place-items-center" aria-hidden="true">
      <span className={`h-2.5 w-2.5 rounded-full ${solid ? 'bg-ink' : 'border border-ink bg-paper'}`} />
      {exchange.proof && <Check className="absolute h-2.5 w-2.5 text-paper" strokeWidth={3} />}
      {exchange.posture === 'down' && <span className="absolute -bottom-1 h-0.5 w-3 rounded-full bg-leak" />}
    </span>
  );
}

function ExchangeBody({ exchange }: { exchange: Exchange }) {
  return (
    <div className="flex flex-col gap-2 pb-3 t-small text-charcoal">
      {exchange.learner && <p>{exchange.learner.content}</p>}
      {exchange.buyers.map((turn) => (
        <p key={turn.id}>{turn.content}</p>
      ))}
      {exchange.heard && (
        <p className="italic text-slate">
          {exchange.heard.by.split(',')[0]} hears “{exchange.heard.thought}”
        </p>
      )}
    </div>
  );
}

function Row({ exchange }: { exchange: Exchange }) {
  const [open, setOpen] = useState(false);
  const posture = loadCurriculum().room.posture;
  const change = exchange.posture === 'up' ? posture.leaning_in : exchange.posture === 'down' ? posture.guarded : null;
  return (
    <li className={exchange.posture === 'down' ? 'text-leak-ink' : 'text-ink'}>
      <button type="button" data-no-skip className="flex min-h-tap w-full items-center gap-2 text-left" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        <span className="text-small font-medium w-4 shrink-0 tabular-nums text-slate">{exchange.index}</span>
        {exchange.verdict && <span className="t-small font-medium">{exchange.verdict}</span>}
        <span className="flex shrink-0 gap-1">
          {exchange.buyers.map((turn) => (
            <span key={turn.id} className="grid h-6 w-6 place-items-center rounded-full bg-paper text-small font-medium" title={splitSpeaker(turn.speakerRole).name}>
              {initials(splitSpeaker(turn.speakerRole).name)}
            </span>
          ))}
        </span>
        {change && (
          <span className="text-small font-medium" aria-label={change}>
            {exchange.posture === 'up' ? '↑' : '↓'}
          </span>
        )}
        {exchange.proof && (
          <span className="flex min-w-0 items-center gap-1 text-small font-medium">
            <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {exchange.proof.label}
          </span>
        )}
      </button>
      {exchange.proof && !open && (
        <p data-allow-truncate="" className="line-clamp-2 animate-dock-settle pl-6 t-small text-charcoal">
          “{exchange.proof.words}”
        </p>
      )}
      {open && (
        <div className="pl-6">
          <ExchangeBody exchange={exchange} />
        </div>
      )}
    </li>
  );
}

/** The rail. Newest row sits at the foot and the panel scrolls itself. */
export function RecordRail({ exchanges }: { exchanges: Exchange[] }) {
  const scroller = useRef<HTMLElement>(null);
  useEffect(() => {
    const node = scroller.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [exchanges]);
  if (exchanges.length === 0) return null;
  return (
    <section ref={scroller} aria-label="Minutes" className="max-h-sheet overflow-y-auto rounded-panel bg-deep p-5">
      <h2 className="t-small font-medium">Minutes</h2>
      <ol className="mt-3 flex flex-col">
        {exchanges.map((exchange) => (
          <Row key={exchange.index} exchange={exchange} />
        ))}
      </ol>
    </section>
  );
}

/** Below the laptop, one mark per exchange. A tap opens that exchange's own lines. */
export function MarkStrip({ exchanges }: { exchanges: Exchange[] }) {
  const [open, setOpen] = useState<number | null>(null);
  if (exchanges.length === 0) return null;
  const selected = exchanges.find((exchange) => exchange.index === open) ?? null;
  return (
    <div className="relative lg:hidden">
      <ol className="flex h-6 max-w-full items-center gap-2 overflow-x-auto" aria-label="Minutes">
        {exchanges.map((exchange) => (
          <li key={exchange.index} className="shrink-0">
            <button
              type="button"
              data-no-skip
              className="grid h-6 w-6 place-items-center"
              aria-pressed={open === exchange.index}
              aria-label={exchange.buyers[0]?.content ?? exchange.learner?.content ?? exchange.verdict ?? 'Minutes'}
              onClick={() => setOpen((current) => (current === exchange.index ? null : exchange.index))}
            >
              <Mark exchange={exchange} />
            </button>
          </li>
        ))}
      </ol>
      {selected && (
        <div className="absolute left-0 right-0 top-6 z-30 max-h-sheet overflow-y-auto rounded-panel border border-hairline bg-paper p-4 shadow-float">
          <ExchangeBody exchange={selected} />
        </div>
      )}
    </div>
  );
}
