'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowRight, Check, ChevronDown, Repeat, ShieldAlert, X } from 'lucide-react';
import { loadCurriculum } from '@/lib/curriculum/load';
import { type ClusterId, type SignalId, type Tier, type VerticalId } from '@/lib/curriculum/schema';
import { challengeHref } from '@/lib/challenge';
import { committeeSeats, meetingTargets, seated, seatPostureFor, type ArcScene, type RoomState } from '@/lib/deal-room';
import { splitSpeaker } from '@/lib/reveal';
import { COLOR, MOTION } from '@/lib/tokens';
import { WonLine } from '../reveal/thinking-bubble';
import { RolePortrait } from '../reveal/role-portrait';
import { shortRole } from '../reveal/wide-table-stage';
import { play } from '../sound';
import { FaceStrip, type FaceItem } from '../face-strip';
import { DoorCloses, PlanStrip, Settles, VpRead, WonQuote } from './debrief-parts';
import type { PodMember } from '@/lib/account-pod';
import { afterYouLeft, heardAs } from '@/lib/after-you-left';
import { assignmentForRole, castLookup } from '@/lib/role-archetypes';
import { coachRead } from '@/lib/coach-read';
import { DEAL_MEETINGS } from '@/lib/constants';
import { compileFollowUp, followUpText, type FollowUp } from '@/lib/follow-up';
import { needLabel, type Forecast } from '@/lib/forecast';
import { dealWarned, outcomeOf } from '@/lib/deal-life';
import { calendarFacts, calendarLine, dealCalendar, weeksLost } from '@/lib/deal-calendar';
import { dealBoard, fillBoard, meetingDelta, type BoardRow, type ProofLevel } from '@/lib/deal-board';
import { dealEconomics, deskLine, deskStamp, deskVerdict, formatMoneyK, type DeskOutcome } from '@/lib/deal-economics';
import { moneyWorking } from '@/lib/deal-stakes';
import { DealBoard } from '../deal-board';
import { type GradeResult } from '@/lib/grader';
import { dealMeeting, beatHref, nextStep, pathFor } from '@/lib/path';
import type { Turn } from '@/lib/simulator';
import { type SessionRecord } from '@/lib/store';
import { useAppState } from '@/lib/use-app-state';
import { moduleForMeeting, moduleHref, moduleOutcome } from '@/lib/modules';
import { FocusScreen, ProgressBar, ProofMeter, DebriefHeader } from '../ui';
import { completeOnboarding, HintStrip, useOnboardingCue } from '../onboarding';
import { stampArt } from '@/lib/art';

export function Debrief({
  grade,
  record,
  before,
  after,
  firstPass,
  drillIndex,
  room,
  kicker,
  isBoss,
  tier,
  trajectoryId,
  signalLabel,
  onRetake,
  scene,
  personas,
  castSpeakers,
  away,
  accountSeed,
  vp,
  soundOn,
  onRetry
}: {
  grade: GradeResult;
  record: SessionRecord;
  before: Forecast;
  after: Forecast;
  firstPass: boolean;
  drillIndex: number;
  room: RoomState;
  kicker: string;
  isBoss: boolean;
  tier: Tier;
  trajectoryId: string;
  signalLabel: (signal: SignalId) => string;
  onRetake: () => void;
  scene: ArcScene | null;
  personas: { role: string }[];
  /** Who speaks in this meeting played well: the same seats the room's table drew from its first frame. */
  castSpeakers: string[];
  /** Committee members who were not in this meeting. */
  away: string[];
  accountSeed: string;
  /** The VP who briefed you walks you out. */
  vp: PodMember;
  soundOn: boolean;
  onRetry?: (beatIds: string[]) => void;
}) {
  const curriculum = loadCurriculum();
  // The same seats and seed the room's table strip drew, so every buyer keeps their name and face here.
  const castOf = castLookup(
    committeeSeats(scene, personas, [...castSpeakers, ...room.sim.turns.filter((turn) => turn.speaker === 'buyer').map((turn) => turn.speakerRole)]),
    accountSeed
  );
  const nameOf = (speaker: string) => castOf(speaker)?.firstName ?? splitSpeaker(speaker).name;
  const [shared, setShared] = useState(false);
  // The first debrief explains the carry-over loop once, on the delta card (onboarding, 2026-12-19); Continue retires it.
  const deltaCue = useOnboardingCue(isBoss ? null : 'onb_debrief_delta');
  const deltaWords = curriculum.room.onboarding.debrief_delta;
  const [ledger, setLedger] = useState(false);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Enter' || event.repeat || event.metaKey || event.altKey || event.ctrlKey || event.shiftKey) return;
      const field = 'a, button, input, textarea, select, summary, [contenteditable="true"], [role="dialog"], dialog';
      const target = event.target as HTMLElement | null;
      if (target?.closest(field) || (document.activeElement as HTMLElement | null)?.closest(field)) return;
      if (document.querySelector('[role="dialog"], [aria-modal="true"], dialog[open]')) return;
      const cta = document.querySelector<HTMLElement>('[data-debrief-cta]');
      if (!cta) return;
      event.preventDefault();
      cta.click();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  // The same deal on this pillar, with the sender's first-time count and nothing else: no moves, no answers.
  const shareMeeting = async () => {
    const [clusterId, verticalId, seatId] = trajectoryId.split('__') as [ClusterId, VerticalId, string | undefined];
    const href = challengeHref({ clusterId, verticalId, ...(seatId ? { seatId } : {}), tier, ...(firstPass ? { firstTime: 1 } : {}) });
    const url = `${window.location.origin}${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}${href}`;
    try {
      if (navigator.share) await navigator.share({ title: curriculum.room.share.title, url });
      else await navigator.clipboard.writeText(url);
      setShared(true);
    } catch {
      // The share sheet was closed: nothing to do.
    }
  };
  const missedBeats = [...new Set((record.misses ?? []).map((miss) => miss.beatId))];
  const canRetry = Boolean(scene && isBoss && !grade.passed && missedBeats.length > 0 && onRetry && !room.walkedOut);
  const walkoutRole = room.walkedOut ? record.transcript.at(-1)?.speakerRole : undefined;
  // The move that lost the room, so a walkout reads as the learner's own choice, not bad luck.
  // One more turn: a passed room names the next step and goes straight to it.
  const { state: appState } = useAppState();
  const trajectory = appState?.trajectories.find((candidate) => candidate.id === trajectoryId);
  // Won or soft, the meeting stands and the deal moves on; a walk-out has to be won back; an ending has no next step.
  const ended = after.ended;
  const soft = !isBoss && outcomeOf(record) === 'soft';
  const advances = (grade.passed || soft) && !ended;
  const warned = Boolean(trajectory && !ended && dealWarned(trajectory));
  const upNext = advances && appState && trajectory ? nextStep(pathFor(curriculum, appState, trajectory)) : undefined;
  const proofTurn = (id: string | null | undefined) => (id ? record.transcript.find((turn) => turn.id === id && turn.speaker === 'buyer') : undefined);
  const headline = grade.passed ? (scene ? 'Capstone cleared.' : 'Boss defeated.') : curriculum.room.deal_desk.none;
  // The deal desk (Round 14, T3, 3 of 3): one line from the deal model replaces the score and the percent. It approves
  // the Year 1 commit once the buyer has proven the volume, or says why the deal is not moving.
  const priorSessions = (trajectory?.sessions ?? []).filter((session) => session.id !== record.id);
  const boardRows = dealBoard(curriculum, { sessions: priorSessions }, record);
  const economics = trajectory ? dealEconomics(curriculum, trajectory) : null;
  const needOf = (signal: SignalId) => needLabel(after, signal, signalLabel(signal), curriculum.room.board);
  const deskOutcome: DeskOutcome = {
    passed: grade.passed,
    soft,
    ended: ended ? after.label : null,
    sized: boardRows.find((row) => row.signal === 'metrics')?.state === 'proven',
    stage: after.stage,
    need: after.needs[0] ? needOf(after.needs[0]) : null,
    signerKnown: boardRows.find((row) => row.signal === 'economic_buyer')?.state === 'proven',
    walkedOutBy: walkoutRole ? nameOf(walkoutRole) : null,
    price: record.price
  };
  // The key win (Round 11, T6): the last buyer line that verified a signal you came for, in their words.
  const wonTurn = grade.targetSignals
    .filter((signal) => grade.bindings[signal].bars === 4)
    .map((signal) => proofTurn(grade.bindings[signal].transcript_turn_id))
    .filter((turn): turn is Turn => Boolean(turn))
    .sort((a, b) => record.transcript.indexOf(a) - record.transcript.indexOf(b))
    .at(-1);
  // Visible improvement (R2, E5): a retry says how far it moved from the last attempt at this meeting.
  const lastAttempt = trajectory?.sessions
    .filter((session) => session.id !== record.id && session.tier === record.tier && session.mode === record.mode && session.drillId === record.drillId)
    .at(-1);
  const improvedFrom = lastAttempt && grade.score > lastAttempt.score ? lastAttempt.score : null;
  // The next meeting's own table names and draws the person waiting there (Round 11, A-013), as its huddle will.
  // The Monday follow-up (R2, C14 / AG-UX-24): the buyer's own words from bound turns, the gaps, and who is next.
  const followUp = compileFollowUp({
    // The follow-up carries the deal's numbers once the buyer has proven the volume (Round 14, B-022).
    money:
      economics && boardRows.some((row) => row.signal === 'metrics' && row.state === 'proven')
        ? fillBoard(curriculum.room.follow_up.money_line, { amount: formatMoneyK(economics.yearOneK), pct: economics.yearOneSharePct, off: economics.discountPct > 0 ? fillBoard(curriculum.room.cost_sheet.off, { pct: economics.discountPct }) : '' })
        : null,
    // Who backs us, who signs and who we are up against stay in our notes. No seller mails those back to the buyer.
    signals: grade.targetSignals.filter((signal) => !OURS_ALONE.has(signal)),
    kept: grade.passed,
    bindings: grade.bindings,
    transcript: record.transcript,
    label: signalLabel,
    nameOf,
    // The next step in the email is what the buyer agreed, in their words (Round 12, T5, A-022): the steps or the paper
    // they set out in this meeting. A label like "Linh joins the next meeting" never goes to a buyer.
    next: (() => {
      const paper = grade.bindings.paper_process;
      const step = proofTurn(record.commitment?.turnId) ?? (paper?.bars === 4 ? proofTurn(paper.transcript_turn_id) : undefined);
      return step ? `“${step.content}” (${nameOf(step.speakerRole)})` : null;
    })()
  });

  const debriefSeats = seated(committeeSeats(
    scene,
    personas,
    [...castSpeakers, ...record.transcript.filter((t) => t.speaker === 'buyer' && t.speakerRole).map((t) => t.speakerRole)],
    away
  )).slice(0, 5);

  // The room pays it back (Round 13, T4): the module this meeting named paid off, or comes back before the retry.
  const debriefModule = !isBoss && trajectory ? moduleForMeeting(curriculum, trajectory, grade.targetSignals) : undefined;
  const outcome = moduleOutcome(debriefModule, grade.targetSignals, (signal) => grade.bindings[signal]?.bars === 4, Boolean(debriefModule && appState?.modules?.[debriefModule.id]));
  const continueHref = firstPass || soft ? beatHref(`/room/${tier}/drill-${drillIndex + 1}`) : (upNext?.href ?? '/path');

  const cardWords = curriculum.room.deal_card;
  const slippedText = after.slipped ? fillBoard(curriculum.room.forecast.slipped, { stage: after.slipped.from, n: after.slipped.meeting }) : null;
  const verdictBad = Boolean(room.walkedOut || !grade.passed);
  const verdict = economics ? deskLine(economics, deskOutcome, curriculum.room.deal_desk) : null;
  const approved = deskVerdict(deskOutcome) === 'approved';
  // Slipped is for a deal that fell a stage. A first meeting lost at Discovery had nowhere to fall: it is on hold.
  const stamp = deskStamp(deskVerdict(deskOutcome), Boolean(after.slipped));
  // The stamp comes down once, as the debrief opens: only a stamp you earned makes a sound.
  const stamped = Boolean(stamp && grade.passed && !isBoss);
  useEffect(() => {
    if (stamped) play('stamp', soundOn);
    // Only ever as it opens: turning sound on later must not replay it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const wonHere = new Set(grade.targetSignals.filter((signal) => grade.bindings[signal]?.bars === 4));
  const deltaRows = boardRows.filter((row) => row.moved || wonHere.has(row.signal)).slice(0, 3);
  const committedHere = record.commitment?.signal ?? null;
  // How Year 1 was worked out: once, when the buyer first sizes the deal, and again if a price answer changed it.
  const boardBefore = dealBoard(curriculum, { sessions: priorSessions });
  const sizedBefore = boardBefore.some((row) => row.signal === 'metrics' && row.state === 'proven');
  const working = economics && !ended && deskOutcome.sized && (!sizedBefore || (record.price?.pct ?? 0) > 0) ? moneyWorking(economics, curriculum.room.stakes.working) : null;
  const hasDeltaQuotes = deltaRows.some((row) => Boolean(row.quote));
  // A lost meeting names what it came for and did not get; a won one names what the next stage still needs.
  const stillOpen = !grade.passed
    ? grade.targetSignals.filter((signal) => !wonHere.has(signal)).map(signalLabel)
    : after.needs.length > 0
      ? after.needs.map(needOf)
      : undefined;
  const soWhat = isBoss
    ? headline
    : meetingDelta(
        boardRows.map((row) => ({ ...row, moved: wonHere.has(row.signal) || row.moved })),
        null,
        { won: cardWords.so_won, won_only: cardWords.so_won_only, slipped: cardWords.so_slipped, none: cardWords.so_none },
        stillOpen
      );
  const troubled = debriefSeats.filter((seat) => {
    if (room.walkedOut) return walkoutRole === seat.key;
    const posture = seatPostureFor(room, seat.key);
    return posture === 'guarded' || posture === 'checking_out' || posture === 'gone';
  });
  const wonOver = room.walkedOut ? [] : debriefSeats.filter((seat) => seatPostureFor(room, seat.key) === 'leaning_in');
  const allIn = !room.walkedOut && debriefSeats.length > 0 && debriefSeats.every((seat) => seatPostureFor(room, seat.key) === 'leaning_in');
  const mover = wonTurn ? nameOf(wonTurn.speakerRole) : walkoutRole ? nameOf(walkoutRole) : null;
  const roomBase = allIn
    ? fillBoard(cardWords.room_all, { n: debriefSeats.length })
    : fillBoard(cardWords.room_some, {
        detail: [...wonOver, ...troubled].map((seat) => `${nameOf(seat.key)} ${room.walkedOut && walkoutRole === seat.key ? curriculum.room.meeting_end.walked_out : curriculum.room.posture[seatPostureFor(room, seat.key)]}`).join(', ') || cardWords.room_open
      });
  const roomLine = mover && !roomBase.includes(mover) ? `${roomBase} · ${fillBoard(cardWords.room_moved, { name: mover })}` : roomBase;
  // Everyone at the table and how you left them (deal craft, 2026-12-26): a clean win has faces too, not only a walk-out.
  const leftAt = (key: string): FaceItem['tone'] => (troubled.some((seat) => seat.key === key) ? 'leak' : wonOver.some((seat) => seat.key === key) ? 'profit' : 'slate');
  const shift: FaceItem[] = debriefSeats.map((seat) => {
    const walked = room.walkedOut && walkoutRole === seat.key;
    const posture = seatPostureFor(room, seat.key);
    const note = walked ? curriculum.room.meeting_end.walked_out : curriculum.room.posture[posture];
    const tone = leftAt(seat.key);
    // Once one of them has walked out, the mood of the rest is not a reading anyone took.
    return {
      key: seat.key,
      name: nameOf(seat.key),
      role: shortRole(seat.role || seat.key),
      face: castOf(seat.key) ?? assignmentForRole(seat.key),
      ...(walked || !room.walkedOut ? { note } : {}),
      tone,
      posture: tone === 'leak' ? 'guarded' : tone === 'profit' ? 'leaning_in' : 'open'
    };
  });
  // The door closes: one line from somebody who stayed, about what this meeting did or did not prove.
  const closed = !isBoss && trajectory && !ended ? afterYouLeft(curriculum, trajectory, dealMeeting(tier, drillIndex), (signal) => heardAs(grade.bindings[signal]?.bars)) : null;
  const moverKey = debriefSeats.find((seat) => seat.key === (wonTurn?.speakerRole ?? walkoutRole))?.key;
  const others = debriefSeats.filter((seat) => seat.key !== moverKey);
  const whisperer = (closed?.state === 'proven' ? others.find((seat) => wonOver.includes(seat)) : others.find((seat) => troubled.includes(seat))) ?? others[0] ?? debriefSeats[0];
  const barBoard = boardRows;
  const barProven = barBoard.filter((row) => row.state === 'proven').length;
  // Every move by its own result: a lost meeting still shows the ones that worked.
  const strong = room.picks.map((pick) => pick.kind === 'elite');
  // What the seller walks into next: this same meeting when it was lost, else the one that follows.
  const nextUp = grade.passed || soft ? dealMeeting(tier, drillIndex) + 1 : dealMeeting(tier, drillIndex);
  const upcoming = isBoss || !trajectory || nextUp > DEAL_MEETINGS ? [] : meetingTargets(curriculum, trajectory, nextUp);
  // Why, and what next: three lines from the picks this meeting recorded (wave 4, 2026-12-22).
  const coach = coachRead(curriculum, {
    passed: grade.passed,
    walkedOut: room.walkedOut,
    picks: room.picks,
    transcript: record.transcript,
    targets: grade.targetSignals,
    won: wonHere,
    needs: after.needs,
    upcoming,
    missedBeats,
    price: record.price
  });
  const coachWords = curriculum.room.coach;
  // In Procurement the deal moves on dated steps, one a meeting, until the last one is agreed.
  const dated = after.dates && after.dates.agreed < after.dates.total ? `${after.label} · ${fillBoard(curriculum.room.board.dates, { n: after.dates.agreed, total: after.dates.total })}` : null;
  // What a slow meeting cost, in weeks (2026-12-26): the calendar with this meeting beside the one without it.
  const slowed = trajectory && !isBoss && !ended ? weeksLost(curriculum, trajectory, record.id) : 0;
  const stageAdvanced = after.stage > before.stage;
  const gateReadout = stageAdvanced
    ? `${before.label} complete → Deal advanced to ${after.label}`
    : (slippedText ?? (after.needs.length > 0 ? `Held in ${after.label} · needs ${after.needs.map(needOf).join(' and ')}` : (dated ?? `${after.label} cleared`)));

  return (
    <FocusScreen
      layout="stage"
      top={
        <div className="flow-bar border-b border-hairline">
          <div className="flow-bar-left">
            <Link href="/path" aria-label="Back to path" className="-ml-icon-inset grid h-11 w-11 shrink-0 place-items-center rounded-full text-slate hover:bg-deep lg:hover:bg-paper">
              <X className="h-6 w-6" aria-hidden="true" />
            </Link>
            <p className="t-small font-medium hidden shrink-0 sm:block">{kicker}</p>
          </div>
          <div className="flow-bar-center">
            {room.walkedOut ? (
              <p data-walked-out="" className="t-small font-medium text-ink">
                Walked out at move {room.picks.length}
              </p>
            ) : (
              <ProgressBar
                value={room.picks.length}
                max={room.picks.length}
                label="Moves in this meeting"
                caption={fillBoard(curriculum.room.coach.strong, { n: strong.filter(Boolean).length, total: strong.length })}
                marks={strong}
              />
            )}
          </div>
          <div className="flow-bar-right" />
        </div>
      }
    >
      <div className="mx-auto flex w-full flex-1 flex-col gap-4 py-4">
        <section data-debrief="" aria-label="Debrief" className="lit-set flex flex-col gap-4 rounded-card border border-tableHairline bg-paper p-5 shadow-sm lg:p-8">
          {isBoss ? (
            <p data-debrief-score="" className={`t-small font-medium ${grade.passed ? 'text-profit-ink' : 'text-leak-ink'}`}>
              <span className="tabular-nums">{grade.score}%</span>
              {improvedFrom !== null && <span data-improved=""> · Up from {improvedFrom}% last time</span>}
            </p>
          ) : (
            <div data-debrief-score="" data-deal-desk="" data-debrief-anchor="" className="flex items-start justify-between gap-4">
              <DebriefHeader
                status={`${curriculum.room.deal_desk.label} · ${verdict ?? ''}`}
                title={soWhat}
                tone={verdictBad ? 'leak' : approved ? 'profit' : 'ink'}
              />
              {/* No stamp where the desk decided nothing: an ended deal, or a won meeting on a deal it has not qualified yet. */}
              {/* The Deal Desk's inked stamp (2026-12-21, Benney's art): an earned verdict, not a caption. Decorative: the
                  status line above says it for screen readers. */}
              {stamp && (
                <img
                  data-desk-stamp={stamp}
                  {...stampArt(stamp)}
                  alt=""
                  aria-hidden="true"
                  className={`desk-stamp-art ${stamped ? 'animate-stamp' : ''}`}
                />
              )}
            </div>
          )}
          {working && (
            <p data-money-working="" className="t-small tabular-nums text-charcoal">
              {working}
            </p>
          )}
          {/* Red flags are part of the result: they fail a meeting at any score. */}
          {grade.autoFails.length > 0 && (
            <ul data-red-flags="" aria-label="Red flags" className="flex flex-col gap-1">
              {grade.autoFails.map((flag) => (
                <li key={flag.id} className="flex items-start gap-2 t-small font-medium text-leak-ink">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  {flag.label}
                </li>
              ))}
            </ul>
          )}
          {/* What moved: the stage, then each signal in one chip. Their quotes are in the meeting record. */}
          <div data-debrief-delta="" className="flex flex-col gap-3">
            {deltaCue && (
              <HintStrip id={deltaCue} title={deltaWords.title} body={deltaWords.body} onDismiss={() => completeOnboarding('onb_debrief_delta')} />
            )}
            <ul className="flex flex-wrap items-center gap-2" aria-label="What moved">
              {/* An ended deal says so in the deal desk line above, once. */}
              {!ended && <li
                data-stage-gate-readout=""
                className={`rounded-full px-3 py-1 text-small font-medium ${
                  stageAdvanced ? 'animate-stamp bg-profit-soft text-profit-ink' : slippedText ? 'bg-caution-soft text-caution-ink' : 'border border-hairline bg-paper text-charcoal'
                }`}
              >
                {gateReadout}
              </li>}
              {warned && (
                <li data-deal-warned="" className="rounded-full bg-leak-soft px-3 py-1 text-small font-medium text-leak-ink">
                  {curriculum.room.forecast.at_risk}
                </li>
              )}
              {trajectory && slowed > 0 && (
                <li data-weeks-lost="" className="rounded-full bg-caution-soft px-3 py-1 text-small font-medium text-caution-ink">
                  {fillBoard(curriculum.room.prep.weeks_lost, { weeks: calendarFacts({ late: slowed }).late })} · {calendarLine(dealCalendar(curriculum, trajectory), curriculum.room.calendar)}
                </li>
              )}
              {deltaRows.map((row) => (
                <li
                  key={row.signal}
                  data-debrief-signal={row.signal}
                  className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-paper px-3 py-1 text-small font-medium text-ink"
                >
                  {row.state === 'at_risk' ? (
                    <span className="h-2 w-2 shrink-0 rounded-full bg-caution" aria-hidden="true" />
                  ) : (
                    <Check className="h-3.5 w-3.5 shrink-0 text-profit-ink" strokeWidth={2.75} aria-hidden="true" />
                  )}
                  <span>
                    {row.label} ·{' '}
                    <Settles
                      from={row.state === 'proven' && boardBefore.some((was) => was.signal === row.signal && was.state === 'proven' && was.level === 'claimed') ? curriculum.room.board.claimed : null}
                      to={transitionOf(row, committedHere === row.signal, curriculum.room.board)}
                    />
                  </span>
                </li>
              ))}
            </ul>
            {record.plan && <PlanStrip plan={record.plan} />}
            {/* The room in its final light: the faces go cool once somebody has walked out. */}
            <div data-room-shift="" data-light={room.walkedOut ? 'cool' : 'even'} className="debrief-plate flex flex-col gap-5 pt-1 lg:pt-2">
              {wonTurn && (
                <WonQuote quote={wonTurn.content} name={nameOf(wonTurn.speakerRole)} role={shortRole(splitSpeaker(wonTurn.speakerRole).role || wonTurn.speakerRole)} face={castOf(wonTurn.speakerRole) ?? null} />
              )}
              <FaceStrip people={shift} label={coachWords.room} compact />
              {closed && whisperer && <DoorCloses name={nameOf(whisperer.key)} line={closed.line} />}
            </div>
          </div>
          {coach && (
            <section data-coach-read="" aria-label={coachWords.title}>
              <VpRead coach={coach} vp={vp} nameOf={nameOf} quoted={wonTurn?.content ?? null} ended={Boolean(ended)} />
            </section>
          )}
          <div className="flex flex-col gap-3 border-t border-hairline pt-4 sm:flex-row sm:items-center sm:justify-between">
            {advances && !canRetry ? (
              <p data-next-meeting="" className="t-small font-medium text-charcoal">
                {fillBoard(cardWords.up_next, { title: upNext?.title ?? 'Deal review' })}
              </p>
            ) : ended ? (
              <span />
            ) : (
              <Link href="/path" className="t-small font-medium text-ink hover:underline">Back to my path</Link>
            )}
            <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center">
              {canRetry ? (
                <button type="button" data-debrief-cta="" onClick={() => { completeOnboarding('onb_debrief_delta'); onRetry?.(missedBeats); }} className="btn-primary sm:w-auto sm:px-8">
                  <Repeat className="h-4 w-4" aria-hidden="true" /> Retry {missedBeats.length === 1 ? 'missed move' : `${missedBeats.length} missed moves`}
                </button>
              ) : ended ? (
                <Link href="/path" data-debrief-cta="" className="btn-primary w-full sm:w-auto sm:px-8">
                  {curriculum.room.loss_review.see} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              ) : advances ? (
                <>
                  <Link href={continueHref} data-debrief-cta="" onClick={() => completeOnboarding('onb_debrief_delta')} className="btn-primary w-full sm:order-2 sm:w-auto sm:px-8">
                    Continue <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    <span className="hidden rounded-xs bg-paper/15 px-1.5 py-0.5 t-small font-medium text-paper sm:inline">Enter</span>
                  </Link>
                  {soft && (
                    <button type="button" data-meet-again="" onClick={() => { completeOnboarding('onb_debrief_delta'); onRetake(); }} className="btn-quiet w-full sm:order-1 sm:w-auto">
                      {curriculum.room.loss_review.again}
                    </button>
                  )}
                </>
              ) : (
                <button type="button" data-debrief-cta="" onClick={() => { completeOnboarding('onb_debrief_delta'); onRetake(); }} className="btn-primary sm:w-auto sm:px-8">
                  <Repeat className="h-4 w-4" aria-hidden="true" /> Try again
                </button>
              )}
            </div>
          </div>
          {/* Everything else about the meeting, folded: the quotes, the room, the board, the email and the share link. */}
          <details open={ledger} data-meeting-record="" data-board-strip="" className="group">
            <summary
              data-deal-pulse=""
              onClick={(event) => {
                event.preventDefault();
                setLedger((open) => !open);
              }}
              className="flex min-h-tap cursor-pointer list-none items-center justify-between gap-3 rounded-tile border border-hairline bg-paper px-4 py-2 transition hover:border-forest"
            >
              <span className="t-small font-medium text-charcoal">{coachWords.record}</span>
              <span className="inline-flex items-center gap-2">
                <ProofMeter
                  bar
                  accent={COLOR.forest.DEFAULT}
                  label={fillBoard(cardWords.proven_of, { n: barProven, total: barBoard.length })}
                  dots={boardRows.map((row) => ({
                    key: row.signal,
                    proven: row.state === 'proven',
                    fresh: Boolean(row.moved && row.state === 'proven')
                  }))}
                />
                <ChevronDown className="h-4 w-4 shrink-0 text-slate transition duration-quick ease-settle group-open:rotate-180" aria-hidden="true" />
              </span>
            </summary>
            <div className="flex flex-col gap-4 pt-4">
              {wonTurn && !hasDeltaQuotes && (
                <WonLine turn={wonTurn} name={nameOf(wonTurn.speakerRole)} role={shortRole(splitSpeaker(wonTurn.speakerRole).role || wonTurn.speakerRole)} cast={castOf(wonTurn.speakerRole) ?? null} />
              )}
              {deltaRows.length > 0 && (
                <ul className="flex flex-col gap-2">
                  {deltaRows.map((row) => {
                    const isRisk = row.state === 'at_risk';
                    return (
                      <li
                        key={row.signal}
                        data-debrief-signal={row.signal}
                        className={`flex flex-col gap-1 rounded-tile border px-3 py-2 ${
                          isRisk ? 'border-caution/40 bg-caution-soft/40' : 'border-profit/30 bg-paper'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 t-small font-medium text-ink">
                            {isRisk ? (
                              <span className="h-2 w-2 shrink-0 rounded-full bg-caution" aria-hidden="true" />
                            ) : (
                              <Check className="h-3.5 w-3.5 shrink-0 text-profit-ink" strokeWidth={2.75} aria-hidden="true" />
                            )}
                            <span>{row.label}</span>
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-small font-medium ${
                              isRisk ? 'bg-caution-soft text-caution-ink' : 'bg-profit-soft text-profit-ink'
                            }`}
                          >
                            {transitionOf(row, committedHere === row.signal, curriculum.room.board)}
                          </span>
                        </div>
                        {row.quote && (
                          <div className="flex flex-col gap-0.5">
                            <p className="t-spoken text-ink">“{row.quote}”</p>
                            {row.by && <p className="t-small font-medium text-slate">— {nameOf(row.by)}</p>}
                          </div>
                        )}
                        {isRisk && row.retestReason && (
                          <p className="t-small font-medium text-caution-ink">{row.retestReason}</p>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
              {debriefSeats.length > 0 && (
                <div className="flex flex-col gap-3">
                  <p data-room-line="" className="t-small font-medium text-ink">{roomLine}</p>
                </div>
              )}
              {debriefModule && outcome === 'paid' && (
                <p data-module-paid="" className="t-small font-medium text-profit-ink">
                  {fillBoard(curriculum.room.modules.paid, { title: debriefModule.title })}
                </p>
              )}
              {debriefModule && outcome === 'replay' && (
                <Link href={moduleHref(debriefModule.id)} data-module-replay="" className="inline-flex t-small font-medium text-ink hover:underline">
                  {fillBoard(curriculum.room.modules.replay, { title: debriefModule.title })}
                </Link>
              )}
              <DealBoard rows={boardRows} words={curriculum.room.board} nameFor={nameOf} highlight={grade.targetSignals} />
              {!isBoss && (
                <div className="flex flex-wrap items-start gap-4 border-t border-hairline pt-4">
                  <FollowUpCard followUp={followUp} compact />
                  {grade.passed && (
                    <button type="button" data-challenge-share="" onClick={() => void shareMeeting()} className="inline-flex min-h-tap items-center t-small font-medium text-ink hover:underline">
                      {shared ? curriculum.room.share.done : cardWords.share_label}
                    </button>
                  )}
                </div>
              )}
            </div>
          </details>
        </section>
      </div>
    </FocusScreen>
  );
}

/** Where a signal stands after this meeting, in the deal board's own words: Said once, Confirmed twice, Dated step or Re-test. */
function transitionOf(row: Pick<BoardRow, 'state' | 'level'>, committed: boolean, words: Record<ProofLevel | 'at_risk', string>): string {
  // A dated step outranks a quote: it is what the buyer agreed to do.
  if (committed) return words.committed;
  if (row.state === 'at_risk') return words.at_risk;
  return words[row.level ?? 'claimed'];
}

/** One line on why a drill did not pass: the open signals first, since they block a pass at any score. */
export function failReason(grade: { score: number; verifiedCount: number; targetSignals: readonly unknown[] }): string {
  const open = grade.targetSignals.length - grade.verifiedCount;
  if (open > 0) return open === 1 ? '1 signal not proven. Every signal must be won to pass.' : `${open} signals not proven. Every signal must be won to pass.`;
  return grade.score < 75 ? 'Score 75% to pass.' : 'Score higher to pass.';
}

const OURS_ALONE: ReadonlySet<SignalId> = new Set<SignalId>(['champion', 'economic_buyer', 'competition', 'decision_process']);

/** The follow-up a seller sends after the call, ready to copy (zero typing). */
function FollowUpCard({ followUp, compact = false }: { followUp: FollowUp; compact?: boolean }) {
  const words = loadCurriculum().room.follow_up;
  const [copied, setCopied] = useState(false);
  // Folded behind Copy for Monday (Round 11, T6): the note is there when you want it, not a wall of text beside the win.
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), MOTION.beat.titleCard);
    return () => window.clearTimeout(timer);
  }, [copied]);
  const copy = () => {
    void navigator.clipboard?.writeText(followUpText(followUp, words)).then(() => setCopied(true));
  };
  const toggle = () => {
    setOpen((current) => !current);
    if (compact) copy();
  };
  return (
    <div data-follow-up="" className={compact ? 'flex flex-col items-start gap-2' : 'flex flex-col gap-3 rounded-panel border border-hairline bg-paper p-5 shadow-sm'}>
      <button
        type="button"
        data-follow-up-toggle=""
        aria-expanded={open}
        onClick={toggle}
        className="inline-flex min-h-tap items-center t-small font-medium text-ink hover:underline"
      >
        {copied ? words.copied : compact ? loadCurriculum().room.deal_card.follow_email : words.title}
      </button>
      {open && <div className="flex flex-col gap-1.5 t-small text-charcoal">
        <p>{followUp.confirmed.length > 0 ? words.open : words.open_none}</p>
        {followUp.confirmed.map((item) => (
          <p key={item.signal} className="border-l-2 border-profit pl-3">
            <span className="font-medium text-ink">{item.label}:</span> <span className="italic">“{item.quote}”</span> <span className="text-slate">({item.by})</span>
          </p>
        ))}
        {followUp.confirmed.length === 0 && <p className="text-slate">{followUp.kept ? words.kept : words.none}</p>}
        {followUp.money && (
          <p data-follow-up-money="">
            {words.money} {followUp.money}
            {/* Our label, not the seller's words: it is never copied into the note. */}
            <span className="text-slate"> {loadCurriculum().room.economics.simulated}</span>
          </p>
        )}
        {followUp.gaps.length > 0 && (
          <p className="border-l-2 border-dashed border-rule-strong pl-3">
            {words.gaps} {followUp.gaps.map((gap) => gap.label).join(', ')}.
          </p>
        )}
        {followUp.next && (
          <p>
            {words.next} {followUp.next}
          </p>
        )}
      </div>}
    </div>
  );
}
