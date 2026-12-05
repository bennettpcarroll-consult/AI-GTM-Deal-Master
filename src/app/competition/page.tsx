'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowUpRight, Check, ChevronDown, Copy, Lock, Zap } from 'lucide-react';
import { AppShell } from '@/components/app-shell';
import { FieldSignalCard } from '@/components/field-signal';
import { PageShellHeader, WorkspacePage } from '@/components/layout/workspace-page';
import { Loading, StatusPill, VendorBadge } from '@/components/ui';
import { briefSectionOpen, unlockTierOf, type BriefSectionId } from '@/lib/brief';
import { loadCompetition, pickSeat, rivalsFor, seatById, seatsFor, type CompetitionFact } from '@/lib/competition';
import { loadFieldSignals, newestFirst } from '@/lib/field-signals';
import { loadCurriculum } from '@/lib/curriculum/load';
import { CLUSTER_IDS, type ClusterId } from '@/lib/curriculum/schema';
import { setSeat } from '@/lib/store';
import { useAppState } from '@/lib/use-app-state';

export default function CompetitionPage() {
  const { state, update } = useAppState();
  const curriculum = loadCurriculum();
  const competition = loadCompetition();
  const [browse] = useState<ClusterId | null>(null);
  const [selectedRivalId, setSelectedRivalId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  if (!state) return <Loading />;

  const trajectory = state.trajectories.find((candidate) => candidate.id === state.activeTrajectoryId);
  const clusterId = browse ?? trajectory?.clusterId ?? CLUSTER_IDS[0];
  const cluster = curriculum.clusters[clusterId];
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

  // Field wins: the company's own newest cited customer proof, path industry first (battle-card evidence, 2026-12-05).
  const fieldWins = seat?.vendor
    ? loadFieldSignals()
        .signals.filter((signal) => signal.vendor === seat.vendor && signal.cluster === clusterId)
        .sort((a, b) => Number(b.vertical === trajectory?.verticalId) - Number(a.vertical === trajectory?.verticalId) || newestFirst(a, b))
        .slice(0, 2)
    : [];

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
        <PageShellHeader
          title="Competition"
          context={seat ? `${cluster.display_name} · ${seat.name}` : cluster.display_name}
          actions={
            !locked && seat ? (
              <div className="flex flex-wrap gap-1.5">
                {seats.map((candidate) => (
                  <button
                    key={candidate.id}
                    type="button"
                    onClick={() => {
                      setSelectedRivalId(null);
                      update((current) => setSeat(current, clusterId, candidate.id));
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 t-chip font-medium transition ${
                      candidate.id === seat.id
                        ? 'border-ink bg-paper text-ink'
                        : 'border-hairline bg-paper/60 text-slate hover:bg-paper'
                    }`}
                  >
                    {candidate.name}
                  </button>
                ))}
              </div>
            ) : undefined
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
                  className={`flex min-h-12 flex-col justify-center gap-1.5 rounded-panel border px-3 py-2 text-left transition ${
                    active
                      ? 'border-ink bg-paper shadow-sm'
                      : 'border-hairline bg-paper/60 opacity-80 hover:bg-paper hover:opacity-100'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <VendorBadge id={rival.id} alt={rival.name} size="sm" />
                      <p className="truncate t-small font-medium text-ink">{rival.name}</p>
                    </div>
                    {inDeal && <StatusPill variant="risk">In deal</StatusPill>}
                  </div>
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
                  <span className="inline-flex items-center gap-2 t-small font-medium text-ink">
                    <VendorBadge id={seat.id} alt={seat.name} size="sm" />
                    {seat.name}
                  </span>
                  <span className="t-chip text-slate">vs.</span>
                  <span className="inline-flex items-center gap-2 t-small font-medium text-ink">
                    <VendorBadge id={activeEntry.rival.id} alt={activeEntry.rival.name} size="sm" />
                    {activeEntry.rival.name}
                  </span>
                  {activeEntry.rival.id === dealRival && (
                    <StatusPill variant="risk">In deal</StatusPill>
                  )}
                </div>

                <Link href="/signals" className="t-chip font-medium text-slate hover:text-ink hover:underline">
                  Field signals →
                </Link>
              </div>

              <p className="mt-3 t-small text-slate">
                <span className="font-medium text-charcoal">{activeEntry.rival.name}:</span> {activeEntry.rival.usp}
              </p>

              <div className="mt-5">
                <p className="t-label text-profit-ink">Own the narrative</p>
                <p className="mt-1 t-heading font-medium text-ink">{seat.narrative}</p>
              </div>
            </div>

            {/* Band B: 2-Column Visual Clash */}
            <div className="grid grid-cols-1 divide-y divide-hairline md:grid-cols-2 md:divide-x md:divide-y-0">
              <div className="bg-paper p-6">
                <p className="mb-3 flex items-center gap-1.5 t-label text-profit-ink">
                  <Check className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
                  Where you win
                </p>
                {open('win') ? (
                  <ul className="flex flex-col gap-2">
                    {activeEntry.counter && (
                      <li className="t-small font-medium leading-relaxed text-ink">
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

              <div className="bg-paper p-6">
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
                    <p className="mt-1 t-small font-medium text-ink">“{activeEntry.rival.ask}”</p>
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
                    className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border border-hairline bg-paper px-3 py-1.5 t-chip font-medium text-ink transition hover:bg-deep"
                  >
                    {copied ? <Check className="h-3.5 w-3.5 text-profit-ink" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5 text-slate" aria-hidden="true" />}
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                )}
              </div>
            )}
            {/* Band D: the evidence behind both sides, one tap away so the matchup stays calm. Every line dated and sourced. */}
            <details className="group border-t border-hairline">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-6 py-4 t-small font-medium text-ink hover:bg-deep/40 [&::-webkit-details-marker]:hidden">
                <span>
                  The evidence
                  <span className="ml-2 font-normal text-slate">
                    {fieldWins.length + Math.min(3, seat.facts.length) + Math.min(3, activeEntry.rival.facts.length)} cited sources
                  </span>
                </span>
                <ChevronDown className="h-4 w-4 text-slate transition group-open:rotate-180" aria-hidden="true" />
              </summary>
              {fieldWins.length > 0 && (
                <ul className="grid grid-cols-1 gap-3 border-t border-hairline p-6 md:grid-cols-2">
                  {fieldWins.map((signal) => (
                    <li key={signal.id}>
                      <FieldSignalCard signal={signal} />
                    </li>
                  ))}
                </ul>
              )}
              <div className="grid grid-cols-1 divide-y divide-hairline border-t border-hairline md:grid-cols-2 md:divide-x md:divide-y-0">
                <EvidenceList title={seat.name} facts={seat.facts} />
                <EvidenceList title={activeEntry.rival.name} facts={activeEntry.rival.facts} />
              </div>
            </details>
          </section>
        )}
      </WorkspacePage>
    </AppShell>
  );
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function EvidenceList({ title, facts }: { title: string; facts: CompetitionFact[] }) {
  const newest = [...facts].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);
  return (
    <div className="flex flex-col gap-3 bg-paper p-6">
      <p className="t-label">{title}</p>
      {newest.length === 0 ? (
        <p className="t-small text-slate">No cited facts yet.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {newest.map((fact) => (
            <li key={fact.text} className="flex flex-col gap-0.5">
              <span className="t-chip font-medium text-slate">
                {MONTHS[Number(fact.date.slice(5, 7)) - 1]} {fact.date.slice(0, 4)}
              </span>
              <span className="t-small text-charcoal">{fact.text}</span>
              <a href={fact.source.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 t-chip font-medium text-ink hover:underline">
                {fact.source.name}
                <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
