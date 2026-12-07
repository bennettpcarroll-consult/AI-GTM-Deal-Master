import { describe, expect, it } from 'vitest';
import { loadCases } from '../../src/lib/cases';
import { loadCompetition, seatsFor, seatVerticals } from '../../src/lib/competition';
import { loadCurriculum } from '../../src/lib/curriculum/load';
import { CLUSTER_IDS } from '../../src/lib/curriculum/schema';
import { loadFieldSignals } from '../../src/lib/field-signals';
import { fitMatrix, fitSummary } from '../../src/lib/plays';
import ratchet from './fit-ratchet.json';

/**
 * T11 product fit (Benney, 2026-11-30: "each deal flow has to be tightly anchored to a genuine combination of a
 * company's core USP and its alignment to a real customer problem"). A company path may only play an account its
 * company really sells to, priced and deployed the way it sells, backed by cited customer wins. Factory on a
 * fraud-alert BPO deal passed every word-level gate; these checks grade the job itself. The ratchet in
 * fit-ratchet.json may only go down, and mismatch must reach 0.
 */
const curriculum = loadCurriculum();
const competition = loadCompetition();
const signals = loadFieldSignals().signals;
const byId = new Map(signals.map((signal) => [signal.id, signal]));

function strings(value: unknown, out: string[] = []): string[] {
  if (typeof value === 'string') out.push(value);
  else if (Array.isArray(value)) value.forEach((item) => strings(item, out));
  else if (value && typeof value === 'object') Object.values(value).forEach((item) => strings(item, out));
  return out;
}

describe('T11 product fit', () => {
  it('specifies what every company sells, in its own layer, and nothing for a company that is not a seat', () => {
    const seats = CLUSTER_IDS.flatMap((clusterId) => seatsFor(competition, clusterId).map((seat) => ({ clusterId, seat })));
    const problems: string[] = [];
    for (const { clusterId, seat } of seats) {
      const spec = curriculum.plays.seats[seat.id];
      if (!spec) {
        problems.push(`${seat.name}: no play spec in plays.json`);
        continue;
      }
      for (const playId of spec.plays) {
        if (curriculum.plays.plays[playId]?.cluster !== clusterId) problems.push(`${seat.name}: play ${playId} is not a ${clusterId} play`);
      }
    }
    const known = new Set(seats.map(({ seat }) => seat.id));
    for (const seatId of Object.keys(curriculum.plays.seats)) if (!known.has(seatId)) problems.push(`plays.json: ${seatId} is not a seat in competition.json`);
    expect(problems).toEqual([]);
  });

  it('anchors a scenario only on real cited wins from its own layer and industry, or its case track', () => {
    // A case industry may rest on the company's win in another industry of the same track (Benney, 2026-12-07: Dan
    // Murphy's sells the same offer-depth decision as Super Retail and Coles, and Hilbert names no drinks retailer).
    const trackOf = new Map<string, string>(loadCases().filter((item) => item.vertical && item.track).map((item) => [item.vertical!, item.track!]));
    const sameTrack = (a?: string, b?: string) => !!a && !!b && trackOf.has(a) && trackOf.get(a) === trackOf.get(b);
    const problems: string[] = [];
    for (const scenario of Object.values(curriculum.scenarios)) {
      for (const id of scenario.fit.anchors) {
        const signal = byId.get(id);
        if (!signal) problems.push(`${scenario.id}: anchor ${id} is not in field_signals.json`);
        else if ((signal.vertical !== scenario.vertical_id && !sameTrack(signal.vertical, scenario.vertical_id)) || signal.cluster !== scenario.cluster_id) problems.push(`${scenario.id}: anchor ${id} is ${signal.cluster} x ${signal.vertical ?? 'any industry'}`);
      }
    }
    expect(problems).toEqual([]);
  });

  it('never uses another job’s words in a layer’s deal (no fraud alerts on a coding-agent account)', () => {
    const problems: string[] = [];
    for (const scenario of Object.values(curriculum.scenarios)) {
      const text = strings([scenario.situation, scenario.workload, scenario.consumption_profile, scenario.deal]).join(' \n ').toLowerCase();
      for (const [playId, play] of Object.entries(curriculum.plays.plays)) {
        if (play.cluster !== scenario.cluster_id || scenario.fit.plays.includes(playId)) continue;
        const own = new Set(scenario.fit.plays.flatMap((id) => curriculum.plays.plays[id]?.lexicon ?? []).map((word) => word.toLowerCase()));
        for (const word of play.lexicon) if (!own.has(word.toLowerCase()) && text.includes(word.toLowerCase())) problems.push(`${scenario.id}: says "${word}", a ${playId} word`);
      }
    }
    expect(problems).toEqual([]);
  });

  it('writes a company deal only where the company sells, and only in a way it really charges and deploys', () => {
    const problems: string[] = [];
    for (const deal of Object.values(curriculum.seatDeals)) {
      const seat = seatsFor(competition, deal.cluster_id).find((player) => player.id === deal.seat_id);
      const spec = curriculum.plays.seats[deal.seat_id];
      if (!seat || !spec) continue;
      if (!seatVerticals(seat).includes(deal.vertical_id)) problems.push(`${deal.id}: ${seat.name} does not sell into ${deal.vertical_id}`);
      if (deal.fit && !spec.pricing.includes(deal.fit.pricing)) problems.push(`${deal.id}: priced ${deal.fit.pricing}, which ${seat.name} does not charge`);
      if (deal.fit && !spec.deploys.includes(deal.fit.deploy)) problems.push(`${deal.id}: runs ${deal.fit.deploy}, which ${seat.name} does not offer`);
    }
    expect(problems).toEqual([]);
  });

  it('never lets mismatched, stretched, unproven, vendor-only or unanchored paths grow (ratchet: pnpm fit:audit)', () => {
    const summary = fitSummary(curriculum, competition, signals);
    expect(summary.mismatch, 'paths selling a job the company does not do').toBeLessThanOrEqual(ratchet.mismatch);
    expect(summary.stretch, 'paths sold with a pricing or deployment the company does not lead with').toBeLessThanOrEqual(ratchet.stretch);
    expect(summary.unproven, 'paths with no cited win from the company at all').toBeLessThanOrEqual(ratchet.unproven);
    expect(summary.adjacent, 'paths whose only industry proof is a vendor selling into it').toBeLessThanOrEqual(ratchet.adjacent);
    expect(summary.unanchored, 'scenarios not drawn from a cited case study').toBeLessThanOrEqual(ratchet.unanchored);
    expect(summary.orphans.length, 'scenarios no company on the roster sells').toBeLessThanOrEqual(ratchet.orphans);
  });

  it('plays a company only in an industry where it has its own cited win, else hides the industry [fit audit round 3]', () => {
    const unbacked = fitMatrix(curriculum, competition, signals)
      .filter((cell) => cell.proof === 'credible' || cell.proof === 'unproven')
      .map((cell) => `${cell.clusterId} x ${cell.verticalId} as ${cell.seatName}: no cited win of its own in this industry`);
    expect(unbacked).toEqual([]);
    expect(ratchet.unbacked).toBe(0);
  });

  it('confirms every seat spec against the company’s own pricing and deployment pages (no field left to verify)', () => {
    const open = Object.entries(curriculum.plays.seats).filter(([, spec]) => (spec.verify ?? []).length > 0).map(([id, spec]) => `${id}: ${spec.verify?.join(', ')}`);
    expect(open).toEqual([]);
  });

  it('grades every playable cell', () => {
    const cells = fitMatrix(curriculum, competition, signals);
    const playable = CLUSTER_IDS.reduce((sum, clusterId) => sum + seatsFor(competition, clusterId).reduce((n, seat) => n + seatVerticals(seat).length, 0), 0);
    expect(cells.length).toBe(playable);
  });
});
