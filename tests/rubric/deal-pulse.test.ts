import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { dealBrief } from '../../src/lib/brief';
import { loadCurriculum } from '../../src/lib/curriculum/load';
import { SIGNAL_IDS, type SignalId } from '../../src/lib/curriculum/schema';
import { championGoal, championNote, championNoteKind, dealEconomics, formatMoneyK } from '../../src/lib/deal-economics';
import { dealHeader } from '../../src/lib/deal-header';
import { setUpRoom } from '../../src/lib/deal-room';
import { allPaths } from '../../src/lib/paths';
import { addOrActivateTrajectory, emptyAppState } from '../../src/lib/store';

/**
 * Enterprise Deal Center (Benney, 2026-12-18): upgrades Deal Pulse into a 4-zone Deal Center:
 * 1. Header + 6-cell telemetry ribbon (brief & MEDDPICC ledger drawers drop directly beneath it, Esc closes).
 * 2. High-contrast dark Command Banner (one mission + one primary CTA).
 * 3. Left column: Deal progression sequence (`sequence`).
 * 4. Right rail: Buyer signal card (sender, status badge, quote, Re-test targets) + Deal prep card (market, rival, reps).
 */
const ROOT = join(__dirname, '../..');
const read = (file: string) => readFileSync(join(ROOT, file), 'utf8');
const curriculum = loadCurriculum();
// The spine sits in its own file so the room can use it without the whole card (2026-12-26): the page is the two together.
const card = read('src/components/deal-hairline.tsx') + read('src/components/deal-card.tsx');
const body = card.slice(card.indexOf('export function DealCard'));
const spine = card.slice(card.indexOf('if (onBrief && kpiLabels)'), card.indexOf('  return (\n    <div data-deal-bar'));
const trajectoryFor = (path: ReturnType<typeof allPaths>[number]) =>
  addOrActivateTrajectory(emptyAppState(), path.clusterId, path.verticalId, [], '2026-12-15T00:00:00.000Z', path.seatId).trajectories[0]!;

describe('Deal Center rule 1: header & telemetry spine', () => {
  it('renders Account brief and the interactive Deal progress ledger meter with 44px tap targets', () => {
    expect(body).toContain('<DealHairline');
    expect(body).toContain('briefLabel={curriculum.room.modules.brief}');
    expect(spine).toContain('data-spine-pill="brief"');
    expect(spine).toContain('data-spine-pill="ledger"');
    expect(spine).toContain('data-deal-money');
    expect(spine).toContain('min-h-tap');
    expect(spine).not.toMatch(/h-control|\bborder-ink\b|\bring-/);
    expect(spine).toContain('<ProofMeter');
  });

  it('retires the bare Account brief link under the card', () => {
    expect(read('src/app/path/page.tsx')).not.toContain('data-brief-link');
  });
});

describe('Deal Center rule 2: drawers drop from the telemetry ribbon', () => {
  it('opens one drawer at a time, closed by default, closed again by a second tap or Esc', () => {
    expect(body).toContain("useState<'ledger' | 'brief' | null>(null)");
    expect(body).toMatch(/open === which \? null : which/);
    expect(body).toMatch(/event\.key === 'Escape'[\s\S]{0,60}setDrawer\(null\)/);
    expect(body).not.toContain('<details');
  });

  it('draws both drawers directly under the telemetry ribbon, before the workspace', () => {
    const at = (mark: string) => body.indexOf(mark);
    expect(at('<DealHairline')).toBeLessThan(at('data-spine-drawer="ledger"'));
    expect(at('data-spine-drawer="ledger"')).toBeLessThan(at('deal-center-workspace'));
    expect(at('data-spine-drawer="brief"')).toBeLessThan(at('deal-center-workspace'));
    expect(at('data-spine-drawer="ledger"')).toBeLessThan(at('<DealBoard'));
  });

  it('fills the brief drawer with three lines the brief already holds, on every path, then the full brief', () => {
    expect(body).toContain('words.brief_veto');
    expect(body).toContain('words.brief_rival');
    expect(body).toContain('href="/brief"');
    for (const path of allPaths(curriculum)) {
      const brief = dealBrief(curriculum, trajectoryFor(path));
      const thesis = brief.company?.narrative ?? brief.account.situation;
      expect(thesis.length, path.where).toBeGreaterThan(20);
      expect(brief.veto.reason, path.where).toBeTruthy();
      if (brief.company?.rival) expect(brief.company.rivals.find((row) => row.rival.id === brief.company!.rival!.id)?.counter, path.where).toBeTruthy();
    }
  });
});

describe('Deal Center rule 3: Buyer signal card', () => {
  it('tags the person the note names and renders one spoken serif quote', () => {
    expect(body).toMatch(/data-deal-happened[\s\S]{0,400}noteWords\.from[\s\S]{0,200}tagLine/);
    expect(body).toContain('<VetoBadge');
    expect(card).not.toMatch(/data-deal-stakes|data-veto-module|veto_link|slipped_signal|words\.finance/);
    expect(body.match(/t-stage/g)?.length).toBe(1);
  });
});

describe('Deal Center rule 4: mission & active targets', () => {
  it('the goal answers the note on every path: the same person or the same ask', () => {
    const words = curriculum.room.champion_note;
    for (const path of allPaths(curriculum)) {
      const economics = dealEconomics(curriculum, trajectoryFor(path));
      const states = [
        { slippedBy: 'Eleni', sized: true, signerKnown: true, beforeProcurement: true },
        { slippedBy: null, sized: true, signerKnown: true, beforeProcurement: true },
        { slippedBy: null, sized: true, signerKnown: false, beforeProcurement: true }
      ];
      for (const state of states) {
        const kind = championNoteKind(economics, state);
        const note = championNote(economics, state, words);
        const goal = championGoal(economics, state, 5, words);
        expect(Boolean(note), path.where).toBe(Boolean(goal));
        if (!kind || !note || !goal) continue;
        expect(goal, path.where).toMatch(/^Meeting 5: /);
        const shared =
          kind === 'slipped' ? ['Eleni', 'next step in writing'] : kind === 'cosign' ? [economics.coSigner, formatMoneyK(economics.threeYearK)] : [formatMoneyK(economics.yearOneK)];
        for (const piece of shared) {
          expect(note, `${path.where} ${kind}`).toContain(piece);
          expect(goal, `${path.where} ${kind}`).toContain(piece);
        }
      }
    }
    expect(body).toContain('meetingMission(');
    expect(readFileSync('src/lib/deal-mission.ts', 'utf8')).toContain('championGoal(');
  });

  it('chips are the list the ledger highlights; a proven target reads Re-test, an open one has no prefix', () => {
    expect(body).toContain('highlight={header.targets}');
    expect(body).toContain('header.targets.map((signal)');
    expect(body).toContain('words.retest');
    expect(curriculum.room.deal_card.retest).toBe('Re-test');
    for (const path of allPaths(curriculum)) {
      for (const drillIndex of [0, 1, 2]) {
        const targets = setUpRoom(curriculum, {
          clusterId: path.clusterId,
          verticalId: path.verticalId,
          ...(path.seatId ? { seatId: path.seatId } : {}),
          tier: 2,
          mode: 'drill',
          drillIndex,
          attempt: 0
        }).state.sim.targetSignals;
        const proven = new Set<SignalId>(targets.slice(0, 1));
        const header = dealHeader({ targets, labels: {}, proven, failedTargets: [], dealSlipped: false, hasVeto: true, rivalActive: true, financeScrutiny: false });
        expect(header.targets, path.where).toEqual(SIGNAL_IDS.filter((signal) => targets.includes(signal)));
        expect(header.highlight, path.where).toEqual(header.targets);
        expect(header.retest, path.where).toEqual(header.targets.filter((signal) => proven.has(signal)));
      }
    }
  });
});

describe('Deal Center rule 5: Command Banner & Deal prep rail', () => {
  it('places the sole primary action in the dark Command Banner and market/rival/reps links in the Deal prep card', () => {
    const footer = body.slice(body.indexOf('data-deal-footer'));
    expect(footer).toContain('data-deal-prep');
    expect(footer).toContain('data-deal-module');
    expect(footer).toContain('data-rival-module');
    expect(body.match(/className="btn-primary/g)?.length).toBe(1);
    expect(footer.match(/data-(deal|rival)-module=""[\s\S]{0,200}?min-h-tap/g)?.length).toBe(2);
  });

  it('says Retry only after this meeting was played and lost', () => {
    expect(body).toContain('meetingState(trajectory, tier, drillId)');
    expect(body).toContain("const retry = state === 'retry'");
    expect(body).toContain('retry ? words.retry : words.prep');
  });
});

describe('Deal Center rule 6: curriculum as code', () => {
  it('keeps all domain copy in room.json, never typed into the component', () => {
    for (const phrase of ['Re-test', 'Account brief', 'Full account brief', 'holds the veto', 'by email', 'Deal Center', 'Recommended next step', 'Buyer signal', 'Deal prep']) {
      expect(body, phrase).not.toContain(phrase);
    }
  });
});
