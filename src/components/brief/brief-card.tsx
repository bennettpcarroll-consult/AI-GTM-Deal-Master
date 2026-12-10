'use client';

import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { PersonRow, briefFaces } from '@/components/brief/brief-people';
import { VendorBadge } from '@/components/ui';
import { dealBrief } from '@/lib/brief';
import type { Curriculum } from '@/lib/curriculum/load';
import { forecastFor } from '@/lib/forecast';
import type { Trajectory } from '@/lib/store';

/**
 * The brief at a glance on Path (it replaces the case banner, the brief progress strip and the account rail, which
 * were three doors to the same intel): the account, who holds the veto and the rival in this deal, one tap to the
 * full Brief or Rivals battlecard.
 */
export function BriefCard({ curriculum, trajectory }: { curriculum: Curriculum; trajectory: Trajectory }) {
  const brief = dealBrief(curriculum, trajectory);
  const veto = brief.people.find((person) => person.veto);
  const faces = briefFaces(curriculum, trajectory, brief);
  const rival = brief.company?.rival;
  const forecast = forecastFor(curriculum, trajectory);
  const pct = forecast.slots > 0 ? Math.round((forecast.verified / forecast.slots) * 100) : 0;

  return (
    <div className="flex flex-col overflow-hidden rounded-card border border-hairline bg-paper shadow-sm">
      <Link
        href="/brief"
        aria-label={`Brief: ${brief.account.name}`}
        className="group flex items-start justify-between gap-3 px-4 py-3 transition-colors duration-quick ease-settle hover:bg-deep/40"
      >
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="t-label text-slate">Brief</span>
          <span className="t-small font-medium text-ink">{brief.account.name}</span>
          {brief.account.value && (
            <span className="t-chip text-slate">
              <span className="font-medium text-ink">{brief.account.value.amount}</span> · deal value
            </span>
          )}
        </span>
        <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-slate transition group-hover:text-ink" aria-hidden="true" />
      </Link>
      {forecast.verified > 0 && (
        <div className="flex flex-col gap-1.5 border-t border-hairline px-4 py-3">
          <div className="flex items-center justify-between gap-2">
            <span className="t-chip font-medium text-profit-ink">{forecast.stage}</span>
            <span className="t-chip tabular-nums text-slate">
              {forecast.verified}/{forecast.slots} signals
            </span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-deep">
            <div className="h-full rounded-full bg-profit transition-[width] duration-bar ease-out" style={{ width: `${pct}%` }} />
          </div>
        </div>
      )}
      {veto && (
        <ul className="border-t border-hairline px-4 py-3">
          <PersonRow person={veto} face={faces[veto.name]} />
        </ul>
      )}
      {rival && brief.company && (
        <Link
          href="/brief/rivals"
          className="group flex items-center justify-between gap-2 border-t border-hairline px-4 py-3 t-small text-charcoal transition-colors duration-quick ease-settle hover:bg-deep/40"
        >
          <span className="flex min-w-0 items-center gap-2">
            <VendorBadge id={rival.id} alt={rival.name} size="sm" />
            <span className="truncate">
              <span className="font-medium text-ink">{rival.name}</span> in the deal
            </span>
          </span>
          <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate transition group-hover:text-ink" aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}
