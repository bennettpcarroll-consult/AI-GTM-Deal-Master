'use client';

import Link from 'next/link';
import { ArrowRight, Check } from 'lucide-react';
import { PersonRow, briefFaces } from '@/components/brief/brief-people';
import { VendorBadge } from '@/components/ui';
import { anchorAnswer, anchorFor } from '@/lib/anchor';
import { dealBrief } from '@/lib/brief';
import { forecastFor, provenOutside } from '@/lib/forecast';
import { dealBoard } from '@/lib/deal-board';
import { championNote, dealEconomics, formatMoneyK, moneyLine } from '@/lib/deal-economics';
import { DealBoard } from './deal-board';
import type { Curriculum } from '@/lib/curriculum/load';
import type { SignalId, Tier } from '@/lib/curriculum/schema';
import { setUpRoom, whoIsNext } from '@/lib/deal-room';
import { castLookup } from '@/lib/role-archetypes';
import { moduleForMeeting, moduleHref } from '@/lib/modules';
import { DEAL_MEETINGS, dealMeeting, type PathNode } from '@/lib/path';
import { drillKey, type SessionRecord, type Trajectory } from '@/lib/store';

const fill = (template: string, values: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ''));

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

/** The last meeting on this path, answered in the anchor's own words: what it won and what is still missing. */
function lastAnswer(curriculum: Curriculum, trajectory: Trajectory, session: SessionRecord | undefined): string | null {
  if (!session || session.mode !== 'drill' || !session.drillId) return null;
  const drillIndex = curriculum.rubrics[session.tier].drills.findIndex((drill) => drill.id === session.drillId);
  if (drillIndex < 0) return null;
  const targets = meetingTargets(curriculum, trajectory, session.tier, drillIndex);
  return anchorAnswer(curriculum.room.huddle, targets, (signal) => session.bindings[signal]?.bars === 4, provenOutside(trajectory, session.tier, session.drillId));
}

/** A meeting that ended in the last two hours reads "Just now"; an older one is the last meeting. */
const JUST_NOW_MS = 2 * 60 * 60 * 1000;

/**
 * Where the last meeting left the deal (Round 11, T7: "you just finished that meeting, here's the next"): the buyer line
 * it won, who said it, and who it left cooled.
 */
function justNow(session: SessionRecord | undefined, nameFor: (speakerRole: string) => string) {
  if (!session || session.mode !== 'drill') return null;
  const won = Object.values(session.bindings)
    .filter((binding) => binding.bars === 4 && binding.transcript_turn_id)
    .map((binding) => session.transcript.find((turn) => turn.id === binding.transcript_turn_id && turn.speaker === 'buyer'))
    .filter((turn): turn is NonNullable<typeof turn> => Boolean(turn))
    .sort((a, b) => session.transcript.indexOf(a) - session.transcript.indexOf(b))
    .at(-1);
  return {
    fresh: Date.now() - new Date(session.createdAt).getTime() < JUST_NOW_MS,
    quote: won?.content ?? null,
    by: won ? nameFor(won.speakerRole) : null,
    cooled: (session.cold ?? []).map(nameFor)
  };
}

/**
 * Mission control (Round 10, T3; Round 9, T1; Round 11, T7). The deal's status at a glance on one 12-column grid: on the left the
 * account, the pulse (stage, signals proven, the meeting of the pillar), the next meeting named by its anchor, what the
 * last meeting left and one action; on the right what is at stake, who can stop it and why, and the rival in play with
 * our pivot. The market behind it lives on Skills (Round 13): the rival and the veto link to their modules.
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
  const words = curriculum.room.deal_card;
  const brief = dealBrief(curriculum, trajectory);
  const faces = briefFaces(curriculum, trajectory, brief);
  const veto = brief.people.find((person) => person.veto);
  const rival = brief.company?.rival;
  const pivot = rival ? brief.company?.rivals.find((card) => card.rival.id === rival.id)?.counter : undefined;
  const rubric = curriculum.rubrics[tier];
  // The forecast reads once per screen: here on the deal page, in the header everywhere else.
  const forecast = forecastFor(curriculum, trajectory);

  const drill = node.kind === 'drill' ? /\/drill-(\d+)$/.exec(node.href) : null;
  const drillIndex = drill ? Number(drill[1]) - 1 : -1;
  const n = drillIndex + 1;
  const drillId = drill ? rubric.drills[drillIndex]?.id : undefined;
  const tried = drillId ? trajectory.sessions.filter((session) => session.tier === tier && session.drillId === drillId) : [];
  const retry = tried.length > 0 && !(drillId && trajectory.drills[drillKey(tier, drillId)]?.passed);
  const anchor = drill ? anchorFor(curriculum.room.huddle, meetingTargets(curriculum, trajectory, tier, drillIndex), false, provenOutside(trajectory, tier, drillId)) : node.title;
  const lastSession = retry ? tried.at(-1) : trajectory.sessions.filter((session) => session.mode === 'drill').at(-1);
  const last = lastAnswer(curriculum, trajectory, lastSession);
  // A buyer is named the way the room names them: "Name, Role" by name, a seated role by its face's first name.
  const nameFor = (speakerRole: string) => {
    const comma = speakerRole.indexOf(', ');
    if (comma > 0) return speakerRole.slice(0, comma);
    return faces[speakerRole]?.firstName ?? speakerRole;
  };
  const now = justNow(lastSession, nameFor);
  // Who joins this meeting: someone the last one did not seat (Round 11, A-013, A-015).
  const joiner =
    drill && drillIndex > 0
      ? whoIsNext(curriculum, {
          clusterId: trajectory.clusterId,
          verticalId: trajectory.verticalId,
          ...(trajectory.seatId ? { seatId: trajectory.seatId } : {}),
          tier,
          mode: 'drill',
          drillIndex: drillIndex - 1
        })
      : null;
  const meta = [
    drill ? fill(words.meeting, { n: dealMeeting(tier, drillIndex), total: DEAL_MEETINGS }) : node.title,
    // Named from the next meeting's own table, as the debrief and the huddle name them.
    joiner?.joins ? fill(words.joins, { name: castLookup(joiner.seats, `${trajectory.clusterId}__${trajectory.verticalId}`)(joiner.role)?.firstName ?? nameFor(joiner.role) }) : null
  ].filter((part): part is string => Boolean(part));
  const economics = dealEconomics(curriculum, trajectory);
  const money = moneyLine(
    economics,
    dealBoard(curriculum, trajectory).some((row) => row.signal === 'metrics' && row.state === 'proven'),
    curriculum.room.economics,
    nameFor(economics.volumeHolder)
  );
  const action = drill ? fill(retry ? words.retry : words.prep, { n: dealMeeting(tier, drillIndex) }) : node.title;
  // One board (Round 12, T1): the eight signals replace the Signals count; the stage names what it needs next (T2).
  const boardWords = curriculum.room.board;
  const board = dealBoard(curriculum, trajectory);
  const ebRow = board.find((row) => row.signal === 'economic_buyer');
  // Between meetings (Round 14, T7): one note from the inside, from deal state. It takes the line under Just now, so the
  // unit stays two lines: what was said in the room, then what came back after it.
  const rowBy = (signal: string) => board.find((row) => row.signal === signal && row.state === 'proven')?.by ?? null;
  const sender = rowBy('champion') ?? rowBy('economic_buyer') ?? rowBy('metrics');
  const latestDrill = trajectory.sessions.filter((session) => session.mode === 'drill').at(-1);
  const walkedBy = latestDrill && !latestDrill.passed ? latestDrill.transcript.filter((turn) => turn.speaker === 'buyer').at(-1)?.speakerRole : undefined;
  const note = sender
    ? championNote(
        economics,
        {
          slippedBy: forecast.slipped && walkedBy ? nameFor(walkedBy) : null,
          sized: board.some((row) => row.signal === 'metrics' && row.state === 'proven'),
          signerKnown: ebRow?.state === 'proven',
          beforeProcurement: forecast.stage < 3
        },
        curriculum.room.champion_note
      )
    : null;
  const labelOf = (signal: string) => board.find((row) => row.signal === signal)?.label ?? signal;
  const pulse = [
    {
      label: words.stage,
      value: forecast.label,
      // A deal that slipped says so first (Round 14, T5): the stage it fell from and the meeting with no next step.
      sub: forecast.slipped
        ? fill(curriculum.room.forecast.slipped, { stage: forecast.slipped.from, n: forecast.slipped.meeting })
        : forecast.needs.length > 0
          ? fill(boardWords.needs, { signals: forecast.needs.map(labelOf).join(', ') })
          : undefined,
      slipped: Boolean(forecast.slipped)
    },
    // The signing limit is deal state (Round 14, T6, A-005, B-010, C-011): once the economic buyer has named it and the
    // 3-year commit passes it, the card says who must still sign.
    ...(ebRow?.state === 'proven' && economics.overLimit && economics.signingLimitK !== null
      ? [
          {
            label: words.signs,
            value: economics.coSigner,
            sub: fill(words.signs_sub, { name: ebRow.by ? nameFor(ebRow.by) : '', limit: formatMoneyK(economics.signingLimitK), amount: formatMoneyK(economics.threeYearK) }),
            slipped: false
          }
        ]
      : [])
  ];
  // The meeting ahead lights its own cells.
  const ahead = drill ? meetingTargets(curriculum, trajectory, tier, drillIndex) : [];
  // The next meeting names one module (Round 13, T3): the market lesson this meeting tests, one tap to Skills.
  const moduleWords = curriculum.room.modules;
  const prep = drill ? moduleForMeeting(curriculum, trajectory, ahead) : undefined;
  // What is at stake links to its modules (T5): the rival to its rival module, the veto to how the industry buys.
  const rivalModule = rival && brief.company ? `competition:${trajectory.clusterId}:${brief.company.seat.id}:${rival.id}` : undefined;
  const vetoModule = `market:${trajectory.verticalId}`;

  return (
    <section data-deal-card="" aria-label="Your deal" className="lit-set grid grid-cols-1 gap-6 rounded-card border border-tableHairline p-5 shadow-sm lg:grid-cols-12 lg:gap-8 lg:p-8">
      {/* One descending order (Round 11, C-009): where you are, the one title, what just happened, the one action, then the
          pulse. Our position waits in Market intel. */}
      <div className="flex min-w-0 flex-col gap-5 lg:col-span-8">
        <div className="flex flex-col gap-2">
          <p className="t-small font-medium text-slate">
            {brief.account.name}
            {/* One money line (Round 14, T1): the Year 1 commit once the buyer has proven the volume, else who holds it. */}
            <span data-deal-money="" className="tabular-nums"> · {money}</span>
            {meta.map((part) => (
              <span key={part}> · {part}</span>
            ))}
          </p>
          <h1 data-anchor-line="" className="t-title text-ink">
            {anchor}
          </h1>
        </div>

        {(now || last) && (
          // One tight unit (Benney, 2026-12-14): when, who and their line in at most two lines, then the answer in one.
          <div data-just-now="" className={`flex flex-col gap-1 border-l-2 border-tableHairline pl-4 ${now?.fresh ? 'animate-rise' : ''}`}>
            {now?.quote ? (
              <p className="line-clamp-2 t-body text-ink">
                <span className="t-small font-medium text-slate">
                  {now.fresh ? words.just_now : words.last_label} · {now.by}
                </span>{' '}
                “{now.quote}”
              </p>
            ) : (
              <p className="t-small font-medium text-slate">{now?.fresh ? words.just_now : words.last_label}</p>
            )}
            {note && sender ? (
              <p data-champion-note="" className="t-small text-charcoal">
                <span className="font-medium text-slate">{fill(curriculum.room.champion_note.from, { name: nameFor(sender) })}</span> · {note}
              </p>
            ) : (
              last && (
                <p data-deal-memory="" className="t-small text-charcoal">
                  {last}
                  {now && now.cooled.length > 0 ? ` ${fill(words.cooled, { name: now.cooled.join(' and ') })}` : ''}
                </p>
              )
            )}
          </div>
        )}

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <Link href={node.href} data-deal-action="" className="btn-primary sm:w-auto sm:px-10">
            <span>{action}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          {prep && (
            <Link href={moduleHref(prep.id)} data-deal-module="" className="inline-flex items-center gap-1 t-small font-medium text-ink hover:underline">
              {played[prep.id] ? <Check className="h-4 w-4 text-profit-ink" aria-label="Played" /> : null}
              <span>{fill(moduleWords.prep, { title: prep.title })}</span>
            </Link>
          )}
        </div>

        {/* Fixed columns (Benney, 2026-12-14): each stat keeps its width, so a missing one leaves no gap and nothing shifts. */}
        <div className="flex flex-col gap-4 border-t border-tableHairline pt-4">
          <dl data-deal-pulse="" className="flex flex-wrap gap-x-12 gap-y-3">
            {pulse.map((item) => (
              <div key={item.label} className="flex min-w-28 flex-col gap-1">
                <dt className="t-small font-medium text-slate">{item.label}</dt>
                <dd className="t-body font-medium tabular-nums text-ink">{item.value}</dd>
                {item.sub && <dd data-stage-needs="" {...(item.slipped ? { 'data-slipped': '' } : {})} className={`t-small ${item.slipped ? 'text-leak-ink' : 'text-slate'}`}>{item.sub}</dd>}
              </div>
            ))}
          </dl>
          <DealBoard rows={board} words={boardWords} nameFor={nameFor} highlight={ahead} />
        </div>
      </div>

      {(veto || rival) && (
        <div data-deal-stakes="" className="flex min-w-0 flex-col gap-5 border-t border-tableHairline pt-5 lg:col-span-4 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
          <p className="t-small font-medium text-slate">{words.stakes}</p>
          <ul className="flex flex-col gap-5" aria-label={words.stakes}>
            {veto && (
              <li className="flex flex-col gap-2">
                <ul>
                  <PersonRow person={veto} face={faces[veto.name]} />
                </ul>
                {/* One alignment rule in the rail: every line sits on the text column beside its face or badge. */}
                {brief.veto.reason && (
                  <p data-veto-reason="" className="pl-12 t-small text-charcoal">
                    {brief.veto.reason}
                  </p>
                )}
                <Link href={moduleHref(vetoModule)} data-veto-module="" className="ml-12 inline-flex items-center gap-1 self-start t-small font-medium text-ink hover:underline">
                  {fill(moduleWords.title_market, { industry: curriculum.verticals[trajectory.verticalId]?.short_name ?? '' })}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </li>
            )}
            {rival && (
              <li data-rival-pivot="" className="flex items-start gap-3">
                <span className="grid w-9 shrink-0 place-items-center">
                  <VendorBadge id={rival.id} alt={rival.name} size="sm" />
                </span>
                <span className="flex min-w-0 flex-col gap-1">
                  <span className="t-small font-medium text-ink">{fill(words.rival, { rival: rival.name })}</span>
                  {pivot && <span className="t-small text-charcoal">{pivot}</span>}
                  {rivalModule && (
                    <Link href={moduleHref(rivalModule)} data-rival-module="" className="inline-flex items-center gap-1 self-start t-small font-medium text-ink hover:underline">
                      {fill(moduleWords.title_competition, { rival: rival.name })}
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  )}
                </span>
              </li>
            )}
          </ul>
        </div>
      )}
    </section>
  );
}
