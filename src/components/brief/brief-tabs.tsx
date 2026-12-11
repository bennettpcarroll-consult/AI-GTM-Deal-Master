import Link from 'next/link';
import type { ReactNode } from 'react';
import { BRIEF_TABS, type BriefTabId } from '@/lib/brief';

/**
 * Mobile horizontal Brief tabs (Account, Pitch, Rivals).
 * Hidden on desktop (`lg:hidden`) where `BriefRailNav` anchors the same three sections
 * directly beneath `RUN TELEMETRY` so the first Brief card aligns at `y = 0` with Path/Skills/Settings.
 */
export function BriefTabs({ active }: { active: BriefTabId }) {
  return (
    <nav aria-label="Brief" className="inline-flex self-start rounded-tile border border-hairline bg-paper p-0.5 lg:hidden">
      {BRIEF_TABS.map((tab) => (
        <Link
          key={tab.id}
          href={tab.href}
          aria-current={tab.id === active ? 'page' : undefined}
          className={`rounded-sm px-4 py-1.5 t-small font-medium transition ${tab.id === active ? 'bg-ink text-white' : 'text-slate hover:text-ink'}`}
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}

/**
 * Desktop left-rail `BRIEF SECTIONS` vertical navigation card mounted directly beneath `RUN TELEMETRY`.
 */
export function BriefRailNav({ active, extra }: { active: BriefTabId; extra?: ReactNode }) {
  return (
    <section
      aria-label="Brief sections"
      className="flex flex-col overflow-hidden rounded-panel border border-hairline bg-paper shadow-sm"
    >
      <p className="t-label px-4 pb-2 pt-4">Brief sections</p>
      <nav aria-label="Brief sections navigation" className="flex flex-col pb-2">
        {BRIEF_TABS.map((tab) => {
          const isCurrent = tab.id === active;
          return (
            <Link
              key={tab.id}
              href={tab.href}
              aria-current={isCurrent ? 'page' : undefined}
              className={`flex items-center justify-between border-l-2 px-4 py-2 t-small transition ${
                isCurrent
                  ? 'border-profit bg-deep/60 font-medium text-ink'
                  : 'border-transparent font-normal text-slate hover:bg-deep/40 hover:text-ink'
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </nav>
      {extra && <div className="border-t border-hairline px-4 py-3">{extra}</div>}
    </section>
  );
}
