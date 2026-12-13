import Link from 'next/link';
import { BRIEF_TABS, type BriefTabId } from '@/lib/brief';

/** The Brief's three tabs (Account, Pitch, Rivals), on every width (Round 9: the left rail is gone). */
export function BriefTabs({ active }: { active: BriefTabId }) {
  return (
    <nav aria-label="Brief" className="inline-flex self-start rounded-tile border border-hairline bg-paper p-0.5">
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
