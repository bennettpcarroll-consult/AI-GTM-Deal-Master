'use client';

import { Circle, CircleCheck, CircleDot } from 'lucide-react';
import { SignalIcon } from '@/components/glyph';
import type { SignalId } from '@/lib/curriculum/schema';
import type { RoomState } from '@/lib/deal-room';
import type { Turn } from '@/lib/simulator';

export interface TableSeat {
  key: string;
  name: string;
  role: string;
}

/**
 * The Live Deal Ledger: sticky right rail (288px) in the desktop Deal Room (U9).
 * Focused strictly on Deal Forecast + SIGNALS TO WIN (plus Carried in if present),
 * with AT THE TABLE promoted above the active stage to eliminate split attention.
 * Colour system: neutral slate (Open), warm amber value (Opened), profit green (Verified).
 */
export function DealSheet({
  signals,
  bindings,
  turns,
  signalLabel,
  stage,
  carryQuote,
  pulsingSignal,
  accent
}: {
  signals: SignalId[];
  bindings: RoomState['sim']['bindings'];
  turns: Turn[];
  signalLabel: (signal: SignalId) => string;
  stage?: string;
  carryQuote?: { content: string; speakerRole: string } | null;
  pulsingSignal?: SignalId | null;
  accent?: { ink: string; tint: string };
}) {
  const verifiedCount = signals.filter((signal) => bindings[signal].bars === 4).length;

  return (
    <aside aria-label="Deal sheet" className="flex flex-col gap-4 lg:sticky lg:top-20">
      <div className="flex items-center justify-between gap-2 rounded-panel border border-hairline bg-paper px-4 py-3 shadow-sm">
        <span className="t-label">Deal ledger</span>
        {stage && (
          <span className="rounded-full bg-deep px-3 py-0.5 t-chip font-semibold text-ink">
            {stage}
          </span>
        )}
      </div>

      {signals.length > 0 && (
        <section aria-label="Signals to win" className="rounded-panel border border-hairline bg-paper p-4 shadow-sm">
          <div className="flex items-center justify-between gap-2 pb-3">
            <h2 className="t-label">Signals to win</h2>
            <span className={`t-chip font-bold tabular-nums ${verifiedCount === signals.length ? 'text-profit-ink' : 'text-slate'}`}>
              {verifiedCount}/{signals.length}
            </span>
          </div>
          <ul className="flex flex-col gap-3">
            {signals.map((signal) => {
              const binding = bindings[signal];
              const verified = binding.bars === 4;
              const partial = binding.bars === 3;
              const pulsing = pulsingSignal === signal;
              const quoteTurn =
                binding.bars >= 3
                  ? turns.find((turn) => turn.signal === signal && turn.reveal === (verified ? 'verbatim' : 'partial'))
                  : undefined;
              const StatusIcon = verified ? CircleCheck : partial ? CircleDot : Circle;
              const cardBorder = verified
                ? 'border-profit/40 bg-paper'
                : partial
                  ? 'border-rule-strong bg-paper'
                  : 'border-hairline bg-paper';

              return (
                <li
                  key={signal}
                  data-signal-pill={signal}
                  className={`flex flex-col gap-2 rounded-tile border p-3 transition-colors duration-pop ${cardBorder} ${
                    pulsing ? 'signal-settled' : ''
                  }`}
                  style={partial && accent ? { borderColor: accent.ink } : undefined}
                >
                  <div className="flex items-center gap-2">
                    <span style={partial && accent ? { color: accent.ink } : undefined}>
                      <SignalIcon
                        signal={signal}
                        className={`h-4 w-4 shrink-0 ${
                          verified ? 'text-profit-ink' : partial ? 'text-ink' : 'text-slate'
                        }`}
                      />
                    </span>
                    <span
                      className={`flex-1 t-small font-semibold ${
                        verified ? 'text-ink' : partial ? 'text-ink' : 'text-charcoal'
                      }`}
                    >
                      {signalLabel(signal)}
                    </span>
                    <span
                      className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 t-chip font-semibold ${
                        verified ? 'bg-profit-soft text-profit-ink' : 'bg-deep text-slate'
                      }`}
                      style={partial && accent ? { background: accent.tint, color: accent.ink } : undefined}
                    >
                      <StatusIcon className="h-3 w-3" strokeWidth={2.25} aria-hidden="true" />
                      {verified ? 'Verified' : partial ? 'Opened' : 'Open'}
                    </span>
                  </div>
                  {quoteTurn && (
                    <blockquote
                      className={`rounded-sm border-l-2 px-3 py-2 t-chip leading-relaxed text-charcoal ${
                        verified ? 'border-profit bg-profit-soft/50' : 'border-ink bg-deep'
                      }`}
                      style={partial && accent ? { borderLeftColor: accent.ink, background: accent.tint } : undefined}
                    >
                      “{quoteTurn.content}”
                    </blockquote>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {carryQuote && (
        <section aria-label="Carried from last meeting" className="rounded-panel border border-hairline bg-paper p-4 shadow-sm">
          <h2 className="t-label pb-2">Carried in</h2>
          <p className="t-small italic text-charcoal">“{carryQuote.content}”</p>
          <p className="mt-1 t-chip text-slate">{carryQuote.speakerRole}</p>
        </section>
      )}
    </aside>
  );
}
