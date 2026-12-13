'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import { PersonRow, briefFaces } from '@/components/brief/brief-people';
import { VendorBadge } from '@/components/ui';
import { anchorAnswer, anchorFor } from '@/lib/anchor';
import { dealBrief } from '@/lib/brief';
import { forecastFor } from '@/lib/forecast';
import type { Curriculum } from '@/lib/curriculum/load';
import type { SignalId, Tier } from '@/lib/curriculum/schema';
import { setUpRoom } from '@/lib/deal-room';
import type { PathNode } from '@/lib/path';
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
  return anchorAnswer(curriculum.room.huddle, targets, (signal) => session.bindings[signal]?.bars === 4);
}

/**
 * Mission control (Round 10, T3; Round 9, T1). The deal's status at a glance on one 12-column grid: on the left the
 * account, the pulse (stage, signals proven, the meeting of the pillar), the next meeting named by its anchor, what the
 * last meeting left and one action; on the right what is at stake, who can stop it and why, and the rival in play with
 * our pivot. Intel nests below it (DealIntel), so the player never assembles the deal from tabs.
 */
export function DealCard({
  curriculum,
  trajectory,
  tier,
  node,
  extra
}: {
  curriculum: Curriculum;
  trajectory: Trajectory;
  tier: Tier;
  node: PathNode;
  extra?: ReactNode;
}) {
  const words = curriculum.room.deal_card;
  const brief = dealBrief(curriculum, trajectory);
  const faces = briefFaces(curriculum, trajectory, brief);
  const veto = brief.people.find((person) => person.veto);
  const rival = brief.company?.rival;
  const pivot = rival ? brief.company?.rivals.find((card) => card.rival.id === rival.id)?.counter : undefined;
  const position = brief.company?.narrative ?? brief.account.situation;
  const rubric = curriculum.rubrics[tier];
  // The forecast reads once per screen: here on the deal page, in the header everywhere else.
  const forecast = forecastFor(curriculum, trajectory);

  const drill = node.kind === 'drill' ? /\/drill-(\d+)$/.exec(node.href) : null;
  const drillIndex = drill ? Number(drill[1]) - 1 : -1;
  const n = drillIndex + 1;
  const drillId = drill ? rubric.drills[drillIndex]?.id : undefined;
  const tried = drillId ? trajectory.sessions.filter((session) => session.tier === tier && session.drillId === drillId) : [];
  const retry = tried.length > 0 && !(drillId && trajectory.drills[drillKey(tier, drillId)]?.passed);
  const anchor = drill ? anchorFor(curriculum.room.huddle, meetingTargets(curriculum, trajectory, tier, drillIndex)) : node.title;
  const last = lastAnswer(curriculum, trajectory, retry ? tried.at(-1) : trajectory.sessions.filter((session) => session.mode === 'drill').at(-1));
  const action = drill ? fill(retry ? words.retry : words.prep, { n }) : node.title;
  const pulse = [
    { label: words.stage, value: forecast.label },
    { label: words.signals, value: `${forecast.verified}/${forecast.slots}` },
    ...(drill ? [{ label: words.meeting_label, value: fill(words.meeting_of, { n, total: rubric.drills.length }) }] : [])
  ];

  return (
    <section data-deal-card="" aria-label="Your deal" className="lit-set grid grid-cols-1 gap-6 rounded-card border border-tableHairline p-5 shadow-sm lg:grid-cols-12 lg:gap-8 lg:p-8">
      <div className="flex min-w-0 flex-col gap-5 lg:col-span-8">
        <div className="flex flex-col gap-1">
          <p className="t-small font-medium text-slate">
            {brief.account.name}
            {brief.account.value && <span className="tabular-nums"> · {brief.account.value.amount}</span>}
          </p>
          {/* Our position: on a phone it waits in Market intel, so the action sits above the tab bar (Round 10, A-017). */}
          <p data-position-line="" className="hidden t-body text-charcoal sm:block">
            {position}
          </p>
        </div>

        <dl data-deal-pulse="" className="grid grid-cols-3 gap-4 border-y border-tableHairline py-4">
          {pulse.map((item) => (
            <div key={item.label} className="flex min-w-0 flex-col gap-1">
              <dt className="t-small text-slate">{item.label}</dt>
              <dd className="t-heading tabular-nums text-ink">{item.value}</dd>
            </div>
          ))}
        </dl>

        <div className="flex flex-col gap-2">
          <p className="t-small font-medium text-slate">{drill ? fill(words.meeting, { n, role: rubric.role_title }) : `Pillar ${rubric.pillar} · ${rubric.role_title}`}</p>
          <h1 data-anchor-line="" className="t-title text-ink">
            {anchor}
          </h1>
          {last && (
            <p data-deal-memory="" className="t-small text-charcoal">
              {fill(words.last, { answer: last })}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <Link href={node.href} data-deal-action="" className="btn-primary sm:w-auto sm:px-10">
            <span>{action}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
        {extra}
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
                {brief.veto.reason && (
                  <p data-veto-reason="" className="t-small text-charcoal">
                    {brief.veto.reason}
                  </p>
                )}
              </li>
            )}
            {rival && (
              <li data-rival-pivot="" className="flex items-start gap-3">
                <VendorBadge id={rival.id} alt={rival.name} size="sm" />
                <span className="flex min-w-0 flex-col gap-1">
                  <span className="t-small font-medium text-ink">{fill(words.rival, { rival: rival.name })}</span>
                  {pivot && <span className="t-small text-charcoal">{pivot}</span>}
                </span>
              </li>
            )}
          </ul>
        </div>
      )}
    </section>
  );
}
