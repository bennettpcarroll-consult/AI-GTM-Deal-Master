'use client';

import { AlertTriangle, Lock } from 'lucide-react';
import type { SignalLedgerStatus } from '@/lib/anti-quiz';
import type { SignalId } from '@/lib/curriculum/schema';
import type { DealDebt, DifficultyMode } from '@/lib/deal-debt';
import type { RoomState } from '@/lib/deal-room';

/**
 * Spatial Spec v4.1 — Row 2 Deal Telemetry Strip (36px at 1440px, 32px at 1280px).
 * - Left: Single clickable DEAL LEDGER (L) cluster (ACV + floor%) — zero duplicate right-side Ledger button (D-12).
 * - Center-left: Unified derived signal strip driven by one selector (`signalStatuses`) so count & dots never drift (D-07).
 * - Right: `#call-backchannel` (C) resting pill with unread badge pulse when Whisper Ping auto-collapses (D-03).
 */
export function DealTelemetryRibbon({
  dealValueLabel,
  acvProtectedPct,
  signals,
  signalStatuses,
  signalShort,
  debts,
  difficulty,
  carryQuote,
  unreadCount,
  badgePulseKey = 0,
  trapShake = false,
  onOpenLedger,
  onOpenBackchannel,
  attn
}: {
  /** Attention level for this beat (tokens.ts BEAT_ATTENTION). */
  attn?: number;
  dealValueLabel: string;
  acvProtectedPct: number;
  signals: SignalId[];
  bindings: RoomState['sim']['bindings'];
  signalStatuses: Record<SignalId, SignalLedgerStatus>;
  signalShort: (signal: SignalId) => string;
  debts: DealDebt[];
  difficulty: DifficultyMode;
  carryQuote?: { content: string; speakerRole: string } | null;
  unreadCount: number;
  badgePulseKey?: number;
  trapShake?: boolean;
  onOpenLedger: () => void;
  onOpenBackchannel: () => void;
}) {
  // Single derived source of truth for both inline signal dots and the (verified/total) counter (D-07).
  // Only verified signals count: the grader passes a drill on 4 bars, so an opened signal never reads as won (UX R1, C7).
  const progressedCount = signals.filter((signal) => signalStatuses[signal] === 'verified').length;
  const openDebts = debts.filter((debt) => !debt.resolved);
  const floorTone =
    acvProtectedPct < 85
      ? 'bg-leak-soft text-leak-ink'
      : acvProtectedPct === 100
        ? 'bg-profit-soft text-profit-ink'
        : 'bg-paper text-ink border border-tableHairline';

  return (
    <div
      aria-label="Deal telemetry ribbon"
      data-attn={attn}
      className="drill-row-telemetry hidden w-full lg:flex"
    >
      <div className="flex w-full items-center justify-between gap-3">
        {/* Left cluster: clickable DEAL LEDGER (L) trigger + single derived signal strip */}
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            onClick={onOpenLedger}
            aria-keyshortcuts="L"
            aria-label="Open deal ledger (L)"
            title="Deal ledger (L)"
            className={`inline-flex shrink-0 items-center gap-2 rounded-full border bg-paper px-3 py-1 transition hover:border-ink ${
              trapShake ? 'animate-guarded-shake border-leak' : 'border-tableHairline'
            }`}
          >
            <span className="t-label text-slate">Deal ledger</span>
            <span className="t-chip font-medium tabular-nums text-ink">{dealValueLabel}</span>
            <span
              key={`floor-${acvProtectedPct}`}
              className={`animate-badge-pulse rounded-full px-2 py-0.5 t-chip font-medium tabular-nums ${floorTone}`}
            >
              {acvProtectedPct}% floor
            </span>
          </button>

          {difficulty === 'hostile_board' && (
            <span className="shrink-0 rounded-full bg-leak-soft px-2 py-0.5 t-chip font-medium text-leak-ink">
              Hostile
            </span>
          )}

          <span className="h-4 w-px shrink-0 bg-tableHairline" aria-hidden="true" />

          {/* Unified derived signal status cluster: Pain ● · Metrics ○ (1/2) */}
          <button
            type="button"
            onClick={onOpenLedger}
            aria-label={`Signals verified ${progressedCount} of ${signals.length}`}
            className="inline-flex min-w-0 items-center gap-2 rounded-full border border-tableHairline bg-paper px-3 py-1 transition hover:border-ink"
          >
            <span className="flex items-center gap-2">
              {signals.slice(0, 3).map((signal, idx) => {
                const st = signalStatuses[signal] ?? 'pending';
                const isRisk = st === 'at_risk' || st === 'blocked';
                const isDone = st === 'verified';
                const isOpened = st === 'opened';
                return (
                  <span
                    key={signal}
                    data-signal-pill={signal}
                    className="inline-flex items-center gap-1 t-chip"
                  >
                    {idx > 0 && <span className="mr-1 text-slate" aria-hidden="true">·</span>}
                    <span className={isRisk ? 'font-medium text-leak-ink' : isDone ? 'font-medium text-ink' : 'text-slate'}>
                      {signalShort(signal)}
                    </span>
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
            </span>
            <span
              className={`t-chip font-medium tabular-nums ${
                progressedCount === signals.length && signals.length > 0 ? 'text-profit-ink' : 'text-slate'
              }`}
            >
              ({progressedCount}/{signals.length})
            </span>
          </button>

          {openDebts.length > 0 && (
            <button
              type="button"
              onClick={onOpenLedger}
              className="inline-flex shrink-0 items-center gap-1 rounded-full bg-leak-soft px-2 py-0.5 t-chip font-medium text-leak-ink"
            >
              <AlertTriangle className="h-3 w-3" aria-hidden="true" />
              {openDebts.length} debt
            </button>
          )}
        </div>

        {/* Right cluster: Carried-in context + #call-backchannel (C) resting pill */}
        <div className="flex shrink-0 items-center gap-2">
          {carryQuote && (
            <button
              type="button"
              onClick={onOpenLedger}
              className="hidden max-w-nav items-center gap-1.5 truncate rounded-full border border-tableHairline bg-paper px-3 py-1 t-chip text-slate transition hover:border-ink hover:text-ink xl:inline-flex"
              title={`Carried in: “${carryQuote.content}”`}
            >
              <span className="font-medium text-ink">Carried in:</span>
              <span className="truncate">{carryQuote.speakerRole.split(',')[0]}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenBackchannel}
            aria-keyshortcuts="C"
            aria-label="Open #call-backchannel thread (C)"
            title="#call-backchannel (C)"
            className="inline-flex items-center gap-1.5 rounded-full border border-tableHairline bg-paper px-3 py-1 t-chip font-medium text-ink shadow-sm transition hover:border-ink"
          >
            <span className="live-dot h-2 w-2 rounded-full bg-profit" aria-hidden="true" />
            <Lock className="h-3 w-3 text-slate" strokeWidth={1.75} aria-hidden="true" />
            <span>#call-backchannel</span>
            {unreadCount > 0 && (
              <span
                key={badgePulseKey}
                className="animate-badge-pulse inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-ink px-1 t-chip tabular-nums text-paper"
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
