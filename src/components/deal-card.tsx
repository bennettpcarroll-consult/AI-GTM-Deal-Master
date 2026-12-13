'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import { PersonRow, briefFaces } from '@/components/brief/brief-people';
import { VendorBadge } from '@/components/ui';
import { anchorAnswer, anchorFor } from '@/lib/anchor';
import { dealBrief } from '@/lib/brief';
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
 * The deal page's one card (Round 9, T1 and T3). One thread, read top to bottom: our position, the next meeting named
 * by its anchor, what the last meeting left, who can stop it, the rival in play, and one action. The Brief stays one
 * tap away as reference, so the player never assembles the deal from tabs.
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

  const drill = node.kind === 'drill' ? /\/drill-(\d+)$/.exec(node.href) : null;
  const drillIndex = drill ? Number(drill[1]) - 1 : -1;
  const n = drillIndex + 1;
  const drillId = drill ? rubric.drills[drillIndex]?.id : undefined;
  const tried = drillId ? trajectory.sessions.filter((session) => session.tier === tier && session.drillId === drillId) : [];
  const retry = tried.length > 0 && !(drillId && trajectory.drills[drillKey(tier, drillId)]?.passed);
  const anchor = drill ? anchorFor(curriculum.room.huddle, meetingTargets(curriculum, trajectory, tier, drillIndex)) : node.title;
  const last = lastAnswer(curriculum, trajectory, retry ? tried.at(-1) : trajectory.sessions.filter((session) => session.mode === 'drill').at(-1));
  const action = drill ? fill(retry ? words.retry : words.prep, { n }) : node.title;

  return (
    <section data-deal-card="" aria-label="Your deal" className="lit-set flex flex-col gap-6 rounded-card border border-tableHairline p-5 shadow-sm lg:p-8">
      <div className="flex max-w-stage flex-col gap-1">
        <p className="t-label text-slate">
          {brief.account.name}
          {brief.account.value && <span className="tabular-nums"> · {brief.account.value.amount}</span>}
        </p>
        <p data-position-line="" className="font-serif t-item text-charcoal">
          {position}
        </p>
      </div>

      <div className="flex max-w-stage flex-col gap-2 border-t border-tableHairline pt-5">
        <p className="t-label text-slate">{drill ? fill(words.meeting, { n, role: rubric.role_title }) : `Pillar ${rubric.pillar} · ${rubric.role_title}`}</p>
        <h1 data-anchor-line="" className="font-serif t-title font-normal text-ink">
          {anchor}
        </h1>
        {last && (
          <p data-deal-memory="" className="t-small text-charcoal">
            {fill(words.last, { answer: last })}
          </p>
        )}
      </div>

      {(veto || rival) && (
        <ul className="flex max-w-stage flex-col gap-4" aria-label="Who can stop it and who else is in">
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
              <span className="flex min-w-0 flex-col gap-0.5">
                <span className="t-small font-medium text-ink">{fill(words.rival, { rival: rival.name })}</span>
                {pivot && <span className="t-small text-charcoal">{pivot}</span>}
              </span>
            </li>
          )}
        </ul>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <Link href={node.href} data-deal-action="" className="btn-primary sm:w-auto sm:px-10">
          <span>{action}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
        <Link href="/brief" className="btn-quiet btn-small sm:w-auto">
          {words.full_brief}
        </Link>
      </div>
      {extra}
    </section>
  );
}
