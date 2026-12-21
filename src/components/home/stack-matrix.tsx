'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { BuyerQuote, Eyebrow, StakeholderBadge, SurfaceCard } from '@/components/ui';
import { RolePortrait } from '@/components/reveal/role-portrait';
import type { ArchetypeAssignment } from '@/lib/role-archetypes';
import { emblemArt } from '@/lib/art';
import type { ClusterId } from '@/lib/curriculum/schema';

export interface FeaturedDeal {
  id: string;
  layerName: string;
  companyName: string;
  rivalName: string;
  verticalTitle: string;
  caseTag?: string;
  matchup: string;
  yearOne: string;
  threeYear: string;
  veto: {
    firstName: string;
    role: string;
    assignment: ArchetypeAssignment;
  };
  objection: string;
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
 * Beat 3 — Full 5-Layer AI Stack Showcase + Setup Handoff.
 * Keeps all 5 stack layers front and center (Compute & Cloud Infra through Vertical Agents),
 * previews 4 distinct company deals per layer with a live Deal Dossier, and hands off cleanly
 * to /start to choose any layer, company, and vertical across all 25 companies & 116 deals.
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
      {/* All 5 AI Stack Layer Tabs + Full Company Roster for Active Layer */}
      <div className="flex flex-col gap-3">
        <div className="flex gap-2 overflow-x-auto pb-1 lg:overflow-visible" role="tablist" aria-label="AI stack layers">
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
                className={`inline-flex min-h-tap shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-4 t-meta font-medium transition-colors duration-quick ${
                  on ? 'border-forest bg-forest text-paper' : 'border-hairline bg-paper text-ink hover:bg-deep'
                }`}
              >
                <span className={`tabular-nums ${on ? 'text-paper/75' : 'text-slate'}`}>{item.order}</span>
                {/* The layer's inked emblem on a paper disc, so it reads on the forest tab too (2026-12-21). */}
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-paper" aria-hidden="true">
                  <img {...emblemArt(item.id as ClusterId)} alt="" loading="lazy" className="h-5 w-5 object-contain" />
                </span>
                <span>{item.name}</span>
              </button>
            );
          })}
        </div>

        <p className="t-meta text-slate">
          <span className="font-medium text-charcoal">{layer.companies.length} companies in {layer.name}:</span>{' '}
          {layer.companies.join(' · ')}
        </p>
      </div>

      {/* 4 Distinct Company Examples (2x2) + Full-Stack CTA (left) beside Live Deal Dossier (right) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-stretch">
        <div className="flex flex-col justify-between gap-4 lg:col-span-7">
          <ul
            key={layer.id}
            className="cascade grid grid-cols-1 gap-3 sm:grid-cols-2"
            aria-label={`${layer.name} sample deals`}
          >
            {layer.deals.map((deal) => {
              const isSelected = deal.id === selected.id;
              return (
                <li key={deal.id} className="flex">
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    onMouseEnter={() => setActiveDealId(deal.id)}
                    onFocus={() => setActiveDealId(deal.id)}
                    onClick={() => setActiveDealId(deal.id)}
                    className={`flex h-full min-h-tap w-full flex-col justify-between gap-2 rounded-panel border px-4 py-4 text-left transition duration-quick ease-settle ${
                      isSelected
                        ? 'border-tableInkBorder bg-paper shadow-lift'
                        : 'border-hairline bg-paper/70 hover:border-rule-strong hover:bg-paper'
                    }`}
                  >
                    <div className="flex w-full items-baseline justify-between gap-2">
                      <span className="t-body font-medium text-ink">
                        {deal.companyName} · {deal.caseTag ?? deal.verticalTitle}
                      </span>
                      <span className="shrink-0 t-meta font-medium tabular-nums text-charcoal">{deal.yearOne} Y1</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="t-meta text-slate">
                        {deal.rivalName ? `vs ${deal.rivalName}` : deal.layerName}
                      </span>
                      {deal.caseTag && (
                        <span className="rounded-full bg-profit-soft px-2 py-0.5 t-eyebrow text-profit-ink">
                          Flagship
                        </span>
                      )}
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>

          {/* Full-Stack Setup CTA into /start */}
          <div className="flex flex-col items-start justify-between gap-4 rounded-card border border-hairline bg-paper p-5 sm:flex-row sm:items-center">
            <div className="flex flex-col gap-1">
              <p className="t-body font-medium text-ink">
                Choose your layer, company, and vertical.
              </p>
              <p className="t-meta text-slate">
                {catalog.layers} stack layers · {catalog.companies} companies · {catalog.deals} live deals ({catalog.cases} flagship cases).
              </p>
            </div>
            <Link href="/start" className="btn-quiet min-h-tap shrink-0">
              Choose your deal
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Live Deal Dossier Preview */}
        <SurfaceCard
          variant="lit"
          pad={false}
          className="flex flex-col justify-between gap-5 p-5 lg:col-span-5 lg:p-6"
          aria-live="polite"
        >
          <div className="flex flex-col gap-4">
            {/* The room you walk into, as the dossier's plate (2026-12-21, Concept B): the real painting, ink-ruled. */}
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
              className="animate-rise aspect-video w-full rounded-panel border border-tableHairline object-cover"
            />
            <div className="flex items-start justify-between gap-4 border-b border-hairline pb-4">
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <Eyebrow>
                  {selected.layerName} × {selected.caseTag ?? selected.verticalTitle}
                </Eyebrow>
                <p className="t-heading text-ink">{selected.matchup}</p>
              </div>
              <div className="flex shrink-0 flex-col items-end text-right tabular-nums">
                <span className="whitespace-nowrap t-body font-medium text-ink">{selected.yearOne} Y1</span>
                <span className="whitespace-nowrap t-meta text-slate">{selected.threeYear} 3-yr</span>
              </div>
            </div>

            {/* Veto Holder */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <RolePortrait
                  assignment={selected.veto.assignment}
                  size="md"
                  posture="guarded"
                  ringClass="ring-2 ring-leak"
                />
                <StakeholderBadge
                  variant="seat-compact"
                  name={selected.veto.firstName}
                  role={selected.veto.role}
                />
              </div>
              <span className="shrink-0 rounded-full border border-leak bg-leak-soft px-3 py-0.5 t-eyebrow text-leak-ink">
                Veto holder
              </span>
            </div>

            {/* #1 Objection Waiting in Meeting 1 */}
            <div className="flex flex-col gap-2 border-t border-hairline pt-4">
              <Eyebrow>Waiting in Meeting 1</Eyebrow>
              <div key={selected.id} className="animate-rise">
                <BuyerQuote embedded>{selected.objection}</BuyerQuote>
              </div>
            </div>
          </div>

          <Link href={selected.href} className="btn-primary min-h-tap w-full">
            Launch this deal
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </SurfaceCard>
      </div>
    </div>
  );
}
