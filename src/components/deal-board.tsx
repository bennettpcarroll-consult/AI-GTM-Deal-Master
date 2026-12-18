'use client';

import Link from 'next/link';
import { useState } from 'react';
import { AlertTriangle, ArrowRight, Check, X } from 'lucide-react';
import { loadCurriculum } from '@/lib/curriculum/load';
import { boardChrome, fillBoard, unseenBoardCounts, type BoardRow } from '@/lib/deal-board';
import type { SignalId } from '@/lib/curriculum/schema';

/**
 * The 4-Stage Exit-Gate Deal Board (upgraded 2026-12-18):
 * Aligns the 8 MEDDPICC signals directly to the 4 pre-close buying stages (Discovery, Validation,
 * Business case, Procurement) so every discovery sits in its exact lifecycle gate. Clicking any
 * tile opens the inline Pillar Dossier beneath the grid with verbatim buyer quote and next-step link.
 */
export function DealBoard({
  rows,
  words,
  nameFor,
  highlight = [],
  risk = [],
  seenSignals,
  activeMeetingHref,
  activeMeetingNumber,
  onInspectSignal
}: {
  rows: BoardRow[];
  words: {
    label: string;
    open: string;
    heard: string;
    at_risk?: string;
    new_tag?: string;
    unlocked_in?: string;
    resolve_in?: string;
  };
  nameFor: (speakerRole: string) => string;
  /** This meeting's targets. The dashed highlight, and nothing else. */
  highlight?: SignalId[];
  /** Slipped or at risk. Highlighted when unproven or reopened. */
  risk?: SignalId[];
  /** Previously seen signal signatures from Trajectory.seenSignals for New badge visibility. */
  seenSignals?: Partial<Record<SignalId, string>>;
  /** Optional link to the active meeting for unresolved or at-risk pillars. */
  activeMeetingHref?: string;
  /** Optional deal meeting number (1–12) for the inline dossier CTA. */
  activeMeetingNumber?: number | null;
  /** Callback when a learner inspects a tile (clears New badge). */
  onInspectSignal?: (signal: SignalId) => void;
}) {
  const [selected, setSelected] = useState<SignalId | null>(null);
  const forecastMeta = loadCurriculum().room.forecast;
  const rowById = new Map(rows.map((row) => [row.signal, row]));
  const { newSignals } = unseenBoardCounts(rows, seenSignals);
  const newSet = new Set(newSignals);

  const atRiskLabel = words.at_risk ?? 'Re-test';
  const newLabel = words.new_tag ?? 'New';
  const unlockedTemplate = words.unlocked_in ?? 'Unlocked in meeting {n}';
  const resolveTemplate = words.resolve_in ?? 'Resolve in meeting {n}';

  const selectedRow = selected ? (rowById.get(selected) ?? null) : null;
  const selectedStageIdx = selected
    ? forecastMeta.gates.findIndex((gate) => gate.includes(selected))
    : -1;
  const selectedStageName = selectedStageIdx >= 0 ? forecastMeta.stages[selectedStageIdx] : null;

  const handleSelect = (signal: SignalId) => {
    setSelected((current) => (current === signal ? null : signal));
    onInspectSignal?.(signal);
  };

  return (
    <div data-deal-board="" aria-label={words.label} className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {forecastMeta.gates.map((gate, colIdx) => {
          const stageName = forecastMeta.stages[colIdx] ?? `Stage ${colIdx + 1}`;
          const colRows = gate.map((signal) => rowById.get(signal)).filter((row): row is BoardRow => Boolean(row));
          const colProven = colRows.filter((row) => row.state === 'proven').length;
          const colHasRetest = colRows.some((row) => row.state === 'at_risk');
          const colCleared = colRows.length > 0 && colProven === colRows.length;

          return (
            <section
              key={stageName}
              data-stage-column={colIdx + 1}
              aria-label={stageName}
              className="flex min-w-0 flex-col gap-2"
            >
              <header className="flex items-center justify-between gap-2 px-1">
                <span className="truncate t-small font-medium tabular-nums text-charcoal">
                  {String(colIdx + 1).padStart(2, '0')} {stageName}
                </span>
                {colHasRetest ? (
                  <span className="shrink-0 whitespace-nowrap rounded-full bg-caution-soft px-2 py-0.5 text-small font-medium text-caution-ink">
                    {atRiskLabel}
                  </span>
                ) : colCleared ? (
                  <span className="inline-flex shrink-0 items-center gap-1 text-small font-medium text-profit-ink">
                    <Check className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
                    <span className="sr-only">Cleared</span>
                  </span>
                ) : (
                  <span className="shrink-0 t-small font-medium tabular-nums text-slate">
                    {colProven}/{colRows.length}
                  </span>
                )}
              </header>

              <ol className="flex flex-col gap-2">
                {colRows.map((row) => {
                  const focus = highlight.includes(row.signal);
                  const isAtRisk = row.state === 'at_risk';
                  const isNew = newSet.has(row.signal);
                  const isOpen = selected === row.signal;
                  const chrome = boardChrome(row.state, focus, risk.includes(row.signal));

                  const edge = isAtRisk
                    ? 'border-caution/60'
                    : `${chrome.dashed ? 'border-dashed' : ''} ${
                        chrome.danger
                          ? 'border-leak'
                          : row.state === 'proven'
                            ? isNew
                              ? 'border-profit'
                              : 'border-profit/40'
                            : chrome.dashed
                              ? 'border-ink'
                              : 'border-hairline'
                      }`;
                  const tone = isAtRisk
                    ? 'bg-caution-soft/50'
                    : chrome.danger
                      ? 'bg-leak-soft/40'
                      : row.state === 'proven'
                        ? 'bg-profit-soft/30'
                        : 'bg-paper';

                  return (
                    <li
                      key={row.signal}
                      data-signal={row.signal}
                      data-state={row.state}
                      {...(chrome.dashed ? { 'data-highlight': '' } : {})}
                      {...(chrome.danger ? { 'data-risk': '' } : {})}
                      {...(row.moved ? { 'data-moved': '' } : {})}
                      {...(isNew ? { 'data-new': '' } : {})}
                      className={row.moved ? 'animate-rise' : undefined}
                    >
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => handleSelect(row.signal)}
                        title={row.quote ? `“${row.quote}”` : undefined}
                        className={`flex min-h-tap w-full min-w-0 flex-col gap-0.5 rounded-tile border px-3 py-2 text-left transition duration-quick ease-settle hover:border-forest ${edge} ${tone} ${
                          isOpen ? 'ring-1 ring-forest' : ''
                        }`}
                      >
                        <span className="flex w-full items-center justify-between gap-2">
                          <span
                            className={`flex min-w-0 items-center gap-1.5 t-small font-medium ${
                              isAtRisk ? 'text-caution-ink' : chrome.danger ? 'text-leak-ink' : 'text-ink'
                            }`}
                          >
                            {row.state === 'proven' && (
                              <Check className="h-3.5 w-3.5 shrink-0 text-profit-ink" strokeWidth={3} aria-hidden="true" />
                            )}
                            {isAtRisk && (
                              <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-caution" strokeWidth={2.25} aria-hidden="true" />
                            )}
                            <span className="min-w-0 break-words">{row.label}</span>
                          </span>
                          {isAtRisk ? (
                            <span className="shrink-0 whitespace-nowrap rounded-full bg-caution-soft px-2 py-0.5 text-small font-medium text-caution-ink">
                              {atRiskLabel}
                            </span>
                          ) : isNew ? (
                            <span className="shrink-0 whitespace-nowrap rounded-full bg-profit-soft px-2 py-0.5 text-small font-medium text-profit-ink">
                              {newLabel}
                            </span>
                          ) : null}
                        </span>
                        <span data-allow-truncate="" className="truncate t-small text-slate">
                          {(row.state === 'proven' || isAtRisk) && row.by
                            ? nameFor(row.by)
                            : row.state === 'heard'
                              ? words.heard
                              : words.open}
                        </span>
                        {row.quote && <span className="sr-only">“{row.quote}”</span>}
                      </button>
                    </li>
                  );
                })}
              </ol>
            </section>
          );
        })}
      </div>

      {selectedRow && (
        <div
          data-pillar-dossier={selectedRow.signal}
          className="animate-rise flex flex-col gap-3 rounded-panel border border-hairline bg-coolPaper p-4"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="t-body font-medium text-ink">{selectedRow.label}</span>
              {selectedStageName && (
                <span className="rounded-full border border-hairline bg-paper px-2 py-0.5 text-small font-medium text-slate">
                  {selectedStageName}
                </span>
              )}
              {selectedRow.state === 'proven' && selectedRow.meetingNumber ? (
                <span className="rounded-full bg-profit-soft px-2 py-0.5 text-small font-medium text-profit-ink">
                  {fillBoard(unlockedTemplate, { n: selectedRow.meetingNumber })}
                </span>
              ) : selectedRow.state === 'at_risk' ? (
                <span className="rounded-full bg-caution-soft px-2 py-0.5 text-small font-medium text-caution-ink">
                  {atRiskLabel}
                </span>
              ) : (
                <span className="rounded-full bg-deep px-2 py-0.5 text-small font-medium text-slate">
                  {selectedRow.state === 'heard' ? words.heard : words.open}
                </span>
              )}
            </div>
            <button
              type="button"
              aria-label="Close pillar dossier"
              onClick={() => setSelected(null)}
              className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-slate transition hover:bg-deep hover:text-ink"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {selectedRow.quote ? (
            <div className="flex flex-col gap-1">
              <blockquote className="t-spoken text-ink">“{selectedRow.quote}”</blockquote>
              {selectedRow.by && (
                <p className="t-small font-medium text-slate">— {nameFor(selectedRow.by)}</p>
              )}
            </div>
          ) : (
            <p className="t-small text-slate">
              No verbatim buyer proof recorded yet. Earn the buyer&apos;s own words in the room to clear this gate.
            </p>
          )}

          {selectedRow.state === 'at_risk' && selectedRow.retestReason && (
            <p className="flex items-center gap-2 rounded-tile border border-caution/40 bg-caution-soft/50 px-3 py-2 t-small font-medium text-caution-ink">
              <AlertTriangle className="h-4 w-4 shrink-0 text-caution" aria-hidden="true" />
              <span>{selectedRow.retestReason}</span>
            </p>
          )}

          {selectedRow.state !== 'proven' && activeMeetingHref && (
            <Link
              href={activeMeetingHref}
              className="inline-flex min-h-tap items-center gap-1.5 self-start t-small font-medium text-forest-ink hover:underline"
            >
              <span>
                {activeMeetingNumber ? fillBoard(resolveTemplate, { n: activeMeetingNumber }) : 'Open next meeting'}
              </span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
