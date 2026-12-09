'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { hasSavedPath } from '@/lib/persistence';

/**
 * The header's one quiet way in. A returning learner resumes their path; a new visitor builds a deal through setup,
 * because the hero room is a demo and never picks a path for them (Benney, 2026-12-06). It reads storage after
 * paint, so the static page never waits on it.
 */
export function ResumeLink() {
  const [saved, setSaved] = useState(false);
  useEffect(() => setSaved(hasSavedPath()), []);
  return (
    <Link href={saved ? '/path' : '/start'} className="btn-quiet btn-small">
      {saved ? 'Resume my deal →' : 'Build my deal'}
    </Link>
  );
}
