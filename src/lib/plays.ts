import type { Curriculum } from './curriculum/load';
import { scenarioFor, seatDealFor } from './curriculum/load';
import { CLUSTER_IDS, VERTICAL_IDS, type ClusterId, type VerticalId } from './curriculum/ids';
import type { Scenario, SeatPlay } from './curriculum/schema';
import { seatsFor, seatVerticals, type Competition, type Player } from './competition';
import type { FieldSignal } from './field-signals';

/**
 * Product fit (Benney, 2026-11-30: "any generic or misaligned pitching gets us nowhere"). Every company x industry
 * cell is graded against what the company really sells (curriculum/plays.json) and what the cell's account buys
 * (the scenario's `fit`). Pure logic: the gate (tests/rubric/product-fit.test.ts) and `pnpm fit:audit` share it.
 *
 * - mismatch: none of the company's plays can sell this account (Factory on a fraud-alert BPO deal).
 * - stretch: the right job, sold the wrong way (pricing model or deployment the company does not lead with).
 * - fit: the company sells this job, priced and deployed as the deal assumes.
 * Proof is graded apart: proven (its own cited win from a buyer in this industry), adjacent (only from software
 * vendors selling into it), credible (its own wins elsewhere), unproven. Only proven and adjacent cells are playable.
 */
export type FitGrade = 'fit' | 'stretch' | 'mismatch';
export type ProofGrade = 'proven' | 'adjacent' | 'credible' | 'unproven';

export interface FitCell {
  clusterId: ClusterId;
  verticalId: VerticalId;
  seatId: string;
  seatName: string;
  scenarioId: string;
  grade: FitGrade;
  proof: ProofGrade;
  reasons: string[];
  /** Own-company field signals in this industry. */
  ownProof: string[];
}

export function seatPlay(curriculum: Curriculum, seatId: string): SeatPlay | undefined {
  return curriculum.plays.seats[seatId];
}

/** The plays a scenario's account can be sold by, as the scenario sits on this path. */
export function scenarioPlays(scenario: Scenario): string[] {
  return scenario.fit.plays;
}

export function gradeCell(curriculum: Curriculum, competition: Competition, signals: FieldSignal[], clusterId: ClusterId, verticalId: VerticalId, seat: Player): FitCell {
  const scenario = scenarioFor(curriculum, clusterId, verticalId, seat.id);
  const spec = seatPlay(curriculum, seat.id);
  const seatDeal = seatDealFor(curriculum, clusterId, verticalId, seat.id);
  const reasons: string[] = [];
  let grade: FitGrade = 'fit';
  if (!spec) {
    grade = 'mismatch';
    reasons.push('no play spec');
  } else {
    const shared = spec.plays.filter((play) => scenario.fit.plays.includes(play));
    if (shared.length === 0) {
      grade = 'mismatch';
      reasons.push(`account buys ${scenario.fit.plays.join(' or ')}; ${seat.name} sells ${spec.plays.join(', ')}`);
    } else {
      const pricing = seatDeal?.fit?.pricing ?? scenario.fit.pricing;
      const deploy = seatDeal?.fit?.deploy ?? scenario.fit.deploy;
      if (!spec.pricing.includes(pricing)) reasons.push(`priced ${pricing}; ${seat.name} charges ${spec.pricing.join(' or ')}`);
      if (!spec.deploys.includes(deploy)) reasons.push(`runs ${deploy}; ${seat.name} deploys ${spec.deploys.join(' or ')}`);
      if (reasons.length > 0) grade = 'stretch';
    }
  }
  const own = signals.filter((signal) => signal.vendor === seat.vendor);
  const here = own.filter((signal) => signal.vertical === verticalId);
  const ownProof = here.map((signal) => signal.id);
  // In software, a software company is the buyer; elsewhere a vendor selling into the industry is not.
  const buyerProof = here.filter((signal) => verticalId === 'software_tech' || !signal.vendor_customer);
  const proof: ProofGrade = buyerProof.length > 0 ? 'proven' : here.length > 0 ? 'adjacent' : own.length > 0 ? 'credible' : 'unproven';
  return { clusterId, verticalId, seatId: seat.id, seatName: seat.name, scenarioId: scenario.id, grade, proof, reasons, ownProof };
}

/** Every playable company x industry cell, graded. Cells a company does not sell into are not playable. */
export function fitMatrix(curriculum: Curriculum, competition: Competition, signals: FieldSignal[]): FitCell[] {
  return CLUSTER_IDS.flatMap((clusterId) =>
    seatsFor(competition, clusterId).flatMap((seat) => seatVerticals(seat).map((verticalId) => gradeCell(curriculum, competition, signals, clusterId, verticalId, seat)))
  );
}

/** Cells hidden because the company does not sell into that industry. */
export function hiddenCells(competition: Competition): { clusterId: ClusterId; seatId: string; verticalId: VerticalId }[] {
  return CLUSTER_IDS.flatMap((clusterId) =>
    seatsFor(competition, clusterId).flatMap((seat) =>
      VERTICAL_IDS.filter((verticalId) => !seatVerticals(seat).includes(verticalId)).map((verticalId) => ({ clusterId, seatId: seat.id, verticalId }))
    )
  );
}

export interface FitSummary {
  cells: number;
  hidden: number;
  fit: number;
  stretch: number;
  mismatch: number;
  unproven: number;
  /** Playable cells whose only industry proof is a vendor selling into it. */
  adjacent: number;
  /** Playable cells with no cited win of the company's in this industry (credible or unproven). Must stay 0. */
  unbacked: number;
  unanchored: number;
  orphans: string[];
}

export function fitSummary(curriculum: Curriculum, competition: Competition, signals: FieldSignal[]): FitSummary {
  const cells = fitMatrix(curriculum, competition, signals);
  const sold = new Set(Object.values(curriculum.plays.seats).flatMap((seat) => seat.plays));
  const scenarios = Object.values(curriculum.scenarios);
  return {
    cells: cells.length,
    hidden: hiddenCells(competition).length,
    fit: cells.filter((cell) => cell.grade === 'fit').length,
    stretch: cells.filter((cell) => cell.grade === 'stretch').length,
    mismatch: cells.filter((cell) => cell.grade === 'mismatch').length,
    unproven: cells.filter((cell) => cell.proof === 'unproven').length,
    adjacent: cells.filter((cell) => cell.proof === 'adjacent').length,
    unbacked: cells.filter((cell) => cell.proof === 'credible' || cell.proof === 'unproven').length,
    unanchored: scenarios.filter((scenario) => scenario.fit.anchors.length === 0).length,
    orphans: scenarios.filter((scenario) => !scenario.fit.plays.some((play) => sold.has(play))).map((scenario) => scenario.id)
  };
}
