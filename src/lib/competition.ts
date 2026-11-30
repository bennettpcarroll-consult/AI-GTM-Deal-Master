import { z } from 'zod';
import registry from '../../curriculum/competition.json';
import { CLUSTER_IDS, type ClusterId, type VerticalId } from './curriculum/schema';
import { loadFieldSignals, monthsBetween, newestFirst, type FieldSignal } from './field-signals';

/**
 * Competition: the competitive map for each layer of the AI stack (Benney, 2026-11-30).
 * One registry, `curriculum/competition.json`. Each layer lists its players. A seat is a company
 * the learner could sell for: it carries the narrative to own and one counter per rival it meets.
 * Rival-only entries (open weights, home-built, outsourcers) are the status quo a seat sells against.
 * Every factual line is a cited, dated `fact`, checked against its source like a field signal,
 * and the same freshness gate applies. Coaching lines (usp, wins, exposed, narrative, counters,
 * ask) are positioning, kept short and never shared across players.
 */

const isoMonth = z.string().regex(/^\d{4}-\d{2}(-\d{2})?$/, 'date is YYYY-MM or YYYY-MM-DD');

export const competitionFactSchema = z
  .object({
    /** The verifiable claim, 14 words at most, figures exactly as the source states them. */
    text: z.string().min(1),
    date: isoMonth,
    source: z.object({ name: z.string().min(1), url: z.string().url().startsWith('https://') }),
    /** When a person last opened the source and confirmed the claim. */
    checked: z.string().regex(/^\d{4}-\d{2}-\d{2}$/)
  })
  .strict();
export type CompetitionFact = z.infer<typeof competitionFactSchema>;

export const playerSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9_]+$/),
    name: z.string().min(1),
    /** The vendor name used in field_signals.json, so the newest customer proof can show beside the player. */
    vendor: z.string().optional(),
    /** Their unique selling proposition, one line. */
    usp: z.string().min(1),
    /** Where they win. */
    wins: z.string().min(1),
    /** Where they are exposed. */
    exposed: z.string().min(1),
    /** Seats only: the frame to own when you sell for them. */
    narrative: z.string().optional(),
    /** The question that exposes this player's gap when you meet them in a deal. */
    ask: z.string().min(1),
    facts: z.array(competitionFactSchema),
    /** Seats only: how this seat wins against each rival it meets, keyed by rival id. */
    counters: z.record(z.string()).optional()
  })
  .strict();
export type Player = z.infer<typeof playerSchema>;

export const competitionSchema = z
  .object({
    recheck_days: z.number().int().positive(),
    max_age_months: z.number().int().positive(),
    layers: z.record(z.enum(CLUSTER_IDS), z.array(playerSchema).min(3))
  })
  .strict();
export type Competition = z.infer<typeof competitionSchema>;

let cached: Competition | undefined;
export function loadCompetition(): Competition {
  cached ??= competitionSchema.parse(registry);
  return cached;
}

export function layerPlayers(competition: Competition, clusterId: ClusterId): Player[] {
  return competition.layers[clusterId] ?? [];
}

/** Companies a learner can sell for in this layer. */
export function seatsFor(competition: Competition, clusterId: ClusterId): Player[] {
  return layerPlayers(competition, clusterId).filter((player) => player.narrative && player.counters);
}

/** The seat to show: the learner's pick if it is still a seat, else the first. */
export function pickSeat(competition: Competition, clusterId: ClusterId, saved?: string): Player | undefined {
  const seats = seatsFor(competition, clusterId);
  return seats.find((seat) => seat.id === saved) ?? seats[0];
}

/** The rivals a seat meets, in registry order, each with this seat's counter. */
export function rivalsFor(competition: Competition, clusterId: ClusterId, seat: Player): { rival: Player; counter: string }[] {
  return layerPlayers(competition, clusterId).flatMap((rival) => {
    const counter = seat.counters?.[rival.id];
    return counter ? [{ rival, counter }] : [];
  });
}

/** The newest field signal for a player in its layer, from the learner's vertical first: real customer proof, already cited and checked. */
export function latestProof(clusterId: ClusterId, player: Player, verticalId?: VerticalId, signals: FieldSignal[] = loadFieldSignals().signals): FieldSignal | undefined {
  if (!player.vendor) return undefined;
  return signals
    .filter((signal) => signal.cluster === clusterId && signal.vendor === player.vendor)
    .sort((a, b) => Number(b.vertical === verticalId) - Number(a.vertical === verticalId) || newestFirst(a, b))[0];
}

export interface StaleFact {
  id: string;
  reason: string;
}

/** The same freshness gate as field signals: too old, not re-checked, or dated in the future. */
export function staleFacts(competition: Competition, today: Date): StaleFact[] {
  const reports: StaleFact[] = [];
  for (const [clusterId, players] of Object.entries(competition.layers)) {
    for (const player of players ?? []) {
      player.facts.forEach((fact, index) => {
        const id = `${clusterId}/${player.id}#${index + 1}`;
        const age = monthsBetween(fact.date, today);
        if (age < 0) reports.push({ id, reason: `dated ${fact.date}, in the future` });
        if (age > competition.max_age_months) reports.push({ id, reason: `dated ${age} months ago, past ${competition.max_age_months}` });
        const sinceCheck = Math.floor((today.getTime() - Date.parse(`${fact.checked}T00:00:00Z`)) / 86_400_000);
        if (sinceCheck > competition.recheck_days) reports.push({ id, reason: `source last checked ${sinceCheck} days ago` });
        if (sinceCheck < 0) reports.push({ id, reason: `checked date ${fact.checked} is in the future` });
      });
    }
  }
  return reports;
}
