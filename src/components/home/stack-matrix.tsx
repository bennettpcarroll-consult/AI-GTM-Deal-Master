'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { BuyerQuote, Eyebrow, StakeholderBadge, SurfaceCard } from '@/components/ui';
import { RolePortrait } from '@/components/reveal/role-portrait';
import type { ArchetypeAssignment } from '@/lib/role-archetypes';

export interface MatrixCell {
  verticalId: string;
  title: string;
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

export interface MatrixLayer {
  id: string;
  name: string;
  cells: MatrixCell[];
}

/**
 * Beat 3 — Instant Deal Launchpad (5 AI stack layers x 6 enterprise verticals).
 * Hovering or selecting any cell previews its live deal dossier with a 1-click launch into /path.
 */
export function StackMatrix({ layers, initialId }: { layers: MatrixLayer[]; initialId: string }) {
  const [activeLayerId, setActiveLayerId] = useState(initialId);
  const [activeVerticalId, setActiveVerticalId] = useState<string>(layers[0]?.cells[0]?.verticalId ?? '');

  const layer = layers.find((item) => item.id === activeLayerId) ?? layers[0]!;
  const selected = layer.cells.find((cell) => cell.verticalId === activeVerticalId) ?? layer.cells[0]!;

  return (
    <div className="flex flex-col gap-6">
      {/* 5 AI Stack Layer Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="AI stack layers">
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
                setActiveVerticalId(item.cells[0]?.verticalId ?? '');
              }}
              className={`inline-flex min-h-tap shrink-0 items-center whitespace-nowrap rounded-full border px-4 t-meta font-medium transition-colors duration-quick ${
                on ? 'border-forest bg-forest text-paper' : 'border-hairline bg-paper text-ink hover:bg-deep'
              }`}
            >
              {item.name}
            </button>
          );
        })}
      </div>

      {/* 6 Industry Selectors + Live Deal Dossier Strip */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
        <ul className="cascade grid grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-7" aria-label="Enterprise verticals">
          {layer.cells.map((cell) => {
            const isSelected = cell.verticalId === selected.verticalId;
            return (
              <li key={cell.verticalId}>
                <button
                  type="button"
                  aria-pressed={isSelected}
                  onMouseEnter={() => setActiveVerticalId(cell.verticalId)}
                  onFocus={() => setActiveVerticalId(cell.verticalId)}
                  onClick={() => setActiveVerticalId(cell.verticalId)}
                  className={`flex min-h-tap w-full flex-col justify-start gap-2 rounded-panel border px-4 py-4 text-left transition duration-quick ease-settle ${
                    isSelected
                      ? 'border-tableInkBorder bg-paper shadow-lift'
                      : 'border-hairline bg-paper/70 hover:border-rule-strong hover:bg-paper'
                  }`}
                >
                  <div className="flex w-full items-baseline justify-between gap-2">
                    <span className="t-body font-medium text-ink">{cell.title}</span>
                    <span className="shrink-0 t-meta font-medium tabular-nums text-charcoal">{cell.yearOne} Y1</span>
                  </div>
                  <span className="t-meta text-slate">{cell.matchup}</span>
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
                  {layer.name} × {selected.title}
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
              <div key={`${layer.id}-${selected.verticalId}`} className="animate-rise">
                <BuyerQuote embedded>{selected.objection}</BuyerQuote>
              </div>
            </div>
          </div>

          <Link
            href={selected.href}
            className="btn-primary min-h-tap w-full"
          >
            Launch this deal
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </SurfaceCard>
      </div>
    </div>
  );
}
