import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ALL_AWARDS, AWARD_STATE_CLASS, FAMILY_PLATE, STACK_TROPHY, awardState } from '@/lib/awards';
import { CLUSTER_IDS, FAMILY_IDS } from '@/lib/curriculum/schema';

/**
 * The trophy cabinet gate (Benney, 2026-12-09; ledger docs/qa/2026-12-09-trophy-cabinet.md).
 * One editorial ink-and-wash set, keyed by the repo's own ids, light enough for a static export,
 * on a white ground (checked by eye on import) so `mix-blend-multiply` leaves no box on paper.
 */
const ROOT = join(__dirname, '../..');
const file = (src: string) => join(ROOT, 'public', src);

/** Reads a lossless or lossy WebP's canvas size from its header (VP8X, VP8 or VP8L). */
function webpSize(buffer: Buffer): { width: number; height: number } {
  expect(buffer.toString('ascii', 0, 4)).toBe('RIFF');
  expect(buffer.toString('ascii', 8, 12)).toBe('WEBP');
  const chunk = buffer.toString('ascii', 12, 16);
  if (chunk === 'VP8X') return { width: 1 + buffer.readUIntLE(24, 3), height: 1 + buffer.readUIntLE(27, 3) };
  if (chunk === 'VP8L') {
    const bits = buffer.readUInt32LE(21);
    return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
  }
  return { width: buffer.readUInt16LE(26) & 0x3fff, height: buffer.readUInt16LE(28) & 0x3fff };
}

describe('trophy cabinet art', () => {
  it('has a trophy for every stack layer and a plate for every skill family', () => {
    expect(Object.keys(STACK_TROPHY).sort()).toEqual([...CLUSTER_IDS].sort());
    expect(Object.keys(FAMILY_PLATE).sort()).toEqual([...FAMILY_IDS].sort());
    expect(new Set(ALL_AWARDS).size).toBe(ALL_AWARDS.length);
  });

  it('ships every file, square, at most 512px and 48KB', () => {
    for (const src of ALL_AWARDS) {
      expect(existsSync(file(src)), src).toBe(true);
      expect(statSync(file(src)).size, src).toBeLessThanOrEqual(48 * 1024);
      const { width, height } = webpSize(readFileSync(file(src)));
      expect(width, src).toBe(height);
      expect(width, src).toBeLessThanOrEqual(512);
    }
  });

  it('reads as a sketch until earned, by filter and opacity only', () => {
    expect(awardState(0, false)).toBe('locked');
    expect(awardState(40, false)).toBe('in_progress');
    expect(awardState(40, true)).toBe('earned');
    for (const cls of Object.values(AWARD_STATE_CLASS)) expect(cls).toMatch(/^(grayscale(-0)?|opacity-\d+)( (grayscale(-0)?|opacity-\d+))*$/);
  });

  // Round 13 (T1, Grok and Claude 2 of 2; Benney 2026-12-14: "the skills tab now is totally redundant"): Skills holds
  // only the market. The trophy cabinet, President's Club and the skill families left it; the award art stays where
  // it is still drawn.
  it('Skills no longer carries the trophy cabinet', () => {
    const skills = readFileSync(join(ROOT, 'src/app/skills/page.tsx'), 'utf8');
    // The only images Skills may carry are painted spots (2026-12-21, Benney's Nano Banana batches), never award art.
    expect(skills.match(/<img/g)?.length ?? 0).toBe(2);
    expect(skills).toMatch(/<img data-shelf-spot=\{kind\} \{\.\.\.spotArt\(kind\)\}/);
    expect(skills).toMatch(/<img data-reps-spot="" \{\.\.\.spotArt\('cadence-ledger'\)\}/);
    expect(skills).not.toContain('@/lib/awards');
    expect(skills).not.toContain('MasteryBadge');
    expect(skills).not.toContain("President's Club");
    expect(skills).toContain('btn-primary');
  });
});
