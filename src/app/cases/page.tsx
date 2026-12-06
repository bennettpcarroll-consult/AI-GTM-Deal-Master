'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Loading } from '@/components/ui';

/**
 * Case files live in the Brief now (Benney, 2026-12-06): Brief › Account carries the case's play, its cited evidence
 * and everyone in the room, so the old route only forwards there and old links keep working.
 */
export default function CasesPage() {
  const router = useRouter();
  useEffect(() => router.replace('/brief'), [router]);
  return <Loading />;
}
