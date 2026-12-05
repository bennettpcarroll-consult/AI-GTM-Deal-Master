import { describe, expect, it } from 'vitest';
import { dealCanvas } from '../../src/lib/canvas';
import type { Binding, Turn } from '../../src/lib/simulator';
import type { SessionRecord } from '../../src/lib/store';

type S = Pick<SessionRecord, 'tier' | 'bindings' | 'transcript'>;
const session = (tier: 1 | 2 | 3 | 4, bindings: Partial<Record<string, Binding>>, transcript: Turn[]): S =>
  ({ tier, bindings: bindings as SessionRecord['bindings'], transcript });
const bind = (signal: Binding['signal'], bars: Binding['bars'], turn: string | null): Binding => ({ signal, bars, transcript_turn_id: turn, judge_rationale: '' });

describe('deal canvas: what the buyer told you, across pillars (Gemini audit, 2026-12-06)', () => {
  it('fills a row only from a verified buyer turn, in the buyer’s own words', () => {
    const canvas = dealCanvas([
      session(1, { metrics: bind('metrics', 4, 't2'), identify_pain: bind('identify_pain', 3, 't4') }, [
        { id: 't1', speaker: 'learner', speakerRole: 'You', content: 'What does it cost you?' },
        { id: 't2', speaker: 'buyer', speakerRole: 'Nadia, CIO', content: 'Thirty-five million a quarter.', signal: 'metrics', reveal: 'verbatim' },
        { id: 't4', speaker: 'buyer', speakerRole: 'Nadia, CIO', content: 'Memos are late.', signal: 'identify_pain', reveal: 'partial' }
      ])
    ]);
    expect(canvas.rows).toHaveLength(8);
    expect(canvas.known).toBe(1);
    expect(canvas.rows.find((row) => row.signal === 'metrics')?.quote).toEqual({ content: 'Thirty-five million a quarter.', by: 'Nadia, CIO', tier: 1 });
    expect(canvas.rows.find((row) => row.signal === 'identify_pain')?.quote).toBeNull();
  });

  it('never fills from a learner turn, and a later pillar’s answer replaces an earlier one', () => {
    const canvas = dealCanvas([
      session(1, { metrics: bind('metrics', 4, 't1') }, [{ id: 't1', speaker: 'learner', speakerRole: 'You', content: 'You lose a lot.' }]),
      session(2, { metrics: bind('metrics', 4, 't3') }, [{ id: 't3', speaker: 'buyer', speakerRole: 'Callum, CRO', content: 'Nine loans lost.', signal: 'metrics', reveal: 'verbatim' }])
    ]);
    expect(canvas.rows.find((row) => row.signal === 'metrics')?.quote?.tier).toBe(2);
    expect(dealCanvas([session(1, { metrics: bind('metrics', 4, 't1') }, [{ id: 't1', speaker: 'learner', speakerRole: 'You', content: 'You lose a lot.' }])]).known).toBe(0);
  });
});
