import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadCompetition, playerById, seatById, seatsFor, seatVerticals, type Player } from '../../src/lib/competition';
import { loadCurriculum, scenarioFor } from '../../src/lib/curriculum/load';
import { NEAR_DUPLICATE, overlap } from '../../src/lib/curriculum/similarity';
import { SIGNAL_IDS, TIERS, VERTICAL_IDS, type SeatDeal, type SignalId } from '../../src/lib/curriculum/schema';
import { chooseMove, currentBeat, roomDone, setUpRoom } from '../../src/lib/deal-room';
import { wordCount } from '../../src/lib/field-signals';
import { allSessions, seatPaths } from '../../src/lib/paths';

/**
 * The seat gate (Benney, 2026-11-30: "diverse competitors cannot run the same generic pitch").
 * A company path keeps the path's account but plays the seller's side as that company. These checks
 * keep it honest: every company in a live cell is written, nothing falls back to a generic line where
 * the company forks the deal, no two companies share or lightly reword a line, the rival the buyer
 * names is one the company really meets, and a line never gives the answer away by naming the brand.
 */
const curriculum = loadCurriculum();
const competition = loadCompetition();
const seats = Object.values(curriculum.seatDeals);
const NAME_KEYS = new Set(['speaker', 'id', 'cluster_id', 'vertical_id', 'seat_id', 'rival']);

function strings(value: unknown, out: string[] = [], key = ''): string[] {
  if (NAME_KEYS.has(key)) return out;
  if (typeof value === 'string') out.push(value);
  else if (Array.isArray(value)) value.forEach((item) => strings(item, out));
  else if (value && typeof value === 'object') for (const [k, v] of Object.entries(value)) strings(v, out, k);
  return out;
}

const escape = (name: string) => name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** Every name a buyer could use for a player: its name (any case), and its products (as written, so "Command" never matches "command"). */
const names = (text: string, player: Player) =>
  new RegExp(`\\b${escape(player.name)}\\b`, 'i').test(text) || (player.products ?? []).some((product) => new RegExp(`\\b${escape(product)}\\b`).test(text));

/** The (signal, override key) slots a seat forks, as "signal@base" or "signal@2". */
function forkedSlots(seat: SeatDeal): Set<string> {
  const slots = new Set(Object.keys(seat.buyer_reveals).map((signal) => `${signal}@base`));
  for (const [key, override] of Object.entries(seat.tier_overrides ?? {})) for (const signal of Object.keys(override.buyer_reveals)) slots.add(`${signal}@${key}`);
  return slots;
}

describe('seat deals: structure', () => {
  it('registers every seat deal file on disk', () => {
    const files = readdirSync(join(__dirname, '..', '..', 'curriculum', 'seat_deals')).filter((name) => name.endsWith('.json'));
    expect(files.map((name) => name.replace(/\.json$/, '')).sort()).toEqual(Object.keys(curriculum.seatDeals).sort());
  });

  it('plays a real company in its own layer against a rival it has a counter for, and the buyer names that rival', () => {
    for (const seat of seats) {
      const player = seatById(competition, seat.cluster_id, seat.seat_id);
      expect(player, `${seat.id}: ${seat.seat_id} is not a seat in ${seat.cluster_id}`).toBeDefined();
      expect(player?.counters?.[seat.rival], `${seat.id}: no counter against ${seat.rival}`).toBeTruthy();
      const rival = playerById(competition, seat.cluster_id, seat.rival)!;
      const competitionLines = [seat.buyer_reveals.competition, ...Object.values(seat.tier_overrides ?? {}).map((override) => override.buyer_reveals.competition)]
        .flatMap((reveal) => (reveal ? [reveal.setup, reveal.partial, reveal.verbatim] : []));
      expect(competitionLines.some((line) => names(line, rival)), `${seat.id}: the buyer never names ${rival.name}`).toBe(true);
    }
  });

  it('writes every company in a layer once one company is live in a cell, so no seat in a live cell falls back', () => {
    const cells = new Set(seats.map((seat) => `${seat.cluster_id}__${seat.vertical_id}`));
    for (const cell of cells) {
      const [clusterId, verticalId] = cell.split('__') as [SeatDeal['cluster_id'], SeatDeal['vertical_id']];
      for (const player of seatsFor(competition, clusterId).filter((seat) => seatVerticals(seat).includes(verticalId))) {
        expect(curriculum.seatDeals[`${cell}__${player.id}`], `${cell}: ${player.name} is live in this cell but has no seat deal`).toBeDefined();
      }
    }
  });

  it('forks the same slots for every company in a cell, and covers every pillar where the path plays a forked signal', () => {
    const cells = new Map<string, SeatDeal[]>();
    for (const seat of seats) cells.set(`${seat.cluster_id}__${seat.vertical_id}`, [...(cells.get(`${seat.cluster_id}__${seat.vertical_id}`) ?? []), seat]);
    for (const [cell, group] of cells) {
      const first = [...forkedSlots(group[0]!)].sort();
      for (const seat of group) expect([...forkedSlots(seat)].sort(), `${seat.id} forks different slots from ${group[0]!.id}`).toEqual(first);
      const deal = scenarioFor(curriculum, group[0]!.cluster_id, group[0]!.vertical_id).deal;
      const forkedSignals = new Set(first.map((slot) => slot.split('@')[0]));
      for (const [key, override] of Object.entries(deal.tier_overrides ?? {})) {
        for (const signal of Object.keys(override.buyer_reveals)) {
          if (forkedSignals.has(signal)) expect(first, `${cell}: the path plays ${signal} at ${key}, so every company must fork it there`).toContain(`${signal}@${key}`);
        }
      }
      for (const seat of group) {
        expect(Object.keys(seat.traps).sort(), `${seat.id} traps`).toEqual(Object.keys(group[0]!.traps).sort());
        expect(Object.keys(seat.rep_overrides ?? {}).sort(), `${seat.id} pitch lines`).toEqual(Object.keys(group[0]!.rep_overrides ?? {}).sort());
      }
    }
  });

  it('keeps objection play brief and complete: three distinct moves, a reply to each, heard lines of 12 words or fewer', () => {
    for (const seat of seats) {
      for (const objection of seat.objections) {
        expect(new Set(Object.values(objection.moves)).size, `${seat.id}: "${objection.line}"`).toBe(3);
        expect(new Set(Object.values(objection.replies)).size, `${seat.id}: "${objection.line}" replies`).toBe(3);
        for (const line of Object.values(objection.heard)) expect(wordCount(line), `${seat.id}: "${line}"`).toBeLessThanOrEqual(12);
      }
      for (const trap of Object.values(seat.traps)) expect(wordCount(trap.heard), `${seat.id}: "${trap.heard}"`).toBeLessThanOrEqual(12);
      expect(strings(seat).join(' '), `${seat.id}: no em dashes or exclamation marks`).not.toMatch(/[—–!]/);
    }
  });
});

describe('seat deals: never generic', () => {
  it('never shares or lightly rewords a line between two companies, in any cell', () => {
    // Copy only: the fit block is data (pricing and deployment codes), never a line anyone reads.
    const lines = seats.flatMap(({ fit: _fit, ...seat }) => strings(seat).map((text) => ({ at: seat.id, text })));
    const clashes: string[] = [];
    for (let i = 0; i < lines.length; i += 1) {
      for (let j = i + 1; j < lines.length; j += 1) {
        if (lines[i]!.at === lines[j]!.at) continue;
        if (lines[i]!.text === lines[j]!.text || overlap(lines[i]!.text, lines[j]!.text) >= NEAR_DUPLICATE) clashes.push(`${lines[i]!.at} "${lines[i]!.text}" ~ ${lines[j]!.at} "${lines[j]!.text}"`);
      }
    }
    expect(clashes).toEqual([]);
  });

  it('never repeats its own line inside one company deal', () => {
    for (const seat of seats) {
      const all = strings(seat);
      const repeated = all.filter((line, index) => all.indexOf(line) !== index);
      expect(repeated, seat.id).toEqual([]);
    }
  });

  it('forks for real: a company line never equals or lightly rewords a path line', () => {
    for (const seat of seats) {
      const path = strings(scenarioFor(curriculum, seat.cluster_id, seat.vertical_id).deal);
      // A reworded path line would count as the company's own in seats:audit while reading like the generic deal.
      const same = strings(seat).filter((line) => path.some((other) => other === line || overlap(other, line) >= NEAR_DUPLICATE));
      expect(same, seat.id).toEqual([]);
    }
  });

  it('never names another company of the layer as if it were the seller', () => {
    for (const seat of seats) {
      const others = seatsFor(competition, seat.cluster_id).filter((player) => player.id !== seat.seat_id);
      const pitch = [...Object.values(seat.rep_overrides ?? {}).map((line) => line.strong ?? ''), ...seat.objections.map((objection) => objection.moves.elite)];
      for (const line of pitch) {
        // A seller may name a rival only to ask about it; a pitch line that names a rival's product as its own would mislead.
        for (const other of others) if (names(line, other) && !/\?/.test(line)) expect.fail(`${seat.id}: pitch "${line}" names ${other.name}`);
      }
    }
  });
});

describe('seat deals: in the room', () => {
  // Paths with a written company deal (play-scenario paths without one have nothing to fork).
  const sessions = allSessions(curriculum, seatPaths(curriculum).filter((path) => curriculum.seatDeals[`${path.clusterId}__${path.verticalId}__${path.seatId}`]));

  it('plays the company lines wherever it forks the deal: signals, objections and traps never fall back', () => {
    for (const session of sessions) {
      const seat = curriculum.seatDeals[`${session.clusterId}__${session.verticalId}__${session.seatId}`]!;
      const own = new Set(strings(seat));
      const forked = new Set(SIGNAL_IDS.filter((signal) => [...forkedSlots(seat)].some((slot) => slot.startsWith(`${signal}@`))));
      for (const kind of ['elite', 'trap'] as const) {
        const { rc, state } = setUpRoom(curriculum, { ...session, mode: 'drill' });
        let rs = state;
        for (let step = 0; step < 80 && !roomDone(rs); step += 1) {
          const beat = currentBeat(rc, rs)!;
          const at = `${session.where} ${beat.id}`;
          const elite = beat.moves.find((move) => move.kind === 'elite')!;
          const trap = beat.moves.find((move) => move.kind === 'trap');
          if (beat.signal && forked.has(beat.signal as SignalId)) expect(own.has(elite.text), `${at}: "${elite.text}" is the path's line, not ${seat.seat_id}'s`).toBe(true);
          if (beat.kind === 'objection') expect(own.has(elite.text), `${at}: objection answered with a generic line`).toBe(true);
          if ((beat.kind === 'rep' || beat.kind === 'open') && beat.skillId && seat.traps[beat.skillId] && trap) expect(trap.base ?? trap.text, at).toBe(seat.traps[beat.skillId]!.off_move);
          const pitch = beat.kind === 'rep' && beat.skillId ? seat.rep_overrides?.[beat.skillId]?.strong : undefined;
          if (pitch) expect(elite.text, `${at}: the company's pitch line is not the elite move`).toBe(pitch);
          const index = beat.moves.findIndex((move) => move.kind === kind);
          rs = chooseMove(rc, rs, index >= 0 ? index : beat.moves.findIndex((move) => move.kind === 'elite')).state;
        }
      }
    }
  });

  it('answers a company objection with that objection\'s own reply, heard line and why', () => {
    for (const session of sessions.filter((candidate) => candidate.tier === 1 && candidate.drillIndex === 0)) {
      const seat = curriculum.seatDeals[`${session.clusterId}__${session.verticalId}__${session.seatId}`]!;
      const { rc, state } = setUpRoom(curriculum, { ...session, mode: 'drill' });
      let rs = state;
      for (let step = 0; step < 80 && !roomDone(rs) && currentBeat(rc, rs)!.kind !== 'objection'; step += 1) {
        const beat = currentBeat(rc, rs)!;
        const trap = beat.moves.findIndex((move) => move.kind === 'trap');
        const result = chooseMove(rc, rs, trap >= 0 ? trap : 0);
        if (trap >= 0 && beat.skillId && seat.traps[beat.skillId]) expect(result.outcome.heard?.thought, session.where).toBe(seat.traps[beat.skillId]!.heard);
        rs = result.state;
      }
      const beat = currentBeat(rc, rs);
      expect(beat?.kind, `${session.where}: a trap raises an objection`).toBe('objection');
      const objection = seat.objections.find((candidate) => candidate.line === rs.objection)!;
      expect(objection, `${session.where}: the objection is the company's`).toBeDefined();
      for (const kind of ['elite', 'weak', 'trap'] as const) {
        const { outcome } = chooseMove(rc, rs, beat!.moves.findIndex((move) => move.kind === kind));
        expect(outcome.heard?.thought, `${session.where} ${kind}`).toBe(objection.heard[kind]);
        expect(outcome.why, `${session.where} ${kind}`).toBe(objection.why);
      }
    }
  });

  it('lets no brand name give the answer away: the elite move is not the only option naming a company in more than half the beats', () => {
    for (const path of seatPaths(curriculum)) {
      const players = competition.layers[path.clusterId] ?? [];
      let named = 0;
      let beats = 0;
      for (const tier of TIERS) {
        for (const drillIndex of [0, 1, 2]) {
          const { rc, state } = setUpRoom(curriculum, { ...path, tier, mode: 'drill', drillIndex });
          let rs = state;
          while (!roomDone(rs)) {
            const beat = currentBeat(rc, rs)!;
            const naming = beat.moves.filter((move) => players.some((player) => names(move.text, player)));
            if (naming.length > 0) {
              beats += 1;
              if (naming.length === 1 && naming[0]!.kind === 'elite') named += 1;
            }
            rs = chooseMove(rc, rs, beat.moves.findIndex((move) => move.kind === 'elite')).state;
          }
        }
      }
      if (beats > 0) expect(Math.round((100 * named) / beats), `${path.where}: the only option naming a company is the elite move`).toBeLessThanOrEqual(50);
    }
  });

  it('covers only paths that exist: every seat deal sits on one of the 30 paths', () => {
    for (const seat of seats) expect(VERTICAL_IDS).toContain(seat.vertical_id);
  });
});
