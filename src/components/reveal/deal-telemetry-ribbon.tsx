'use client';

import { AlertTriangle, CircleCheck, Lock, MessageSquare } from 'lucide-react';
import type { SignalLedgerStatus } from '@/lib/anti-quiz';
import type { SignalId } from '@/lib/curriculum/schema';
import type { DealDebt, DifficultyMode } from '@/lib/deal-debt';
import type { RoomState } from '@/lib/deal-room';

/**
 * Spatial Spec v4 — Top 44px Deal Telemetry Ribbon (Tier 3 Peripheral).
 * Compresses ambient deal state (ACV, margin floor, reversible signal pills, carried-in quote,
 * and #call-backchannel unread trigger) into one crisp horizontal ribbon so the Wide Table POV
 * owns 100% of the desktop stage width without a permanent right sidebar competing for attention.
 */
export function DealTelemetryRibbon({
  dealValueLabel,
  acvProtectedPct,
  signals,
  bindings,
  signalStatuses,
  signalLabel,
  debts,
  difficulty,
  carryQuote,
  unreadCount,
  onOpenLedger,
  onOpenBackchannel
}: {
  dealValueLabel: string;
  acvProtectedPct: number;
  signals: SignalId[];
  bindings: RoomState['sim']['bindings'];
  signalStatuses: Record<SignalId, SignalLedgerStatus>;
  signalLabel: (signal: SignalId) => string;
  debts: DealDebt[];
  difficulty: DifficultyMode;
  carryQuote?: { content: string; speakerRole: string } | null;
  unreadCount: number;
  onOpenLedger: () => void;
  onOpenBackchannel: () => void;
}) {
  const verifiedCount = signals.filter((signal) => bindings[signal].bars === 4).length;
  const openDebts = debts.filter((debt) => !debt.resolved);
  const floorTone =
    acvProtectedPct < 85
      ? 'bg-leak-soft text-leak-ink'
      : acvProtectedPct === 100
        ? 'bg-profit-soft text-profit-ink'
        : 'bg-paper text-ink border border-hairline';

  return (
    <div
      aria-label="Deal telemetry ribbon"
      className="hidden border-t border-hairline bg-deep/80 lg:block"
    >
      <div className="flex min-h-11 items-center justify-between gap-4 py-1.5">
        {/* Left cluster: DEAL LEDGER, ACV, Floor%, Signals count + live status pills */}
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenLedger}
            className="inline-flex items-center gap-2 rounded-full border border-hairline bg-paper px-3 py-1 transition hover:border-rule-strong"
          >
            <span className="t-label text-slate">Deal ledger</span>
            <span className="t-chip font-medium tabular-nums text-ink">{dealValueLabel}</span>
            <span className={`rounded-full px-2 py-0.5 t-chip font-medium tabular-nums ${floorTone}`}>
              {acvProtectedPct}% floor
            </span>
          </button>

          {difficulty === 'hostile_board' && (
            <span className="rounded-full bg-leak-soft px-2 py-0.5 t-chip font-medium text-leak-ink">
              Hostile
            </span>
          )}

          <span className="h-4 w-px bg-hairline" aria-hidden="true" />

          <button
            type="button"
            onClick={onOpenLedger}
            className="inline-flex items-center gap-1.5 t-chip text-slate transition hover:text-ink"
          >
            <span>Signals</span>
            <span
              className={`font-medium tabular-nums ${
                verifiedCount === signals.length && signals.length > 0 ? 'text-profit-ink' : 'text-ink'
              }`}
            >
              {verifiedCount}/{signals.length}
            </span>
          </button>

          <div className="flex flex-wrap items-center gap-1.5">
            {signals.slice(0, 3).map((signal) => {
              const st = signalStatuses[signal] ?? 'pending';
              const tone =
                st === 'at_risk' || st === 'blocked'
                  ? 'bg-leak-soft text-leak-ink'
                  : st === 'verified'
                    ? 'bg-profit-soft text-profit-ink'
                    : st === 'opened'
                      ? 'bg-paper border border-hairline text-ink'
                      : 'bg-paper/70 border border-hairline text-slate';
              const stateText =
                st === 'at_risk'
                  ? 'At risk'
                  : st === 'blocked'
                    ? 'Blocked'
                    : st === 'verified'
                      ? 'Verified'
                      : st === 'opened'
                        ? 'Opened'
                        : 'Open';
              return (
                <button
                  key={signal}
                  type="button"
                  onClick={onOpenLedger}
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-0.5 t-chip font-medium transition hover:opacity-85 ${tone}`}
                >
                  {st === 'at_risk' || st === 'blocked' ? (
                    <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                  ) : st === 'verified' ? (
                    <CircleCheck className="h-3 w-3" aria-hidden="true" />
                  ) : null}
                  <span>{signalLabel(signal)}:</span>
                  <span>{stateText}</span>
                </button>
              );
            })}
            {openDebts.length > 0 && (
              <button
                type="button"
                onClick={onOpenLedger}
                className="inline-flex items-center gap-1 rounded-full bg-leak-soft px-2 py-0.5 t-chip font-medium text-leak-ink"
              >
                <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                {openDebts.length} debt
              </button>
            )}
          </div>
        </div>

        {/* Right cluster: Carried-in cue + #call-backchannel drawer trigger */}
        <div className="flex shrink-0 items-center gap-2">
          {carryQuote && (
            <button
              type="button"
              onClick={onOpenLedger}
              className="hidden max-w-nav items-center gap-1.5 truncate rounded-full border border-hairline bg-paper px-3 py-1 t-chip text-slate transition hover:border-rule-strong hover:text-ink xl:inline-flex"
              title={`Carried in: “${carryQuote.content}”`}
            >
              <span className="font-medium text-ink">Carried in:</span>
              <span className="truncate">{carryQuote.speakerRole.split(',')[0]}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenBackchannel}
            className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-paper px-3 py-1 t-chip font-medium text-ink shadow-sm transition hover:border-rule-strong"
          >
            <span className="live-dot h-2 w-2 rounded-full bg-profit" aria-hidden="true" />
            <Lock className="h-3 w-3 text-slate" strokeWidth={1.75} aria-hidden="true" />
            <span>#call-backchannel</span>
            {unreadCount > 0 && (
              <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-ink px-1 t-chip tabular-nums text-paper">
                {unreadCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenLedger}
            aria-label="Open full deal ledger"
            className="inline-flex items-center gap-1 rounded-full border border-hairline bg-paper px-3 py-1 t-chip text-slate transition hover:border-rule-strong hover:text-ink"
          >
            <MessageSquare className="h-3 w-3" aria-hidden="true" />
            <span>Ledger</span>
          </button>
        </div>
      </div>
    </div>
  );
}
