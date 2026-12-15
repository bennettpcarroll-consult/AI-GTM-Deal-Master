'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowRight, Check, ChevronDown, ChevronRight } from 'lucide-react';
import { briefFaces } from '@/components/brief/brief-people';
import { ProofMeter, VendorBadge } from '@/components/ui';
import { VetoBadge } from '@/components/veto-badge';
import { phraseFor } from '@/lib/anchor';
import { dealBrief } from '@/lib/brief';
import { forecastFor, provenOutside } from '@/lib/forecast';
import { dealBoard } from '@/lib/deal-board';
import { championNote, dealEconomics, formatMoneyK } from '@/lib/deal-economics';
import { dealHeader, meetingGoal } from '@/lib/deal-header';
import { DealBoard } from './deal-board';
import type { Curriculum } from '@/lib/curriculum/load';
import type { SignalId, Tier } from '@/lib/curriculum/schema';
import { setUpRoom } from '@/lib/deal-room';
import { moduleForMeeting, moduleHref } from '@/lib/modules';
import { DEAL_MEETINGS, dealMeeting, type PathNode } from '@/lib/path';
import { drillKey, type Trajectory } from '@/lib/store';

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
  ledgerOpen = false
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
}) {
  const stageTone = slipped ? 'text-leak-ink' : closedWon ? 'text-profit-ink' : '';
  const dots = Array.from({ length: total }, (_, index) => index < proven);
  return (
    <div data-deal-bar="" className="flex min-w-0 items-center justify-between gap-3 border-b border-hairline pb-3 lg:col-span-12">
      <p className="hidden min-w-0 t-small font-medium text-slate lg:block">
        <span className="truncate">{account}</span>
        <span data-deal-money="" className="whitespace-nowrap tabular-nums"> · {figure}</span>
        <span data-stage-pill="" {...(slipped ? { 'data-slipped': '' } : {})} className={`whitespace-nowrap ${stageTone}`}>
          {' '}
          · {stage}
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
  played = {}
}: {
  curriculum: Curriculum;
  trajectory: Trajectory;
  tier: Tier;
  node: PathNode;
  /** Modules already played (AppState.modules), so the one this meeting names shows done. */
  played?: Record<string, unknown>;
}) {
  const [ledger, setLedger] = useState(false);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Enter' || event.metaKey || event.altKey || event.ctrlKey || event.shiftKey) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest('a, button, input, textarea, select, summary')) return;
      const action = document.querySelector<HTMLAnchorElement>('[data-deal-card] a.btn-primary');
      action?.click();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  const words = curriculum.room.deal_card;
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
  const tried = drillId ? trajectory.sessions.filter((session) => session.tier === tier && session.drillId === drillId) : [];
  const retry = tried.length > 0 && !(drillId && trajectory.drills[drillKey(tier, drillId)]?.passed);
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
  const goal = meetingN
    ? meetingGoal(
        meetingN,
        ahead.map((signal) => phraseFor(curriculum.room.huddle, signal, provenBefore)),
        { one: words.goal_one, two: words.goal_two, more: words.goal_more }
      )
    : node.title;

  const rowBy = (signal: string) => board.find((row) => row.signal === signal && row.state === 'proven')?.by ?? null;
  const sender = rowBy('champion') ?? rowBy('economic_buyer') ?? rowBy('metrics');
  const ebRow = board.find((row) => row.signal === 'economic_buyer');
  const note = sender
    ? championNote(
        economics,
        {
          slippedBy: forecast.slipped && latestDrill && !latestDrill.passed ? nameFor(latestDrill.transcript.filter((turn) => turn.speaker === 'buyer').at(-1)?.speakerRole ?? '') : null,
          sized,
          signerKnown: ebRow?.state === 'proven',
          beforeProcurement: forecast.stage < 3
        },
        curriculum.room.champion_note
      )
    : null;

  const vetoName = veto ? (veto.name === veto.role ? (faces[veto.name]?.firstName ?? veto.role) : veto.name) : '';
  const vetoGuarded = Boolean(veto) && (latestDrill?.cold ?? []).some((role) => role === veto!.name || role === veto!.role || role.startsWith(`${veto!.name}, `));
  const postureWord = vetoGuarded ? curriculum.room.posture.guarded : curriculum.room.posture.open;
  const figure = sized ? fill(words.y1, { amount: formatMoneyK(economics.yearOneK) }) : words.year_open;
  const action = meetingN ? fill(retry ? words.retry : words.prep, { n: meetingN }) : node.title;
  const prep = drill ? moduleForMeeting(curriculum, trajectory, header.targets) : undefined;
  const rivalModule = rival && brief.company ? `competition:${trajectory.clusterId}:${brief.company.seat.id}:${rival.id}` : undefined;
  const provenCount = board.filter((row) => row.state === 'proven').length;
  const needs = fill(boardWords.needs, { signals: header.needsLabels.join(', ') });

  return (
    <section data-deal-card="" aria-label="Your deal" className="lit-set flex flex-col gap-5 rounded-card border border-tableHairline p-5 shadow-sm lg:grid lg:grid-cols-12 lg:items-start lg:gap-8 lg:p-8">
      <DealHairline
        account={brief.account.name}
        figure={figure}
        stage={forecast.label}
        proven={provenCount}
        total={board.length}
        slipped={Boolean(forecast.slipped)}
        closedWon={forecast.label === 'Closed won'}
        ledgerOpen={ledger}
        onLedger={() => setLedger((open) => !open)}
      />

      <div className="order-2 flex min-w-0 flex-col gap-4 lg:col-span-8">
        {note && sender ? (
          <div className="flex flex-col gap-2">
            <p className="t-small font-medium text-slate">{fill(curriculum.room.champion_note.from, { name: nameFor(sender) })}</p>
            <h1 data-deal-signal="" data-champion-note="" className="t-stage text-ink">
              “{note}”
            </h1>
          </div>
        ) : null}

        {note ? (
          <p data-anchor-line="" className="t-body text-ink">
            {goal}
          </p>
        ) : (
          <h1 data-anchor-line="" className="t-title text-ink">
            {goal}
          </h1>
        )}

        {prep && (
          <Link href={moduleHref(prep.id)} data-deal-module="" className="inline-flex items-center gap-1 t-small font-medium text-ink hover:underline">
            {played[prep.id] ? <Check className="h-4 w-4 text-profit-ink" aria-label="Done" /> : null}
            <span>{fill(words.suggested, { title: prep.title })}</span>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        )}

      </div>

      <Link href={node.href} data-deal-action="" className="btn-primary order-6 w-full lg:col-span-12 lg:w-auto lg:justify-self-end lg:px-8">
        <span>{action}</span>
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
        <span className="hidden rounded-xs bg-paper/15 px-1.5 py-0.5 t-small font-medium text-paper lg:inline">Enter</span>
      </Link>

      {header.targets.length > 0 && (
        <div data-deal-targets="" className="order-3 flex flex-col gap-2 lg:col-span-8">
            <ul data-deal-needs="" className="flex flex-wrap gap-2" aria-label={needs}>
              {header.targets.map((signal) => {
                const hot = header.red.includes(signal);
                return (
                  <li
                    key={signal}
                    data-signal={signal}
                    {...(hot ? { 'data-risk': '' } : {})}
                    className={`whitespace-nowrap rounded-full border px-3 py-1 t-small font-medium ${hot ? 'border-leak bg-leak-soft text-leak-ink' : 'border-hairline bg-paper text-ink'}`}
                  >
                    <span className="lg:hidden">{shortLabels[signal] ?? labels[signal]}</span>
                    <span className="hidden lg:inline">{labels[signal]}</span>
                  </li>
                );
              })}
            </ul>
        </div>
      )}

      <div data-deal-stakes="" className={`order-4 min-w-0 flex-col gap-3 border-t border-tableHairline pt-5 lg:col-span-4 lg:self-start lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0 ${header.risk === 'clear' && !veto && !rival ? 'hidden' : 'flex'}`}>
        {header.risk === 'slipped' && header.riskSignal && (
          <p data-deal-risk="slipped" className="t-body font-medium text-leak-ink">
            {fill(words.slipped_signal, { signal: labels[header.riskSignal] ?? header.riskSignal })}
          </p>
        )}
        {header.risk === 'veto' && veto && (
          <p data-deal-risk="veto" className="flex flex-wrap items-center gap-2 t-body font-medium text-ink">
            <span>{vetoName}</span>
            <span aria-hidden="true">·</span>
            <VetoBadge />
            <span aria-hidden="true">·</span>
            <span className={vetoGuarded ? 'text-leak-ink' : 'text-slate'}>{postureWord}</span>
          </p>
        )}
        {header.risk === 'rival' && rival && (
          <p data-deal-risk="rival" className="t-body font-medium text-ink">
            {fill(words.rival, { rival: rival.name })}
          </p>
        )}
        {header.risk === 'finance' && (
          <p data-deal-risk="finance" className="t-body font-medium text-ink">
            {words.finance}
          </p>
        )}
        <div className="flex flex-col items-start gap-2">
          {veto && (
            <Link href="/brief" data-veto-module="" className="inline-flex items-center gap-1 t-small font-medium text-ink hover:underline">
              {fill(words.veto_link, { name: vetoName })}
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          )}
          {rival && rivalModule && (
            <Link href={moduleHref(rivalModule)} data-rival-module="" className="inline-flex items-center gap-1 t-small font-medium text-ink hover:underline">
              <VendorBadge id={rival.id} alt={rival.name} size="sm" />
              <span>{fill(words.rival_link, { rival: rival.name })}</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>

      <details open={ledger} data-board-strip="" className={ledger ? 'order-5 border-t border-hairline pt-4 lg:col-span-12' : 'order-5 hidden'}>
        <summary
          data-deal-pulse=""
          onClick={(event) => {
            event.preventDefault();
            setLedger((open) => !open);
          }}
          className="sr-only"
        >
          <span className="flex items-center gap-3">
            <ProofMeter
              className="t-body font-medium tabular-nums"
              label={fill(words.proven_of, { n: provenCount, total: board.length })}
              dots={board.map((row) => ({
                key: row.signal,
                proven: row.state === 'proven',
                fresh: Boolean(row.moved && row.state === 'proven'),
                risk: header.red.includes(row.signal)
              }))}
            />
          </span>
          <ChevronDown className="h-4 w-4 shrink-0 text-slate transition duration-quick ease-settle group-open:rotate-180" aria-hidden="true" />
        </summary>
        <div className="flex flex-col gap-4 pt-4">
          <DealBoard rows={board} words={boardWords} nameFor={nameFor} highlight={header.targets} risk={header.red} />
          {ebRow?.state === 'proven' && economics.overLimit && economics.signingLimitK !== null && (
            <p className="t-small text-charcoal">
              <span className="font-medium text-ink">{words.signs}</span>
              {' · '}
              {fill(words.signs_sub, { name: ebRow.by ? nameFor(ebRow.by) : '', limit: formatMoneyK(economics.signingLimitK), amount: formatMoneyK(economics.threeYearK) })}
            </p>
          )}
        </div>
      </details>
    </section>
  );
}
