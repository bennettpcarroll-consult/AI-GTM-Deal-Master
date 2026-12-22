'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowRight, Check, X } from 'lucide-react';
import { loadCurriculum } from '@/lib/curriculum/load';
import { boardChrome, fillBoard, unseenBoardCounts, type BoardRow } from '@/lib/deal-board';
import type { SignalId } from '@/lib/curriculum/schema';

const PILL = 'shrink-0 whitespace-nowrap rounded-full px-2 py-0.5 text-small font-medium';

/**
 * The 4-Stage Exit-Gate Deal Board (upgraded 2026-12-18):
 * Aligns the 8 MEDDPICC signals directly to the 4 pre-close buying stages (Discovery, Validation,
 * Business case, Procurement). Clicking any tile opens the inline Pillar Dossier beneath the grid.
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
    claimed: string;
    corroborated: string;
    committed: string;
    level_in: string;
    resolve_in?: string;
    /** "Meeting {n} target": why a dashed cell is dashed (onboarding, 2026-12-19). */
    target?: string;
  };
  nameFor: (speakerRole: string) => string;
  highlight?: SignalId[];
  risk?: SignalId[];
  seenSignals?: Partial<Record<SignalId, string>>;
  activeMeetingHref?: string;
  activeMeetingNumber?: number | null;
  onInspectSignal?: (signal: SignalId) => void;
}) {
  const [selected, setSelected] = useState<SignalId | null>(null);
  const { gates, stages } = loadCurriculum().room.forecast;
  const rowById = new Map(rows.map((row) => [row.signal, row]));
  const newSet = new Set(unseenBoardCounts(rows, seenSignals).newSignals);

  const atRiskLabel = words.at_risk ?? 'Re-test';
  const newLabel = words.new_tag ?? 'New';
  const selectedRow = selected ? (rowById.get(selected) ?? null) : null;
  const selectedStageIdx = selected ? gates.findIndex((gate) => gate.includes(selected)) : -1;
  const selectedStageName = selectedStageIdx >= 0 ? stages[selectedStageIdx] : null;

  const handleSelect = (signal: SignalId) => {
    setSelected((current) => (current === signal ? null : signal));
    onInspectSignal?.(signal);
  };

  return (
    <div data-deal-board="" aria-label={words.label} className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {gates.map((gate, colIdx) => {
          const stageName = stages[colIdx] ?? `Stage ${colIdx + 1}`;
          const colRows = gate.map((signal) => rowById.get(signal)).filter((row): row is BoardRow => Boolean(row));
          const colProven = colRows.filter((row) => row.state === 'proven').length;
          const colHasRetest = colRows.some((row) => row.state === 'at_risk');
          const colCleared = colRows.length > 0 && colProven === colRows.length;

          return (
            <section key={stageName} data-stage-column={colIdx + 1} aria-label={stageName} className="flex min-w-0 flex-col gap-2">
              <header className="flex items-center justify-between gap-2 px-1">
                <span className="truncate t-small font-medium tabular-nums text-charcoal">
                  0{colIdx + 1} {stageName}
                </span>
                {colHasRetest ? (
                  <span className={`${PILL} bg-caution-soft text-caution-ink`}>{atRiskLabel}</span>
                ) : colCleared ? (
                  <span className="inline-flex shrink-0 items-center text-profit-ink">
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
                  const isAtRisk = row.state === 'at_risk';
                  const isNew = newSet.has(row.signal);
                  const isOpen = selected === row.signal;
                  const chrome = boardChrome(row.state, highlight.includes(row.signal), risk.includes(row.signal));
                  const edge = isAtRisk
                    ? 'border-caution/60 bg-caution-soft/50'
                    : chrome.danger
                      ? `${chrome.dashed ? 'border-dashed' : ''} border-leak bg-leak-soft/40`
                      : row.state === 'proven'
                        ? `${isNew ? 'border-profit' : 'border-profit/40'} bg-profit-soft/30`
                        : `${chrome.dashed ? 'border-dashed border-ink' : 'border-hairline'} bg-paper`;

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
                        className={`flex min-h-tap w-full min-w-0 flex-col gap-0.5 rounded-tile border px-3 py-2 text-left transition duration-quick ease-settle hover:border-forest ${edge} ${isOpen ? 'ring-1 ring-forest' : ''}`}
                      >
                        <span className="flex w-full items-center justify-between gap-2">
                          <span className={`flex min-w-0 items-center gap-1.5 t-small font-medium ${isAtRisk ? 'text-caution-ink' : chrome.danger ? 'text-leak-ink' : 'text-ink'}`}>
                            {row.state === 'proven' && <Check className="h-3.5 w-3.5 shrink-0 text-profit-ink" strokeWidth={3} aria-hidden="true" />}
                            {isAtRisk && <span className="h-2 w-2 shrink-0 rounded-full bg-caution" aria-hidden="true" />}
                            <span className="min-w-0 break-words">{row.label}</span>
                          </span>
                          {isAtRisk ? (
                            <span className={`${PILL} bg-caution-soft text-caution-ink`}>{atRiskLabel}</span>
                          ) : isNew ? (
                            <span className={`${PILL} bg-profit-soft text-profit-ink`}>{newLabel}</span>
                          ) : null}
                        </span>
                        {chrome.dashed && !chrome.danger && row.state !== 'proven' && !isAtRisk && activeMeetingNumber && words.target ? (
                          <span data-target-pill="" className={`${PILL} self-start border border-ink/20 bg-paper text-ink`}>
                            {fillBoard(words.target, { n: activeMeetingNumber })}
                          </span>
                        ) : (
                          <span data-allow-truncate="" className="truncate t-small text-slate">
                            {(row.state === 'proven' || isAtRisk) && row.by ? `${nameFor(row.by)}${row.level ? ` · ${words[row.level]}` : ''}` : row.state === 'heard' ? words.heard : words.open}
                          </span>
                        )}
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
        <div data-pillar-dossier={selectedRow.signal} className="animate-rise flex flex-col gap-3 rounded-panel border border-hairline bg-coolPaper p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="t-body font-medium text-ink">{selectedRow.label}</span>
              {selectedStageName && <span className={`${PILL} border border-hairline bg-paper text-slate`}>{selectedStageName}</span>}
              {selectedRow.state === 'proven' && selectedRow.meetingNumber ? (
                <span className={`${PILL} bg-profit-soft text-profit-ink`}>
                  {fillBoard(words.level_in, { level: words[selectedRow.level ?? 'claimed'], n: selectedRow.meetingNumber })}
                </span>
              ) : selectedRow.state === 'at_risk' ? (
                <span className={`${PILL} bg-caution-soft text-caution-ink`}>{atRiskLabel}</span>
              ) : (
                <span className={`${PILL} bg-deep text-slate`}>{selectedRow.state === 'heard' ? words.heard : words.open}</span>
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
              {selectedRow.by && <p className="t-small font-medium text-slate">— {nameFor(selectedRow.by)}</p>}
            </div>
          ) : (
            <p className="t-small text-slate">No verbatim buyer proof recorded yet.</p>
          )}

          {selectedRow.state === 'at_risk' && selectedRow.retestReason && (
            <p className="flex items-center gap-2 rounded-tile border border-caution/40 bg-caution-soft/50 px-3 py-2 t-small font-medium text-caution-ink">
              <span className="h-2 w-2 shrink-0 rounded-full bg-caution" aria-hidden="true" />
              <span>{selectedRow.retestReason}</span>
            </p>
          )}

          {selectedRow.state !== 'proven' && activeMeetingHref && (
            <Link href={activeMeetingHref} className="inline-flex min-h-tap items-center gap-1.5 self-start t-small font-medium text-forest-ink hover:underline">
              <span>{activeMeetingNumber ? fillBoard(words.resolve_in ?? 'Resolve in meeting {n}', { n: activeMeetingNumber }) : 'Open next meeting'}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
