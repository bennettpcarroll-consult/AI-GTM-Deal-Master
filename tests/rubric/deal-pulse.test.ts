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
 * The Deal Pulse (Benney, 2026-12-15, from an outside read of the Deal card, filtered by the coordinator). One column of
 * four beats: the spine (the deal, then two quiet pills whose drawers drop directly beneath it), what happened (the note
 * with the status of the person it names), what's next (a goal that answers the note, chips the ledger highlights) and
 * the footer (the prep rail left, the one action right). Nothing floats in a side column.
 */
const ROOT = join(__dirname, '../..');
const read = (file: string) => readFileSync(join(ROOT, file), 'utf8');
const curriculum = loadCurriculum();
const card = read('src/components/deal-card.tsx');
const body = card.slice(card.indexOf('export function DealCard'));
const spine = card.slice(card.indexOf('const pill ='), card.indexOf('  return (', card.indexOf('if (onBrief)') + 300));
const trajectoryFor = (path: ReturnType<typeof allPaths>[number]) =>
  addOrActivateTrajectory(emptyAppState(), path.clusterId, path.verticalId, [], '2026-12-15T00:00:00.000Z', path.seatId).trajectories[0]!;

describe('Deal Pulse rule 1: the spine', () => {
  it('puts the deal on the left and two quiet, equal pills on the right, with no outline', () => {
    expect(body).toContain('<DealHairline');
    expect(body).toContain('briefLabel={curriculum.room.modules.brief}');
    expect(spine).toContain('data-spine-pill="brief"');
    expect(spine).toContain('data-spine-pill="ledger"');
    expect(spine).toContain('data-deal-money');
    // Both pills share one class builder, keep the 44px tap floor and draw no border or ring.
    expect(spine.match(/className=\{pill\(/g)?.length).toBe(2);
    expect(spine).toContain('min-h-tap');
    expect(spine).not.toMatch(/h-control|\bborder-ink\b|\bring-/);
    expect(spine).toContain('<ProofMeter');
  });

  it('retires the bare Account brief link under the card', () => {
    expect(read('src/app/path/page.tsx')).not.toContain('data-brief-link');
  });
});

describe('Deal Pulse rule 2: drawers drop from the spine', () => {
  it('opens one drawer at a time, closed by default, closed again by a second tap or Esc', () => {
    expect(body).toContain("useState<'ledger' | 'brief' | null>(null)");
    expect(body).toMatch(/open === which \? null : which/);
    expect(body).toMatch(/event\.key === 'Escape'[\s\S]{0,60}setDrawer\(null\)/);
    expect(body).not.toContain('<details');
  });

  it('draws both drawers directly under the spine, before the first beat', () => {
    const at = (mark: string) => body.indexOf(mark);
    expect(at('<DealHairline')).toBeLessThan(at('data-spine-drawer="ledger"'));
    expect(at('data-spine-drawer="ledger"')).toBeLessThan(at('data-deal-happened'));
    expect(at('data-spine-drawer="brief"')).toBeLessThan(at('data-deal-happened'));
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

describe('Deal Pulse rule 3: what happened', () => {
  it('tags the person the note names on its meta line, and keeps no right-hand island', () => {
    expect(body).toMatch(/data-deal-happened[\s\S]{0,400}noteWords\.from[\s\S]{0,200}tagLine/);
    expect(body).toContain('<VetoBadge');
    expect(card).not.toMatch(/data-deal-stakes|data-veto-module|veto_link|slipped_signal|words\.finance/);
    expect(body.match(/t-stage/g)?.length).toBe(1);
  });
});

describe('Deal Pulse rule 4: what is next', () => {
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
    // One mission (2026-12-15): the goal comes from meetingMission, which answers the note with championGoal.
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

describe('Deal Pulse rule 5: the footer', () => {
  it('holds the quiet prep rail on the left and the one action on the right', () => {
    const footer = body.slice(body.indexOf('data-deal-footer'));
    expect(footer.indexOf('data-deal-prep')).toBeLessThan(footer.indexOf('data-deal-action'));
    expect(footer).toContain('data-deal-module');
    expect(footer).toContain('data-rival-module');
    expect(body.match(/className="btn-primary/g)?.length).toBe(1);
    // Rail links keep the 44px tap floor.
    expect(footer.match(/data-(deal|rival)-module=""[\s\S]{0,200}?min-h-tap/g)?.length).toBe(2);
  });

  it('says Retry only after this meeting was played and lost', () => {
    // One meeting state (2026-12-15): the card reads meetingState, which says retry only after a lost meeting.
    expect(body).toContain('meetingState(trajectory, tier, drillId)');
    expect(body).toContain("const retry = state === 'retry'");
    expect(body).toContain('retry ? words.retry : words.prep');
  });
});

describe('Deal Pulse rule 6: one column', () => {
  it('has no two-column split on any width, and no copy typed into the component', () => {
    expect(body).not.toMatch(/grid-cols|col-span/);
    for (const phrase of ['Re-test', 'Account brief', 'Full account brief', 'holds the veto', 'by email']) expect(body, phrase).not.toContain(phrase);
  });
});
