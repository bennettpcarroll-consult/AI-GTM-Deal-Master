'use client';

import { useState } from 'react';
import { Check } from 'lucide-react';
import { BuyerQuote, Eyebrow, StakeholderBadge, SurfaceCard } from '@/components/ui';
import { RolePortrait } from '@/components/reveal/role-portrait';
import type { ArchetypeAssignment } from '@/lib/role-archetypes';
import { publicAsset } from '@/lib/logos';

export interface TensionMember {
  role: string;
  short: string;
  firstName: string;
  assignment: ArchetypeAssignment;
}

export interface TensionProps {
  dealLabel: string;
  matchup: string;
  yearOne: string;
  threeYear: string;
  stages: string[];
  members: {
    fraud: TensionMember;
    risk: TensionMember;
    mrm: TensionMember;
  };
}

type StepKey = 'uncover' | 'retest' | 'defend';
type TileState = 'open' | 'proven' | 'new' | 'at_risk';

interface StepSpec {
  id: StepKey;
  tab: string;
  stageLabel: string;
  stageTone: 'neutral' | 'caution' | 'profit';
  provenSummary: string;
  vetoStatus: { label: string; tone: 'leak' | 'caution' | 'profit' };
  speakerKey: 'fraud' | 'risk' | 'mrm';
  speakerPosture: 'open' | 'guarded' | 'leaning_in';
  quote: string;
  pinNote: string;
  tiles: Record<string, { state: TileState; owner?: string }>;
}

const MATRIX_COLS: { stageIdx: number; rows: { id: string; label: string }[] }[] = [
  {
    stageIdx: 0,
    rows: [
      { id: 'identify_pain', label: 'Identify pain' },
      { id: 'metrics', label: 'Metrics' }
    ]
  },
  {
    stageIdx: 1,
    rows: [
      { id: 'decision_criteria', label: 'Decision criteria' },
      { id: 'champion', label: 'Champion' }
    ]
  },
  {
    stageIdx: 2,
    rows: [
      { id: 'economic_buyer', label: 'Economic buyer' },
      { id: 'competition', label: 'Competition' }
    ]
  },
  {
    stageIdx: 3,
    rows: [
      { id: 'decision_process', label: 'Decision process' },
      { id: 'paper_process', label: 'Paper process' }
    ]
  }
];

export function DealTension({ dealLabel, matchup, yearOne, threeYear, stages, members }: TensionProps) {
  const [step, setStep] = useState<StepKey>('uncover');

  const steps: Record<StepKey, StepSpec> = {
    uncover: {
      id: 'uncover',
      tab: '1. Uncover',
      stageLabel: 'Business case',
      stageTone: 'neutral',
      provenSummary: '5 of 8 proven',
      vetoStatus: { label: `Veto · ${members.mrm.short}`, tone: 'leak' },
      speakerKey: 'fraud',
      speakerPosture: 'leaning_in',
      quote: 'Our offshore BPO clears 42,000 Level-1 fraud alerts a month at A$6.80 a ticket. Cut false escalations in half and Year 1 pays for itself.',
      pinNote: 'Buyer words unlock Metrics in Discovery.',
      tiles: {
        identify_pain: { state: 'proven', owner: members.fraud.firstName },
        metrics: { state: 'new', owner: members.fraud.firstName },
        decision_criteria: { state: 'proven', owner: members.mrm.firstName },
        champion: { state: 'proven', owner: members.fraud.firstName },
        economic_buyer: { state: 'open' },
        competition: { state: 'proven', owner: members.fraud.firstName },
        decision_process: { state: 'proven', owner: members.risk.firstName },
        paper_process: { state: 'open' }
      }
    },
    retest: {
      id: 'retest',
      tab: '2. Re-test (Finance Veto)',
      stageLabel: 'Procurement · Re-test',
      stageTone: 'caution',
      provenSummary: '4 of 8 · 1 Re-test',
      vetoStatus: { label: `Veto active · ${members.risk.short}`, tone: 'leak' },
      speakerKey: 'risk',
      speakerPosture: 'guarded',
      quote: 'If your agent clears an alert that turns out to be fraud, who refunds the customer—you or us? Until MRM signs replayability, procurement is frozen.',
      pinNote: 'Finance & Risk pull Decision process back into Re-test.',
      tiles: {
        identify_pain: { state: 'proven', owner: members.fraud.firstName },
        metrics: { state: 'proven', owner: members.fraud.firstName },
        decision_criteria: { state: 'proven', owner: members.mrm.firstName },
        champion: { state: 'proven', owner: members.fraud.firstName },
        economic_buyer: { state: 'open' },
        competition: { state: 'proven', owner: members.fraud.firstName },
        decision_process: { state: 'at_risk', owner: members.risk.firstName },
        paper_process: { state: 'open' }
      }
    },
    defend: {
      id: 'defend',
      tab: '3. Defend & Advance',
      stageLabel: 'Procurement · Approved',
      stageTone: 'profit',
      provenSummary: '7 of 8 proven',
      vetoStatus: { label: 'Gate cleared', tone: 'profit' },
      speakerKey: 'mrm',
      speakerPosture: 'leaning_in',
      quote: 'Every disposition replays deterministically for APRA CPS 230 review, and liability stays bounded under the BPO SLA. Send the redlines to legal.',
      pinNote: 'Pinned proof clears Decision process and opens Paper process.',
      tiles: {
        identify_pain: { state: 'proven', owner: members.fraud.firstName },
        metrics: { state: 'proven', owner: members.fraud.firstName },
        decision_criteria: { state: 'proven', owner: members.mrm.firstName },
        champion: { state: 'proven', owner: members.fraud.firstName },
        economic_buyer: { state: 'proven', owner: members.risk.firstName },
        competition: { state: 'proven', owner: members.fraud.firstName },
        decision_process: { state: 'new', owner: members.mrm.firstName },
        paper_process: { state: 'new', owner: members.mrm.firstName }
      }
    }
  };

  const current = steps[step];
  const activeMember = members[current.speakerKey];
  const speakerRing =
    current.speakerPosture === 'guarded'
      ? 'ring-2 ring-leak'
      : current.speakerPosture === 'leaning_in'
        ? 'ring-2 ring-profit'
        : 'ring-1 ring-rule-strong';

  const stageDot =
    current.stageTone === 'profit'
      ? 'bg-profit'
      : current.stageTone === 'caution'
        ? 'bg-caution'
        : 'bg-slate';

  const vetoBadgeClass =
    current.vetoStatus.tone === 'profit'
      ? 'border-profit bg-profit-soft text-profit-ink'
      : 'border-leak bg-leak-soft text-leak-ink';

  return (
    <section id="pressure" className="scroll-mt-16 border-t border-hairline bg-paper">
      <div className="mx-auto flex w-full max-w-architect flex-col gap-6 px-4 py-12 lg:gap-8 lg:px-8 lg:py-20">
        {/* Section Header + Segmented 3-Step Switcher */}
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex min-w-0 flex-col gap-2">
            <Eyebrow>Deal under pressure</Eyebrow>
            <h2 className="t-title text-ink">Proven signals can break. Defend them with buyer words.</h2>
          </div>

          <div className="segmented inline-flex w-full shrink-0 overflow-x-auto lg:w-auto lg:overflow-visible" role="tablist" aria-label="Deal pressure sequence">
            {(['uncover', 'retest', 'defend'] as const).map((key) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={step === key}
                onClick={() => setStep(key)}
                className="segmented-item min-h-tap shrink-0 whitespace-nowrap"
              >
                {steps[key].tab}
              </button>
            ))}
          </div>
        </div>

        {/* Unified Living Canvas */}
        <SurfaceCard variant="elevated" pad={false} className="overflow-hidden">
          {/* Executive Telemetry Strip */}
          <div className="grid grid-cols-2 gap-4 border-b border-hairline bg-coolPaper px-5 py-4 tabular-nums sm:grid-cols-4 lg:px-6">
            <div className="flex min-w-0 flex-col gap-0.5">
              <span className="t-eyebrow text-slate">{matchup}</span>
              <span className="truncate t-body font-medium text-ink">{dealLabel}</span>
            </div>
            <div className="flex min-w-0 flex-col gap-0.5 sm:border-l sm:border-hairline sm:pl-4">
              <span className="t-eyebrow text-slate">3-Year TCV · Year 1</span>
              <span className="t-body font-medium text-ink">
                {threeYear} <span className="t-meta text-slate">({yearOne})</span>
              </span>
            </div>
            <div className="flex min-w-0 flex-col gap-0.5 sm:border-l sm:border-hairline sm:pl-4">
              <span className="t-eyebrow text-slate">Stage</span>
              <span className="inline-flex items-center gap-2 t-body font-medium text-ink">
                <span className={`h-2 w-2 shrink-0 rounded-full ${stageDot}`} aria-hidden="true" />
                {current.stageLabel}
              </span>
            </div>
            <div className="flex min-w-0 flex-col items-start justify-center gap-1 sm:border-l sm:border-hairline sm:pl-4">
              <span className="t-eyebrow text-slate">{current.provenSummary}</span>
              <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 t-eyebrow ${vetoBadgeClass}`}>
                {current.vetoStatus.tone === 'profit' ? (
                  <Check className="h-3 w-3" strokeWidth={2.5} aria-hidden="true" />
                ) : (
                  <span className="h-2 w-2 rounded-full bg-leak" aria-hidden="true" />
                )}
                {current.vetoStatus.label}
              </span>
            </div>
          </div>

          {/* Buyer Verbatim Moment */}
          <div className="flex flex-col gap-4 border-b border-hairline bg-paper px-5 py-5 lg:px-6 lg:py-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <RolePortrait assignment={activeMember.assignment} size="lg" posture={current.speakerPosture} ringClass={speakerRing} />
                <StakeholderBadge variant="seat-active" name={activeMember.firstName} role={activeMember.role} />
              </div>
              <span className="flex items-center gap-3">
                <span className="rounded-full border border-hairline bg-coolPaper px-3 py-1 t-meta text-charcoal">
                  {current.pinNote}
                </span>
                {/* The Deal Desk's verdict, stamped as the deal moves (2026-12-21, Concept B): slipped under the veto, approved once defended. */}
                {step !== 'uncover' &&
                  (current.vetoStatus.tone === 'profit' ? (
                    <span key={step} aria-hidden="true" className="desk-stamp animate-rise text-profit-ink">
                      Approved
                    </span>
                  ) : (
                    // The inked Slipped stamp (2026-12-21); Approved stays in type until its stamp lands.
                    <img
                      key={step}
                      src={publicAsset('/art/stamps/stamp-slipped-280.webp')}
                      srcSet={`${publicAsset('/art/stamps/stamp-slipped-280.webp')} 1x, ${publicAsset('/art/stamps/stamp-slipped-560.webp')} 2x`}
                      alt=""
                      aria-hidden="true"
                      className="desk-stamp-art animate-rise"
                    />
                  ))}
              </span>
            </div>
            <div key={current.id} className="max-w-stage animate-rise">
              <BuyerQuote embedded>{current.quote}</BuyerQuote>
            </div>
          </div>

          {/* 4-Stage MEDDPICC Exit-Gate Matrix */}
          <div className="grid grid-cols-1 gap-3 bg-coolPaper/60 p-5 sm:grid-cols-2 lg:grid-cols-4 lg:p-6">
            {MATRIX_COLS.map((col) => {
              const stageName = stages[col.stageIdx] ?? `Stage ${col.stageIdx + 1}`;
              const colStates = col.rows.map((r) => current.tiles[r.id]?.state ?? 'open');
              const hasRetest = colStates.includes('at_risk');
              const provenCount = colStates.filter((s) => s === 'proven' || s === 'new').length;
              const cleared = provenCount === col.rows.length;

              return (
                <div key={stageName} className="flex min-w-0 flex-col gap-2">
                  <div className="flex items-center justify-between gap-2 px-1">
                    <span className="t-small font-medium tabular-nums text-charcoal">
                      0{col.stageIdx + 1} {stageName}
                    </span>
                    {hasRetest ? (
                      <span className="rounded-full bg-caution-soft px-2 py-0.5 t-eyebrow text-caution-ink">Re-test</span>
                    ) : cleared ? (
                      <Check className="h-3.5 w-3.5 text-profit-ink" strokeWidth={2.5} aria-hidden="true" />
                    ) : (
                      <span className="t-small font-medium tabular-nums text-slate">
                        {provenCount}/{col.rows.length}
                      </span>
                    )}
                  </div>

                  <ul className="flex flex-col gap-2">
                    {col.rows.map((row) => {
                      const tile = current.tiles[row.id] ?? { state: 'open' as TileState };
                      const isRetest = tile.state === 'at_risk';
                      const isNew = tile.state === 'new';
                      const isProven = tile.state === 'proven' || isNew;
                      const cardStyle = isRetest
                        ? 'border-caution/60 bg-caution-soft/60'
                        : isNew
                          ? 'border-profit bg-profit-soft/50'
                          : isProven
                            ? 'border-profit/40 bg-profit-soft/30'
                            : 'border-hairline bg-paper';

                      return (
                        <li
                          key={row.id}
                          className={`flex flex-col gap-0.5 rounded-tile border px-3 py-2 transition-colors duration-morph ease-settle ${cardStyle}`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`flex min-w-0 items-center gap-1.5 t-small font-medium ${
                                isRetest ? 'text-caution-ink' : 'text-ink'
                              }`}
                            >
                              {isProven && <Check className="h-3.5 w-3.5 shrink-0 text-profit-ink" strokeWidth={2.75} aria-hidden="true" />}
                              {isRetest && <span className="h-2 w-2 shrink-0 rounded-full bg-caution" aria-hidden="true" />}
                              <span className="truncate">{row.label}</span>
                            </span>
                            {isRetest && <span className="rounded-full bg-caution-soft px-2 py-0.5 t-eyebrow text-caution-ink">Re-test</span>}
                            {isNew && <span className="rounded-full bg-profit-soft px-2 py-0.5 t-eyebrow text-profit-ink">New</span>}
                          </div>
                          <span className="truncate t-meta text-slate">
                            {tile.owner ?? 'Open'}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </div>
        </SurfaceCard>
      </div>
    </section>
  );
}
