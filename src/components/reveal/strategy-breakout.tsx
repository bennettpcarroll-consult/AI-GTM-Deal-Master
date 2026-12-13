'use client';

import Link from 'next/link';
import { ArrowRight, Check, X } from 'lucide-react';
import { BriefSheet } from '@/components/brief/brief-sheet';
import { FocusScreen, ProgressBar } from '@/components/ui';
import type { AccountPod, DelegationOption } from '@/lib/account-pod';
import type { SignalLedgerStatus } from '@/lib/anti-quiz';
import type { SignalId } from '@/lib/curriculum/schema';
import type { DealDebt, DifficultyMode } from '@/lib/deal-debt';
import type { RoomState } from '@/lib/deal-room';
import type { Trajectory } from '@/lib/store';
import { DealSheet } from './deal-sheet';
import { PodAlignmentCard } from './pod-alignment-card';
import { RolePortrait } from './role-portrait';

/**
 * Stage 3: Internal Strategy Breakout Room (`INTERNAL BREAKOUT · BEFORE DRILL N`).
 * Reuses the exact `FocusScreen layout="stage"` + `room-grid` workspace geometry between
 * Drill 1->2 and Drill 2->3 so learners step cleanly out of the customer call into an
 * internal war room with their 3-person Account Pod and delegate one proof asset that
 * carries into the next drill's `ProofChipBar`.
 */
export function StrategyBreakout({
  trajectory,
  nextDrillNumber,
  progressMax,
  pod,
  alignment,
  debriefSummary,
  options,
  selectedId,
  onSelect,
  onEnterDrill,
  signals,
  bindings,
  turns,
  signalLabel,
  stage,
  carryQuote,
  debts,
  acvProtectedPct,
  dealValueLabel,
  signalStatuses,
  difficulty
}: {
  trajectory: Trajectory;
  nextDrillNumber: number;
  progressMax: number;
  pod: AccountPod;
  alignment: { score: number; label: 'High conviction' | 'Aligned' | 'Under scrutiny' };
  debriefSummary: string;
  options: [DelegationOption, DelegationOption];
  selectedId: string;
  onSelect: (optionId: string) => void;
  onEnterDrill: () => void;
  signals: SignalId[];
  bindings: RoomState['sim']['bindings'];
  turns: RoomState['sim']['turns'];
  signalLabel: (signal: SignalId) => string;
  stage?: string;
  carryQuote?: { content: string; speakerRole: string } | null;
  debts: DealDebt[];
  acvProtectedPct: number;
  dealValueLabel: string;
  signalStatuses: Record<SignalId, SignalLedgerStatus>;
  difficulty: DifficultyMode;
}) {
  const se = pod.members.se;

  return (
    <FocusScreen
      layout="stage"
      top={
        <div className="flow-bar border-b border-hairline">
          <div className="flow-bar-left">
            <Link
              href="/path"
              aria-label="Back to path"
              className="-ml-icon-inset grid h-11 w-11 shrink-0 place-items-center rounded-full text-slate hover:bg-deep lg:hover:bg-paper"
            >
              <X className="h-6 w-6" aria-hidden="true" />
            </Link>
            <span className="hidden shrink-0 rounded-full bg-ink px-3 py-1 t-chip font-medium text-paper sm:inline-flex">
              Internal breakout · Before meeting {nextDrillNumber}
            </span>
            <BriefSheet trajectory={trajectory} />
          </div>
          <div className="flow-bar-center">
            <ProgressBar
              value={0}
              max={progressMax}
              label="Upcoming drill progress"
              caption={`0 of ${progressMax}`}
            />
          </div>
          <div className="flow-bar-right">
            <span className="t-chip font-medium text-scale-ink">Your deal pod</span>
          </div>
        </div>
      }
    >
      <div className="room-grid flex-1 py-6">
        <div className="flex min-w-0 flex-col gap-5">
          {/* Top Roster Row: 3 teal-ringed internal Account Pod cards */}
          <section aria-label="Your deal pod roster" className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {pod.ordered.map((member) => (
              <div
                key={member.id}
                className="flex items-center gap-3 rounded-panel border border-hairline bg-paper p-3 shadow-sm"
              >
                <div className="rounded-tile bg-scale-soft/50 p-0.5">
                  <RolePortrait
                    assignment={member.assignment}
                    size="md"
                    ringClass="ring-1 ring-scale/40"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate t-small font-medium text-ink">{member.displayName}</p>
                  <p className="truncate t-chip text-slate">{member.title}</p>
                  <span className="mt-1 inline-flex rounded-full bg-scale-soft px-2 py-0.5 t-chip font-medium text-scale-ink">
                    {member.statusChip}
                  </span>
                </div>
              </div>
            ))}
          </section>

          {/* Main Center Card: Strategy Room Debrief & Delegation */}
          <section
            aria-label="Strategy room debrief and delegation"
            className="animate-rise flex flex-col gap-5 rounded-card border border-hairline bg-paper p-6 shadow-sm"
          >
            <div className="flex flex-col gap-2">
              <p className="t-label text-scale-ink">Strategy room · Debrief &amp; delegation</p>
              <h1 className="t-title">Prep the room before meeting {nextDrillNumber}</h1>
              <p className="t-lede text-charcoal">{debriefSummary}</p>
            </div>

            <div className="border-t border-hairline pt-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
                <h2 className="t-label">
                  Delegate to {se.shortName} (carries into meeting {nextDrillNumber})
                </h2>
                <span className="t-chip text-slate">Unlocks target proof chip</span>
              </div>

              <div
                className="grid grid-cols-1 gap-3 sm:grid-cols-2"
                role="radiogroup"
                aria-label={`Delegate asset to ${se.shortName}`}
              >
                {options.map((opt) => {
                  const active = opt.id === selectedId;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => onSelect(opt.id)}
                      className={`flex flex-col justify-between gap-3 rounded-panel border p-4 text-left transition-colors duration-pop ${
                        active
                          ? 'border-ink bg-paper shadow-sm ring-1 ring-ink'
                          : 'border-hairline bg-paper hover:border-rule-strong'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="t-item font-medium text-ink">{opt.title}</span>
                        <span
                          className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border ${
                            active
                              ? 'border-ink bg-ink text-paper'
                              : 'border-rule-strong bg-paper text-transparent'
                          }`}
                          aria-hidden="true"
                        >
                          <Check className="h-3 w-3" strokeWidth={2.5} />
                        </span>
                      </div>
                      <p className="t-small leading-snug text-charcoal">{opt.effectSummary}</p>
                      <span className="inline-flex self-start rounded-full bg-scale-soft px-2 py-0.5 t-chip font-medium text-scale-ink">
                        Chip: {opt.unlocksProofChip.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Bottom Action Bar */}
          <div className="flex flex-col gap-3 rounded-panel border border-hairline bg-paper px-6 py-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
            <p className="t-small text-slate">
              Delegated asset carries into meeting {nextDrillNumber}
            </p>
            <button
              type="button"
              onClick={onEnterDrill}
              className="btn-primary sm:w-auto sm:px-8"
            >
              <span>Enter meeting {nextDrillNumber} with Pod</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
              <span className="hidden rounded-xs bg-canvasPaper/15 px-1.5 py-0.5 t-chip text-canvasPaper sm:inline">Enter</span>
            </button>
          </div>
        </div>

        {/* Right Rail: Live Deal Ledger + Pod Alignment */}
        <DealSheet
          signals={signals}
          bindings={bindings}
          turns={turns}
          signalLabel={signalLabel}
          stage={stage}
          carryQuote={carryQuote}
          debts={debts}
          acvProtectedPct={acvProtectedPct}
          dealValueLabel={dealValueLabel}
          signalStatuses={signalStatuses}
          difficulty={difficulty}
          railSlot={<PodAlignmentCard score={alignment.score} label={alignment.label} />}
        />
      </div>
    </FocusScreen>
  );
}
