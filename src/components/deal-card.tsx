'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowRight, Check, ChevronRight, Repeat } from 'lucide-react';
import { briefFaces } from '@/components/brief/brief-people';
import { VendorBadge } from '@/components/ui';
import { VetoBadge } from '@/components/veto-badge';
import { RolePortrait } from '@/components/reveal/role-portrait';
import { dealBrief } from '@/lib/brief';
import { forecastFor, provenOutside } from '@/lib/forecast';
import { boardSeenSnapshot, dealBoard, signalSignature, unseenBoardCounts } from '@/lib/deal-board';
import { calendarLine, dealCalendar } from '@/lib/deal-calendar';
import { dealEconomics, formatMoneyK, overLimitLine } from '@/lib/deal-economics';
import { meetingMission, meetingTargets } from '@/lib/deal-mission';
import { carryFrom } from '@/lib/deal-room';
import { lastWords } from '@/lib/meeting-prep';
import { dealHeader } from '@/lib/deal-header';
import { dealStanding, tableFor } from '@/lib/deal-stakes';
import { DealHairline } from './deal-hairline';
import { completeOnboarding, markOnboardingDeal } from './onboarding';
import type { Curriculum } from '@/lib/curriculum/load';
import type { SignalId, Tier } from '@/lib/curriculum/schema';
import { meetingState } from '@/lib/meeting-state';
import { moduleForMeeting, moduleHref } from '@/lib/modules';
import { dealMeeting, type PathNode } from '@/lib/path';
import type { Trajectory } from '@/lib/store';
import { COLOR } from '@/lib/tokens';

/** The ledger opens on a tap, or once a meeting has moved it, so the page does not wait for it. */
const DealBoard = dynamic(() => import('./deal-board').then((module) => module.DealBoard));

const fill = (template: string, values: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ''));

export interface DealActiveStepSlot {
  goalNode: ReactNode;
  /** Who is in the meeting, by face. */
  tableNode: ReactNode;
  actionButton: ReactNode;
  prepFooter: ReactNode;
}

/**
 * Enterprise Deal Center command hub (`/path`).
 * Separates live deal state into three clear zones:
 * 1. Header + 6-cell telemetry ribbon (with on-demand MEDDPICC ledger and Account brief drawers).
 * 2. Left workspace column: Deal progression sequence where the active row is the single elevated Active Step Card
 *    (thesis/goal line, sole primary Forest Green CTA, and contextual prep footer links).
 * 3. Right context rail: Buyer signal (latest quote + active targets for the current meeting).
 */
export function DealCard({
  curriculum,
  trajectory,
  tier,
  node,
  played = {},
  due = 0,
  justReturned = false,
  onMarkSignalsSeen,
  sequence,
  renderSequence
}: {
  curriculum: Curriculum;
  trajectory: Trajectory;
  tier: Tier;
  node: PathNode;
  /** Modules already played (AppState.modules), so the one this meeting names shows done. */
  played?: Record<string, unknown>;
  /** Missed moves due today (dueSharpen): rendered inside the active step card footer. */
  due?: number;
  /** True right after returning from a completed meeting (?done=...): auto-peeks the ledger when signals moved. */
  justReturned?: boolean;
  /** Persists inspected signal signatures onto the trajectory so New badges clear once viewed. */
  onMarkSignalsSeen?: (seen: Partial<Record<SignalId, string>>) => void;
  /** Optional static Deal progression timeline card. */
  sequence?: ReactNode;
  /** Preferred render prop receiving the active meeting's mission, primary CTA, and contextual prep links. */
  renderSequence?: (active: DealActiveStepSlot) => ReactNode;
}) {
  const board = dealBoard(curriculum, trajectory);
  const { newSignals, retestSignals } = unseenBoardCounts(board, trajectory.seenSignals);
  const hasReturnMovement = board.some((row) => row.moved || row.state === 'at_risk');

  // One drawer at a time, each dropping directly beneath the telemetry strip. Esc closes it.
  const [drawer, setDrawer] = useState<'ledger' | 'brief' | null>(null);
  const autoPeekedRef = useRef(false);
  const markAllSeen = () => {
    if (onMarkSignalsSeen && newSignals.length > 0) {
      onMarkSignalsSeen(boardSeenSnapshot(board));
    }
  };
  const toggle = (which: 'ledger' | 'brief') => {
    if (drawer === 'ledger') markAllSeen();
    // Opening the account brief here answers the room's Brief tip before it fires.
    if (which === 'brief') completeOnboarding('onb_brief_drawer');
    setDrawer((open) => (open === which ? null : which));
  };

  useEffect(() => {
    if (!justReturned || !hasReturnMovement || autoPeekedRef.current) return;
    autoPeekedRef.current = true;
    // Beat 3 choreography: 450ms meeting row progressBeat finishes, then 200ms later the ledger peeks open so
    // newly unlocked tiles visibly rise in their Stage column.
    const timer = window.setTimeout(() => setDrawer('ledger'), 650);
    return () => window.clearTimeout(timer);
  }, [justReturned, hasReturnMovement]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (drawer === 'ledger') markAllSeen();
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drawer, newSignals.length]);

  const words = curriculum.room.deal_card;
  const noteWords = curriculum.room.champion_note;
  const brief = dealBrief(curriculum, trajectory);
  const faces = briefFaces(curriculum, trajectory, brief);
  const veto = brief.people.find((person) => person.veto);
  const rival = brief.company?.rival;
  const rubric = curriculum.rubrics[tier];
  const forecast = forecastFor(curriculum, trajectory);
  const boardWords = curriculum.room.board;
  const economics = dealEconomics(curriculum, trajectory);
  const calendar = dealCalendar(curriculum, trajectory);
  const stakes = curriculum.room.stakes;
  const standing = dealStanding(trajectory);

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

  const ebRow = board.find((row) => row.signal === 'economic_buyer');
  // One mission, hub to huddle to room: the huddle's headline and the room's win conditions read this.
  const thesis = brief.company?.narrative ?? brief.account.situation.split(/(?<=\.)\s/)[0] ?? brief.account.situation;
  const mission = drill ? meetingMission(curriculum, trajectory, tier, drillIndex, nameFor) : null;
  const note = mission?.note ?? null;
  const sender = mission?.from ?? null;
  const noteState = { slippedBy: mission?.slippedBy ?? null };
  // A money note is news once (2026-12-26). After it, the panel reads what a buyer proved in the last meeting, never the line
  // the huddle reads out.
  const last = drill && !note ? lastWords(trajectory.sessions, carryFrom(trajectory.sessions, tier, rubric.drills.map((each) => each.id), drillIndex)?.quote?.content) : null;
  const signal = note ?? last?.content;
  const lastFrom = last ? fill(words.said, { name: nameFor(last.speakerRole), n: last.meeting }) : '';
  const bannerGoal = mission?.headline ?? thesis;

  const vetoName = veto ? (veto.name === veto.role ? (faces[veto.name]?.firstName ?? veto.role) : veto.name) : '';
  const firstWord = (name: string) => name.split(' ')[0] ?? name;
  const coldNames = (latestDrill?.cold ?? []).map((role) => firstWord(nameFor(role)));
  const named = noteState.slippedBy && note ? noteState.slippedBy : null;
  const namedIsVeto = Boolean(veto && named && firstWord(named) === firstWord(vetoName));
  const vetoCold = Boolean(veto) && coldNames.includes(firstWord(vetoName));
  const tag: { name: string; veto: boolean; cold: boolean } | null = named
    ? namedIsVeto || coldNames.includes(firstWord(named))
      ? { name: named, veto: namedIsVeto, cold: coldNames.includes(firstWord(named)) }
      : null
    : veto
      ? { name: firstWord(vetoName), veto: true, cold: vetoCold }
      : null;

  const figure = sized ? formatMoneyK(economics.yearOneK) : words.not_sized;
  const threeYear = sized ? formatMoneyK(economics.threeYearK) : words.not_sized;
  const threeYearSub =
    sized && ebRow?.state === 'proven'
      ? economics.coSigned
        ? fill(words.over_limit, { signer: economics.coSigner })
        : overLimitLine(economics, curriculum.room.deal_desk, true)
      : null;
  const vetoSummary = veto
    ? vetoCold
      ? `${firstWord(vetoName)} · ${curriculum.room.posture.guarded}`
      : firstWord(vetoName)
    : (rival?.name ?? '—');

  const action = meetingN ? fill(retry ? words.retry : words.prep, { n: meetingN }) : words.state_start;
  const prep = drill ? moduleForMeeting(curriculum, trajectory, header.targets) : undefined;
  const rivalModule = rival && brief.company ? `competition:${trajectory.clusterId}:${brief.company.seat.id}:${rival.id}` : undefined;
  const provenCount = board.filter((row) => row.state === 'proven').length;
  const needs = fill(boardWords.needs, { signals: header.needsLabels.join(', ') });

  // The account brief drawer: net-new dossier facts the command banner does not already repeat (account situation,
  // the veto holder and why they can block, and the rival counter), then a link to the full brief.
  const counter = brief.company?.rivals.find((card) => card.rival.id === rival?.id)?.counter;
  const situationLine =
    brief.account.situation && brief.account.situation !== thesis && brief.account.situation !== note
      ? brief.account.situation
      : null;
  const briefLines = [
    situationLine,
    veto && brief.veto.reason ? fill(words.brief_veto, { name: vetoName, reason: brief.veto.reason }) : null,
    rival && counter ? fill(words.brief_rival, { rival: rival.name, counter }) : null
  ].filter((line): line is string => Boolean(line));
  if (briefLines.length === 0 && thesis) briefLines.push(thesis);

  // The face of the named seat (2026-12-20): the veto holder is a person in the room, not only a pill.
  const tagFace = tag && faces[tag.veto && veto ? veto.name : tag.name];
  const tagPill = tag && (
    <span
      data-deal-risk={tag.veto ? 'veto' : 'cooled'}
      className={`inline-flex flex-wrap items-center gap-1.5 rounded-sm px-2 py-1 t-small font-medium ${
        tag.veto || tag.cold ? 'bg-leak-soft/70 text-leak-ink' : 'bg-deep text-charcoal'
      }`}
    >
      <span>{tag.name}</span>
      {tag.veto && (
        <>
          <span aria-hidden="true">·</span>
          <VetoBadge />
        </>
      )}
      {tag.cold && (
        <>
          <span aria-hidden="true">·</span>
          <span>{curriculum.room.posture.guarded}</span>
        </>
      )}
    </span>
  );
  // Both rows that show it are flex rows with a gap, so the face sits beside the pill with no wrapper.
  const tagLine = tagPill && (
    <>
      {tagFace && <RolePortrait assignment={tagFace} size="md" />}
      {tagPill}
    </>
  );

  const dueRow =
    due > 0 ? (
      <Link
        href="/reps"
        data-path-due=""
        className="flex min-h-tap w-full items-center justify-between gap-3 py-2 t-small font-medium tabular-nums text-charcoal transition duration-quick ease-settle hover:text-ink"
      >
        <span className="inline-flex items-center gap-2">
          <Repeat className="h-4 w-4 shrink-0 text-slate" strokeWidth={1.75} aria-hidden="true" />
          <span>{fill(words.reps_due, { n: due })}</span>
        </span>
        <ChevronRight className="h-4 w-4 shrink-0 text-slate" aria-hidden="true" />
      </Link>
    ) : null;

  const targetsHeading =
    meetingN && header.retest.length > 0
      ? fill(words.retest_meeting, { n: meetingN })
      : meetingN
        ? fill(words.targets_meeting, { n: meetingN })
        : words.signals;

  const telemetryStrip = (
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
      centerTitle={words.center_title}
      calendar={calendarLine(calendar, curriculum.room.calendar)}
      late={calendar.late > 0}
      standing={standing && { line: stakes[standing], thin: standing === 'thin' || standing === 'last' }}
      kpiLabels={{
        segment: brief.account.name !== curriculum.verticals[trajectory.verticalId]?.display_name ? 'Account' : words.kpi_segment,
        yearOne: words.kpi_year_one,
        stage: words.kpi_stage,
        progress: words.kpi_progress,
        threeYear: words.kpi_three_year,
        veto: words.kpi_veto
      }}
      threeYear={threeYear}
      threeYearSub={threeYearSub}
      vetoSummary={vetoSummary}
      vetoCold={vetoCold}
      accent={COLOR.forest.DEFAULT}
      newCount={newSignals.length}
      retestCount={retestSignals.length}
      meter={board.map((row) => ({
        key: row.signal,
        proven: row.state === 'proven',
        fresh: Boolean(row.moved && row.state === 'proven'),
        risk: header.red.includes(row.signal) || row.state === 'at_risk'
      }))}
    />
  );

  const drawers = (
    <>
      {drawer === 'ledger' && (
        <div
          data-spine-drawer="ledger"
          data-board-strip=""
          className="flex flex-col gap-4 rounded-card border border-hairline bg-paper p-5 shadow-sm lg:p-6"
        >
          <DealBoard
            rows={board}
            words={boardWords}
            nameFor={nameFor}
            highlight={header.targets}
            risk={header.red}
            seenSignals={trajectory.seenSignals}
            activeMeetingHref={node.href}
            activeMeetingNumber={meetingN}
            onInspectSignal={(signal) => {
              const row = board.find((item) => item.signal === signal);
              if (row && onMarkSignalsSeen) {
                onMarkSignalsSeen({ [signal]: signalSignature(row) });
              }
            }}
          />
          {ebRow?.state === 'proven' && (economics.coSigned || economics.overLimit) && (
            <p className="t-small text-charcoal">
              <span className="font-medium text-ink">{words.signs}</span>
              {' · '}
              {economics.coSigned
                ? fill(words.signs_sub, { signer: economics.coSigner, amount: formatMoneyK(economics.threeYearK) })
                : `${overLimitLine(economics, curriculum.room.deal_desk)} · ${curriculum.room.economics.simulated}`}
            </p>
          )}
        </div>
      )}

      {drawer === 'brief' && (
        <div
          data-spine-drawer="brief"
          className="flex flex-col gap-3 rounded-card border border-hairline bg-paper p-5 shadow-sm lg:p-6"
        >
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
    </>
  );

  const signalTop = (
    <div data-deal-happened="" className="flex flex-col gap-3">
      <h2 className="t-heading text-ink">{words.signal_title}</h2>
      {signal ? (
        <>
          <p className="t-small font-medium text-slate">{note && sender ? fill(noteWords.from, { name: nameFor(sender) }) : lastFrom}</p>
          <p data-deal-signal="" data-champion-note={note ? '' : undefined} className="t-stage text-ink">
            “{signal}”
          </p>
          {tagLine && (
            <div className="flex flex-wrap items-center gap-2 border-t border-hairline pt-3">
              {tagLine}
            </div>
          )}
        </>
      ) : (
        <>
          {tagLine && <div className="flex flex-wrap items-center gap-2">{tagLine}</div>}
          <p className="t-small leading-relaxed text-charcoal">{veto && brief.veto.reason ? brief.veto.reason : thesis}</p>
        </>
      )}
    </div>
  );

  const goalNode = (
    <p data-anchor-line="" className="t-small text-charcoal">
      {bannerGoal}
    </p>
  );

  const table = drill ? tableFor(curriculum, trajectory, tier, drillIndex) : [];
  const tableNode = table.length > 0 && (
    <ul data-next-table="" aria-label={stakes.table} className="grid grid-cols-2 gap-x-4 gap-y-2 border-t border-hairline pt-3 sm:flex sm:flex-wrap sm:gap-x-6">
      {table.map((person) => (
        <li key={person.key} {...(person.guarded ? { 'data-guarded': '' } : {})} className="flex items-center gap-2 t-small font-medium text-ink">
          {person.face && <RolePortrait assignment={person.face} size="md" posture={person.guarded ? 'guarded' : 'open'} />}
          <span>
            {person.name}
            {person.guarded && <span className="block text-small text-leak-ink">{curriculum.room.posture.guarded}</span>}
          </span>
        </li>
      ))}
    </ul>
  );

  const targetsBlock =
    header.targets.length > 0 ? (
      <div data-deal-next="" className="flex flex-col gap-2 border-t border-hairline pt-4">
        <p className="t-small font-medium text-slate">{targetsHeading}</p>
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
      </div>
    ) : null;

  const prepFooter =
    prep || (rival && rivalModule) || dueRow ? (
      <div
        data-deal-footer=""
        className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-hairline pt-3"
      >
        <div data-deal-prep="" className="flex flex-wrap items-center gap-x-5 gap-y-1">
          {prep && (
            <Link
              href={moduleHref(prep.id)}
              data-deal-module=""
              aria-label={fill(words.suggested, { title: prep.title })}
              className="inline-flex min-h-tap items-center gap-1.5 t-small font-medium text-forest-ink transition duration-quick ease-settle hover:underline"
            >
              {played[prep.id] ? <Check className="h-4 w-4 shrink-0 text-profit-ink" aria-label="Done" /> : null}
              <span>Prep: {prep.title}</span>
              <ChevronRight className="h-4 w-4 shrink-0 text-slate" aria-hidden="true" />
            </Link>
          )}
          {rival && rivalModule && (
            <Link
              href={moduleHref(rivalModule)}
              data-rival-module=""
              className="inline-flex min-h-tap items-center gap-1.5 t-small font-medium text-charcoal transition duration-quick ease-settle hover:text-ink hover:underline"
            >
              <VendorBadge id={rival.id} alt={rival.name} size="sm" />
              <span>{fill(words.rival_link, { rival: rival.name })}</span>
              <ChevronRight className="h-4 w-4 shrink-0 text-slate" aria-hidden="true" />
            </Link>
          )}
        </div>
        {dueRow}
      </div>
    ) : null;

  // On a phone the one action is docked above the tab bar: it sat a full screen below the first view.
  const actionButton = (
    <div data-phone-dock="" className="phone-dock phone-dock-tabbar">
      <Link
        href={node.href}
        data-deal-action=""
        onClick={() => {
          // Starting the meeting retires the entry brief, for this deal and for good.
          completeOnboarding('onb_first_arrival');
          markOnboardingDeal(trajectory.id);
        }}
        className="btn-primary min-h-11 w-full shrink-0 text-small sm:w-auto sm:px-5 lg:ml-auto">
        <span>{action}</span>
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
        <span className="hidden rounded-xs bg-paper/15 px-1.5 py-0.5 t-small font-medium text-paper lg:inline">Enter</span>
      </Link>
    </div>
  );

  const sequenceContent = renderSequence
    ? renderSequence({ goalNode, tableNode, actionButton, prepFooter })
    : sequence;

  return (
    <section data-deal-card="" aria-label={words.center_title} className="flex flex-col gap-5">
      {telemetryStrip}
      {drawers}
      <div className="deal-center-workspace">
        {sequenceContent && <div className="min-w-0">{sequenceContent}</div>}
        <div className="flex min-w-0 flex-col gap-5">
          <div className="deal-signal-card flex flex-col gap-4 rounded-card border border-hairline bg-paper p-5 shadow-sm lg:p-6">
            {signalTop}
            {targetsBlock}
          </div>
        </div>
      </div>
    </section>
  );
}
