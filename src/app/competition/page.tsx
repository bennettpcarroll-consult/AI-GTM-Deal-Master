'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Loading } from '@/components/ui';

/** Rivals are competition modules on Skills (Round 13, T6); old links forward there. */
export default function CompetitionPage() {
  const router = useRouter();
  useEffect(() => router.replace('/skills'), [router]);
  return <Loading />;
}
