'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Loading } from '@/components/ui';

/**
 * Folded into Skills (Round 13, T6; Benney 2026-12-14: "not duplicative"): each rival is a competition module there, with
 * its counter, the question that exposes it, its cited facts and newest field signal. Old links forward.
 */
export default function FoldedPage() {
  const router = useRouter();
  useEffect(() => router.replace('/skills'), [router]);
  return <Loading />;
}
