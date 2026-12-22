import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadCurriculum } from '../../src/lib/curriculum/load';
import { SIGNAL_IDS } from '../../src/lib/curriculum/schema';
import { chooseMove, currentBeat, roomDone, setUpRoom } from '../../src/lib/deal-room';
import { allPaths } from '../../src/lib/paths';
import { proofSpan } from '../../src/lib/proof-span';
import { roomSource } from '../helpers/room';

/**
 * Tactical Boardroom, wave 2 (Benney picked the direction on 2026-12-20; spec docs/room-redesign-spec.md): one header row
 * in the room, the huddle pick docked only when it has something to show, Meera once in the huddle, the proof underlined
 * in the buyer's own words (authored on every arc reply that verifies, a numbered sentence elsewhere), no slips under
 * the table, the Elite move set against what you said.
 */
const ROOT = join(__dirname, '../..');
const read = (file: string) => readFileSync(join(ROOT, file), 'utf8');
const room = roomSource();
const ribbon = read('src/components/reveal/deal-telemetry-ribbon.tsx');
const huddle = read('src/components/reveal/huddle.tsx');
const stage = read('src/components/reveal/wide-table-stage.tsx');
const css = read('src/app/globals.css');

type ArcOption = { kind: string; reply: string; proof_span?: string; evidence?: { key: string; level: string } };
const arcReplies = (): { file: string; option: ArcOption }[] => {
  const out: { file: string; option: ArcOption }[] = [];
  for (const file of readdirSync(join(ROOT, 'curriculum/arcs'))) {
    const walk = (node: unknown): void => {
      if (Array.isArray(node)) return node.forEach(walk);
      if (!node || typeof node !== 'object') return;
      const record = node as Record<string, unknown>;
      if (Array.isArray(record.options) && typeof record.line === 'string') for (const option of record.options as ArcOption[]) out.push({ file, option });
      Object.values(record).forEach(walk);
    };
    walk(JSON.parse(read(`curriculum/arcs/${file}`)));
  }
  return out;
};

describe('Tactical Boardroom wave 2: one spine', () => {
  it('the room has one header row: win conditions beside Brief, the team beside Hints and Sound', () => {
    expect(room).not.toContain('drill-row-telemetry');
    expect(css).not.toContain('.drill-row-telemetry');
    expect(room).toContain('slot="win"');
    expect(room).toContain('slot="team"');
    // Icons alone below 1440 (2026-12-20: at 1288 the labelled controls and the cost sheet covered the counter).
    expect(room).toContain('<span className="hidden wide:inline">Hints</span>');
    expect(room).toContain('<span className="hidden wide:inline">Sound</span>');
  });

  it('the +1 sits on the chip that moved, and a proven chip keeps the buyer\'s words on hover', () => {
    expect(ribbon).toContain('{deltaOn === signal && delta}');
    expect(ribbon).toContain('data-signal-proof');
    // Proof is only ever a bound buyer turn at 4 bars.
    expect(room).toMatch(/shownBindings\[signal\]\?\.bars === 4 \? shownBindings\[signal\]\.transcript_turn_id/);
  });

  it('a pick that is only a line is not docked: no chevron and no peek with nothing new behind it', () => {
    // Only a pick with rows (the cost sheet) docks, so its chevron always opens something new.
    expect(ribbon).toContain('carried?.rows && carried.rows.length > 0 && <CarriedChip');
    expect(ribbon.match(/<CarriedChip/g)).toHaveLength(1);
  });
});

describe('Tactical Boardroom wave 2: one huddle', () => {
  it('Meera speaks once: her one bubble asks, then answers after the pick', () => {
    expect(huddle.match(/<HuddleLine member=\{se\}/g)).toHaveLength(1);
    expect(huddle).toContain('lines={[reply || ask]}');
    // The footer row keeps its distance, so her answer is never cut by the divider.
    expect(huddle).toContain('mt-6 flex flex-col gap-3 border-t');
  });
});

describe('Tactical Boardroom wave 2: proof in their words', () => {
  const replies = arcReplies();

  it('every authored proof_span is an exact substring of its reply, only on a reply that verifies', () => {
    const spans = replies.filter(({ option }) => option.proof_span !== undefined);
    expect(spans.length).toBeGreaterThan(100);
    for (const { file, option } of spans) {
      expect(option.reply, file).toContain(option.proof_span);
      expect(option.evidence?.level, `${file}: ${option.proof_span}`).toBe('verbatim');
    }
  });

  it('every arc reply that verifies a signal has a phrase to underline, on every arc', () => {
    const verifying = replies.filter(({ option }) => option.evidence?.level === 'verbatim');
    expect(verifying.length).toBeGreaterThan(400);
    for (const { file, option } of verifying) expect(proofSpan(option.reply, option.proof_span), `${file}: ${option.reply}`).not.toBeNull();
  });

  it('on every path the turn a signal is bound to is one of the replies that move played, so the underline can land on it', () => {
    const curriculum = loadCurriculum();
    let verified = 0;
    for (const path of allPaths(curriculum)) {
      for (const drillIndex of [0, 1, 2]) {
        let { rc, state } = setUpRoom(curriculum, { clusterId: path.clusterId, verticalId: path.verticalId, tier: 1, mode: 'drill', drillIndex, ...(path.seatId ? { seatId: path.seatId } : {}) });
        for (let step = 0; step < 80 && !roomDone(state); step += 1) {
          const beat = currentBeat(rc, state)!;
          const next = chooseMove(rc, state, beat.moves.findIndex((move) => move.kind === 'elite')).state;
          const added = next.sim.turns.slice(state.sim.turns.length);
          for (const signal of SIGNAL_IDS) {
            if ((next.sim.bindings[signal]?.bars ?? 0) !== 4 || (state.sim.bindings[signal]?.bars ?? 0) === 4) continue;
            verified += 1;
            const turn = added.find((candidate) => candidate.id === next.sim.bindings[signal].transcript_turn_id);
            expect(turn?.speaker, `${path.where} drill ${drillIndex + 1} ${signal}`).toBe('buyer');
          }
          state = next;
        }
      }
    }
    expect(verified).toBeGreaterThan(100);
  });

  it('the fallback underlines the first numbered sentence, and nothing when there is no number', () => {
    const text = 'Close. Forty-one prototypes, and yes, validation is where they go to die.';
    const [start, end] = proofSpan(text)!;
    expect(text.slice(start, end)).toBe('Forty-one prototypes, and yes, validation is where they go to die');
    expect(proofSpan('We may look at it. Keep going.')).toBeNull();
    expect(proofSpan('Yes. Priya owns it.', 'Priya owns it')).toEqual([5, 18]);
  });

  it('the underline lands on the reply that verified, never on a miss, and the slips under the table are gone', () => {
    expect(room).toContain("reaction.upgraded?.level === 'verified' ? reaction.upgraded.signal : null");
    expect(room).toContain('proof={tableProof}');
    expect(read('src/components/reveal/thinking-bubble.tsx')).toContain('data-proof-span');
    expect(stage).not.toContain('EvidenceSlips');
    expect(room).not.toContain('tableEvidence');
  });
});

describe('Tactical Boardroom wave 2: the lesson after a miss', () => {
  it('the Elite move is set against what you said, one tap (E) away', () => {
    expect(room).toContain('data-elite-diff');
    // Your own line shows once: in the diff only when it is not already held above the reply.
    expect(room).toContain('said={heldLine ? null : reaction.learnerTurn?.content}');
    expect(room).toContain('aria-keyshortcuts="E"');
  });

  it('the table sits on the moves: no dead floor band between them', () => {
    const block = css.slice(css.indexOf('.wide-table-stage {\n      flex: 1 1 auto;'));
    expect(block.slice(0, block.indexOf('}'))).toContain('justify-content: flex-end');
  });
});
