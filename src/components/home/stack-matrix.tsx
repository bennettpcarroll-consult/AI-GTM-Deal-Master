'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { BuyerQuote, Eyebrow, StakeholderBadge, SurfaceCard } from '@/components/ui';
import { RolePortrait } from '@/components/reveal/role-portrait';
import type { ArchetypeAssignment } from '@/lib/role-archetypes';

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
}

export interface CatalogSummary {
  companies: number;
  deals: number;
  cases: number;
}

/**
 * Beat 3 — Curated Flagship Deals + Full Catalog Handoff.
 * Previews 6 distinct deals across all 5 AI stack layers (including bespoke flagship cases)
 * with 1-click launch into /path, and hands off cleanly to /start for all 25 companies & 116 deals.
 */
export function StackMatrix({ deals, catalog }: { deals: FeaturedDeal[]; catalog: CatalogSummary }) {
  const [activeId, setActiveId] = useState<string>(deals[0]?.id ?? '');
  const selected = deals.find((deal) => deal.id === activeId) ?? deals[0]!;

  return (
    <div className="flex flex-col gap-6">
      {/* 6 Curated Signature Deals + Live Deal Dossier */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
        <ul className="cascade grid grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-7" aria-label="Featured deals">
          {deals.map((deal) => {
            const isSelected = deal.id === selected.id;
            return (
              <li key={deal.id}>
                <button
                  type="button"
                  aria-pressed={isSelected}
                  onMouseEnter={() => setActiveId(deal.id)}
                  onFocus={() => setActiveId(deal.id)}
                  onClick={() => setActiveId(deal.id)}
                  className={`flex min-h-tap w-full flex-col justify-start gap-2 rounded-panel border px-4 py-4 text-left transition duration-quick ease-settle ${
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
                      {!deal.caseTag ? ` · ${deal.layerName}` : ''}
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

        {/* Live Deal Dossier Preview */}
        <SurfaceCard
          variant="lit"
          pad={false}
          className="flex flex-col justify-between gap-5 p-5 lg:col-span-5 lg:p-6"
          aria-live="polite"
        >
          <div className="flex flex-col gap-4">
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

      {/* Full Catalog Handoff into /start (Zero Redundancy) */}
      <div className="flex flex-col items-start justify-between gap-4 rounded-card border border-hairline bg-paper p-5 sm:flex-row sm:items-center lg:px-6">
        <div className="flex flex-col gap-1">
          <p className="t-body font-medium text-ink">
            Want your own company? Explore all {catalog.companies} companies and {catalog.deals} live deals.
          </p>
          <p className="t-meta text-slate">
            Choose your AI stack layer, vendor seat, and industry—including {catalog.cases} bespoke flagship cases.
          </p>
        </div>
        <Link href="/start" className="btn-quiet min-h-tap shrink-0">
          Choose your company
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
