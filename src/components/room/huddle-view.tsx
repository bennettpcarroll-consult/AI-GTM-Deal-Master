'use client';

import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import { ChevronRight, MessageSquareWarning, Repeat, X, Zap } from 'lucide-react';
import { loadCurriculum } from '@/lib/curriculum/load';
import { SIGNAL_IDS, type SignalId, type Tier } from '@/lib/curriculum/ids';
import { carryFrom, committeeSeats, prepReach, setUpRoom, whoIsNext, type ArcScene } from '@/lib/deal-room';
import { BriefSheet } from '../brief/brief-sheet';
import { TableStrip } from '../reveal/table-strip';
import type { SeatTagInfo } from '../reveal/seat-tag';
import { Huddle } from '../reveal/huddle';
import { meetingMission } from '@/lib/deal-mission';
import type { AccountPod } from '@/lib/account-pod';
import { legalLine } from '@/lib/after-you-left';
import { prepAsk, sheetCaught, type PrepOption } from '@/lib/meeting-prep';
import { forecastFor } from '@/lib/forecast';
import { dealBoard, fillBoard } from '@/lib/deal-board';
import { dealBrief } from '@/lib/brief';
import { DealHairline } from '../deal-hairline';
import { costSheet, dealEconomics, formatMoneyK } from '@/lib/deal-economics';
import { DealBoard } from '../deal-board';
import { type FieldSignal } from '@/lib/field-signals';
import { FieldSignalLine } from '../field-signal';
import { dealMeeting } from '@/lib/path';
import { type Trajectory } from '@/lib/store';
import { moduleForMeeting, moduleHref } from '@/lib/modules';
import type { BetweenMeetings as BetweenMade } from '@/lib/between';
import { betweenLines } from '@/lib/between-cast';
import { FocusScreen } from '../ui';
import { SceneBackdrop } from '../scene-backdrop';
import { completeOnboarding, HintStrip, useOnboardingCue } from '../onboarding';
import { fillCue } from '@/lib/onboarding';
import { preload } from 'react-dom';
import { resolveRoomStage, SHARED_LAYERS } from '@/lib/room-stages';
import { publicAsset } from '@/lib/logos';

/** One stop before every meeting: who is in the room, what to win, the one pick, then Walk in. */
export function HuddleView({
  trajectory,
  tier,
  drillIndex,
  isBoss,
  coldName,
  carry,
  between,
  memoryName,
  lastMeeting,
  meetingModule,
  modulePlayed,
  prepOptions,
  picked,
  rival,
  yearOne,
  huddlePicked,
  economics,
  briefTip,
  roomControls,
  signalLabel,
  setup,
  briefSeats,
  accountSeed,
  tagsFor,
  pod,
  headline,
  fieldSignal,
  scene,
  color,
  tint,
  onFullCapstone,
  hints,
  mission,
  huddleCue,
  podNames,
  onSelect,
  onWalkIn
}: {
  trajectory: Trajectory;
  tier: Tier;
  drillIndex: number;
  isBoss: boolean;
  /** Who the last meeting left guarded, by first name. */
  coldName: string | null;
  carry: ReturnType<typeof carryFrom>;
  /** The event answered just before this meeting, when there was one. */
  between?: BetweenMade;
  memoryName: (role: string) => string;
  lastMeeting: { targets: SignalId[]; next: ReturnType<typeof whoIsNext> } | null;
  meetingModule: ReturnType<typeof moduleForMeeting>;
  modulePlayed: boolean;
  prepOptions: PrepOption[];
  picked: PrepOption | null;
  /** Who the deal is played against, by name. */
  rival: string | null;
  yearOne: string | null;
  huddlePicked: boolean;
  economics: ReturnType<typeof dealEconomics>;
  briefTip: ReactNode;
  roomControls: ReactNode;
  signalLabel: (signal: SignalId) => string;
  setup: ReturnType<typeof setUpRoom>;
  briefSeats: ReturnType<typeof committeeSeats>;
  accountSeed: string;
  tagsFor: (list: { key: string; name: string; role: string }[]) => Record<string, SeatTagInfo>;
  pod: AccountPod;
  headline: string;
  fieldSignal?: FieldSignal;
  scene?: ArcScene | null;
  color: string;
  tint: string;
  onFullCapstone?: () => void;
  hints: boolean;
  mission: ReturnType<typeof meetingMission> | null;
  huddleCue: ReturnType<typeof useOnboardingCue>;
  podNames: { se: string; rvp: string };
  onSelect: (id: string) => void;
  onWalkIn: () => void;
}) {
  const curriculum = loadCurriculum();
  const vertical = curriculum.verticals[trajectory.verticalId];
  const rubric = curriculum.rubrics[tier];
  const drill = rubric.drills[drillIndex];
  const onboardingWords = curriculum.room.onboarding;
  const fill = fillBoard;
  const [ledger, setLedger] = useState(false);
  // The deal's room and the shared tabletop load during the huddle, so Walk in lands on a whole room.
  const huddleStage = resolveRoomStage({ dealId: trajectory.id, verticalId: vertical.id });
  for (const image of [huddleStage.background, SHARED_LAYERS.tableForeground]) {
    preload(publicAsset(image.desktop), { as: 'image', fetchPriority: 'low', imageSrcSet: `${publicAsset(image.mobile)} 960w, ${publicAsset(image.desktop)} 1920w`, imageSizes: '100vw' });
  }
  const firstRoom = trajectory.sessions.length === 0;
  const retry = !isBoss && trajectory.sessions.some((session) => session.tier === tier && session.drillId === (drill?.id ?? null) && !session.passed);
  // No percent in the huddle (Round 14, B-018): the rule in words; the deal desk speaks on the debrief.
  const rules = isBoss ? 'No coaching. Zero red flags.' : 'Every move stands. Win every signal, most moves right first time.';
  const huddleCopy = curriculum.room.huddle;
  const prevDrillId = rubric.drills[drillIndex - 1]?.id ?? null;
  const prevSession = drillIndex > 0
    ? [...trajectory.sessions].reverse().find((session) => session.tier === tier && session.mode === 'drill' && session.drillId === prevDrillId)
    : undefined;
  // What the last meeting left open carries in as the RVP's risk line (Round 8, T2): nothing is said twice, nothing is dropped.
  // Only that meeting's own targets (Round 11, B-018): a clean pass leaves nothing "still open".
  const openPrev = prevSession
    ? Object.entries(prevSession.bindings)
        .filter(([id, binding]) => binding.bars < 4 && (lastMeeting?.targets.includes(id as SignalId) ?? true))
        .map(([id]) => signalLabel(id as SignalId).toLowerCase())
    : [];
  // Said once (Round 10, A-023, B-007): the Deal page carries our position, the veto and why, and the rival's pivot,
  // so the huddle says only what is new. The RVP speaks when the last meeting left something (the deal remembers,
  // Round 7); before the first meeting the SE's one question is the whole huddle.
  const rvpLines = isBoss
    ? [rubric.boss_fight.learner_brief]
    : between
    ? // What waited is the risk today, so the RVP says that and nothing about the meeting before it.
      betweenLines(trajectory, between)
    : [
        coldName
          ? fill(curriculum.room.memory.breakout, { name: coldName, n: carry?.meeting ?? dealMeeting(tier, drillIndex) - 1 })
          : carry?.quote
            ? `${fill(curriculum.room.memory.won, { name: memoryName(carry.quote.speakerRole) })} “${carry.quote.content}”`
            : null,
        openPrev.length > 0 ? fill(huddleCopy.open, { signals: openPrev.slice(0, 2).join(' and ') }) : null,
        lastMeeting?.next?.joins ? fill(huddleCopy.joins, { name: memoryName(lastMeeting.next.role) }) : null,
        meetingModule && modulePlayed ? `${fill(curriculum.room.modules.huddle_carry, { title: meetingModule.title })} ${meetingModule.carry}` : null
      ].filter((line): line is string => Boolean(line));
  // Whoever proved something at the last table and did not leave it guarded. Said in the past: today they start open.
  const last = isBoss ? undefined : trajectory.sessions.filter((session) => session.mode === 'drill').at(-1);
  const leaned = last?.passed
    ? Object.values(last.bindings).flatMap((binding) => {
        const by = binding.bars === 4 ? last.transcript.find((turn) => turn.id === binding.transcript_turn_id)?.speakerRole : undefined;
        return by && !last.cold?.includes(by) ? [by] : [];
      })
    : [];
  // The SE asks this meeting's own question (2026-12-26, meeting-prep.ts). A capstone has none.
  const meetingN = dealMeeting(tier, drillIndex);
  const ask = isBoss ? null : prepAsk(setup.rc, meetingN, rival);
  const legalSays = isBoss ? null : legalLine(curriculum, trajectory, meetingN);
  const options = isBoss ? [] : prepOptions.map((option) => ({ id: option.id, label: option.title, note: option.anchor }));
  // What the pick does, by name: who it wins back, and who it leaves asking. The choice has a cost you can see before you walk in.
  const reach = picked && prepReach(setup.rc, picked.covers);
  const reachWords = curriculum.room.prep;
  const leftGuarded = picked && setup.rc.guarded?.find((who) => who !== picked.who);
  const reply = picked && [
    picked.line,
    picked.who && setup.rc.guarded?.includes(picked.who) ? fill(reachWords.back, { ready: memoryName(picked.who) }) : null,
    leftGuarded ? fill(reachWords.guarded, { name: memoryName(leftGuarded) }) : null,
    reach?.open && reach.open !== leftGuarded ? fill(reachWords.open, { open: memoryName(reach.open) }) : null
  ].filter(Boolean).join(' ');
  // Catch the row (Round 14, T8): once the deal is sized, the SE's cost sheet shows its three rows and one is wrong. Once a deal.
  const ebBy = dealBoard(curriculum, trajectory).find((row) => row.signal === 'economic_buyer' && row.state === 'proven')?.by;
  const sheet =
    picked?.sheet && yearOne && ebBy && !sheetCaught(setup.rc, trajectory.pod?.delegatedAssets, meetingN)
      ? costSheet(economics, memoryName(ebBy), curriculum.room.cost_sheet, curriculum.room.deal_desk)
      : null;

  return (
    // The huddle stands in its own scene: the frame lets the scene show through, cards over it read as folio.
    <div className="scene relative isolate bg-deep">
      <SceneBackdrop scene="huddle" />
      <FocusScreen
        layout="stage"
        top={
          <div className="flow-bar border-b border-hairline">
            <div className="flow-bar-left">
              <Link href="/path" aria-label="Close" className="-ml-icon-inset grid h-11 w-11 shrink-0 place-items-center rounded-full text-slate hover:bg-deep lg:hover:bg-paper">
                <X className="h-6 w-6" aria-hidden="true" />
              </Link>
              <BriefSheet trajectory={trajectory} tip={briefTip} />
            </div>
            {/* No progress before the meeting starts (Round 12, C-012): the huddle names which meeting; the bar waits for Walk in. */}
            <div className="flow-bar-center" />
            <div className="flow-bar-right">{roomControls}</div>
          </div>
        }
      >
        <div className="flex w-full flex-1 flex-col gap-4">
          <DealHairline
            account={dealBrief(curriculum, trajectory).account.name}
            figure={yearOne ? fillBoard(curriculum.room.deal_card.y1, { amount: formatMoneyK(economics.yearOneK) }) : curriculum.room.deal_card.year_open}
            stage={forecastFor(curriculum, trajectory).label}
            proven={dealBoard(curriculum, trajectory).filter((row) => row.state === 'proven').length}
            total={SIGNAL_IDS.length}
            slipped={Boolean(forecastFor(curriculum, trajectory).slipped)}
            closedWon={forecastFor(curriculum, trajectory).label === 'Closed won'}
            ledgerOpen={ledger}
            onLedger={() => setLedger((open) => !open)}
          />
          {ledger && (
            <DealBoard rows={dealBoard(curriculum, trajectory)} words={curriculum.room.board} nameFor={memoryName} highlight={[]} />
          )}
          <Huddle
            label={fill(huddleCopy.label, { n: dealMeeting(tier, drillIndex) })}
            anchor={headline}
            faces={<TableStrip seats={briefSeats} state={setup.state} spoken={[]} preview accountSeed={accountSeed} tags={tagsFor(briefSeats)} leaned={leaned} />}
            rvp={pod.members.rvp}
            rvpLines={rvpLines}
            se={pod.members.se}
            legal={legalSays ? { member: pod.members.deal_desk, line: legalSays } : null}
            ask={ask}
            options={options}
            selectedId={picked?.id ?? null}
            onSelect={onSelect}
            reply={reply}
            sheet={sheet ? { ...sheet, title: curriculum.room.cost_sheet.title, ask: curriculum.room.cost_sheet.ask, right: curriculum.room.cost_sheet.right, notThat: curriculum.room.cost_sheet.not_that } : null}
            ready={huddlePicked}
            footer={
              <>
                {meetingModule && !modulePlayed && (
                  <Link href={moduleHref(meetingModule.id)} data-huddle-module="" className="inline-flex items-center gap-1 t-small font-medium text-ink hover:underline">
                    <span>{fill(curriculum.room.modules.prep, { title: meetingModule.title })}</span>
                    <ChevronRight className="h-4 w-4 shrink-0 text-slate" aria-hidden="true" />
                  </Link>
                )}
                {fieldSignal && <FieldSignalLine signal={fieldSignal} />}
                {scene && <ArcBrief scene={scene} color={color} tint={tint} onFullCapstone={onFullCapstone} />}
                {hints && (firstRoom || retry) && <p className="t-small text-slate">{rules}</p>}
                {isBoss && <p className="t-small text-slate">{rules}</p>}
              </>
            }
            walkIn={huddleCopy.walk_in}
            onWalkIn={onWalkIn}
            conditions={(mission?.targets ?? []).map((signal) => ({ signal, label: signalLabel(signal), retest: Boolean(mission?.retest.includes(signal)) }))}
            retestLabel={curriculum.room.deal_card.retest}
            hint={
              huddleCue && firstRoom ? (
                <HintStrip
                  id={huddleCue}
                  title={onboardingWords.huddle_strategy.title}
                  body={fillCue(onboardingWords.huddle_strategy.body, podNames)}
                  onDismiss={() => completeOnboarding('onb_huddle_strategy')}
                />
              ) : null
            }
          />
        </div>
      </FocusScreen>
    </div>
  );
}

/** The pillar idea for a drill, or the curveball and variant for a capstone. */
function ArcBrief({ scene, color, tint, onFullCapstone }: { scene: ArcScene; color: string; tint: string; onFullCapstone?: () => void }) {
  // A drill's pillar idea sits as one quiet line under the cast, so the mission stays the loudest thing on the brief.
  if (scene.kind === 'drill') return null;
  return (
    <section className="mt-5 flex flex-col gap-3" aria-label="Capstone">
      {scene.curveball && scene.variant !== 'retry' && (
        <div className="flex items-start gap-3 rounded-panel bg-leak-soft p-4">
          <MessageSquareWarning className="mt-0.5 h-5 w-5 shrink-0 text-leak-ink" aria-hidden="true" />
          <p className="flex flex-col gap-0.5">
            <span className="t-small font-medium">Curveball</span>
            <span className="t-body text-charcoal">{scene.curveball}</span>
          </p>
        </div>
      )}
      {scene.variant === 'fast' && (
        <div className="flex items-start gap-3 rounded-panel p-4" style={{ background: tint }}>
          <Zap className="mt-0.5 h-5 w-5 shrink-0" style={{ color }} aria-hidden="true" />
          <p className="flex flex-1 flex-col gap-1">
            <span className="text-body font-medium">Fast track: {scene.beats.length} moves</span>
            <span className="t-small">You landed every drill move first time, so you only play the core moves.</span>
            {onFullCapstone && (
              <button type="button" onClick={onFullCapstone} className="mt-1 self-start t-body font-medium text-ink underline">
                Play the full capstone instead
              </button>
            )}
          </p>
        </div>
      )}
      {scene.variant === 'retry' && (
        <div className="flex items-start gap-3 rounded-panel p-4" style={{ background: tint }}>
          <Repeat className="mt-0.5 h-5 w-5 shrink-0" style={{ color }} aria-hidden="true" />
          <p className="flex flex-col gap-0.5">
            <span className="text-body font-medium">Only the {scene.beats.length === 1 ? 'move' : `${scene.beats.length} moves`} you missed</span>
            <span className="t-small">Land {scene.beats.length === 1 ? 'it' : 'them'} first time to clear the capstone.</span>
          </p>
        </div>
      )}
    </section>
  );
}
