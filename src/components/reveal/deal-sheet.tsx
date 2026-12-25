'use client';

import type { ReactNode } from 'react';
import { AlertTriangle, Circle, CircleCheck, CircleDot } from 'lucide-react';
import { SignalIcon } from '@/components/signal-icon';
import type { BackchannelMessage, SignalLedgerStatus } from '@/lib/anti-quiz';
import { loadCurriculum } from '@/lib/curriculum/load';
import type { SignalId } from '@/lib/curriculum/schema';
import type { ProofLevel } from '@/lib/deal-board';
import type { DealDebt, DifficultyMode } from '@/lib/deal-debt';
import type { RoomState } from '@/lib/deal-room';
import type { Turn } from '@/lib/simulator';
import { BackchannelThread } from './backchannel-thread';

export interface TableSeat {
  key: string;
  name: string;
  role: string;
  /** On the committee, not in this meeting: named, never drawn. */
  away?: boolean;
}

/**
 * The Live Deal Ledger: sticky right rail (288px) in the desktop Deal Room (U9).
 * Renders the one money line (Round 14) from Turn 1, reversible Signals to Win (the deal board's proof words, `Heard`,
 * `At risk`, `Blocked`), active Deal Debt chips, optional Account Pod / Alignment slot,
 * and the live `#call-backchannel` multi-person thread.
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
  debts = [],
  moneyLabel,
  signalStatuses,
  proofLevels,
  backchannel = [],
  onlineCount = 3,
  backchannelEmpty,
  railSlot,
  difficulty = 'standard'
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
  debts?: DealDebt[];
  /** The one money line from src/lib/deal-economics.ts (Round 14, T1): Year 1 once sized, else who holds the volume. */
  moneyLabel?: string;
  signalStatuses?: Record<SignalId, SignalLedgerStatus>;
  /** How far each proven signal's proof goes across the deal, this meeting included. */
  proofLevels?: Partial<Record<SignalId, ProofLevel>>;
  backchannel?: BackchannelMessage[];
  onlineCount?: number;
  /** The Team drawer's empty state (onboarding, 2026-12-19): who will write here, before anyone has. */
  backchannelEmpty?: string;
  railSlot?: ReactNode;
  difficulty?: DifficultyMode;
}) {
  const boardWords = loadCurriculum().room.board;
  const verifiedCount = signals.filter((signal) => bindings[signal].bars === 4).length;
  const openDebts = debts.filter((debt) => !debt.resolved);

  return (
    <aside aria-label="Deal sheet" className="flex flex-col gap-4 lg:sticky lg:top-20">
      <div className="rounded-panel border border-hairline bg-paper shadow-sm">
        <div className="flex items-center justify-between gap-2 px-4 py-3">
          <span className="t-small font-medium">Deal ledger</span>
          <div className="flex items-center gap-1.5">
            {difficulty === 'hostile_board' && (
              <span className="rounded-full bg-leak-soft px-2 py-0.5 text-small font-medium text-leak-ink">
                Hostile
              </span>
            )}
            {stage && (
              <span className="rounded-full bg-deep px-3 py-0.5 text-small font-medium text-ink">
                {stage}
              </span>
            )}
          </div>
        </div>

        {/* The deal's one money line (Round 14, T1): no floor, no percent. */}
        {moneyLabel && (
          <p data-money-line="" className="border-t border-hairline bg-deep/30 px-4 py-2 t-small font-medium tabular-nums text-ink">
            {moneyLabel}
          </p>
        )}

        {signals.length > 0 && (
          <section aria-label="Signals to win" className="border-t border-hairline p-4">
            <div className="flex items-center justify-between gap-2 pb-3">
              <h2 className="t-small font-medium">Signals to win</h2>
              <span className={`text-small font-medium tabular-nums ${verifiedCount === signals.length ? '' : 'text-slate'}`}>
                {verifiedCount}/{signals.length}
              </span>
            </div>
            <ul className="flex flex-col gap-2">
              {signals.map((signal) => {
                const binding = bindings[signal];
                const ledgerStatus: SignalLedgerStatus =
                  signalStatuses?.[signal] ??
                  (binding.bars === 4 ? 'verified' : binding.bars === 3 ? 'opened' : 'pending');
                const verified = ledgerStatus === 'verified';
                const atRisk = ledgerStatus === 'at_risk';
                const blocked = ledgerStatus === 'blocked';
                const partial = ledgerStatus === 'opened';
                const pulsing = pulsingSignal === signal;
                const quoteTurn =
                  binding.bars >= 3
                    ? turns.find((turn) => turn.signal === signal && turn.reveal === (binding.bars === 4 ? 'verbatim' : 'partial'))
                    : undefined;
                const StatusIcon = atRisk || blocked ? AlertTriangle : verified ? CircleCheck : partial ? CircleDot : Circle;
                const statusBadge = atRisk
                  ? { label: 'At risk', cls: 'bg-leak-soft text-leak-ink' }
                  : blocked
                    ? { label: 'Blocked', cls: 'bg-leak-soft text-leak-ink' }
                    : verified
                      ? { label: boardWords[proofLevels?.[signal] ?? 'claimed'], cls: 'bg-profit-soft text-profit-ink' }
                      : partial
                        ? { label: boardWords.heard, cls: 'bg-deep text-slate' }
                        : null;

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
                            atRisk || blocked
                              ? 'text-leak-ink'
                              : verified
                                ? 'text-profit-ink'
                                : partial
                                  ? 'text-ink'
                                  : 'text-slate'
                          }`}
                        />
                      </span>
                      <span className={`flex-1 t-small ${verified || partial || atRisk ? 'font-medium text-ink' : 'text-slate'}`}>
                        {signalLabel(signal)}
                      </span>
                      {statusBadge && (
                        <span
                          className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-small font-medium ${statusBadge.cls}`}
                          style={partial && accent ? { background: accent.tint, color: accent.ink } : undefined}
                        >
                          <StatusIcon className="h-3 w-3" strokeWidth={2.25} aria-hidden="true" />
                          {statusBadge.label}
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
                            className={`h-4 w-4 shrink-0 ${
                              atRisk ? 'text-leak-ink' : verified ? 'text-profit-ink' : 'text-ink'
                            }`}
                          />
                        </span>
                        <span className="flex-1 t-small font-medium text-ink">
                          {signalLabel(signal)}
                        </span>
                        {statusBadge && (
                          <span
                            className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-small font-medium ${statusBadge.cls}`}
                            style={partial && accent ? { background: accent.tint, color: accent.ink } : undefined}
                          >
                            <StatusIcon className="h-3 w-3" strokeWidth={2.25} aria-hidden="true" />
                            {statusBadge.label}
                          </span>
                        )}
                      </summary>
                      <blockquote
                        className={`mt-1.5 rounded-sm border-l-2 px-3 py-2 text-small font-medium leading-relaxed text-charcoal ${
                          atRisk
                            ? 'border-leak bg-leak-soft/40'
                            : verified
                              ? 'border-profit bg-profit-soft/50'
                              : 'border-ink bg-deep'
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

        {openDebts.length > 0 && (
          <section aria-label="Deal exposure" className="border-t border-hairline p-4">
            <div className="flex items-center justify-between gap-2 pb-2">
              <h2 className="t-small font-medium">Active deal debt</h2>
              <span className="text-small font-medium tabular-nums">
                {openDebts.length} open
              </span>
            </div>
            <ul className="flex flex-col gap-1.5">
              {openDebts.map((debt) => (
                <li
                  key={debt.id}
                  className={`flex items-center justify-between gap-2 rounded-sm px-2 py-1.5 text-small font-medium ${
                    debt.detonated ? 'bg-leak-soft/60 text-leak-ink' : 'bg-deep/60 text-charcoal'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-1.5">
                    <AlertTriangle className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span className="truncate font-medium">{debt.label}</span>
                  </span>
                  <span className="shrink-0 tabular-nums">
                    {debt.detonated ? `-${Math.round(debt.acvPenaltyPct * 100)}%` : `P0${debt.detonatesAtTier}`}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      {railSlot}
      {backchannel.length > 0 ? (
        <BackchannelThread messages={backchannel} onlineCount={onlineCount} showOnline={false} />
      ) : (
        backchannelEmpty && (
          <p data-backchannel-empty="" className="rounded-panel bg-paper px-4 py-3 t-small text-slate">
            {backchannelEmpty}
          </p>
        )
      )}

      {carryQuote && (
        <details className="group rounded-panel bg-deep/80 px-4 py-3" aria-label="Carried from last meeting">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-small font-medium text-slate [&::-webkit-details-marker]:hidden">
            <span>Carried in · {carryQuote.speakerRole}</span>
            <span className="text-small font-medium text-slate group-open:hidden">Show</span>
            <span className="hidden text-small font-medium text-slate group-open:inline">Hide</span>
          </summary>
          <p className="mt-2 t-small italic text-charcoal">“{carryQuote.content}”</p>
        </details>
      )}
    </aside>
  );
}
