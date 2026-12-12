import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { REVEAL_BEATS } from '@/lib/reveal';
import { ATTENTION, BEAT_ATTENTION } from '@/lib/tokens';
import { loadCurriculum } from '@/lib/curriculum/load';
import { shortRole } from '@/components/reveal/wide-table-stage';

/**
 * Attention system (UX teardown R1, docs/ux-teardown-r1-output.md section E and I). One beat lights one thing:
 * at most one act-now (L3) element and two active (L2) ones, levels come only from tokens, and the room plays the
 * reveal's beats instead of landing every consequence in one frame.
 */
const ROOT = join(__dirname, '..', '..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');

describe('attention system', () => {
  it('keeps the budget on every beat: one L3 at most, two L2 at most', () => {
    for (const [beat, parts] of Object.entries(BEAT_ATTENTION)) {
      const levels = Object.values(parts);
      expect(levels.filter((level) => level === 3).length, `${beat}: L3`).toBeLessThanOrEqual(ATTENTION.budget.l3);
      expect(levels.filter((level) => level === 2).length, `${beat}: L2`).toBeLessThanOrEqual(ATTENTION.budget.l2);
    }
  });

  it('maps only real reveal beats, and the move tray is the one hot zone on Your move', () => {
    for (const beat of Object.keys(BEAT_ATTENTION)) expect(REVEAL_BEATS as readonly string[]).toContain(beat);
    expect(BEAT_ATTENTION.ready.dock).toBe(3);
    expect(BEAT_ATTENTION.read.hears).toBe(3);
    expect(BEAT_ATTENTION.state.dock).toBe(3);
  });

  it('builds the levels from tokens in one place, never per component', () => {
    const config = read('tailwind.config.ts');
    expect(config).toMatch(/\[data-attn='0'\]/);
    expect(config).toMatch(/ATTENTION\.levels/);
    const room = read('src/components/room-session.tsx');
    expect(room).toMatch(/BEAT_ATTENTION\[attnBeat\]/);
    expect(room).toMatch(/data-attn=\{attn\.dock\}/);
  });

  it('plays the reveal: a move never starts its reveal and skips it in the same breath', () => {
    const room = read('src/components/room-session.tsx');
    expect(room).not.toMatch(/reveal\.start\([^)]*\);\s*reveal\.skip\(\);/);
  });

  it('tells the truth: the ribbon counts verified signals only, and no stock coach or thought line remains', () => {
    const ribbon = read('src/components/reveal/deal-telemetry-ribbon.tsx');
    expect(ribbon).toMatch(/progressedCount = signals\.filter\(\(signal\) => signalStatuses\[signal\] === 'verified'\)/);
    expect(read('src/lib/anti-quiz.ts')).not.toMatch(/Too passive|Focus on \$\{skillLabel/);
    expect(read('src/components/reveal/wide-table-stage.tsx')).not.toMatch(/Waiting for hard proof|Measuring how this fits/);
    expect(read('src/components/room-session.tsx')).not.toMatch(/'Committee aligned'/);
  });

  it('never repeats a question: the debrief has no rewind to a missed beat (Benney, 2026-12-12)', () => {
    expect(read('src/components/room-session.tsx')).not.toMatch(/Rewind to missed beat|onRewind|data-rewind-btn/);
  });

  it('wave 2: one feedback stack, the delta at the eye, the hears layer, posture on the state beat, a climax', () => {
    const room = read('src/components/room-session.tsx');
    const stage = read('src/components/reveal/wide-table-stage.tsx');
    expect(room).toMatch(/const floorDelta = reaction\s*\?\s*deriveLiveFloorPct\(/);
    expect(room).toContain('data-feedback-stack');
    expect(room).toContain('data-delta');
    expect(room).toContain('state={shownRoom}');
    expect(room).toContain('forecastWithMeeting(');
    expect(room).not.toMatch(/hears: “\$\{/);
    expect(stage).toContain('data-hears');
    expect(stage).toMatch(/font-serif[^"]*italic/);
  });

  it('wave 3: readable role names, no two seats share one, never CRO', () => {
    const curriculum = loadCurriculum();
    for (const scenario of Object.values(curriculum.scenarios)) {
      const labels = (scenario.deal?.buying_committee ?? []).map((member) => shortRole(member.role));
      expect(new Set(labels).size, scenario.id).toBe(labels.length);
    }
    expect(shortRole('Chief Risk Officer')).toBe('Risk');
    expect(shortRole('Head of Model Risk (MRM)')).toBe('Model risk');
  });

  it('wave 3: keyboard starts at the hot element, carried-in sits on the seat, phone names match the table', () => {
    const room = read('src/components/room-session.tsx');
    expect(room).toContain("focus({ preventScroll: true })");
    expect(room).toMatch(/event\.key === 'Escape' && room\.picks\.length > 0/);
    expect(room).toContain('carriedIn={carry?.quote ?? null}');
    expect(read('src/components/reveal/deal-telemetry-ribbon.tsx')).not.toContain('Carried in:');
    expect(read('src/components/reveal/presences.tsx')).toContain('castLookup(');
    expect(read('src/components/reveal/thinking-bubble.tsx')).toContain('cast ?? assignmentForRole');
    expect(read('src/components/reveal/pre-call-play-selector.tsx')).not.toContain('bg-ink text-paper');
    expect(room).toContain('<FieldSignalLine');
  });
});
