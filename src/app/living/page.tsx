'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Loading } from '@/components/ui';
import { challengeHref } from '@/lib/challenge';
import { LIVING } from '@/lib/living';

/** The living meeting trial, one short link. It forwards to that deal's challenge screen, where you choose to play it. */
export default function LivingPage() {
  const router = useRouter();
  useEffect(() => router.replace(`${challengeHref({ ...LIVING.deal, tier: 1 })}&living=1`), [router]);
  return <Loading />;
}
