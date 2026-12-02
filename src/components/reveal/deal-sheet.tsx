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
      <div className="rounded-panel border border-hairline bg-paper shadow-sm">
        <div className="flex items-center justify-between gap-2 px-4 py-3">
          <span className="t-label">Deal ledger</span>
          {stage && (
            <span className="rounded-full bg-deep px-3 py-0.5 t-chip font-semibold text-ink">
              {stage}
            </span>
          )}
        </div>

        {signals.length > 0 && (
          <section aria-label="Signals to win" className="border-t border-hairline p-4">
            <div className="flex items-center justify-between gap-2 pb-3">
              <h2 className="t-label">Signals to win</h2>
              <span className={`t-chip font-bold tabular-nums ${verifiedCount === signals.length ? 'text-profit-ink' : 'text-slate'}`}>
                {verifiedCount}/{signals.length}
              </span>
            </div>
            <ul className="flex flex-col gap-2">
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
                const rowStyle = verified
                  ? 'rounded-tile border border-profit/40 bg-paper p-3'
                  : partial
                    ? 'rounded-tile border border-rule-strong bg-paper p-3'
                    : 'py-1.5';

                return (
                  <li
                    key={signal}
                    data-signal-pill={signal}
                    className={`flex flex-col gap-2 transition-colors duration-pop ${rowStyle} ${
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
                        className={`flex-1 t-small ${
                          verified || partial ? 'font-semibold text-ink' : 'text-slate'
                        }`}
                      >
                        {signalLabel(signal)}
                      </span>
                      {(verified || partial) && (
                        <span
                          className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 t-chip font-semibold ${
                            verified ? 'bg-profit-soft text-profit-ink' : 'bg-deep text-slate'
                          }`}
                          style={partial && accent ? { background: accent.tint, color: accent.ink } : undefined}
                        >
                          <StatusIcon className="h-3 w-3" strokeWidth={2.25} aria-hidden="true" />
                          {verified ? 'Verified' : 'Opened'}
                        </span>
                      )}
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
      </div>

      {carryQuote && (
        <section aria-label="Carried from last meeting" className="rounded-panel bg-deep/80 p-4">
          <h2 className="t-label pb-2">Carried in</h2>
          <p className="t-small italic text-charcoal">“{carryQuote.content}”</p>
          <p className="mt-1 t-chip text-slate">{carryQuote.speakerRole}</p>
        </section>
      )}
    </aside>
  );
}
