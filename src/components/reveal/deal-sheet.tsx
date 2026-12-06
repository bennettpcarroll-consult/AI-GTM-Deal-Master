'use client';

import { useRef } from 'react';
import { Circle, CircleCheck, CircleDot, Lock } from 'lucide-react';
import { DealTrack } from '@/components/deal-track';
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
  accent,
  whisper,
  track
}: {
  signals: SignalId[];
  bindings: RoomState['sim']['bindings'];
  turns: Turn[];
  signalLabel: (signal: SignalId) => string;
  stage?: string;
  carryQuote?: { content: string; speakerRole: string } | null;
  pulsingSignal?: SignalId | null;
  accent?: { ink: string; tint: string };
  whisper?: string | null;
  /** The path's deal canvas as this meeting moves it. */
  track?: { known: Set<SignalId>; fresh: Set<SignalId> };
}) {
  // The stage the meeting opened on. When a verified signal lifts the forecast mid-meeting, the pill turns green.
  const opened = useRef(stage);
  const lifted = Boolean(stage && opened.current && stage !== opened.current);
  const verifiedCount = signals.filter((signal) => bindings[signal].bars === 4).length;

  return (
    <aside aria-label="Deal sheet" className="flex flex-col gap-4 lg:sticky lg:top-20">
      <div className="rounded-panel border border-hairline bg-paper shadow-sm">
        <div className="flex items-center justify-between gap-2 px-4 py-3">
          <span className="t-label">Deal ledger</span>
          {stage && (
            <span
              key={stage}
              aria-live="polite"
              className={`rounded-full px-3 py-0.5 t-chip font-medium ${lifted ? 'animate-pop bg-profit-soft text-profit-ink' : 'bg-deep text-ink'}`}
            >
              {stage}
            </span>
          )}
        </div>
        {track && <DealTrack known={track.known} fresh={track.fresh} targets={signals} signalLabel={signalLabel} className="px-4 pb-4" />}

        {signals.length > 0 && (
          <section aria-label="Signals to win" className="border-t border-hairline p-4">
            <div className="flex items-center justify-between gap-2 pb-3">
              <h2 className="t-label">Signals to win</h2>
              <span className={`t-chip font-medium tabular-nums ${verifiedCount === signals.length ? 'text-profit-ink' : 'text-slate'}`}>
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

                if (!quoteTurn) {
                  return (
                    <li
                      key={signal}
                      data-signal-pill={signal}
                      className={`flex items-center gap-2 py-1.5 transition-colors duration-pop ${
                        pulsing ? 'signal-settled' : ''
                      }`}
                    >
                      <span style={partial && accent ? { color: accent.ink } : undefined}>
                        <SignalIcon
                          signal={signal}
                          className={`h-4 w-4 shrink-0 ${
                            verified ? 'text-profit-ink' : partial ? 'text-ink' : 'text-slate'
                          }`}
                        />
                      </span>
                      <span className={`flex-1 t-small ${verified || partial ? 'font-medium text-ink' : 'text-slate'}`}>
                        {signalLabel(signal)}
                      </span>
                      {(verified || partial) && (
                        <span
                          className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 t-chip font-medium ${
                            verified ? 'bg-profit-soft text-profit-ink' : 'bg-deep text-slate'
                          }`}
                          style={partial && accent ? { background: accent.tint, color: accent.ink } : undefined}
                        >
                          <StatusIcon className="h-3 w-3" strokeWidth={2.25} aria-hidden="true" />
                          {verified ? 'Verified' : 'Opened'}
                        </span>
                      )}
                    </li>
                  );
                }

                return (
                  <li
                    key={signal}
                    data-signal-pill={signal}
                    className={`transition-colors duration-pop ${pulsing ? 'signal-settled' : ''}`}
                  >
                    <details className="group">
                      <summary className="flex cursor-pointer list-none items-center gap-2 py-1.5 [&::-webkit-details-marker]:hidden">
                        <span style={partial && accent ? { color: accent.ink } : undefined}>
                          <SignalIcon
                            signal={signal}
                            className={`h-4 w-4 shrink-0 ${verified ? 'text-profit-ink' : 'text-ink'}`}
                          />
                        </span>
                        <span className="flex-1 t-small font-medium text-ink">
                          {signalLabel(signal)}
                        </span>
                        <span
                          className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 t-chip font-medium ${
                            verified ? 'bg-profit-soft text-profit-ink' : 'bg-deep text-slate'
                          }`}
                          style={partial && accent ? { background: accent.tint, color: accent.ink } : undefined}
                        >
                          <StatusIcon className="h-3 w-3" strokeWidth={2.25} aria-hidden="true" />
                          {verified ? 'Verified' : 'Opened'}
                        </span>
                      </summary>
                      <blockquote
                        className={`mt-1.5 rounded-sm border-l-2 px-3 py-2 t-chip leading-relaxed text-charcoal ${
                          verified ? 'border-profit bg-profit-soft/50' : 'border-ink bg-deep'
                        }`}
                        style={partial && accent ? { borderLeftColor: accent.ink, background: accent.tint } : undefined}
                      >
                        “{quoteTurn.content}”
                      </blockquote>
                    </details>
                  </li>
                );
              })}
            </ul>
          </section>
        )}
      </div>

      {whisper && (
        <section
          aria-label="Private ping from your SE"
          className="rounded-panel border border-hairline bg-deep/70 px-4 py-3"
        >
          <p className="mb-1 flex items-center gap-1.5 t-chip font-medium text-ink">
            <Lock className="h-3 w-3 text-slate" aria-hidden="true" />
            Private ping · Your SE
          </p>
          <p className="t-small leading-relaxed text-charcoal">{whisper}</p>
        </section>
      )}

      {carryQuote && (
        <details className="group rounded-panel bg-deep/80 px-4 py-3" aria-label="Carried from last meeting">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-2 t-chip font-medium text-slate [&::-webkit-details-marker]:hidden">
            <span>Carried in · {carryQuote.speakerRole}</span>
            <span className="t-chip text-slate group-open:hidden">Show</span>
            <span className="hidden t-chip text-slate group-open:inline">Hide</span>
          </summary>
          <p className="mt-2 t-small italic text-charcoal">“{carryQuote.content}”</p>
        </details>
      )}
    </aside>
  );
}
