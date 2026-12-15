import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadCurriculum } from '../../src/lib/curriculum/load';
import { TIERS } from '../../src/lib/curriculum/schema';
import { championGoal, championNote, dealEconomics } from '../../src/lib/deal-economics';
import { drillIdOf, meetingState, meetingStateWord } from '../../src/lib/meeting-state';
import { pathFor } from '../../src/lib/path';
import { allPaths } from '../../src/lib/paths';
import { addOrActivateTrajectory, drillKey, emptyAppState, type SessionRecord, type Trajectory } from '../../src/lib/store';

/**
 * Deal card cleanup (Benney, 2026-12-15): one meeting state and honest colours. An outside redesign spec was filtered
 * to nine rules; the 62/38 split, a slide-over, a popover, raw hex and a new store were cut (rule 9). One test per rule.
 */
const ROOT = join(__dirname, '../..');
const read = (file: string) => readFileSync(join(ROOT, file), 'utf8');
const curriculum = loadCurriculum();
const card = read('src/components/deal-card.tsx');
const body = card.slice(card.indexOf('export function DealCard'));
const hairline = card.slice(card.indexOf('export function DealHairline'), card.indexOf('export function DealCard'));
const path = read('src/app/path/page.tsx');
const words = curriculum.room.deal_card;
const trajectoryFor = (key: ReturnType<typeof allPaths>[number]) =>
  addOrActivateTrajectory(emptyAppState(), key.clusterId, key.verticalId, [], '2026-12-15T00:00:00.000Z', key.seatId).trajectories[0]!;

describe('rule 1: a flat surface', () => {
  it('drops the aura wash behind the card for the paper surface and a hairline border', () => {
    const section = body.slice(body.indexOf('<section data-deal-card'), body.indexOf('>', body.indexOf('<section data-deal-card')));
    expect(section).not.toContain('lit-set');
    expect(section).not.toMatch(/aura|bg-gradient|radial/);
    expect(section).toContain('bg-paper');
    expect(section).toContain('border-hairline');
  });
});

describe('rule 2: the stage is neutral', () => {
  it('no stage pill carries the danger colour; a slip is an amber flag, Closed won a green dot', () => {
    expect(hairline).toContain('data-stage-pill');
    const stagePills = hairline.match(/data-stage-pill[^>]*>/g) ?? [];
    expect(stagePills.length).toBe(2);
    for (const pill of stagePills) expect(pill).not.toMatch(/leak/);
    expect(hairline).not.toMatch(/stageTone|text-leak/);
    expect(hairline).toContain("slipped ? 'bg-caution'");
    expect(hairline).toContain("closedWon ? 'bg-profit'");
  });
});

describe('rule 3: telemetry cells', () => {
  it('shows the account, Year 1 and the stage as separate cells beside the n of 8 strip, numerals tabular', () => {
    const telemetry = hairline.slice(hairline.indexOf('data-deal-telemetry'), hairline.indexOf('data-spine-pill="brief"'));
    expect(telemetry).toContain('tabular-nums');
    for (const cell of ['account', 'figure', 'stage']) expect(telemetry).toContain(`data-telemetry-cell="${cell}"`);
    expect(telemetry.match(/border-l border-hairline/g)?.length).toBe(2);
    expect(hairline).toContain('<ProofMeter');
    // The account brief and the ledger still drop directly under the telemetry row.
    expect(body.indexOf('<DealHairline')).toBeLessThan(body.indexOf('data-spine-drawer="ledger"'));
    expect(body.indexOf('data-spine-drawer="brief"')).toBeLessThan(body.indexOf('data-deal-happened'));
  });
});

describe('rule 4: the signal first, said once', () => {
  it('the buyer email leads with sender and tag on one line, then a goal that never repeats it, on every path', () => {
    expect(body.indexOf('data-deal-happened')).toBeLessThan(body.indexOf('data-deal-next'));
    expect(body).toMatch(/noteWords\.from[\s\S]{0,200}tagLine/);
    const noteWords = curriculum.room.champion_note;
    const states = [
      { slippedBy: 'Eleni', sized: true, signerKnown: true, beforeProcurement: true },
      { slippedBy: null, sized: true, signerKnown: true, beforeProcurement: true },
      { slippedBy: null, sized: true, signerKnown: false, beforeProcurement: true }
    ];
    for (const key of allPaths(curriculum)) {
      const economics = dealEconomics(curriculum, trajectoryFor(key));
      for (const state of states) {
        const note = championNote(economics, state, noteWords);
        const goal = championGoal(economics, state, 5, noteWords);
        if (!note || !goal) continue;
        expect(goal, key.where).not.toBe(note);
        expect(goal.includes(note) || note.includes(goal.replace(/^Meeting 5: /, '')), key.where).toBe(false);
      }
    }
  });
});

describe('rule 5: Re-test is a flat tag', () => {
  it('chips are non-clickable tags with a status dot: green for proven (Re-test), red for a blocker, hollow when open', () => {
    const chips = body.slice(body.indexOf('data-deal-needs'), body.indexOf('</ul>', body.indexOf('data-deal-needs')));
    expect(chips).not.toMatch(/rounded-full border px-3|<button|onClick|href=/);
    expect(chips).toContain("data-status-dot={hot ? 'risk' : again ? 'proven' : 'open'}");
    expect(chips).toContain("again ? 'bg-profit'");
    expect(chips).toContain('{again && <span');
    expect(words.retest).toBe('Re-test');
  });
});

describe('rule 6: reps inside the card', () => {
  it("Today's reps is one quiet row above the button, copy from room.json, and the floating strip is gone", () => {
    expect(path).not.toContain('dueRow');
    expect(path).not.toContain('data-path-due');
    expect(path).toContain('due={due}');
    const row = body.slice(body.indexOf('data-path-due'), body.indexOf('data-deal-footer'));
    expect(row).toContain('words.reps_due');
    expect(row).toContain('min-h-tap');
    expect(row).not.toContain('btn-');
    expect(body.indexOf('data-path-due')).toBeLessThan(body.indexOf('data-deal-action'));
    expect(words.reps_due).toBe("Today's reps · {n} due");
    expect(card).not.toMatch(/Today&apos;s reps|missed moves/);
  });
});

describe('rule 7: one meeting state', () => {
  const session = (tier: 1 | 2 | 3 | 4, drillId: string, passed: boolean): SessionRecord =>
    ({ id: `${tier}-${drillId}`, tier, drillId, mode: 'drill', passed, transcript: [], at: '2026-12-15T00:00:00.000Z' }) as unknown as SessionRecord;

  it('the card button and the timeline row read the same meetingState', () => {
    expect(body).toContain('meetingState(trajectory, tier, drillId)');
    expect(path).toContain('meetingStateWord(dealWords, meetingState(trajectory, tier, drillIdOf(curriculum, tier, node), fresh))');
    expect(path).not.toMatch(/'Start' : 'Up next'/);
  });

  it('says Retry only after the meeting was lost, on every path and every meeting, in both places', () => {
    for (const key of allPaths(curriculum)) {
      const fresh = trajectoryFor(key);
      for (const tier of TIERS) {
        for (const drill of curriculum.rubrics[tier].drills) {
          const lost: Trajectory = { ...fresh, sessions: [session(tier, drill.id, false)] };
          const won: Trajectory = { ...lost, drills: { ...lost.drills, [drillKey(tier, drill.id)]: { passed: true, bestScore: 100, credited: true } } };
          expect(meetingState(fresh, tier, drill.id), key.where).toBe('next');
          expect(meetingState(fresh, tier, drill.id, true), key.where).toBe('start');
          expect(meetingState(lost, tier, drill.id), key.where).toBe('retry');
          expect(meetingState(won, tier, drill.id), key.where).toBe('next');
        }
      }
    }
    expect(meetingStateWord(words, 'retry')).toBe('Retry');
    expect(meetingStateWord(words, 'next')).toBe('Up next');
    expect(meetingStateWord(words, 'start')).toBe('Start');
  });

  it('maps every meeting node on a path to its rubric drill', () => {
    const key = allPaths(curriculum)[0]!;
    const state = addOrActivateTrajectory(emptyAppState(), key.clusterId, key.verticalId, [], '2026-12-15T00:00:00.000Z', key.seatId);
    for (const { tier, nodes } of pathFor(curriculum, state, state.trajectories[0]!)) {
      for (const node of nodes.filter((item) => item.kind === 'drill')) expect(drillIdOf(curriculum, tier, node), node.href).toBeTruthy();
    }
  });
});

describe('rule 8: the button', () => {
  it('stays the one black action bottom-right with the Enter hint, and Enter fires only with no field or overlay in focus', () => {
    expect(body.match(/className="btn-primary/g)?.length).toBe(1);
    expect(body.slice(body.indexOf('data-deal-action'))).toContain('Enter');
    expect(body).toContain('lg:ml-auto');
    expect(body).toMatch(/document\.activeElement[\s\S]{0,80}closest\(field\)/);
    expect(body).toContain('input, textarea, select');
    expect(body).toContain('[aria-modal="true"]');
    expect(body).toContain('dialog[open]');
  });
});

describe('rule 9: not in scope', () => {
  it('no two-column layout, slide-over, popover, raw hex or new store', () => {
    expect(body).not.toMatch(/grid-cols|col-span|lg:w-\d\/\d|basis-/);
    expect(card).not.toMatch(/slide-over|SlideOver|Popover|popover|#[0-9a-fA-F]{6}\b|localStorage|createStore|DealCenterHub/);
    expect(read('src/lib/meeting-state.ts')).not.toMatch(/localStorage|useState|#[0-9a-fA-F]{6}\b/);
  });
});
