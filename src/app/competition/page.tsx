'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ChevronDown, Lock } from 'lucide-react';
import { AppShell } from '@/components/app-shell';
import { FactLink } from '@/components/fact-link';
import { FieldSignalCard } from '@/components/field-signal';
import { Glyph, IconTile } from '@/components/glyph';
import { LIST_ROW, ListGroup, Loading } from '@/components/ui';
import { LAYER_STYLE } from '@/lib/brand';
import { briefSectionOpen, unlockTierOf, type BriefSectionId } from '@/lib/brief';
import { latestProof, loadCompetition, pickSeat, rivalsFor, seatById, seatsFor, type Player } from '@/lib/competition';
import { loadCurriculum } from '@/lib/curriculum/load';
import { CLUSTER_IDS, type ClusterId, type VerticalId } from '@/lib/curriculum/schema';
import { setSeat } from '@/lib/store';
import { useAppState } from '@/lib/use-app-state';

/**
 * Competition: the competitive map for the learner's layer. Pick the company you sell for, see the
 * narrative to own, then each rival as one row (name and USP). Detail sits behind a tap: your counter,
 * the question that exposes them, where they win and where they are exposed, and cited proof.
 * On a company path the seat is locked to the path's company, and the rival its deal is played against
 * comes first, marked "In this deal" (Benney, 2026-11-30).
 */
export default function CompetitionPage() {
  const { state, update } = useAppState();
  const curriculum = loadCurriculum();
  const competition = loadCompetition();
  const [browse, setBrowse] = useState<ClusterId | null>(null);
  if (!state) return <Loading />;

  const trajectory = state.trajectories.find((candidate) => candidate.id === state.activeTrajectoryId);
  const clusterId = browse ?? trajectory?.clusterId ?? CLUSTER_IDS[0];
  const cluster = curriculum.clusters[clusterId];
  const style = LAYER_STYLE[cluster.stack_order] ?? LAYER_STYLE[1]!;
  const seats = seatsFor(competition, clusterId);
  const locked = !browse && trajectory?.seatId ? seatById(competition, trajectory.clusterId, trajectory.seatId) : undefined;
  const seat = locked ?? pickSeat(competition, clusterId, state.seats?.[clusterId]);
  const dealRival = locked && trajectory ? (curriculum.seatDeals[`${trajectory.clusterId}__${trajectory.verticalId}__${locked.id}`]?.rival ?? locked.rival) : undefined;
  // On a company path the brief is the reward: counters, questions and where you win show here only once earned there.
  const open = (id: BriefSectionId) => !locked || briefSectionOpen(trajectory, id, state.reviewer);
  const rivals = (seat ? rivalsFor(competition, clusterId, seat) : []).sort((a, b) => Number(b.rival.id === dealRival) - Number(a.rival.id === dealRival));

  return (
    <AppShell state={state} trajectory={trajectory}>
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-3 rounded-card bg-paper lg:border lg:border-hairline lg:p-6 lg:shadow-sm">
          <div className="flex items-baseline justify-between gap-3">
            <h1 className="t-title">Competition</h1>
            <Link href="/signals" className="t-small font-semibold hover:text-ink hover:underline">
              Field signals
            </Link>
          </div>

          {/* Scoped to the learner's path. Without a path, the layer is a choice. */}
          {trajectory ? (
            <p className="flex items-center gap-3 t-item">
              <IconTile tint={style.tint} color={style.ink} size="sm">
                <Glyph name={cluster.glyph} className="h-4 w-4" />
              </IconTile>
              {cluster.display_name}
            </p>
          ) : (
            <ChipRow
              label="Layer"
              value={clusterId}
              options={CLUSTER_IDS.map((id) => ({ id, label: curriculum.clusters[id].display_name }))}
              onPick={(id) => setBrowse(id as ClusterId)}
            />
          )}

          {locked ? (
            <p className="t-label">You sell for {locked.name}</p>
          ) : (
            <ChipRow
              label="You sell for"
              value={seat?.id ?? ''}
              options={seats.map((candidate) => ({ id: candidate.id, label: candidate.name }))}
              onPick={(id) => update((current) => setSeat(current, clusterId, id))}
            />
          )}
        </div>

        {seat && (
          <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-2">
            <section className="flex flex-col gap-3 rounded-panel border border-hairline bg-paper p-5 shadow-sm" aria-label={`Selling for ${seat.name}`}>
              <p className="t-label">{seat.name}</p>
              <p className="t-item">{seat.usp}</p>
              <div className="rounded-tile bg-profit-soft p-3">
                <p className="t-label text-profit-ink">Own the narrative</p>
                <p className="t-body mt-1">{seat.narrative}</p>
              </div>
              {open('win') ? (
                <Disclosure label="Where you win and where they’ll hit you">
                  <Detail player={seat} winsLabel="You win" exposedLabel="They’ll hit you on" clusterId={clusterId} verticalId={trajectory?.verticalId} />
                </Disclosure>
              ) : (
                <Locked label="Where you win" id="win" />
              )}
            </section>

            <ListGroup label="Rivals" right={rivals.length} className="mt-0">
              {rivals.map(({ rival, counter }) => (
                <details key={rival.id} className="group">
                  <summary className={`${LIST_ROW} cursor-pointer list-none [&::-webkit-details-marker]:hidden`}>
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="flex items-center gap-2">
                        {rival.name}
                        {rival.id === dealRival && <span className="t-chip rounded-full bg-leak-soft px-2 py-0.5 text-leak-ink">In this deal</span>}
                      </span>
                      <span className="t-small font-normal">{rival.usp}</span>
                    </span>
                    <ChevronDown className="h-4 w-4 shrink-0 text-slate transition group-open:rotate-180" aria-hidden="true" />
                  </summary>
                  <div className="flex flex-col gap-3 px-4 pb-4">
                    {open('rivals') ? (
                      <div className="rounded-tile bg-profit-soft p-3">
                        <p className="t-label text-profit-ink">Your counter</p>
                        <p className="t-body mt-1">{counter}</p>
                      </div>
                    ) : (
                      <Locked label="Your counter" id="rivals" />
                    )}
                    {open('questions') ? (
                      <div className="rounded-tile bg-deep p-3">
                        <p className="t-label">Ask</p>
                        <p className="t-body mt-1">“{rival.ask}”</p>
                      </div>
                    ) : (
                      <Locked label="Ask" id="questions" />
                    )}
                    <Detail player={rival} winsLabel="They win" exposedLabel="They’re exposed" clusterId={clusterId} verticalId={trajectory?.verticalId} />
                  </div>
                </details>
              ))}
            </ListGroup>
          </div>
        )}
      </div>
    </AppShell>
  );
}

/** A brief reward not yet earned: dashed, with the pillar that unlocks it. */
function Locked({ label, id }: { label: string; id: BriefSectionId }) {
  return (
    <p className="flex items-center gap-2 rounded-tile border border-dashed border-rule-strong p-3 text-slate">
      <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span className="t-label">{label}</span>
      <span className="t-small ml-auto">Unlocks after Pillar 0{unlockTierOf(id)}</span>
    </p>
  );
}

/** Where a player wins and is exposed, its cited facts, and the newest customer proof. */
function Detail({ player, winsLabel, exposedLabel, clusterId, verticalId }: { player: Player; winsLabel: string; exposedLabel: string; clusterId: ClusterId; verticalId?: VerticalId }) {
  const proof = latestProof(clusterId, player, verticalId);
  return (
    <div className="flex flex-col gap-3">
      <dl className="grid gap-2 t-body">
        <div>
          <dt className="t-label">{winsLabel}</dt>
          <dd className="mt-0.5">{player.wins}</dd>
        </div>
        <div>
          <dt className="t-label">{exposedLabel}</dt>
          <dd className="mt-0.5">{player.exposed}</dd>
        </div>
      </dl>
      {player.facts.length > 0 && (
        <ul className="flex flex-col gap-1.5">
          {player.facts.map((fact) => (
            <li key={fact.source.url}>
              <FactLink fact={fact} />
            </li>
          ))}
        </ul>
      )}
      {proof && <FieldSignalCard signal={proof} />}
    </div>
  );
}

function Disclosure({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <details className="group">
      <summary className="flex min-h-tap cursor-pointer list-none items-center justify-between gap-2 t-small font-semibold text-ink [&::-webkit-details-marker]:hidden">
        {label}
        <ChevronDown className="h-4 w-4 text-slate transition group-open:rotate-180" aria-hidden="true" />
      </summary>
      <div className="pt-1">{children}</div>
    </details>
  );
}

function ChipRow({ label, value, options, onPick }: { label: string; value: string; options: { id: string; label: string }[]; onPick: (id: string) => void }) {
  return (
    <div className="mt-5 flex flex-col gap-2" role="group" aria-label={label}>
      <p className="t-label">{label}</p>
      <div className="-mx-5 flex gap-1.5 overflow-x-auto px-5 pb-1 [scrollbar-width:none]">
        {options.map((option) => {
          const pressed = option.id === value;
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={pressed}
              onClick={() => onPick(option.id)}
              className={`t-chip min-h-10 shrink-0 whitespace-nowrap rounded-full border px-4 transition ${pressed ? 'border-ink bg-ink text-white' : 'border-hairline bg-paper text-charcoal hover:border-rule-strong'}`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
