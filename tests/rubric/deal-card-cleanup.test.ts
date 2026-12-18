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
 * Enterprise Deal Center (Benney, 2026-12-18): 6-cell telemetry ribbon with real deal data (no placeholder
 * "Not scheduled"/"Not set"), high-contrast dark Command Banner for the active next step, asymmetric 2-column
 * workspace (Deal progression left, Buyer signal + Deal prep rail right), one meeting state and honest colours.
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

describe('rule 1: flat paper telemetry & elevated active step card', () => {
  it('uses flat paper surfaces with hairline borders and promotes the active row instead of a duplicate black banner', () => {
    expect(body).not.toContain('lit-set');
    expect(body).not.toMatch(/aura|bg-gradient|radial/);
    expect(hairline).toContain('bg-paper');
    expect(hairline).toContain('border-hairline');
    expect(body).not.toContain('data-deal-banner=""');
    expect(path).toContain('data-active-step=""');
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

describe('rule 3: 6-cell enterprise telemetry ribbon with real deal data', () => {
  it('shows account, Year 1, stage, n of 8 progress bar, 3-yr commit and veto holder with tabular numerals (zero placeholders)', () => {
    const telemetry = hairline.slice(hairline.indexOf('data-deal-telemetry'), hairline.indexOf('return (\n    <div data-deal-bar'));
    expect(telemetry).toContain('tabular-nums');
    for (const cell of ['account', 'figure', 'stage', 'progress', 'three-year', 'veto']) {
      expect(telemetry).toContain(`data-telemetry-cell="${cell}"`);
    }
    expect(telemetry).not.toMatch(/Not scheduled|Not set/);
    expect(hairline).toContain('<ProofMeter');
    // The account brief and the ledger drawers drop directly under the telemetry ribbon, above the workspace.
    expect(body.indexOf('<DealHairline')).toBeLessThan(body.indexOf('data-spine-drawer="ledger"'));
    expect(body.indexOf('data-spine-drawer="brief"')).toBeLessThan(body.indexOf('deal-center-workspace'));
  });
});

describe('rule 4: the buyer signal and goal never repeat each other', () => {
  it('the buyer email carries sender and tag, and the mission goal never duplicates it, on every path', () => {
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

describe('rule 6: reps inside the Deal prep card', () => {
  it("Today's reps is one quiet row inside Deal prep, copy from room.json, and no floating strip on /path", () => {
    expect(path).not.toContain('dueRow');
    expect(path).not.toContain('data-path-due');
    expect(path).toContain('due={due}');
    const row = body.slice(body.indexOf('data-path-due'), body.indexOf('</Link>', body.indexOf('data-path-due')));
    expect(row).toContain('words.reps_due');
    expect(row).toContain('min-h-tap');
    expect(row).not.toContain('btn-');
    expect(words.reps_due).toBe("Today's reps · {n} due");
    expect(card).not.toMatch(/Today&apos;s reps|missed moves/);
  });
});

describe('rule 7: one meeting state', () => {
  const session = (tier: 1 | 2 | 3 | 4, drillId: string, passed: boolean): SessionRecord =>
    ({ id: `${tier}-${drillId}`, tier, drillId, mode: 'drill', passed, transcript: [], at: '2026-12-15T00:00:00.000Z' }) as unknown as SessionRecord;

  it('the command banner CTA and the sequence row read the same meetingState', () => {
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

describe('rule 8: the command banner CTA', () => {
  it('stays the one primary action with the Enter hint, and Enter fires only with no field or overlay in focus', () => {
    expect(body.match(/className="btn-primary/g)?.length).toBe(1);
    expect(body.slice(body.indexOf('data-deal-action'))).toContain('Enter');
    expect(body).toContain('lg:ml-auto');
    expect(body).toMatch(/document\.activeElement[\s\S]{0,80}closest\(field\)/);
    expect(body).toContain('input, textarea, select');
    expect(body).toContain('[aria-modal="true"]');
    expect(body).toContain('dialog[open]');
  });
});

describe('rule 9: enterprise workspace boundaries', () => {
  it('uses named CSS workspace grid, zero slide-over/popover, zero raw hex or new store, and enterprise copy (no LMS jargon)', () => {
    expect(body).toContain('deal-center-workspace');
    expect(card).not.toMatch(/slide-over|SlideOver|Popover|popover|#[0-9a-fA-F]{6}\b|localStorage|createStore|Learning modules|Practice resources/);
    expect(path).not.toMatch(/Learning modules|Practice resources/);
    expect(read('src/lib/meeting-state.ts')).not.toMatch(/localStorage|useState|#[0-9a-fA-F]{6}\b/);
  });
});
