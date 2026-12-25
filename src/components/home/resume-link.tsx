'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { warmActiveDeal } from '@/lib/deal-intent';
import { hasSavedPath } from '@/lib/persistence';

/**
 * The front door's one primary action. A returner lands back on their own deal, not a new one (Round 12, A-019);
 * a brand-new visitor goes to /start to choose from all 25 companies and 116 live deals.
 */
export function PrimaryCta({ className, start, arrow = false }: { className: string; start: string; arrow?: boolean }) {
  const [saved, setSaved] = useState(false);
  useEffect(() => setSaved(hasSavedPath()), []);
  return (
    <Link href={saved ? '/path' : '/start'} className={className} onPointerEnter={warmActiveDeal} onFocus={warmActiveDeal} data-primary-cta={saved ? 'resume' : 'start'}>
      {saved ? 'Resume my deal' : start}
      {!saved && arrow && <span aria-hidden="true">→</span>}
    </Link>
  );
}
