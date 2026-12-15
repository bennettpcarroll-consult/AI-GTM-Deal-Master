'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { HERO_PATH } from '@/components/home/hero-script';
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
    <Link href={saved ? '/path' : HERO_PATH} className="btn-quiet btn-small">
      {saved ? 'Resume deal' : 'Enter the room'}
    </Link>
  );
}

/**
 * The front door's one primary action. A returner lands back on their own deal, not a new one (Round 12, A-019: a
 * seller who closed the tab after meeting 1 met someone else's deal and a small Resume link). Same gradient CTA and
 * place (G05); only its words and target follow the saved deal, read after paint.
 */
export function PrimaryCta({ className, start }: { className: string; start: string }) {
  const [saved, setSaved] = useState(false);
  useEffect(() => setSaved(hasSavedPath()), []);
  return (
    <Link href={saved ? '/path' : HERO_PATH} className={className} data-primary-cta={saved ? 'resume' : 'start'}>
      {saved ? 'Resume my deal' : start}
    </Link>
  );
}
