'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Check, Copy, Lock, Zap } from 'lucide-react';
import { AppShell } from '@/components/app-shell';
import { CompanyLogo } from '@/components/company-logo';
import { Glyph } from '@/components/glyph';
import { PageHeader, WorkspacePage } from '@/components/layout/workspace-page';
import { Loading } from '@/components/ui';
import { LAYER_STYLE } from '@/lib/brand';
import { briefSectionOpen, unlockTierOf, type BriefSectionId } from '@/lib/brief';
import { loadCompetition, pickSeat, rivalsFor, seatById, seatsFor } from '@/lib/competition';
import { loadCurriculum } from '@/lib/curriculum/load';
import { CLUSTER_IDS, type ClusterId } from '@/lib/curriculum/schema';
import { setSeat } from '@/lib/store';
import { useAppState } from '@/lib/use-app-state';

export default function CompetitionPage() {
  const { state, update } = useAppState();
  const curriculum = loadCurriculum();
  const competition = loadCompetition();
  const [browse, setBrowse] = useState<ClusterId | null>(null);
  const [selectedRivalId, setSelectedRivalId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  if (!state) return <Loading />;

  const trajectory = state.trajectories.find((candidate) => candidate.id === state.activeTrajectoryId);
  const clusterId = browse ?? trajectory?.clusterId ?? CLUSTER_IDS[0];
  const cluster = curriculum.clusters[clusterId];
  const style = LAYER_STYLE[cluster.stack_order] ?? LAYER_STYLE[1]!;
  const seats = seatsFor(competition, clusterId);
  const locked = !browse && trajectory?.seatId ? seatById(competition, trajectory.clusterId, trajectory.seatId) : undefined;
  const seat = locked ?? pickSeat(competition, clusterId, state.seats?.[clusterId]);
  const dealRival =
    locked && trajectory
      ? (curriculum.seatDeals[`${trajectory.clusterId}__${trajectory.verticalId}__${locked.id}`]?.rival ?? locked.rival)
      : undefined;
  const open = (id: BriefSectionId) => !locked || briefSectionOpen(trajectory, id, state.reviewer);
  const rivals = (seat ? rivalsFor(competition, clusterId, seat) : []).sort(
    (a, b) => Number(b.rival.id === dealRival) - Number(a.rival.id === dealRival)
  );

  const activeEntry = rivals.find((r) => r.rival.id === selectedRivalId) ?? rivals[0] ?? null;

  const copyQuestion = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <AppShell state={state} trajectory={trajectory}>
      <WorkspacePage>
        <PageHeader
          title="Competition"
          badge={
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 t-chip font-semibold"
              style={{ background: style.tint, color: style.ink }}
            >
              <Glyph name={cluster.glyph} className="h-3.5 w-3.5" />
              {cluster.display_name}
            </span>
          }
          right={
            seat && (
              <div className="flex items-center gap-2">
                <span className="t-chip text-slate">Selling for</span>
                {locked ? (
                  <span className="inline-flex items-center gap-2 rounded-full border border-hairline bg-paper px-3 py-1 t-small font-semibold text-ink">
                    <CompanyLogo id={seat.id} name={seat.name} />
                    {seat.name}
                  </span>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {seats.map((candidate) => (
                      <button
                        key={candidate.id}
                        type="button"
                        onClick={() => {
                          setSelectedRivalId(null);
                          update((current) => setSeat(current, clusterId, candidate.id));
                        }}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 t-chip font-semibold transition ${
                          candidate.id === seat.id
                            ? 'border-ink bg-paper text-ink'
                            : 'border-hairline bg-paper/60 text-slate hover:bg-paper'
                        }`}
                      >
                        {candidate.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )
          }
        />

        {/* Interactive Rival Selector Strip */}
        {rivals.length > 0 && (
          <div
            className={`grid grid-cols-2 gap-3 ${rivals.length === 5 ? 'lg:grid-cols-5' : 'lg:grid-cols-4'}`}
            role="tablist"
            aria-label="Rivals"
          >
            {rivals.map(({ rival }) => {
              const active = activeEntry?.rival.id === rival.id;
              const inDeal = rival.id === dealRival;
              return (
                <button
                  key={rival.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setCopied(false);
                    setSelectedRivalId(rival.id);
                  }}
                  className={`flex flex-col gap-1.5 rounded-panel border p-3 text-left transition ${
                    active
                      ? 'border-ink bg-paper shadow-sm'
                      : 'border-hairline bg-paper/60 opacity-80 hover:bg-paper hover:opacity-100'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <CompanyLogo id={rival.id} name={rival.name} />
                      <p className="truncate t-small font-semibold text-ink">{rival.name}</p>
                    </div>
                    {inDeal && (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-leak-soft px-2 py-0.5 t-chip font-semibold text-leak-ink">
                        <span className="h-1.5 w-1.5 rounded-full bg-leak" aria-hidden="true" />
                        In deal
                      </span>
                    )}
                  </div>
                  <p className="t-chip leading-snug text-slate">
                    {rival.usp}
                  </p>
                </button>
              );
            })}
          </div>
        )}

        {/* Single Head-to-Head Matchup Stage */}
        {seat && activeEntry && (
          <section
            key={`${seat.id}-${activeEntry.rival.id}`}
            role="tabpanel"
            aria-label={`${seat.name} vs ${activeEntry.rival.name}`}
            className="animate-rise overflow-hidden rounded-card border border-hairline bg-paper shadow-sm"
          >
            {/* Band A: Matchup Header + 1-Line Wedge */}
            <div className="border-b border-hairline p-6 lg:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-2 t-small font-semibold text-ink">
                    <CompanyLogo id={seat.id} name={seat.name} />
                    {seat.name}
                  </span>
                  <span className="t-chip text-slate">vs.</span>
                  <span className="inline-flex items-center gap-2 t-small font-semibold text-ink">
                    <CompanyLogo id={activeEntry.rival.id} name={activeEntry.rival.name} />
                    {activeEntry.rival.name}
                  </span>
                  {activeEntry.rival.id === dealRival && (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-leak-soft px-2 py-0.5 t-chip font-semibold text-leak-ink">
                      <span className="h-1.5 w-1.5 rounded-full bg-leak" aria-hidden="true" />
                      In deal
                    </span>
                  )}
                </div>

                <Link href="/signals" className="t-chip font-semibold text-slate hover:text-ink hover:underline">
                  Field signals →
                </Link>
              </div>

              <div className="mt-5">
                <p className="t-label text-profit-ink">Own the narrative</p>
                <p className="mt-1 t-heading text-ink">{seat.narrative}</p>
              </div>
            </div>

            {/* Band B: 2-Column Visual Clash */}
            <div className="grid grid-cols-1 divide-y divide-hairline md:grid-cols-2 md:divide-x md:divide-y-0">
              <div className="bg-profit-soft/30 p-6 lg:p-6">
                <p className="mb-3 flex items-center gap-1.5 t-label text-profit-ink">
                  <Check className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
                  Where you win
                </p>
                {open('win') ? (
                  <ul className="flex flex-col gap-2">
                    {activeEntry.counter && (
                      <li className="t-small font-semibold leading-relaxed text-ink">
                        • {activeEntry.counter}
                      </li>
                    )}
                    {seat.wins
                      .split(/(?<=[.;])\s+/)
                      .map((s) => s.trim())
                      .filter(Boolean)
                      .slice(0, 2)
                      .map((line) => (
                        <li key={line} className="t-small leading-relaxed text-charcoal">
                          • {line}
                        </li>
                      ))}
                  </ul>
                ) : (
                  <p className="flex items-center gap-2 t-small text-slate">
                    <Lock className="h-4 w-4" aria-hidden="true" />
                    Unlocks in Pillar 0{unlockTierOf('win')}
                  </p>
                )}
              </div>

              <div className="bg-leak-soft/25 p-6 lg:p-6">
                <p className="mb-3 flex items-center gap-1.5 t-label text-leak-ink">
                  <Zap className="h-3.5 w-3.5" aria-hidden="true" />
                  Where they’ll hit you
                </p>
                {open('rivals') ? (
                  <ul className="flex flex-col gap-2">
                    {activeEntry.rival.wins
                      .split(/(?<=[.;])\s+/)
                      .map((s) => s.trim())
                      .filter(Boolean)
                      .slice(0, 2)
                      .map((line) => (
                        <li key={line} className="t-small leading-relaxed text-charcoal">
                          • {line}
                        </li>
                      ))}
                    {seat.exposed
                      .split(/(?<=[.;])\s+/)
                      .map((s) => s.trim())
                      .filter(Boolean)
                      .slice(0, 1)
                      .map((line) => (
                        <li key={line} className="t-small leading-relaxed text-charcoal">
                          • {line}
                        </li>
                      ))}
                  </ul>
                ) : (
                  <p className="flex items-center gap-2 t-small text-slate">
                    <Lock className="h-4 w-4" aria-hidden="true" />
                    Unlocks in Pillar 0{unlockTierOf('rivals')}
                  </p>
                )}
              </div>
            </div>

            {/* Band C: Drop-In Room Counter */}
            {activeEntry.rival.ask && (
              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-hairline bg-deep/50 px-6 py-4 lg:px-6">
                <div className="min-w-0 flex-1">
                  <p className="t-label">Trap question to ask</p>
                  {open('questions') ? (
                    <p className="mt-1 t-small font-semibold text-ink">“{activeEntry.rival.ask}”</p>
                  ) : (
                    <p className="mt-1 flex items-center gap-1.5 t-small text-slate">
                      <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                      Unlocks in Pillar 0{unlockTierOf('questions')}
                    </p>
                  )}
                </div>
                {open('questions') && (
                  <button
                    type="button"
                    onClick={() => copyQuestion(activeEntry.rival.ask)}
                    className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border border-hairline bg-paper px-3 py-1.5 t-chip font-semibold text-ink transition hover:bg-deep"
                  >
                    {copied ? <Check className="h-3.5 w-3.5 text-profit-ink" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5 text-slate" aria-hidden="true" />}
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                )}
              </div>
            )}
          </section>
        )}
      </WorkspacePage>
    </AppShell>
  );
}
