'use client';

import { ChevronDown } from 'lucide-react';
import { ProofMeter } from '@/components/ui';

/**
 * Deal telemetry header: renders the 6-cell Enterprise Deal Center ribbon on `/path` (when `onBrief` is passed),
 * and the compact single-line hairline on the huddle, debrief and deal review.
 */
export function DealHairline({
  account,
  figure,
  stage,
  proven,
  total,
  slipped = false,
  closedWon = false,
  onLedger,
  ledgerOpen = false,
  briefLabel,
  onBrief,
  briefOpen = false,
  meter,
  centerTitle,
  calendar,
  standing,
  late = false,
  kpiLabels,
  threeYear,
  threeYearSub,
  vetoSummary,
  vetoCold = false,
  accent,
  newCount = 0,
  retestCount = 0
}: {
  account: string;
  figure: string;
  stage: string;
  proven: number;
  total: number;
  slipped?: boolean;
  closedWon?: boolean;
  /** Opens the MEDDPICC ledger. The same control on every deal screen. */
  onLedger?: () => void;
  ledgerOpen?: boolean;
  /** Opens the Account brief drawer beneath the telemetry strip on the Deal Center. */
  briefLabel?: string;
  onBrief?: () => void;
  briefOpen?: boolean;
  /** The spine's segments, from the board: a fresh proof pops, an at-risk target is leak red. */
  meter?: { key: string; proven: boolean; fresh?: boolean; risk?: boolean }[];
  /** Telemetry header & cells (only on `/path`). */
  centerTitle?: string;
  /** The deal calendar's one line, under the title. */
  calendar?: string;
  /** Where the deal stands, in a line of prose; `thin` when the next meeting decides. */
  standing?: { line: string; thin: boolean } | null;
  /** The signature lands after the quarter closes: an amber dot. */
  late?: boolean;
  kpiLabels?: {
    segment: string;
    yearOne: string;
    stage: string;
    progress: string;
    threeYear: string;
    veto: string;
  };
  threeYear?: string;
  threeYearSub?: string | null;
  vetoSummary?: string;
  vetoCold?: boolean;
  accent?: string;
  /** Unseen newly unlocked MEDDPICC pillars. */
  newCount?: number;
  /** Active at-risk MEDDPICC pillars needing re-test. */
  retestCount?: number;
}) {
  // The stage is a neutral cell on every stage: danger red is only for a veto. A slip is an amber dot, Closed won green.
  const stageDot = slipped ? 'bg-caution' : closedWon ? 'bg-profit' : null;
  const stageCell = (
    <>
      {stageDot && <span aria-hidden="true" className={`h-2 w-2 shrink-0 rounded-full ${stageDot}`} />}
      <span>{stage}</span>
    </>
  );
  const dots = Array.from({ length: total }, (_, index) => index < proven);
  const progressAria =
    retestCount > 0
      ? `${proven} of ${total}, ${retestCount} re-test`
      : newCount > 0
        ? `${proven} of ${total}, ${newCount} new`
        : `${proven} of ${total}`;

  if (onBrief && kpiLabels) {
    return (
      <div data-deal-bar="" data-deal-spine="" className="vt-spine flex flex-col gap-5">
        {/* Page title & calendar line left, Account brief drawer button right */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex min-w-0 flex-col gap-1">
            <h1 className="t-title text-ink">{centerTitle}</h1>
            {calendar && (
              <p data-deal-calendar="" className="flex items-center gap-2 t-small font-medium tabular-nums text-slate">
                {late && <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-caution" />}
                <span>{calendar}</span>
              </p>
            )}
            {standing && (
              <p data-deal-standing="" className={`t-small font-medium ${standing.thin ? 'text-caution-ink' : 'text-charcoal'}`}>
                {standing.line}
              </p>
            )}
          </div>
          <button
            type="button"
            data-spine-pill="brief"
            onClick={onBrief}
            aria-expanded={briefOpen}
            className={`inline-flex min-h-tap shrink-0 items-center gap-2 whitespace-nowrap rounded-panel border border-hairline px-4 t-small font-medium text-ink shadow-sm transition duration-quick ease-settle hover:bg-deep focus-visible:outline-rule-strong ${
              briefOpen ? 'bg-deep' : 'bg-paper'
            }`}
          >
            <span>{briefLabel}</span>
            <ChevronDown className={`h-4 w-4 shrink-0 text-slate transition duration-quick ease-settle ${briefOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
          </button>
        </div>

        {/* 6-cell Enterprise Telemetry Strip: all cells driven by real deal state, numerals tabular */}
        <div
          data-deal-telemetry=""
          className="deal-center-kpi rounded-card border border-hairline bg-paper px-5 py-4 tabular-nums shadow-sm lg:px-6"
        >
          <div data-telemetry-cell="account" className="flex min-w-0 flex-col gap-1">
            <span className="t-small font-medium text-slate">{kpiLabels.segment}</span>
            <span className="break-words t-body font-medium text-ink">{account}</span>
          </div>

          <div data-telemetry-cell="figure" data-deal-money="" className="flex min-w-0 flex-col gap-1 lg:border-l lg:border-hairline lg:pl-5">
            <span className="t-small font-medium text-slate">{kpiLabels.yearOne}</span>
            <span className="whitespace-nowrap t-body font-medium text-ink">{figure}</span>
          </div>

          <div className="flex min-w-0 flex-col gap-1 lg:border-l lg:border-hairline lg:pl-5">
            <span className="t-small font-medium text-slate">{kpiLabels.stage}</span>
            <span
              data-telemetry-cell="stage"
              data-stage-pill=""
              {...(slipped ? { 'data-slipped': '' } : {})}
              className="inline-flex items-center gap-2 whitespace-nowrap t-body font-medium text-ink"
            >
              {stageCell}
            </span>
          </div>

          <div data-telemetry-cell="progress" className="flex min-w-0 flex-col gap-1 lg:border-l lg:border-hairline lg:pl-5">
            <button
              type="button"
              data-spine-pill="ledger"
              onClick={onLedger}
              aria-expanded={ledgerOpen}
              aria-label={progressAria}
              className={`-m-1.5 flex min-h-tap flex-col justify-center gap-1 rounded-panel p-1.5 text-left transition duration-quick ease-settle hover:bg-deep focus-visible:outline-rule-strong ${
                ledgerOpen ? 'bg-deep' : ''
              }`}
            >
              <span className="flex items-center justify-between gap-1 t-small font-medium text-slate">
                <span className="whitespace-nowrap">{kpiLabels.progress}</span>
                <ChevronDown className={`h-3.5 w-3.5 shrink-0 text-slate transition duration-quick ease-settle ${ledgerOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
              </span>
              <span className="flex flex-wrap items-center gap-1.5">
                <ProofMeter
                  bar
                  accent={accent}
                  className="t-small font-medium tabular-nums"
                  label={`${proven} of ${total}`}
                  dots={meter ?? dots.map((on, index) => ({ key: String(index), proven: on }))}
                />
                {retestCount > 0 ? (
                  <span data-progress-badge="retest" className="shrink-0 whitespace-nowrap rounded-full bg-caution-soft px-2 py-0.5 text-small font-medium text-caution-ink">
                    {retestCount} re-test
                  </span>
                ) : newCount > 0 ? (
                  <span data-progress-badge="new" className="shrink-0 whitespace-nowrap rounded-full bg-profit-soft px-2 py-0.5 text-small font-medium text-profit-ink">
                    +{newCount} new
                  </span>
                ) : null}
              </span>
            </button>
          </div>

          <div data-telemetry-cell="three-year" className="flex min-w-0 flex-col gap-1 lg:border-l lg:border-hairline lg:pl-5">
            <span className="t-small font-medium text-slate">{kpiLabels.threeYear}</span>
            <span className="whitespace-nowrap t-body font-medium text-ink">{threeYear}</span>
            {threeYearSub && <span className="truncate t-small text-slate">{threeYearSub}</span>}
          </div>

          <div data-telemetry-cell="veto" className="flex min-w-0 flex-col gap-1 lg:border-l lg:border-hairline lg:pl-5">
            <span className="t-small font-medium text-slate">{kpiLabels.veto}</span>
            <span className="inline-flex min-w-0 items-center gap-1.5 t-body font-medium text-ink">
              {vetoCold && <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-leak" />}
              <span className="truncate">{vetoSummary}</span>
            </span>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div data-deal-bar="" className="flex min-w-0 items-center justify-between gap-3 border-b border-hairline pb-3 lg:col-span-12">
      <p className="hidden min-w-0 t-small font-medium text-slate lg:block">
        <span className="truncate">{account}</span>
        <span data-deal-money="" className="whitespace-nowrap tabular-nums"> · {figure}</span>
        <span data-stage-pill="" {...(slipped ? { 'data-slipped': '' } : {})} className="ml-1.5 inline-flex items-center gap-2 whitespace-nowrap">
          <span aria-hidden="true">·</span>
          {stageCell}
        </span>
      </p>
      <button
        type="button"
        onClick={onLedger}
        className="inline-flex min-h-tap max-w-full shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-2 t-meta font-medium tabular-nums text-ink hover:bg-deep lg:hidden"
        aria-expanded={ledgerOpen}
        aria-label={`${proven} of ${total}`}
      >
        <span className="whitespace-nowrap">{figure} · {stage} · {proven}/{total}</span>
        <ChevronDown className="h-4 w-4 shrink-0 text-slate" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={onLedger}
        className="hidden min-h-tap shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-2 t-meta font-medium tabular-nums text-ink hover:bg-deep lg:inline-flex"
        aria-expanded={ledgerOpen}
        aria-label={`${proven} of ${total}`}
      >
        <span className="flex items-center gap-1" aria-hidden="true">
          {dots.map((on, index) => (
            <span key={index} className={`h-2 w-2 rounded-full ${on ? 'bg-profit' : 'border border-rule-strong bg-paper'}`} />
          ))}
        </span>
        <span>
          {proven} of {total}
        </span>
        <ChevronDown className="h-4 w-4 text-slate" aria-hidden="true" />
      </button>
    </div>
  );
}
