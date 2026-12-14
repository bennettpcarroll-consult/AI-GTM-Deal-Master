'use client';

import { Lock } from 'lucide-react';
import type { SignalLedgerStatus } from '@/lib/anti-quiz';
import type { SignalId } from '@/lib/curriculum/schema';

/**
 * The room's top line (Round 8, T3/T5; Round 12, T7): this meeting's signals as dots, then the backchannel. The anchor
 * sentence is said on the Deal page, in the huddle and on the title card, so the room no longer says it a fourth time;
 * its signals carry it, and screen readers hear it on the pill. One line, one job: how close this meeting is. The ACV, the floor and the debts live one tap
 * away in the Deal drawer (L), never on the stage.
 */
export function DealTelemetryRibbon({
  anchor,
  signals,
  signalStatuses,
  signalShort,
  unreadCount,
  badgePulseKey = 0,
  onOpenLedger,
  onOpenBackchannel,
  attn
}: {
  /** Attention level for this beat (tokens.ts BEAT_ATTENTION). */
  attn?: number;
  /** The anchor sentence from the huddle (`anchorFor`). */
  anchor: string;
  signals: SignalId[];
  signalStatuses: Record<SignalId, SignalLedgerStatus>;
  signalShort: (signal: SignalId) => string;
  unreadCount: number;
  badgePulseKey?: number;
  onOpenLedger: () => void;
  onOpenBackchannel: () => void;
}) {
  // Single derived source of truth for both inline signal dots and the (verified/total) counter (D-07).
  // Only verified signals count: the grader passes a drill on 4 bars, so an opened signal never reads as won (UX R1, C7).
  const progressedCount = signals.filter((signal) => signalStatuses[signal] === 'verified').length;

  return (
    <div
      aria-label="Deal telemetry ribbon"
      data-attn={attn}
      className="drill-row-telemetry hidden w-full lg:flex"
    >
      <div className="flex w-full items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          {/* The anchor's signals, one dot each: tap for the Deal drawer (ACV, floor, debts, quotes). */}
          <button
            type="button"
            onClick={onOpenLedger}
            aria-keyshortcuts="L"
            aria-label={`${anchor} Signals verified ${progressedCount} of ${signals.length}. Deal (L)`}
            title="Deal (L)"
            className="inline-flex shrink-0 items-center gap-2 rounded-full border border-tableHairline bg-paper px-3 py-1 transition hover:border-ink"
          >
            {signals.slice(0, 3).map((signal) => {
              const st = signalStatuses[signal] ?? 'pending';
              const isRisk = st === 'at_risk' || st === 'blocked';
              const isDone = st === 'verified';
              const isOpened = st === 'opened';
              return (
                <span key={signal} data-signal-pill={signal} className="inline-flex items-center gap-1 text-small font-medium">
                  <span className={isDone ? 'font-medium text-ink' : 'text-slate'}>{signalShort(signal)}</span>
                  <span
                    aria-hidden="true"
                    className={`inline-block h-2 w-2 rounded-full ${
                      isRisk
                        ? 'bg-leak'
                        : isDone
                          ? 'bg-profit'
                          : isOpened
                            ? 'border-2 border-profit bg-transparent'
                            : 'border border-rule-strong bg-transparent'
                    }`}
                  />
                </span>
              );
            })}
          </button>
        </div>

        {/* #call-backchannel (C) resting pill. Carried-in context sits on the person's seat (UX-11). */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onOpenBackchannel}
            aria-keyshortcuts="C"
            aria-label="Open #call-backchannel thread (C)"
            title="#call-backchannel (C)"
            className="inline-flex items-center gap-1.5 rounded-full border border-tableHairline bg-paper px-3 py-1 text-small font-medium text-ink shadow-sm transition hover:border-ink"
          >
            <span className="live-dot h-2 w-2 rounded-full bg-profit" aria-hidden="true" />
            <Lock className="h-3 w-3 text-slate" strokeWidth={1.75} aria-hidden="true" />
            <span>#call-backchannel</span>
            {unreadCount > 0 && (
              <span
                key={badgePulseKey}
                className="animate-badge-pulse inline-flex h-4 min-w-4 items-center justify-center rounded-full border border-hairline bg-paper px-1 text-small font-medium tabular-nums text-charcoal"
              >
                {unreadCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
