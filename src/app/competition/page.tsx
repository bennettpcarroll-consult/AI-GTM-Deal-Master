'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Loading } from '@/components/ui';

/** Rivals moved beside its Brief siblings at /brief/rivals (blueprint audit, 2026-12-09); old links forward there. */
export default function CompetitionPage() {
  const router = useRouter();
  useEffect(() => router.replace('/brief/rivals'), [router]);
  return <Loading />;
}
