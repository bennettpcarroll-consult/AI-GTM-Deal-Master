'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { warmActiveDeal } from '@/lib/deal-intent';
import { hasSavedPath } from '@/lib/persistence';

/**
 * The header's one quiet way in. A returning learner resumes their path; a new visitor builds a deal through setup,
 * because the hero room is a demo and never picks a path for them (Benney, 2026-12-06). It reads storage after
 * paint, so the static page never waits on it.
 */
export function ResumeLink() {
  const [saved, setSaved] = useState(false);
  useEffect(() => setSaved(hasSavedPath()), []);
  // A returner's one action is the hero's (Round 12, A-019), so the header stays quiet for them.
  if (saved) return null;
  return (
    <Link href={saved ? '/path' : '/start'} className="btn-quiet btn-small">
      {saved ? 'Resume deal' : 'Enter the room'}
    </Link>
  );
}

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
