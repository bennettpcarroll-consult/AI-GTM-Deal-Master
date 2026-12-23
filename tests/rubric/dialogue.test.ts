import { describe, expect, it } from 'vitest';
import { loadCurriculum, scenarioFor, seatDealFor } from '../../src/lib/curriculum/load';
import { CLUSTER_IDS, TIERS, VERTICAL_IDS, type ClusterId, type Tier, type VerticalId } from '../../src/lib/curriculum/schema';
import { chooseMove, currentBeat, roomDone, setUpRoom, type MoveKind, type RoomContext, type RoomState } from '../../src/lib/deal-room';
import type { Turn } from '../../src/lib/simulator';
import { allPaths, allSessions } from '../../src/lib/paths';

/**
 * The dialogue gate (docs/dialogue-style.md). Every deal room on every path must read as one
 * conversation: no line said twice, every move answered, replies from the person addressed,
 * and no seller line that names a fact the buyer has not raised yet.
 */
const curriculum = loadCurriculum();

/** Stock lines that read as canned or gushing. Add to this list, never remove from it. */
const BANNED = [
  /nobody has asked/i,
  /great question/i,
  /love (that|this|it)/i,
  /right place to start/i,
  /that is useful framing/i,
  /\babsolutely\b/i,
  /\bamazing\b/i,
  /\bawesome\b/i,
  /!/
];

/** Every buyer line one path can play: the shared skill replies plus this layer's deal in this industry, as the learner's company plays it. */
function buyerLines(clusterId: ClusterId, verticalId: VerticalId, seatId?: string): string[] {
  const seat = seatDealFor(curriculum, clusterId, verticalId, seatId);
  if (seat) {
    // A company path swaps in its own lines where it forks the deal, so the replaced lines are not in play.
    const seatTiers = Object.values(seat.tier_overrides ?? {}).flatMap((override) => Object.values(override.buyer_reveals));
    const seatReveals = [...Object.values(seat.buyer_reveals), ...seatTiers].flatMap((reveal) => (reveal ? [reveal.setup, reveal.partial, reveal.verbatim] : []));
    const seatReplies = [...seat.objections.flatMap((objection) => [objection.line, ...Object.values(objection.replies)]), ...Object.values(seat.traps).map((trap) => trap.reply), ...Object.values(seat.rep_overrides ?? {}).flatMap((override) => (override.buyer_line ? [override.buyer_line] : []))];
    const forked = new Set(strip(clusterId, verticalId, seat, seatId));
    return [...baseLines(clusterId, verticalId, seatId).filter((line) => !forked.has(line)), ...seatReveals, ...seatReplies];
  }
  return baseLines(clusterId, verticalId, seatId);
}

/** The path lines a company deal replaces: the reveals it forks at each level, the objections, and the skill trap replies it rewrites. */
function strip(clusterId: ClusterId, verticalId: VerticalId, seat: NonNullable<ReturnType<typeof seatDealFor>>, seatId?: string): string[] {
  const deal = scenarioFor(curriculum, clusterId, verticalId, seatId).deal;
  const answers = [...deal.objection_answers, ...curriculum.clusters[clusterId].objection_answers];
  const out: string[] = [...deal.signature_objections, ...answers.flatMap((answer) => Object.values(answer.replies))];
  const reveal = (r?: { setup: string; partial: string; verbatim: string }) => (r ? [r.setup, r.partial, r.verbatim] : []);
  for (const signal of Object.keys(seat.buyer_reveals) as (keyof typeof deal.buyer_reveals)[]) out.push(...reveal(deal.buyer_reveals[signal]));
  for (const [key, override] of Object.entries(seat.tier_overrides ?? {})) {
    for (const signal of Object.keys(override.buyer_reveals) as (keyof typeof deal.buyer_reveals)[]) out.push(...reveal(deal.tier_overrides?.[key]?.buyer_reveals[signal]));
  }
  for (const skillId of Object.keys(seat.traps)) {
    const skill = curriculum.skills.find((candidate) => candidate.id === skillId);
    if (skill) out.push(skill.rep.replies.trap);
  }
  for (const [skillId, override] of Object.entries(seat.rep_overrides ?? {})) {
    const line = deal.rep_overrides?.[skillId]?.buyer_line;
    if (override.buyer_line && line) out.push(line);
  }
  return out;
}

function baseLines(clusterId: ClusterId, verticalId: VerticalId, seatId?: string): string[] {
  const scenario = scenarioFor(curriculum, clusterId, verticalId, seatId);
  const deal = scenario.deal;
  const room = curriculum.room;
  const skills = curriculum.skills.flatMap((skill) => {
    const override = deal.rep_overrides?.[skill.id];
    const tiers = Object.values(skill.tiers ?? {}).flatMap((own) => [own.buyer_line, ...Object.values(own.replies)]);
    const later = Object.values(skill.rep.replies_by_tier ?? {}).flatMap((replies) => Object.values(replies));
    return [override?.buyer_line ?? skill.rep.buyer_line, ...Object.values(skill.rep.replies), ...later, ...tiers];
  });
  const tierReveals = Object.values(deal.tier_overrides ?? {}).flatMap((override) => Object.values(override.buyer_reveals));
  const reveals = [...Object.values(deal.buyer_reveals), ...tierReveals].flatMap((reveal) => (reveal ? [reveal.setup, reveal.partial, reveal.verbatim] : []));
  const { reveals: lines } = scenario.consumption_profile;
  const consumption = [lines.forecast.partial, lines.forecast.verbatim, lines.ramp.partial, lines.ramp.verbatim];
  const objections = [...deal.objection_answers, ...curriculum.clusters[clusterId].objection_answers].flatMap((answer) => Object.values(answer.replies));
  return [...skills, ...objections, room.walkout, ...deal.signature_objections, ...reveals, ...consumption];
}
const PATHS = allPaths(curriculum);

/** Plain words that are not facts about the account, so a seller may use them first. */
const COMMON = new Set(['without', 'raising', 'keeps', 'keep', 'while', 'beyond', 'hold', 'staffed', 'handled', 'question', 'start', 'finish', 'improve',
  'talk', 'either', 'starting', 'past', 'quarters', 'somebody', 'adds', 'finds', 'late', 'worse', 'getting', 'becomes', 'beside', 'cannot', 'rarely', 'helps', 'ended', 'owned', 'technology', 'completed', 'between', 'wide', 'issues', 'holding', 'paying', 'calling', 'reports',
  // The openers written for every account (progression audit, 2026-12-23) speak in the first person, so they use more plain verbs.
  'sake', 'spent', 'waited', 'suggest', 'yourselves', 'safer', 'thinking', 'shown', 'remember', 'known', 'knew', 'guessing', 'happened', 'further', 'friends', 'someone',
  'smaller', 'gave', 'begin', 'anyone', 'believe', 'lost', 'loses', 'lose', 'wins', 'argued', 'took', 'noticed', 'another', 'decide']);
const STOP = new Set(
  'the a an and or but if so to of in on at for with by from as is are was were be been it its this that these those you your we our us i my me they them their what who whom which when where why how do does did can could would should will may might must not no than then there here about into over under after before up down out off all any each every some more most less much many few just only also very too again once now today next year years month months week weeks day days time quarter way thing things one two three four five six ten let get got have has had make made take go going see show tell walk give put need want know think help work worth like well back'.split(' ')
);
function words(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9' -]/g, ' ')
    .split(/[\s-]+/)
    .map((word) => word.replace(/'s$/, '').replace(/^'|'$/g, ''))
    // A contraction ("can't", "I'll") is grammar, never a fact about an account.
    .filter((word) => word.length > 3 && !STOP.has(word) && !/^\d+$/.test(word) && !word.includes("'"));
}
/** Skills whose strong move is the seller's own prepared research or point of view. */
const POINT_OF_VIEW = new Set(['account_research', 'commercial_insight', 'value_messaging', 'answer_first', 'business_case']);
const sellerWords = new Set(
  [
    ...curriculum.skills.map((skill) => [skill.talk_track.strong, skill.talk_track.weak, skill.talk_track.pin, skill.talk_track.settle, skill.talk_track.assume, skill.rep.off_move].join(' ')),
    ...curriculum.skills.flatMap((skill) => Object.values(skill.tiers ?? {}).map((own) => [own.strong, own.weak, own.off_move].join(' '))),
    // Other wordings of the skill's wrong moves are the same generic seller copy (QA round 5, LU-01).
    ...curriculum.skills.map((skill) => Object.values(skill.variants ?? {}).flat().join(' ')),
    // Interrupt moves are the layer's shared seller copy: they answer the interrupt line, which raises the facts.
    ...Object.values(curriculum.interrupts).flatMap((pillars) => Object.values(pillars).map((interrupt) => Object.values(interrupt.moves).join(' '))),
  ].flatMap((text) => words(text))
);
/** Words that only the account's own people would know: from its buyer lines, not the generic seller playbook. */
function accountTerms(clusterId: ClusterId, verticalId: VerticalId, seatId?: string): Set<string> {
  const scenario = scenarioFor(curriculum, clusterId, verticalId, seatId);
  const { deal } = scenario;
  // A company path's own buyer lines are account facts too: its rival, its objections, its criteria.
  const seat = seatDealFor(curriculum, clusterId, verticalId, seatId);
  const seatCorpus = seat ? [seat.buyer_reveals, seat.tier_overrides ?? {}, seat.objections.map((objection) => objection.line)] : [];
  const corpus = JSON.stringify([deal.buyer_reveals, deal.signature_objections, deal.rep_overrides ?? {}, deal.talk_tracks, deal.tier_overrides ?? {}, scenario.consumption_profile, scenario.workload, ...seatCorpus]);
  return new Set(words(corpus).filter((word) => !sellerWords.has(word) && !COMMON.has(word)));
}
const known = (context: Set<string>, word: string) => [...context].some((seen) => seen.startsWith(word.slice(0, Math.min(5, word.length))));

type Strategy = { name: string; pick: (rs: RoomState, attempts: number) => MoveKind };
const STRATEGIES: Strategy[] = [
  { name: 'elite', pick: () => 'elite' },
  { name: 'weak first', pick: (_, attempts) => (attempts === 0 ? 'weak' : 'elite') },
  { name: 'trap first', pick: (_, attempts) => (attempts === 0 ? 'trap' : 'elite') },
  { name: 'weak, then trap', pick: (_, attempts) => (attempts === 0 ? 'weak' : attempts === 1 ? 'trap' : 'elite') }
];

function play(rc: RoomContext, start: RoomState, strategy: Strategy, onBeat?: (rs: RoomState) => void): RoomState {
  let rs = start;
  for (let step = 0; step < 120 && !roomDone(rs); step += 1) {
    onBeat?.(rs);
    const beat = currentBeat(rc, rs)!;
    const want = strategy.pick(rs, rs.attempts);
    const index = beat.moves.findIndex((move) => move.kind === want);
    rs = chooseMove(rc, rs, index >= 0 ? index : beat.moves.findIndex((move) => move.kind === 'elite')).state;
  }
  expect(roomDone(rs)).toBe(true);
  return rs;
}

function sessions() {
  return allSessions(curriculum);
}

function sixWordRuns(text: string): string[] {
  const tokens = text.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(Boolean);
  return tokens.slice(0, Math.max(0, tokens.length - 5)).map((_, i) => tokens.slice(i, i + 6).join(' '));
}

describe('dialogue: written lines', () => {
  it('uses no canned or gushing phrasing in any buyer line', () => {
    for (const { clusterId, verticalId, seatId, where } of PATHS) {
      for (const line of buyerLines(clusterId, verticalId, seatId)) {
        for (const pattern of BANNED) expect(pattern.test(line), `${where}: "${line}" matches ${pattern}`).toBe(false);
      }
    }
  });

  it('never reuses a buyer reply or line, so no reaction can repeat', () => {
    for (const { clusterId, verticalId, seatId, where } of PATHS) {
      const seen = new Map<string, number>();
      for (const line of buyerLines(clusterId, verticalId, seatId)) seen.set(line, (seen.get(line) ?? 0) + 1);
      const repeated = [...seen.entries()].filter(([, count]) => count > 1).map(([line]) => line);
      expect(repeated, where).toEqual([]);
    }
  });

  it('gives every skill a written reply to the weak and trap moves, and to the strong move unless it always earns a reveal', () => {
    for (const skill of curriculum.skills) {
      expect(skill.rep.replies.weak, skill.id).toBeTruthy();
      expect(skill.rep.replies.trap, skill.id).toBeTruthy();
      if (!skill.signal && !skill.probes) expect(skill.rep.replies.elite, skill.id).toBeTruthy();
      if (skill.talk_track.settle) expect(skill.rep.replies.settle, `${skill.id} needs a reply to its settle move`).toBeTruthy();
      if (skill.talk_track.assume) expect(skill.rep.replies.assume, `${skill.id} needs a reply to its assume move`).toBeTruthy();
    }
  });
});

describe('dialogue: every session on every path', () => {
  it('never says a line twice, answers every move, and keeps the reply with the person addressed', () => {
    for (const { where, clusterId, verticalId, seatId, tier, drillIndex } of sessions()) {
      for (const strategy of STRATEGIES) {
        const { rc, state } = setUpRoom(curriculum, { clusterId, verticalId, seatId, tier, mode: 'drill', drillIndex });
        const end = play(rc, state, strategy);
        const turns = end.sim.turns;
        const label = `${where} (${strategy.name})`;
        const contents = turns.map((turn) => turn.content);
        const repeated = contents.filter((content, index) => contents.indexOf(content) !== index);
        expect(repeated, `${label}: repeated lines`).toEqual([]);
        turns.forEach((turn, index) => {
          if (turn.speaker !== 'learner') return;
          const next: Turn | undefined = turns[index + 1];
          expect(next?.speaker, `${label}: "${turn.content}" got no answer`).toBe('buyer');
          // A written reply (not evidence and not an objection) comes from whoever the learner was answering.
          if (rc.arc || !next || next.reveal || next.objection) return;
          const addressed = turns.slice(0, index).reverse().find((candidate) => candidate.speaker === 'buyer');
          if (addressed) expect(next.speakerRole, `${label}: reply to "${turn.content}"`).toBe(addressed.speakerRole);
        });
        const buyers = turns.filter((turn) => turn.speaker === 'buyer');
        const runs = new Map<string, string>();
        for (const turn of buyers) {
          for (const run of new Set(sixWordRuns(turn.content))) {
            const earlier = runs.get(run);
            expect(earlier, `${label}: "${turn.content}" echoes "${earlier}"`).toBeUndefined();
            runs.set(run, turn.content);
          }
        }
      }
    }
  });

  it('never offers a move that names an account fact before the buyer or the brief has raised it', () => {
    const problems: string[] = [];
    for (const { where, clusterId, verticalId, seatId, tier, drillIndex } of sessions()) {
      const { rc, state, payload } = setUpRoom(curriculum, { clusterId, verticalId, seatId, tier, mode: 'drill', drillIndex });
      if (rc.arc) continue; // Authored arcs pass their own gate in arc-quality.test.ts.
      const drill = curriculum.rubrics[tier].drills[drillIndex]!;
      const brief = [seatDealFor(curriculum, clusterId, verticalId, seatId)?.situation ?? scenarioFor(curriculum, clusterId, verticalId, seatId).situation, drill.title, drill.prompt, ...payload.personas.map((persona) => persona.role)].join(' ');
      const terms = accountTerms(clusterId, verticalId, seatId);
      for (const strategy of STRATEGIES) {
        play(rc, state, strategy, (rs) => {
          const beat = currentBeat(rc, rs)!;
          if (beat.skillId && POINT_OF_VIEW.has(beat.skillId)) return;
          const context = new Set(words(`${brief} ${rs.sim.turns.map((turn) => turn.content).join(' ')}`));
          for (const move of beat.moves) {
            const early = words(move.text).filter((word) => terms.has(word) && !known(context, word));
            if (early.length > 0) problems.push(`${where} (${strategy.name}): "${move.text}" names ${early.join(', ')} before anyone raised it`);
          }
        });
      }
    }
    expect([...new Set(problems)]).toEqual([]);
  });
});
