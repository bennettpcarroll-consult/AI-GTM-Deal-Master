import type { ClusterId } from '@/lib/curriculum/schema';
import { publicAsset } from '@/lib/logos';

/**
 * Benney's painted spot art (2026-12-21, Nano Banana batches 1 and 2), cut off its white and sized by
 * scripts/build-room-assets.mjs. Each piece ships at two widths; these return `src` and a 1x/2x `srcSet`.
 */
const pair = (base: string, small: number, large: number) => ({
  src: publicAsset(`${base}-${small}.webp`),
  srcSet: `${publicAsset(`${base}-${small}.webp`)} 1x, ${publicAsset(`${base}-${large}.webp`)} 2x`
});

/** A shelf or table spot: competition, regulation, market, cadence-ledger, huddle-clip. */
export const spotArt = (name: string) => pair(`/art/spots/spot-${name}`, 128, 256);

/** The Deal Desk's inked stamps, kept on white and multiplied into the page (`.desk-stamp-art`). */
export const stampArt = (verdict: 'approved' | 'held' | 'slipped') => pair(`/art/stamps/stamp-${verdict}`, 280, 560);

/** The letterhead band across the top of the Brief. */
export const briefCrest = pair('/art/spots/spot-brief-crest', 560, 1120);

/** One inked emblem per AI stack layer, each fitted to a square. */
export const emblemArt = (cluster: ClusterId) =>
  pair(`/art/emblems/emblem-${cluster === 'compute_infra' ? 'compute' : cluster.replace('_', '-')}`, 48, 96);
