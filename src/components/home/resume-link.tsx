'use client';

import { useEffect, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { CHANGE_EVENT } from '@/lib/constants';
import { warmActiveDeal } from '@/lib/deal-intent';
import { hasSavedPath } from '@/lib/persistence';

function listen(heard: () => void): () => void {
  window.addEventListener(CHANGE_EVENT, heard);
  return () => window.removeEventListener(CHANGE_EVENT, heard);
}

/**
 * The front door's one primary action. A returner lands back on their own deal, not a new one (Round 12, A-019);
 * a brand-new visitor goes to /start to choose from all 25 companies and 116 live deals. Both labels are in the static
 * page, and `data-returning` on the document (src/app/page.tsx, before the first paint) shows the right one, so a
 * returner never sees it change.
 */
export function PrimaryCta({ className, start, arrow = false }: { className: string; start: string; arrow?: boolean }) {
  const saved = useSyncExternalStore(listen, hasSavedPath, () => false);
  useEffect(() => void document.documentElement.toggleAttribute('data-returning', saved), [saved]);
  return (
    <Link href={saved ? '/path' : '/start'} className={className} onPointerEnter={warmActiveDeal} onFocus={warmActiveDeal} data-primary-cta={saved ? 'resume' : 'start'}>
      <span data-cta="start">{start}</span>
      {arrow && <span data-cta="start" aria-hidden="true">→</span>}
      <span data-cta="resume">Resume my deal</span>
    </Link>
  );
}
