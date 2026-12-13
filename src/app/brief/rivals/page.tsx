'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowUpRight, Check, ChevronDown, Copy } from 'lucide-react';
import { AppShell } from '@/components/app-shell';
import { BriefTabs } from '@/components/brief/brief-tabs';
import { ProvenStamp } from '@/components/brief/proven-stamp';
import { FieldSignalCard } from '@/components/field-signal';
import { PageShellHeader, WorkspacePage } from '@/components/layout/workspace-page';
import { Loading, StatusPill, VendorBadge } from '@/components/ui';
import { askFor, briefFor, newestFact } from '@/lib/brief';
import { loadCompetition, pickSeat, rivalsFor, seatById, seatsFor, type CompetitionFact } from '@/lib/competition';
import { loadFieldSignals, newestFirst, signalMonth } from '@/lib/field-signals';
import { loadCurriculum } from '@/lib/curriculum/load';
import { CLUSTER_IDS } from '@/lib/curriculum/schema';
import { setSeat } from '@/lib/store';
import { nextHref } from '@/lib/path';
import { useAppState } from '@/lib/use-app-state';

/**
 * Brief › Rivals: one battlecard per rival, open from day one (outside audit 2026-12-06). Every line on a card is that
 * rival's own: their attack paired with your pivot, their gap paired with the question that exposes it, asked from your
 * seat. The narrative to own lives once, on Pitch (blueprint audit 2026-12-09: it was said twice across the tabs).
 * Route: /brief/rivals, beside its siblings; /competition forwards here.
 */
export default function RivalsPage() {
  const { state, update } = useAppState();
  const curriculum = loadCurriculum();
  const competition = loadCompetition();
  const [selectedRivalId, setSelectedRivalId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  if (!state) return <Loading />;

  const trajectory = state.trajectories.find((candidate) => candidate.id === state.activeTrajectoryId);
  const clusterId = trajectory?.clusterId ?? CLUSTER_IDS[0];
  const cluster = curriculum.clusters[clusterId];
  const seats = seatsFor(competition, clusterId);
  const locked = trajectory?.seatId ? seatById(competition, trajectory.clusterId, trajectory.seatId) : undefined;
  const brief = locked && trajectory ? briefFor(curriculum, trajectory, competition) : null;
  const seat = locked ?? pickSeat(competition, clusterId, state.seats?.[clusterId]);
  const dealRival = brief?.rival?.id;
  // On a company path the brief carries this path's counters and seat-side questions; browsing a layer reads the registry.
  const rawCards = brief
    ? brief.rivals
    : seat
      ? rivalsFor(competition, clusterId, seat).map(({ rival, counter }) => ({ rival, counter, ask: askFor(seat, rival) }))
      : [];
  const cards = [...rawCards].sort((a, b) => Number(b.rival.id === dealRival) - Number(a.rival.id === dealRival));

  // The company's own newest cited customer proof, path industry first.
  const fieldWins = seat?.vendor
    ? loadFieldSignals()
        .signals.filter((signal) => signal.vendor === seat.vendor && signal.cluster === clusterId)
        .sort((a, b) => Number(b.vertical === trajectory?.verticalId) - Number(a.vertical === trajectory?.verticalId) || newestFirst(a, b))
        .slice(0, 2)
    : [];

  const active = cards.find((card) => card.rival.id === selectedRivalId) ?? cards[0] ?? null;

  const copyQuestion = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  const seatSelector =
    !locked && seat ? (
      <div className="flex flex-col gap-2">
        <p className="t-small font-medium">You sell for</p>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="You sell for">
          {seats.map((candidate) => (
            <button
              key={candidate.id}
              type="button"
              aria-pressed={candidate.id === seat.id}
              onClick={() => {
                setSelectedRivalId(null);
                update((current) => setSeat(current, clusterId, candidate.id));
              }}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-small font-medium transition duration-quick ease-settle active:scale-press ${
                candidate.id === seat.id ? 'border-ink bg-paper text-ink' : 'border-hairline bg-paper/60 text-slate hover:bg-paper'
              }`}
            >
              {candidate.name}
            </button>
          ))}
        </div>
      </div>
    ) : undefined;

  return (
    <AppShell
      state={state}
      trajectory={trajectory}
    >
      <WorkspacePage>
        <PageShellHeader title="Brief" />
        <BriefTabs active="rivals" />
        {seatSelector}

        {cards.length > 0 && (
          <div className={`grid grid-cols-2 gap-3 ${cards.length === 5 ? 'lg:grid-cols-5' : 'lg:grid-cols-4'}`} role="tablist" aria-label="Rivals">
            {cards.map(({ rival }) => {
              const selected = active?.rival.id === rival.id;
              return (
                <button
                  key={rival.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => {
                    setCopied(false);
                    setSelectedRivalId(rival.id);
                  }}
                  className={`flex min-h-12 flex-col justify-center gap-1 rounded-panel border px-3 py-2 text-left transition duration-quick ease-settle active:scale-press ${
                    selected ? 'border-ink bg-paper shadow-sm' : 'border-hairline bg-paper/60 opacity-80 hover:border-rule-strong hover:bg-paper hover:opacity-100'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <VendorBadge id={rival.id} alt={rival.name} size="sm" />
                    <span className="t-small font-medium text-ink">{rival.name}</span>
                  </span>
                  {rival.id === dealRival && <span className="whitespace-nowrap text-small font-medium">In this deal</span>}
                </button>
              );
            })}
          </div>
        )}

        {seat && active && (
          <section
            key={`${seat.id}-${active.rival.id}`}
            role="tabpanel"
            aria-label={`${seat.name} vs ${active.rival.name}`}
            className="animate-rise overflow-hidden rounded-card border border-hairline bg-paper shadow-sm"
          >
            <div className="flex flex-col gap-3 border-b border-hairline p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-2 t-small font-medium text-ink">
                    <VendorBadge id={seat.id} alt={seat.name} size="sm" />
                    {seat.name}
                  </span>
                  <span className="text-small font-medium text-slate">vs</span>
                  <span className="inline-flex items-center gap-2 t-small font-medium text-ink">
                    <VendorBadge id={active.rival.id} alt={active.rival.name} size="sm" />
                    {active.rival.name}
                  </span>
                  {active.rival.id === dealRival && <StatusPill variant="risk">In this deal</StatusPill>}
                </div>
                <Link href="/signals" className="text-small font-medium text-slate hover:text-ink hover:underline">
                  Field signals →
                </Link>
              </div>
              <p className="t-small text-slate">{active.rival.usp}</p>
            </div>

            {/* Their attack, your pivot: the two sides of one exchange sit in one row. */}
            <div className="grid grid-cols-1 divide-y divide-hairline md:grid-cols-2 md:divide-x md:divide-y-0">
              <div className="bg-leak-soft/30 p-6">
                <p className="t-small font-medium">They&apos;ll hit you on</p>
                <p className="mt-2 t-body text-charcoal">{active.rival.wins}</p>
              </div>
              <div className="flex flex-col gap-3 bg-profit-soft/30 p-6">
                <div>
                  <p className="t-small font-medium">Your pivot</p>
                  <p className="mt-2 t-body font-medium text-ink">{active.counter}</p>
                </div>
                <ProvenStamp trajectory={brief ? trajectory : undefined} tier={2} />
              </div>
            </div>

            {/* Their gap, and the question that exposes it. */}
            <div className="grid grid-cols-1 divide-y divide-hairline border-t border-hairline md:grid-cols-2 md:divide-x md:divide-y-0">
              <div className="p-6">
                <p className="t-small font-medium">Their gap</p>
                <p className="mt-2 t-body text-charcoal">{active.rival.exposed}</p>
              </div>
              <div className="flex flex-col gap-3 bg-deep/50 p-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="t-small font-medium">Ask</p>
                    <p className="mt-2 t-body font-medium text-ink">“{active.ask}”</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyQuestion(active.ask)}
                    className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border border-hairline bg-paper px-3 py-1.5 text-small font-medium text-ink transition duration-quick ease-settle hover:bg-deep active:scale-press"
                  >
                    {copied ? <Check className="h-3.5 w-3.5 text-profit-ink" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5 text-slate" aria-hidden="true" />}
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <ProvenStamp trajectory={brief ? trajectory : undefined} tier={4} />
                  <div className="flex items-center gap-3">
                    <Link
                      href={`/reps?mode=rival&rival=${encodeURIComponent(active.rival.name)}`}
                      className="text-small font-medium text-ink hover:underline"
                    >
                      Counter-FUD drill →
                    </Link>
                    {trajectory && (
                      <Link href={nextHref(curriculum, state)} className="text-small font-medium hover:underline">
                        Practice in deal →
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <details className="group border-t border-hairline">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-6 py-4 t-small font-medium text-ink hover:bg-deep/40 [&::-webkit-details-marker]:hidden">
                <span>
                  The evidence
                  <span className="ml-2 font-normal text-slate">
                    {fieldWins.length + Math.min(3, seat.facts.length) + Math.min(3, active.rival.facts.length)} cited sources
                  </span>
                </span>
                <ChevronDown className="h-4 w-4 text-slate transition group-open:rotate-180" aria-hidden="true" />
              </summary>
              {fieldWins.length > 0 && (
                <ul className="cascade grid grid-cols-1 gap-3 border-t border-hairline p-6 md:grid-cols-2">
                  {fieldWins.map((signal) => (
                    <li key={signal.id}>
                      <FieldSignalCard signal={signal} />
                    </li>
                  ))}
                </ul>
              )}
              <div className="grid grid-cols-1 divide-y divide-hairline border-t border-hairline md:grid-cols-2 md:divide-x md:divide-y-0">
                <EvidenceList title={seat.name} facts={seat.facts} />
                <EvidenceList title={active.rival.name} facts={active.rival.facts} />
              </div>
            </details>
          </section>
        )}
      </WorkspacePage>
    </AppShell>
  );
}

function EvidenceList({ title, facts }: { title: string; facts: CompetitionFact[] }) {
  const newest = [...facts].sort(newestFact).slice(0, 3);
  return (
    <div className="flex flex-col gap-3 bg-paper p-6">
      <p className="t-small font-medium">{title}</p>
      {newest.length === 0 ? (
        <p className="t-small text-slate">No cited facts yet.</p>
      ) : (
        <ul className="cascade flex flex-col gap-3">
          {newest.map((fact) => (
            <li key={fact.text} className="flex flex-col gap-0.5">
              <span className="text-small font-medium text-slate">{signalMonth(fact.date)}</span>
              <span className="t-small text-charcoal">{fact.text}</span>
              <a href={fact.source.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-small font-medium text-ink hover:underline">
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
