'use client';

import { useEffect } from 'react';
import { updateAppState } from '@/lib/persistence';
import { setReviewer } from '@/lib/store';

/**
 * Reviewer mode for hiring managers and peers: any page opened with ?preview=1 opens every
 * pillar, and ?preview=0 closes it again. Progress is never touched. It sits in the layout of every page, so it writes the
 * state directly: `useAppState` would bring the deal data to the front door.
 */
export function ReviewerMode() {
  useEffect(() => {
    const preview = new URLSearchParams(window.location.search).get('preview');
    if (preview === '1' || preview === '0') updateAppState((current) => setReviewer(current, preview === '1'));
  }, []);
  return null;
}
