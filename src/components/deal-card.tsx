'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowRight, Check, ChevronDown, ChevronRight, Repeat } from 'lucide-react';
import { briefFaces } from '@/components/brief/brief-people';
import { ProofMeter, VendorBadge } from '@/components/ui';
import { VetoBadge } from '@/components/veto-badge';
import { phraseFor } from '@/lib/anchor';
import { dealBrief } from '@/lib/brief';
import { forecastFor, provenOutside } from '@/lib/forecast';
import { dealBoard } from '@/lib/deal-board';
import { championGoal, championNote, dealEconomics, formatMoneyK } from '@/lib/deal-economics';
import { dealHeader, meetingGoal } from '@/lib/deal-header';
import { DealBoard } from './deal-board';
import type { Curriculum } from '@/lib/curriculum/load';
import type { SignalId, Tier } from '@/lib/curriculum/schema';
import { setUpRoom } from '@/lib/deal-room';
import { meetingState } from '@/lib/meeting-state';
import { moduleForMeeting, moduleHref } from '@/lib/modules';
import { DEAL_MEETINGS, dealMeeting, type PathNode } from '@/lib/path';
import type { Trajectory } from '@/lib/store';

const fill = (template: string, values: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ''));

/** One hairline on the Deal page, the huddle and the debrief. The room keeps only its progress bar. */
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
  meter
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
  /**
   * The Deal card's spine (Deal Pulse, 2026-12-15): with `onBrief`, two quiet equal pills sit on the right, the
   * account brief and the ledger, and each opens its drawer directly under this line. On a phone they wrap under it.
   */
  briefLabel?: string;
  onBrief?: () => void;
  briefOpen?: boolean;
  /** The spine's dots, from the board: a fresh proof pops, an at-risk target is the leak red. */
  meter?: { key: string; proven: boolean; fresh?: boolean; risk?: boolean }[];
}) {
  // The stage is a neutral cell on every stage (2026-12-15): danger red is only for a veto. A slip is a flag (amber dot),
  // Closed won is proven (green dot). The words stay slate.
  const stageDot = slipped ? 'bg-caution' : closedWon ? 'bg-profit' : null;
  const stageCell = (
    <>
      {stageDot && <span aria-hidden="true" className={`h-2 w-2 shrink-0 rounded-full ${stageDot}`} />}
      <span>{stage}</span>
    </>
  );
  const dots = Array.from({ length: total }, (_, index) => index < proven);
  const pill = (open: boolean) =>
    `inline-flex min-h-tap shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-3 t-small font-medium tabular-nums text-ink hover:bg-deep focus-visible:outline-rule-strong ${open ? 'bg-deep' : ''}`;
  if (onBrief) {
    return (
      <div data-deal-bar="" data-deal-spine="" className="flex min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-hairline pb-3">
        {/* Telemetry: the account, Year 1, the stage and the n of 8 strip are separate cells, numerals tabular. */}
        <div data-deal-telemetry="" className="flex min-w-0 flex-wrap items-center gap-y-1 t-small font-medium tabular-nums text-slate">
          <span data-telemetry-cell="account" className="pr-3">{account}</span>
          <span data-telemetry-cell="figure" data-deal-money="" className="whitespace-nowrap border-l border-hairline px-3">
            {figure}
          </span>
          <span data-telemetry-cell="stage" data-stage-pill="" {...(slipped ? { 'data-slipped': '' } : {})} className="inline-flex items-center gap-2 whitespace-nowrap border-l border-hairline pl-3">
            {stageCell}
          </span>
        </div>
        <div className="-ml-3 flex items-center gap-1 lg:ml-0">
          <button type="button" data-spine-pill="brief" onClick={onBrief} className={pill(briefOpen)} aria-expanded={briefOpen}>
            <span>{briefLabel}</span>
            <ChevronDown className={`h-4 w-4 shrink-0 text-slate transition duration-quick ease-settle ${briefOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
          </button>
          <button type="button" data-spine-pill="ledger" onClick={onLedger} className={pill(ledgerOpen)} aria-expanded={ledgerOpen} aria-label={`${proven} of ${total}`}>
            <ProofMeter className="t-small font-medium tabular-nums" label={`${proven} of ${total}`} dots={meter ?? dots.map((on, index) => ({ key: String(index), proven: on }))} />
            <ChevronDown className={`h-4 w-4 shrink-0 text-slate transition duration-quick ease-settle ${ledgerOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
          </button>
        </div>
      </div>
    );
  }
  return (
    <div data-deal-bar="" className="flex min-w-0 items-center justify-between gap-3 border-b border-hairline pb-3 lg:col-span-12">
      <p className="hidden min-w-0 t-small font-medium text-slate lg:block">
        <span className="truncate">{account}</span>
        <span data-deal-money="" className="whitespace-nowrap tabular-nums"> · {figure}</span>
        <span data-stage-pill="" {...(slipped ? { 'data-slipped': '' } : {})} className="inline-flex items-center gap-2 whitespace-nowrap">
          <span aria-hidden="true">{' '}·</span>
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

/** The signals a meeting is about, read from the room it opens (an authored arc names its own). */
function meetingTargets(curriculum: Curriculum, trajectory: Trajectory, tier: Tier, drillIndex: number): SignalId[] {
  return setUpRoom(curriculum, {
    clusterId: trajectory.clusterId,
    verticalId: trajectory.verticalId,
    ...(trajectory.seatId ? { seatId: trajectory.seatId } : {}),
    tier,
    mode: 'drill',
    drillIndex,
    attempt: 0
  }).state.sim.targetSignals;
}

/**
 * The Deal hero. Sellers return to it every meeting, so it leads with what changed and what blocks the next
 * meeting. Reference (the veto holder's reason, the rival's counter) stays one tap away, on the account brief
 * and on Skills. One list, `header.targets`, feeds the chips, the Needs line and the dashed highlights.
 */
export function DealCard({
  curriculum,
  trajectory,
  tier,
  node,
  played = {},
  due = 0
}: {
  curriculum: Curriculum;
  trajectory: Trajectory;
  tier: Tier;
  node: PathNode;
  /** Modules already played (AppState.modules), so the one this meeting names shows done. */
  played?: Record<string, unknown>;
  /** Missed moves due today (dueSharpen): one quiet row inside the card, above the button. */
  due?: number;
}) {
  // One drawer at a time, each dropping from the spine it was opened from (Deal Pulse, 2026-12-15). Esc closes it.
  const [drawer, setDrawer] = useState<'ledger' | 'brief' | null>(null);
  const toggle = (which: 'ledger' | 'brief') => setDrawer((open) => (open === which ? null : which));
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setDrawer(null);
        return;
      }
      if (event.key !== 'Enter' || event.metaKey || event.altKey || event.ctrlKey || event.shiftKey) return;
      // Enter plays the one action only when no field or overlay has focus, and no dialog is open.
      const field = 'a, button, input, textarea, select, summary, [contenteditable="true"], [role="dialog"], dialog';
      const target = event.target as HTMLElement | null;
      if (target?.closest(field) || (document.activeElement as HTMLElement | null)?.closest(field)) return;
      if (document.querySelector('[role="dialog"], [aria-modal="true"], dialog[open]')) return;
      const action = document.querySelector<HTMLAnchorElement>('[data-deal-card] a.btn-primary');
      action?.click();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  const words = curriculum.room.deal_card;
  const noteWords = curriculum.room.champion_note;
  const brief = dealBrief(curriculum, trajectory);
  const faces = briefFaces(curriculum, trajectory, brief);
  const veto = brief.people.find((person) => person.veto);
  const rival = brief.company?.rival;
  const rubric = curriculum.rubrics[tier];
  const forecast = forecastFor(curriculum, trajectory);
  const boardWords = curriculum.room.board;
  const board = dealBoard(curriculum, trajectory);
  const economics = dealEconomics(curriculum, trajectory);

  const drill = node.kind === 'drill' ? /\/drill-(\d+)$/.exec(node.href) : null;
  const drillIndex = drill ? Number(drill[1]) - 1 : -1;
  const drillId = drill ? rubric.drills[drillIndex]?.id : undefined;
  // One meeting state for the button, its label and the timeline row: "Retry" only after this meeting was played and lost.
  const state = meetingState(trajectory, tier, drillId);
  const retry = state === 'retry';
  const ahead = drill ? meetingTargets(curriculum, trajectory, tier, drillIndex) : [];
  const meetingN = drill ? dealMeeting(tier, drillIndex) : null;

  const nameFor = (speakerRole: string) => {
    const comma = speakerRole.indexOf(', ');
    if (comma > 0) return speakerRole.slice(0, comma);
    return faces[speakerRole]?.firstName ?? speakerRole;
  };

  const latestDrill = trajectory.sessions.filter((session) => session.mode === 'drill').at(-1);
  const failedIndex = latestDrill?.drillId ? curriculum.rubrics[latestDrill.tier].drills.findIndex((item) => item.id === latestDrill.drillId) : -1;
  const failedTargets = latestDrill && !latestDrill.passed && failedIndex >= 0 ? meetingTargets(curriculum, trajectory, latestDrill.tier, failedIndex) : [];
  const provenBefore = provenOutside(trajectory, tier, drillId);
  const provenBeforeFailure = latestDrill?.drillId ? provenOutside(trajectory, latestDrill.tier, latestDrill.drillId) : provenBefore;
  const labels = Object.fromEntries(board.map((row) => [row.signal, row.label])) as Partial<Record<SignalId, string>>;
  // Phone chips use the curriculum's one-word signal names (frameworks/meddpicc.json `short`).
  const shortLabels = Object.fromEntries((curriculum.frameworks.meddpicc?.signals ?? []).map((signal) => [signal.id, signal.short])) as Partial<Record<SignalId, string>>;
  const sized = board.some((row) => row.signal === 'metrics' && row.state === 'proven');
  const proven = new Set<SignalId>([...board.filter((row) => row.state === 'proven').map((row) => row.signal), ...provenBeforeFailure]);
  const header = dealHeader({
    targets: ahead,
    labels,
    proven,
    failedTargets,
    dealSlipped: Boolean(forecast.slipped),
    hasVeto: Boolean(veto),
    rivalActive: Boolean(rival) && board.find((row) => row.signal === 'competition')?.state !== 'proven',
    financeScrutiny: sized
  });

  const rowBy = (signal: string) => board.find((row) => row.signal === signal && row.state === 'proven')?.by ?? null;
  const sender = rowBy('champion') ?? rowBy('economic_buyer') ?? rowBy('metrics');
  const ebRow = board.find((row) => row.signal === 'economic_buyer');
  const slippedRole = forecast.slipped && latestDrill && !latestDrill.passed ? (latestDrill.transcript.filter((turn) => turn.speaker === 'buyer').at(-1)?.speakerRole ?? null) : null;
  const noteState = {
    slippedBy: slippedRole ? nameFor(slippedRole) : null,
    sized,
    signerKnown: ebRow?.state === 'proven',
    beforeProcurement: forecast.stage < 3
  };
  const note = sender ? championNote(economics, noteState, noteWords) : null;
  // The goal answers the note: the same person or the same ask. Without a note it states what the meeting must win.
  const answer = note && meetingN ? championGoal(economics, noteState, meetingN, noteWords) : null;
  const goal =
    answer ??
    (meetingN
      ? meetingGoal(
          meetingN,
          ahead.map((signal) => phraseFor(curriculum.room.huddle, signal, provenBefore)),
          { one: words.goal_one, two: words.goal_two, more: words.goal_more }
        )
      : node.title);

  const vetoName = veto ? (veto.name === veto.role ? (faces[veto.name]?.firstName ?? veto.role) : veto.name) : '';
  const firstWord = (name: string) => name.split(' ')[0] ?? name;
  const coldNames = (latestDrill?.cold ?? []).map((role) => firstWord(nameFor(role)));
  // The person whose status the meta line tags: the one the note names, else the veto holder when they cooled.
  const named = noteState.slippedBy && note ? noteState.slippedBy : null;
  const namedIsVeto = Boolean(veto && named && firstWord(named) === firstWord(vetoName));
  const vetoCold = Boolean(veto) && coldNames.includes(firstWord(vetoName));
  const tag: { name: string; veto: boolean; cold: boolean } | null = named
    ? namedIsVeto || coldNames.includes(firstWord(named))
      ? { name: named, veto: namedIsVeto, cold: coldNames.includes(firstWord(named)) }
      : null
    : vetoCold
      ? { name: vetoName, veto: true, cold: true }
      : null;

  const figure = sized ? fill(words.y1, { amount: formatMoneyK(economics.yearOneK) }) : words.year_open;
  const action = meetingN ? fill(retry ? words.retry : words.prep, { n: meetingN }) : node.title;
  const prep = drill ? moduleForMeeting(curriculum, trajectory, header.targets) : undefined;
  const rivalModule = rival && brief.company ? `competition:${trajectory.clusterId}:${brief.company.seat.id}:${rival.id}` : undefined;
  const provenCount = board.filter((row) => row.state === 'proven').length;
  const needs = fill(boardWords.needs, { signals: header.needsLabels.join(', ') });

  // The account brief drawer: three lines the brief already holds (the thesis, the veto and why, the rival and our
  // counter), then the full brief. Nothing is written here that the brief does not say.
  const thesis = brief.company?.narrative ?? brief.account.situation.split(/(?<=\.)\s/)[0] ?? brief.account.situation;
  const counter = brief.company?.rivals.find((card) => card.rival.id === rival?.id)?.counter;
  const briefLines = [
    thesis,
    veto && brief.veto.reason ? fill(words.brief_veto, { name: vetoName, reason: brief.veto.reason }) : null,
    rival && counter ? fill(words.brief_rival, { rival: rival.name, counter }) : null
  ].filter((line): line is string => Boolean(line));

  const tagLine = tag && (
    <span data-deal-risk={tag.veto ? 'veto' : 'cooled'} className="inline-flex flex-wrap items-center gap-2">
      <span className="text-ink">{tag.name}</span>
      {tag.veto && (
        <>
          <span aria-hidden="true">·</span>
          <VetoBadge />
        </>
      )}
      {tag.cold && (
        <>
          <span aria-hidden="true">·</span>
          <span className="text-leak-ink">{curriculum.room.posture.guarded}</span>
        </>
      )}
    </span>
  );

  return (
    <section data-deal-card="" aria-label="Your deal" className="flex flex-col gap-5 rounded-card border border-hairline bg-paper p-5 lg:p-8">
      {/* The spine: the deal on the left, two quiet drawers on the right. Each drawer drops directly beneath it. */}
      <DealHairline
        account={brief.account.name}
        figure={figure}
        stage={forecast.label}
        proven={provenCount}
        total={board.length}
        slipped={Boolean(forecast.slipped)}
        closedWon={forecast.label === 'Closed won'}
        ledgerOpen={drawer === 'ledger'}
        onLedger={() => toggle('ledger')}
        briefLabel={curriculum.room.modules.brief}
        briefOpen={drawer === 'brief'}
        onBrief={() => toggle('brief')}
        meter={board.map((row) => ({
          key: row.signal,
          proven: row.state === 'proven',
          fresh: Boolean(row.moved && row.state === 'proven'),
          risk: header.red.includes(row.signal)
        }))}
      />

      {drawer === 'ledger' && (
        <div data-spine-drawer="ledger" data-board-strip="" className="-mt-2 flex flex-col gap-4 border-b border-hairline pb-5">
          <DealBoard rows={board} words={boardWords} nameFor={nameFor} highlight={header.targets} risk={header.red} />
          {ebRow?.state === 'proven' && economics.overLimit && economics.signingLimitK !== null && (
            <p className="t-small text-charcoal">
              <span className="font-medium text-ink">{words.signs}</span>
              {' · '}
              {fill(words.signs_sub, { name: ebRow.by ? nameFor(ebRow.by) : '', limit: formatMoneyK(economics.signingLimitK), amount: formatMoneyK(economics.threeYearK) })}
            </p>
          )}
        </div>
      )}

      {drawer === 'brief' && (
        <div data-spine-drawer="brief" className="-mt-2 flex flex-col gap-2 border-b border-hairline pb-5">
          {briefLines.map((line) => (
            <p key={line} className="t-body text-charcoal">
              {line}
            </p>
          ))}
          <Link href="/brief" data-brief-link="" className="inline-flex min-h-tap items-center gap-1 self-start t-small font-medium text-ink hover:underline">
            <span>{words.brief_full}</span>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      )}

      {/* Beat 1, what happened: who it came from and the status of the person it names, then their words. */}
      {note && sender ? (
        <div data-deal-happened="" className="flex flex-col gap-2">
          <p className="flex flex-wrap items-center gap-2 t-small font-medium text-slate">
            <span>{fill(noteWords.from, { name: nameFor(sender) })}</span>
            {tagLine && (
              <>
                <span aria-hidden="true">·</span>
                {tagLine}
              </>
            )}
          </p>
          <h1 data-deal-signal="" data-champion-note="" className="t-stage text-ink">
            “{note}”
          </h1>
        </div>
      ) : tagLine ? (
        <p data-deal-happened="" className="t-small font-medium text-slate">
          {tagLine}
        </p>
      ) : null}

      {/* Beat 2, what's next: the goal that answers it, then the chips the ledger highlights. */}
      <div data-deal-next="" className="flex flex-col gap-3">
        {note ? (
          <p data-anchor-line="" className="t-body font-medium text-ink">
            {goal}
          </p>
        ) : (
          <h1 data-anchor-line="" className="t-title text-ink">
            {goal}
          </h1>
        )}
        {header.targets.length > 0 && (
          <div data-deal-targets="">
            <ul data-deal-needs="" className="flex flex-wrap gap-x-4 gap-y-2" aria-label={needs}>
              {header.targets.map((signal) => {
                const hot = header.red.includes(signal);
                const again = header.retest.includes(signal);
                return (
                  <li
                    key={signal}
                    data-signal={signal}
                    {...(hot ? { 'data-risk': '' } : {})}
                    {...(again ? { 'data-retest': '' } : {})}
                    className={`inline-flex items-center gap-2 whitespace-nowrap t-small font-medium ${hot ? 'text-leak-ink' : 'text-ink'}`}
                  >
                    {/* A flat tag, not a button: red blocks, green was proven and is back under test, an open target is a hollow dot. */}
                    <span
                      aria-hidden="true"
                      data-status-dot={hot ? 'risk' : again ? 'proven' : 'open'}
                      className={`h-2 w-2 shrink-0 rounded-full ${hot ? 'bg-leak' : again ? 'bg-profit' : 'border border-rule-strong'}`}
                    />
                    {again && <span className="text-slate">{words.retest} · </span>}
                    <span className="lg:hidden">{shortLabels[signal] ?? labels[signal]}</span>
                    <span className="hidden lg:inline">{labels[signal]}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>

      {/* Today's reps: maintenance, not the mission. One quiet row inside the card, above the button. */}
      {due > 0 && (
        <Link
          href="/reps"
          data-path-due=""
          className="-mb-2 inline-flex min-h-tap items-center gap-2 self-start t-small font-medium tabular-nums text-charcoal transition duration-quick ease-settle hover:text-ink"
        >
          <Repeat className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <span>{fill(words.reps_due, { n: due })}</span>
          <ChevronRight className="h-4 w-4 shrink-0 text-slate" aria-hidden="true" />
        </Link>
      )}

      {/* Beat 3, the footer: the quiet prep rail on the left, the one forward action on the right. */}
      <div data-deal-footer="" className="flex flex-col gap-4 border-t border-hairline pt-5 lg:flex-row lg:items-center lg:justify-between">
        {(prep || (rival && rivalModule)) && (
          <div data-deal-prep="" className="flex flex-wrap items-center gap-x-4">
            {prep && (
              <Link
                href={moduleHref(prep.id)}
                data-deal-module=""
                aria-label={fill(words.suggested, { title: prep.title })}
                className="inline-flex min-h-tap items-center gap-1 t-small font-medium text-charcoal hover:text-ink hover:underline"
              >
                {played[prep.id] ? <Check className="h-4 w-4 text-profit-ink" aria-label="Done" /> : null}
                <span>{prep.title}</span>
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            )}
            {rival && rivalModule && (
              <Link href={moduleHref(rivalModule)} data-rival-module="" className="inline-flex min-h-tap items-center gap-1 t-small font-medium text-charcoal hover:text-ink hover:underline">
                <VendorBadge id={rival.id} alt={rival.name} size="sm" />
                <span>{fill(words.rival_link, { rival: rival.name })}</span>
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            )}
          </div>
        )}
        <Link href={node.href} data-deal-action="" className="btn-primary w-full lg:ml-auto lg:w-auto lg:px-8">
          <span>{action}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
          <span className="hidden rounded-xs bg-paper/15 px-1.5 py-0.5 t-small font-medium text-paper lg:inline">Enter</span>
        </Link>
      </div>
    </section>
  );
}
