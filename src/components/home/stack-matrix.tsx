'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronRight } from 'lucide-react';
import { BuyerQuote, Eyebrow, StakeholderBadge, SurfaceCard } from '@/components/ui';
import { RolePortrait } from '@/components/reveal/role-portrait';
import type { ArchetypeAssignment } from '@/lib/role-archetypes';
import { emblemArt } from '@/lib/art';
import type { DealKey } from '@/lib/curriculum/deals';
import type { ClusterId } from '@/lib/curriculum/schema';
import { warmDeal } from '@/lib/deal-intent';

export interface FeaturedDeal {
  id: string;
  layerName: string;
  companyName: string;
  rivalName: string;
  verticalTitle: string;
  caseTag?: string;
  matchup: string;
  veto: {
    firstName: string;
    role: string;
    assignment: ArchetypeAssignment;
  };
  objection: string;
  /** Fetched when the visitor points at Launch. */
  deal: DealKey;
  href: string;
  /** The painted room this deal plays in (its phone build), shown as the dossier's plate. */
  room: string;
}

export interface StackLayerShowcase {
  id: string;
  order: string;
  name: string;
  companies: string[];
  deals: FeaturedDeal[];
}

export interface CatalogSummary {
  layers: number;
  companies: number;
  deals: number;
  cases: number;
}

/**
 * Beat 3: the AI stack (redesigned 2026-12-21, Benney: "it adds no value and makes the screen
 * overwhelming ... jarring and not cleanly aligned").
 *
 * One grid: five equal layer tabs across the full width, then a 7/5 split of the same height.
 * Left, a ruled list of the layer's sample deals (company, industry, rival, Flagship), rows that
 * share the height equally so nothing hangs, with the way into setup ruled off at its foot.
 * Right, the dossier: the room plate at a fixed height, the matchup, the veto holder, their line,
 * and one Launch. No deal values on the front door: they don't help anyone pick a room.
 */
export function StackMatrix({
  layers,
  catalog,
  initialId
}: {
  layers: StackLayerShowcase[];
  catalog: CatalogSummary;
  initialId?: string;
}) {
  const startLayer = layers.find((item) => item.id === initialId) ?? layers[0]!;
  const [activeLayerId, setActiveLayerId] = useState<string>(startLayer.id);
  const [activeDealId, setActiveDealId] = useState<string>(startLayer.deals[0]?.id ?? '');

  const layer = layers.find((item) => item.id === activeLayerId) ?? layers[0]!;
  const selected = layer.deals.find((deal) => deal.id === activeDealId) ?? layer.deals[0]!;

  return (
    <div className="flex flex-col gap-6">
      {/* Five layers, equal width on desktop so the row shares both edges with the split below. */}
      <div
        className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:mx-0 lg:grid lg:grid-cols-5 lg:overflow-visible lg:px-0 lg:pb-0"
        role="tablist"
        aria-label="AI stack layers"
      >
        {layers.map((item) => {
          const on = item.id === layer.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => {
                setActiveLayerId(item.id);
                setActiveDealId(item.deals[0]?.id ?? '');
              }}
              className={`inline-flex min-h-tap shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-4 t-meta font-medium transition-colors duration-quick lg:min-w-0 lg:justify-center ${
                on ? 'border-forest bg-forest text-paper' : 'border-hairline bg-paper text-ink hover:bg-deep'
              }`}
            >
              {/* The layer's inked emblem on a paper disc, so it reads on the forest tab too (2026-12-21). */}
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-paper" aria-hidden="true">
                <img {...emblemArt(item.id as ClusterId)} alt="" loading="lazy" className="h-5 w-5 object-contain" />
              </span>
              <span className="truncate">{item.name}</span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* The layer's sample deals: one ruled list, rows of equal height, setup at its foot. */}
        <SurfaceCard as="div" pad={false} className="flex flex-col overflow-hidden lg:col-span-7">
          <div className="flex items-baseline justify-between gap-4 border-b border-hairline px-5 py-4">
            <p className="t-body font-medium text-ink">{layer.name}</p>
            <p className="shrink-0 t-meta tabular-nums text-slate">{layer.companies.length} companies</p>
          </div>

          <ul key={layer.id} className="cascade flex flex-1 flex-col" aria-label={`${layer.name} sample deals`}>
            {layer.deals.map((deal) => {
              const isSelected = deal.id === selected.id;
              return (
                <li key={deal.id} className="flex flex-1 border-b border-hairline">
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    data-stack-deal=""
                    onMouseEnter={() => setActiveDealId(deal.id)}
                    onFocus={() => setActiveDealId(deal.id)}
                    onClick={() => setActiveDealId(deal.id)}
                    className={`relative flex min-h-tap w-full items-center gap-4 px-5 py-4 text-left transition-colors duration-quick ${
                      isSelected ? 'bg-deep' : 'hover:bg-deep'
                    }`}
                  >
                    {/* Selection is ink: a rule on the row's leading edge. */}
                    <span
                      className={`absolute inset-y-0 left-0 w-1 transition-colors duration-quick ${isSelected ? 'bg-ink' : 'bg-transparent'}`}
                      aria-hidden="true"
                    />
                    <span className="flex min-w-0 flex-1 flex-col gap-1">
                      <span className="flex min-w-0 items-center gap-2">
                        <span className="truncate t-body font-medium text-ink">{deal.companyName}</span>
                        {deal.caseTag && (
                          <span className="shrink-0 rounded-full border border-hairline px-2 t-eyebrow text-charcoal">Flagship</span>
                        )}
                      </span>
                      <span className="truncate t-meta text-slate">
                        {deal.caseTag ?? deal.verticalTitle}
                        {deal.rivalName ? ` · vs ${deal.rivalName}` : ''}
                      </span>
                    </span>
                    <ChevronRight
                      className={`h-4 w-4 shrink-0 transition-colors duration-quick ${isSelected ? 'text-ink' : 'text-slate'}`}
                      aria-hidden="true"
                    />
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="flex flex-col items-start justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center">
            <p className="t-meta text-slate">
              {catalog.deals} deals across {catalog.companies} companies
            </p>
            <Link href="/start" className="btn-quiet min-h-tap shrink-0">
              Choose your deal
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </SurfaceCard>

        {/* The dossier: the room, who you sell against, who can say no, what they say first. */}
        <SurfaceCard variant="lit" pad={false} className="flex flex-col overflow-hidden lg:col-span-5" aria-live="polite">
          {/* The room you walk into, as the dossier's plate (2026-12-21, Concept B): the real painting, ruled off. */}
          <img
            key={selected.room}
            src={selected.room}
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
            width={960}
            height={540}
            data-dossier-room=""
            className="animate-rise h-40 w-full border-b border-tableHairline object-cover"
          />
          <div className="flex flex-1 flex-col gap-4 p-5">
            <div className="flex flex-col gap-1">
              <Eyebrow>
                {selected.layerName} × {selected.caseTag ?? selected.verticalTitle}
              </Eyebrow>
              <p className="t-heading text-ink">{selected.matchup}</p>
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-hairline pt-4">
              <div className="flex min-w-0 items-center gap-3">
                <RolePortrait assignment={selected.veto.assignment} size="md" posture="guarded" ringClass="ring-2 ring-leak" />
                <StakeholderBadge variant="seat-compact" name={selected.veto.firstName} role={selected.veto.role} />
              </div>
              <span className="shrink-0 rounded-full border border-leak bg-leak-soft px-3 py-0.5 t-eyebrow text-leak-ink">
                Veto holder
              </span>
            </div>

            <div key={selected.id} className="animate-rise flex-1">
              <BuyerQuote embedded>{selected.objection}</BuyerQuote>
            </div>

            <Link href={selected.href} onPointerEnter={() => warmDeal(selected.deal)} onFocus={() => warmDeal(selected.deal)} className="btn-primary min-h-tap w-full">
              Launch this deal
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </SurfaceCard>
      </div>
    </div>
  );
}
