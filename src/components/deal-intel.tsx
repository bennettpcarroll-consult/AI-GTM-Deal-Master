'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowRight, ChevronDown, Landmark, Swords, TrendingUp, type LucideIcon } from 'lucide-react';
import { VendorBadge } from '@/components/ui';
import { dealBrief } from '@/lib/brief';
import type { Curriculum } from '@/lib/curriculum/load';
import type { Trajectory } from '@/lib/store';

export const INTEL_VIEWS = ['competitive', 'market', 'regulation'] as const;
export type IntelView = (typeof INTEL_VIEWS)[number];

const fill = (template: string, values: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ''));

/** One quiet row: a sentence-case name over its line. The only block the intel views use. */
function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <p className="t-small font-medium text-slate">{label}</p>
      <div className="t-body text-ink">{children}</div>
    </div>
  );
}

/** A disclosure in the one style: a sentence-case summary with a chevron, detail under it. */
function More({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <details className="group border-t border-hairline pt-4">
      <summary className="flex cursor-pointer list-none items-center gap-2 t-small font-medium text-ink [&::-webkit-details-marker]:hidden">
        {label}
        <ChevronDown className="h-4 w-4 text-slate transition duration-quick ease-settle group-open:rotate-180" aria-hidden="true" />
      </summary>
      <div className="mt-4 flex flex-col gap-4">{children}</div>
    </details>
  );
}

function Deeper({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} className="inline-flex items-center gap-1 self-start t-small font-medium text-ink hover:underline">
      {label}
      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
    </Link>
  );
}

/**
 * Deal intel (Round 10, T4: Benney, "toggle away to competitive dynamics, market dynamics, regulation, intelligently
 * nested"). Three chips under mission control (2026-12-14); each view opens in place and shows little first, with the
 * rest in a disclosure and the full Brief page one tap deeper. Every view reads data each path already carries:
 * the rival cards (dealBrief), the layer's pricing and threats, and the industry's regulatory and paper-process profile.
 */
export function DealIntel({ curriculum, trajectory }: { curriculum: Curriculum; trajectory: Trajectory }) {
  const words = curriculum.room.deal_intel;
  const [view, setView] = useState<IntelView | null>(null);
  // A deep link (/path?intel=rivals from an old Brief link) opens its view.
  useEffect(() => {
    const asked = new URLSearchParams(window.location.search).get('intel');
    if (asked && (INTEL_VIEWS as readonly string[]).includes(asked)) setView(asked as IntelView);
  }, []);

  const brief = dealBrief(curriculum, trajectory);
  const cluster = curriculum.clusters[trajectory.clusterId]!;
  const vertical = curriculum.verticals[trajectory.verticalId]!;
  const company = brief.company;
  const dealRival = company?.rival;
  const cards = company ? [...company.rivals].sort((a, b) => Number(b.rival.id === dealRival?.id) - Number(a.rival.id === dealRival?.id)) : [];
  const active = cards[0];
  const others = cards.slice(1);

  const tabs: { id: IntelView; label: string; icon: LucideIcon }[] = [
    { id: 'competitive', label: words.competitive, icon: Swords },
    { id: 'market', label: words.market, icon: TrendingUp },
    { id: 'regulation', label: words.regulation, icon: Landmark }
  ];

  return (
    <section data-deal-intel="" aria-label={words.label} className="flex flex-col gap-4">
      {/* Reference drawers, not a tab bar (Benney, 2026-12-14: a full-width bar with nothing selected read as dead tabs):
          compact chips with an icon, each opening its view in place and closing again. */}
      <div role="tablist" aria-label={words.label} data-intel-chips="" className="flex flex-wrap items-center gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            id={`intel-tab-${tab.id}`}
            aria-selected={view === tab.id}
            aria-controls={`intel-${tab.id}`}
            onClick={() => setView((current) => (current === tab.id ? null : tab.id))}
            className="intel-chip"
          >
            <tab.icon className="h-4 w-4 text-slate" strokeWidth={1.75} aria-hidden="true" />
            {tab.label}
            <ChevronDown className="h-3.5 w-3.5 text-slate transition duration-quick ease-settle" aria-hidden="true" />
          </button>
        ))}
      </div>

      {view && (
        <div
          key={view}
          id={`intel-${view}`}
          role="tabpanel"
          aria-labelledby={`intel-tab-${view}`}
          data-intel-view={view}
          className="animate-rise flex flex-col gap-5 rounded-card border border-hairline bg-paper p-5 shadow-sm lg:p-8"
        >
          {view === 'competitive' &&
            (active ? (
              <>
                <div className="flex flex-wrap items-center gap-3">
                  <VendorBadge id={active.rival.id} alt={active.rival.name} size="sm" />
                  <span className="t-heading text-ink">{active.rival.name}</span>
                  {active.rival.id === dealRival?.id && <span className="t-small text-slate">{words.in_deal}</span>}
                </div>
                <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:gap-8">
                  <Fact label={words.attack}>{active.rival.wins}</Fact>
                  <Fact label={words.pivot}>
                    <span className="font-medium">{active.counter}</span>
                  </Fact>
                  <Fact label={words.gap}>{active.rival.exposed}</Fact>
                  <Fact label={words.ask}>“{active.ask}”</Fact>
                </div>
                {others.length > 0 && (
                  <More label={fill(words.other_rivals, { n: others.length })}>
                    <ul className="flex flex-col gap-4">
                      {others.map((card) => (
                        <li key={card.rival.id} className="flex items-start gap-3">
                          <VendorBadge id={card.rival.id} alt={card.rival.name} size="sm" />
                          <span className="flex min-w-0 flex-col gap-1">
                            <span className="t-small font-medium text-ink">{card.rival.name}</span>
                            <span className="t-small text-charcoal">{card.counter}</span>
                          </span>
                        </li>
                      ))}
                    </ul>
                  </More>
                )}
                <Deeper href="/brief/rivals" label={words.battlecards} />
              </>
            ) : (
              <>
                <Fact label={words.threats}>
                  <ul className="flex flex-col gap-1">
                    {cluster.core_competitive_threats.map((threat) => (
                      <li key={threat}>{threat}</li>
                    ))}
                  </ul>
                </Fact>
                <Deeper href="/brief/rivals" label={words.battlecards} />
              </>
            ))}

          {view === 'market' && (
            <>
              <p data-intel-position="" className="t-body text-charcoal">
                {company?.narrative ?? brief.account.situation}
              </p>
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:gap-8">
                {company ? (
                  <>
                    <Fact label={words.win}>{company.seat.wins}</Fact>
                    <Fact label={words.exposed}>{company.seat.exposed}</Fact>
                  </>
                ) : (
                  <Fact label={words.threats}>
                    <ul className="flex flex-col gap-1">
                      {cluster.core_competitive_threats.map((threat) => (
                        <li key={threat}>{threat}</li>
                      ))}
                    </ul>
                  </Fact>
                )}
              </div>
              <More label={words.pricing}>
                <p className="t-body text-ink">{cluster.pricing_unit.summary}</p>
                {company && (
                  <Fact label={words.threats}>
                    <ul className="flex flex-col gap-1">
                      {cluster.core_competitive_threats.map((threat) => (
                        <li key={threat}>{threat}</li>
                      ))}
                    </ul>
                  </Fact>
                )}
              </More>
              <div className="flex flex-wrap gap-5">
                {company && <Deeper href="/brief/pitch" label={words.pitch} />}
                <Deeper href="/briefing" label={words.briefing} />
              </div>
            </>
          )}

          {view === 'regulation' && (
            <>
              <p className="t-body font-medium text-ink">{vertical.dominant_friction}</p>
              <Fact label={words.rules}>
                <ul className="flex flex-col gap-1">
                  {vertical.regulatory_and_risk_profile.map((rule) => (
                    <li key={rule}>{rule}</li>
                  ))}
                </ul>
              </Fact>
              <More label={fill(words.paper, { n: vertical.paper_process_blockers.length })}>
                <ul className="flex flex-col gap-2 t-body text-ink">
                  {vertical.paper_process_blockers.map((blocker) => (
                    <li key={blocker}>{blocker}</li>
                  ))}
                </ul>
              </More>
              <Deeper href="/brief" label={words.account} />
            </>
          )}
        </div>
      )}
    </section>
  );
}
