import Link from 'next/link';
import { BRIEF_TABS, type BriefTabId } from '@/lib/brief';

/** The Brief's three tabs (Account, Pitch, Rivals), on every width, in the one segmented control (Round 10). */
export function BriefTabs({ active }: { active: BriefTabId }) {
  return (
    <nav aria-label="Brief" className="segmented inline-flex self-start">
      {BRIEF_TABS.map((tab) => (
        <Link
          key={tab.id}
          href={tab.href}
          aria-current={tab.id === active ? 'page' : undefined}
          className="segmented-item"
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}
