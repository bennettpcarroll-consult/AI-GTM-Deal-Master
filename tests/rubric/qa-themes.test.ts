import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { BRIEF_SECTIONS, sectionProven } from '../../src/lib/brief';
import { loadCompetition, seatsFor, seatVerticals, type Player } from '../../src/lib/competition';
import { clusterForSeat, dealAccount, loadCurriculum, pathVertical, scenarioFor, seatDealFor, seatRoomLine } from '../../src/lib/curriculum/load';
import { CLUSTER_IDS, type ClusterId, type VerticalId } from '../../src/lib/curriculum/schema';
import { chooseMove, currentBeat, firstPickScore, missedSkillIds, roomDone, sameObjection, setUpRoom } from '../../src/lib/deal-room';
import { loadFieldSignals } from '../../src/lib/field-signals';
import { gradeSession } from '../../src/lib/grader';
import { allPaths, allSessions } from '../../src/lib/paths';
import { PROBE_STRATEGIES, pathRepetition, playPath } from '../../src/lib/qa';
import type { Trajectory } from '../../src/lib/store';
import ratchet from './qa-ratchet.json';
import { roomSource } from '../helpers/room';

/**
 * QA themes (docs/qa-method.md). Each block turns a theme that outside reviewers found on 2026-11-30 into a check
 * that runs on every path, so the same class of bug cannot ship again on another company, industry or pillar.
 * IDs in brackets are the findings that raised it (A = Grok, B = Gemini). Write content to pass these; never loosen one
 * to fit content. The ratchet at the end may only go down.
 */
const curriculum = loadCurriculum();
const competition = loadCompetition();
const read = (file: string) => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');

/** Every string inside a value. */
function strings(value: unknown, out: string[] = []): string[] {
  if (typeof value === 'string') out.push(value);
  else if (Array.isArray(value)) value.forEach((item) => strings(item, out));
  else if (value && typeof value === 'object') Object.values(value).forEach((item) => strings(item, out));
  return out;
}

/** Fields that list the market's players by design: the only shared places a company may be named. */
const ROSTER_FIELDS = new Set(['archetypal_vendors', 'card_vendors', 'marquee_lineage', 'market_map', 'id', 'display_name']);
function withoutRoster(value: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(Object.entries(value).filter(([key]) => !ROSTER_FIELDS.has(key)));
}

/**
 * Copy every company in a layer plays when its own deal is not written: its deals, arcs and interrupts, and the shared
 * skills and room. With `market`, also the market briefing, which may list several pricing models side by side.
 */
function sharedCopy(clusterId: ClusterId, verticalId?: VerticalId, market = true, seatId?: string): string[] {
  // With a company and an industry: the account that company plays there (its play scenario when it has one).
  // Otherwise every account in the layer, play scenarios included, since sibling companies share those too.
  const accounts = verticalId
    ? [scenarioFor(curriculum, clusterId, verticalId, seatId)]
    : Object.values(curriculum.scenarios).filter((scenario) => scenario.cluster_id === clusterId);
  return [
    ...(market ? strings(withoutRoster(curriculum.clusters[clusterId] as unknown as Record<string, unknown>)) : []),
    ...accounts.flatMap((scenario) => [
      ...strings(scenario),
      ...strings(scenario.id === `${scenario.cluster_id}__${scenario.vertical_id}` ? (curriculum.arcs[scenario.id] ?? {}) : {}),
      ...strings(curriculum.interrupts[scenario.id] ?? {})
    ]),
    ...strings(curriculum.skills),
    ...strings(curriculum.room)
  ];
}

const brandTerms = (seat: Player) => [seat.name, ...(seat.products ?? [])];
const names = (term: string) => new RegExp(`\\b${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`);

describe('QA theme: shared lines never take a company’s side [A-016, A-018, A-019, B-020]', () => {
  it('never names a company, product or billing term in copy every company in the layer plays', () => {
    const hits: string[] = [];
    for (const clusterId of CLUSTER_IDS) {
      const copy = sharedCopy(clusterId);
      for (const seat of seatsFor(competition, clusterId)) {
        for (const term of brandTerms(seat)) {
          for (const line of copy) if (names(term).test(line)) hits.push(`${clusterId}: "${line}" names ${term} (${seat.name})`);
        }
      }
    }
    expect(hits).toEqual([]);
  });

  it('never plays a line that contradicts how the learner’s company sells, on any industry it can play [B-001, B-002, B-021, B-023, A-019]', () => {
    const hits: string[] = [];
    for (const clusterId of CLUSTER_IDS) {
      for (const seat of seatsFor(competition, clusterId)) {
        for (const verticalId of seatVerticals(seat)) {
          const lines = [...sharedCopy(clusterId, verticalId, false, seat.id), ...strings(seatDealFor(curriculum, clusterId, verticalId, seat.id) ?? {})];
          for (const phrase of seat.never ?? []) {
            for (const line of lines) if (line.toLowerCase().includes(phrase.toLowerCase())) hits.push(`${seat.name} x ${verticalId}: "${line}" says "${phrase}"`);
          }
        }
      }
    }
    expect(hits).toEqual([]);
  });

  it('never teaches a company a pricing model it does not charge in its market briefing [R2/A-202]', () => {
    const hits: string[] = [];
    for (const clusterId of CLUSTER_IDS) {
      for (const seat of seatsFor(competition, clusterId)) {
        const briefing = clusterForSeat(curriculum, clusterId, seat.id);
        const lines = strings({ pricing: briefing.pricing_unit, lesson: briefing.lesson });
        for (const phrase of seat.never ?? []) {
          for (const line of lines) if (line.toLowerCase().includes(phrase.toLowerCase())) hits.push(`${seat.name} briefing: "${line}" says "${phrase}"`);
        }
      }
    }
    expect(hits).toEqual([]);
  });

  it('offers a company only the industries it sells into, and shows each industry’s real veto holder [B-022, A-004, A-005]', () => {
    const harvey = seatsFor(competition, 'vertical_agents').find((seat) => seat.id === 'harvey')!;
    // Harvey plays only where it has its own cited enterprise win; Factory has none outside finance and software.
    expect(seatVerticals(harvey)).toEqual(['banking_fsi', 'insurance', 'law_firms', 'consumer_brands', 'healthcare', 'software_tech']);
    const factory = seatsFor(competition, 'vertical_agents').find((seat) => seat.id === 'factory')!;
    expect(seatVerticals(factory)).not.toContain('insurance');
    const start = read('src/app/start/page.tsx');
    expect(start).toContain('seatVerticals(seat).map');
    // dealAccount: the layer scenario's veto holder, or the named veto of a company's own arc (the CBA case: model risk).
    expect(start).toContain('dealAccount(curriculum, clusterId, id, seatId ?? undefined).veto.role');
    expect(dealAccount(curriculum, 'foundation_models', 'banking_fsi', 'mistral').veto).toEqual({ name: 'Ewan MacLeod', role: 'Head of Model Risk' });
    expect(dealAccount(curriculum, 'foundation_models', 'banking_fsi', 'openai').veto.name).toBeNull();
    // The role named on the card must be a person the learner meets in that deal.
    for (const scenario of Object.values(curriculum.scenarios)) {
      {
        const deal = scenario.deal;
        const speakers = new Set(Object.values(deal.buyer_reveals).map((reveal) => reveal.speaker));
        expect(speakers.has(deal.veto_holder.role), `${scenario.id}: ${deal.veto_holder.role} never speaks`).toBe(true);
      }
    }
  });
});

describe('QA theme: the room plays the deal the Competition tab shows [R2/A-206]', () => {
  it('opens the Competition beat on every company path, every pillar, with the rival tagged "In this deal"', () => {
    const problems: string[] = [];
    for (const clusterId of CLUSTER_IDS) {
      for (const seat of seatsFor(competition, clusterId)) {
        const rival = (competition.layers[clusterId] ?? []).find((player) => player.id === seat.rival);
        if (!seat.room_line || !rival) {
          problems.push(`${seat.name}: no rival or no room_line`);
          continue;
        }
        if (rival.vendor && rival.vendor !== 'None' && !seat.room_line.includes(rival.name)) problems.push(`${seat.name}: room_line does not name ${rival.name}`);
        for (const phrase of seat.never ?? []) if (seat.room_line.toLowerCase().includes(phrase.toLowerCase())) problems.push(`${seat.name}: room_line says "${phrase}"`);
        for (const verticalId of seatVerticals(seat)) {
          const deal = seatDealFor(curriculum, clusterId, verticalId, seat.id);
          if (deal && deal.rival !== seat.rival) problems.push(`${deal.id}: plays against ${deal.rival}, but its room line names ${rival.name}`);
          for (const tier of [1, 2, 3, 4]) {
            const competitionBeat = pathVertical(curriculum, clusterId, verticalId, tier, undefined, seat.id).buyer_reveals.competition;
            // A case's own line wins where the company has a case in this industry (Westpac: the outsourcer, 2026-12-07).
            const line = seatRoomLine(clusterId, seat.id, verticalId) ?? seat.room_line;
            if (competitionBeat && !competitionBeat.setup.startsWith(line)) problems.push(`${clusterId} x ${verticalId} as ${seat.name}, pillar ${tier}: the buyer never names the rival`);
          }
        }
      }
    }
    expect(problems).toEqual([]);
  });
});

/** Words with no account fact in them: a default reply may keep these after an override. */
const NO_FACT = new Set(['read', 'first', 'case', 'after', 'that', 'this', 'what', 'have', 'with', 'they', 'your', 'from', 'about', 'were', 'when', 'will', 'there', 'their', 'which', 'would', 'could', 'should', 'before', 'again', 'does', 'make']);
const factWords = (text: string) => new Set(text.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter((word) => word.length > 3 && !NO_FACT.has(word)));

describe('QA theme: the buyer never contradicts what was just said [A-028, B-003, B-014]', () => {
  it('when a deal rewrites a beat’s buyer line or strong move, no default reply still answers the old one', () => {
    const hits: string[] = [];
    const overrides = [
      ...Object.values(curriculum.scenarios).map((scenario) => ({ where: scenario.id, overrides: scenario.deal.rep_overrides ?? {} })),
      ...Object.values(curriculum.seatDeals).map((seat) => ({ where: seat.id, overrides: seat.rep_overrides ?? {} }))
    ];
    for (const { where, overrides: byskill } of overrides) {
      for (const [skillId, override] of Object.entries(byskill)) {
        const skill = curriculum.skills.find((candidate) => candidate.id === skillId)!;
        const anchors: [string | undefined, string][] = [
          [override.buyer_line, skill.rep.buyer_line],
          [override.strong, skill.talk_track.strong]
        ];
        for (const [own, original] of anchors) {
          if (!own) continue;
          const dropped = [...factWords(original)].filter((word) => !factWords(own).has(word));
          const stillPlayed = [skill.rep.off_move, ...Object.values(skill.rep.replies), ...Object.values(skill.heard)];
          for (const line of stillPlayed) {
            const stale = dropped.filter((word) => factWords(line).has(word));
            if (stale.length > 0) hits.push(`${where} ${skillId}: "${line}" still answers "${original}" (${stale.join(', ')})`);
          }
        }
      }
    }
    expect(hits).toEqual([]);
  });
});

describe('QA theme: nothing repeats across a path’s drills [A-033, A-035 to A-039, B-004]', () => {
  it('raises each objection at most once per path, whatever the learner plays', () => {
    for (const path of allPaths(curriculum)) {
      for (const [name, strategy] of Object.entries(PROBE_STRATEGIES)) {
        const raised = playPath(curriculum, path, strategy).flatMap((drill) => drill.buyer.filter((turn) => turn.objection).map((turn) => turn.content));
        // Same concern in other words counts as a repeat too (R2/A-033: the warehouse vector-search objection came back reworded).
        const repeated = raised.filter((line, index) => raised.slice(0, index).some((earlier) => sameObjection(line, earlier)));
        expect(repeated, `${path.where} (${name})`).toEqual([]);
      }
    }
  });

  it('never lets cross-drill repetition of buyer lines or distractors grow (ratchet: lower qa-ratchet.json as content improves)', () => {
    // Summed over the layer x industry paths and the written company deals, so a new play-scenario path (which inherits
    // the same shared skill lines as every path) cannot hide a regression; and no single path may exceed today's worst.
    const totals = { buyerLines: 0, distractors: 0 };
    for (const path of allPaths(curriculum)) {
      const repetition = pathRepetition(curriculum, path);
      expect(repetition.buyerLines.length, `${path.where}: buyer lines repeated across drills`).toBeLessThanOrEqual(ratchet.perPath.buyerLines);
      expect(repetition.distractors.length, `${path.where}: distractors repeated across drills`).toBeLessThanOrEqual(ratchet.perPath.distractors);
      const counted = !path.seatId || curriculum.seatDeals[`${path.clusterId}__${path.verticalId}__${path.seatId}`];
      if (!counted) continue;
      totals.buyerLines += repetition.buyerLines.length;
      totals.distractors += repetition.distractors.length;
    }
    expect(totals.buyerLines, 'buyer lines repeated across drills: run pnpm qa:probe').toBeLessThanOrEqual(ratchet.buyerLines);
    expect(totals.distractors, 'distractors repeated across drills: run pnpm qa:probe').toBeLessThanOrEqual(ratchet.distractors);
  });
});

describe('QA theme: grades and badges mean what they say [A-040, A-041, B-009]', () => {
  it('never passes a drill with a target signal unverified, on any path or strategy', () => {
    for (const session of allSessions(curriculum).filter((_, index) => index % 3 === 0)) {
      for (const strategy of Object.values(PROBE_STRATEGIES)) {
        const { rc, state } = setUpRoom(curriculum, { ...session, mode: 'drill' });
        let rs = state;
        for (let step = 0; step < 120 && !roomDone(rs); step += 1) {
          const beat = currentBeat(rc, rs)!;
          const index = beat.moves.findIndex((move) => move.kind === strategy(rs.attempts));
          rs = chooseMove(rc, rs, index >= 0 ? index : 0).state;
        }
        const grade = gradeSession(curriculum.rubrics[session.tier], rs.sim, { firstPick: firstPickScore(rs), walkedOut: rs.walkedOut });
        if (grade.passed) expect(grade.verifiedCount, session.where).toBe(grade.targetSignals.length);
        // Every skill missed on its own beat is recorded, so the pass cannot prove it.
        const missed = missedSkillIds(rs.picks);
        for (const pick of rs.picks) if (pick.kind !== 'elite' && pick.skillId) expect(missed).toContain(pick.skillId);
      }
    }
  });

  it('records missed skills on every saved session', () => {
    expect(roomSource()).toContain('missedSkills: missedSkillIds(room.picks)');
  });
});

describe('QA theme: the brief is open from day one, never earned [A-059, B-011, superseded 2026-12-06]', () => {
  it('reads every brief section on a fresh path; a pillar only stamps it proven', () => {
    // Benney, 2026-12-06 (outside VP sales audit): a good rep knows the brief before the first call, so nothing is
    // locked behind the drills that test it. Competition and the brief no longer disagree about what is open.
    const fresh = { id: 'x', clusterId: 'foundation_models', verticalId: 'insurance', seatId: 'openai', createdAt: '', sessions: [], drills: {}, boss: {} } as Trajectory;
    for (const section of BRIEF_SECTIONS) expect(sectionProven(fresh, section.id)).toBe(false);
    expect(sectionProven({ ...fresh, boss: { '2': { passed: true, bestScore: 90 } } }, 'counters')).toBe(true);
    for (const page of ['src/app/brief/page.tsx', 'src/app/brief/pitch/page.tsx', 'src/app/brief/rivals/page.tsx']) {
      const text = read(page);
      expect(text, page).not.toMatch(/\bLock\b|unlocked|Unlocks in Pillar/);
    }
  });
});

describe('QA theme: a hyperscaler sells the managed platform on the commit, with its own proof [R3/A-204]', () => {
  const HYPERSCALERS = ['aws', 'azure', 'google_cloud'];
  const signals = loadFieldSignals().signals;

  it('plays every hyperscaler path as a managed AI platform drawn against the cloud commit, never raw GPU capacity', () => {
    for (const seatId of HYPERSCALERS) {
      const seat = seatsFor(competition, 'compute_infra').find((candidate) => candidate.id === seatId)!;
      expect(curriculum.plays.seats[seatId]?.briefing?.model, seatId).toBe('Cloud commit drawdown');
      for (const verticalId of seatVerticals(seat)) {
        const scenario = scenarioFor(curriculum, 'compute_infra', verticalId, seatId);
        expect(scenario.fit.plays, `${seatId} x ${verticalId}`).toContain('managed_ai');
        expect(scenario.consumption_profile.unit, `${seatId} x ${verticalId}`).toContain('commit');
      }
    }
  });

  it('cites, in each managed account, a win for every hyperscaler that has an enterprise win in that industry', () => {
    for (const scenario of Object.values(curriculum.scenarios).filter((candidate) => candidate.fit.plays.includes('managed_ai'))) {
      for (const seatId of HYPERSCALERS) {
        const vendor = seatsFor(competition, 'compute_infra').find((candidate) => candidate.id === seatId)!.vendor ?? '';
        const own = signals.filter((signal) => signal.cluster === 'compute_infra' && signal.vertical === scenario.vertical_id && !signal.vendor_customer && signal.vendor === vendor);
        if (own.length === 0) continue;
        expect(own.some((signal) => scenario.fit.anchors.includes(signal.id)), `${scenario.id} cites no ${vendor} win`).toBe(true);
      }
    }
  });
});
