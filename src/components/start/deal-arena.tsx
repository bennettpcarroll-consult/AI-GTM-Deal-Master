'use client';

import { useMemo, useState } from 'react';
import { ArrowRight, Shuffle } from 'lucide-react';
import { CompanyLogo } from '@/components/company-logo';
import type { CatalogDeal } from '@/lib/deal-catalog';
import { CLUSTER_IDS, type ClusterId, type VerticalId } from '@/lib/curriculum/schema';

interface DealArenaProps {
  catalog: readonly CatalogDeal[];
  playedKeys: ReadonlySet<string>;
  onLaunch: (deal: CatalogDeal) => void;
  onChallenge: () => void;
  onBackToGuided: () => void;
}

/**
 * Multi-attribute full-catalog Deal Arena (Wave 3): filter all playable company × industry rooms by
 * AI stack layer, enterprise vertical, rival, or bespoke flagship status with 1-click launch.
 */
export function DealArena({
  catalog,
  playedKeys,
  onLaunch,
  onChallenge,
  onBackToGuided
}: DealArenaProps) {
  const [layer, setLayer] = useState<ClusterId | 'all'>('all');
  const [vertical, setVertical] = useState<VerticalId | 'all'>('all');
  const [rival, setRival] = useState<string>('all');
  const [tailoredOnly, setTailoredOnly] = useState(false);

  const layers = useMemo(() => {
    const map = new Map<ClusterId, string>();
    for (const d of catalog) map.set(d.clusterId, d.clusterName);
    return CLUSTER_IDS.filter((id) => map.has(id)).map((id) => ({ id, name: map.get(id)! }));
  }, [catalog]);

  const verticals = useMemo(() => {
    const map = new Map<VerticalId, string>();
    for (const d of catalog) map.set(d.verticalId, d.verticalName);
    return [...map.entries()]
      .map(([id, name]) => ({ id, name }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [catalog]);

  const rivals = useMemo(() => {
    const set = new Set<string>();
    for (const d of catalog) if (d.rivalName) set.add(d.rivalName);
    return [...set].sort((a, b) => a.localeCompare(b));
  }, [catalog]);

  const filtered = useMemo(() => {
    return catalog.filter((d) => {
      if (layer !== 'all' && d.clusterId !== layer) return false;
      if (vertical !== 'all' && d.verticalId !== vertical) return false;
      if (rival !== 'all' && d.rivalName !== rival) return false;
      if (tailoredOnly && !d.tailored) return false;
      return true;
    });
  }, [catalog, layer, vertical, rival, tailoredOnly]);

  const hasFilters = layer !== 'all' || vertical !== 'all' || rival !== 'all' || tailoredOnly;

  return (
    <div data-deal-arena="" className="mt-5 flex animate-rise flex-col gap-4">
      <div
        role="region"
        aria-label="Deal filters"
        className="flex flex-wrap items-center gap-2 rounded-panel border border-hairline bg-deep p-3"
      >
        <label className="flex items-center gap-1.5 text-small text-slate">
          <span className="sr-only">AI stack layer</span>
          <select
            aria-label="Filter by stack layer"
            value={layer}
            onChange={(e) => setLayer(e.target.value as ClusterId | 'all')}
            className="min-h-tap rounded-panel border border-hairline bg-paper px-3 py-1.5 text-small font-medium text-ink focus:border-ink focus:outline-none"
          >
            <option value="all">All 5 stack layers</option>
            {layers.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </label>

        <label className="flex items-center gap-1.5 text-small text-slate">
          <span className="sr-only">Industry</span>
          <select
            aria-label="Filter by industry"
            value={vertical}
            onChange={(e) => setVertical(e.target.value as VerticalId | 'all')}
            className="min-h-tap rounded-panel border border-hairline bg-paper px-3 py-1.5 text-small font-medium text-ink focus:border-ink focus:outline-none"
          >
            <option value="all">All industries</option>
            {verticals.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </label>

        <label className="flex items-center gap-1.5 text-small text-slate">
          <span className="sr-only">Rival</span>
          <select
            aria-label="Filter by rival"
            value={rival}
            onChange={(e) => setRival(e.target.value)}
            className="min-h-tap rounded-panel border border-hairline bg-paper px-3 py-1.5 text-small font-medium text-ink focus:border-ink focus:outline-none"
          >
            <option value="all">Any rival</option>
            {rivals.map((name) => (
              <option key={name} value={name}>
                vs {name}
              </option>
            ))}
          </select>
        </label>

        <button
          type="button"
          aria-pressed={tailoredOnly}
          onClick={() => setTailoredOnly((current) => !current)}
          className={`min-h-tap rounded-panel border px-3 py-1.5 text-small font-medium transition-colors duration-quick ${
            tailoredOnly
              ? 'border-ink bg-ink text-white'
              : 'border-hairline bg-paper text-ink hover:border-rule-strong'
          }`}
        >
          Tailored cases
        </button>

        {hasFilters && (
          <button
            type="button"
            onClick={() => {
              setLayer('all');
              setVertical('all');
              setRival('all');
              setTailoredOnly(false);
            }}
            className="min-h-tap px-2 text-small font-medium text-slate underline-offset-4 hover:text-ink hover:underline"
          >
            Reset
          </button>
        )}

        <span className="ml-auto text-small font-medium tabular-nums text-slate" data-arena-count="">
          {filtered.length} of {catalog.length} deals
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-start gap-2 rounded-panel border border-hairline bg-paper p-5">
          <p className="t-heading text-ink">No deals match those filters.</p>
          <p className="t-small text-slate">Clear one filter or drop straight into an unplayed room.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2" role="list" aria-label="Playable deals">
          {filtered.map((deal) => {
            const active = playedKeys.has(deal.key);
            return (
              <button
                key={deal.key}
                type="button"
                data-arena-deal={deal.key}
                onClick={() => onLaunch(deal)}
                className="group flex min-h-tap flex-col gap-3 rounded-panel border border-hairline bg-paper p-4 text-left transition-colors duration-quick hover:border-ink"
              >
                <span className="flex w-full items-start justify-between gap-3">
                  <span className="flex items-center gap-3">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-tile border border-hairline bg-deep">
                      <CompanyLogo id={deal.seatId} name={deal.seatName} size="tile" />
                    </span>
                    <span className="flex flex-col">
                      <span className="t-heading text-ink">{deal.seatName}</span>
                      <span className="t-small text-slate">{deal.verticalName}</span>
                    </span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    {deal.tailored && (
                      <span className="whitespace-nowrap rounded-full bg-profit-soft px-3 py-0.5 text-small font-medium text-profit-ink">
                        {deal.caseTag ?? 'Tailored'}
                      </span>
                    )}
                    {active && (
                      <span className="whitespace-nowrap rounded-full border border-hairline bg-deep px-3 py-0.5 text-small font-medium text-slate">
                        In progress
                      </span>
                    )}
                  </span>
                </span>

                <span className="flex w-full flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-hairline pt-3 text-small text-slate">
                  <span>
                    {deal.accountName} · {deal.vetoRole}
                  </span>
                  <span className="inline-flex items-center gap-1 font-medium tabular-nums text-ink">
                    {deal.yearOneLabel} Y1{deal.rivalName ? ` · vs ${deal.rivalName}` : ''}
                    <ArrowRight className="h-3.5 w-3.5 text-slate transition-transform duration-quick group-hover:translate-x-0.5 group-hover:text-ink" aria-hidden="true" />
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-4">
        <button
          type="button"
          onClick={onBackToGuided}
          className="btn-quiet btn-small sm:w-auto"
        >
          Back to guided setup
        </button>
        <button
          type="button"
          data-challenge-me=""
          onClick={onChallenge}
          className="btn-quiet btn-small sm:w-auto"
        >
          <Shuffle className="h-4 w-4" aria-hidden="true" />
          Challenge me
        </button>
      </div>
    </div>
  );
}
