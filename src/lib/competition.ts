import { z } from 'zod';
import registry from '../../curriculum/competition.json';
import plays from '../../curriculum/plays.json';
import { CLUSTER_IDS, VERTICAL_IDS, type ClusterId, type VerticalId } from './curriculum/ids';
import { loadFieldSignals, monthsBetween, newestFirst, type FieldSignal } from './field-signals';
import { checked } from './curriculum/checked';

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
    /** Seats only: five words or fewer, shown under the name when the learner picks the company they sell for. */
    tagline: z.string().optional(),
    /** Seats only: the explicit value proposition the journey optimises for (12 words), shown once the company is picked. */
    value: z.string().optional(),
    /** Seats only: the rival the buyer raises most often, keyed by rival id. Must have a counter. */
    rival: z.string().optional(),
    /**
     * Seats only: the buyer's sentence that puts the rival in the room, said at the top of the Competition beat on every
     * path this company plays, so the rival tagged "In this deal" is the one the buyer weighs (QA round 2, A-206).
     */
    room_line: z.string().optional(),
    /**
     * Seats only: the industries this company really sells into, when it is not all of them (Harvey sells to law
     * firms). Onboarding offers only these, so no learner plays an impossible path (QA 2026-11-30, B-022).
     */
    /** Seats only: product names a buyer would say ("ChatGPT", "Bedrock"), so gates can tell which company a line names. */
    products: z.array(z.string().min(1)).optional(),
    /**
     * Seats only: phrases that contradict how this company sells (Wonderful never prices per resolution; self-hosted
     * Mistral never quotes a token price). No line on any of its paths may use one, shared deal lines included.
     * A QA finding of the form "the room says X, which is wrong for this company" lands here (docs/qa-method.md).
     */
    never: z.array(z.string().min(1)).optional(),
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
    counters: z.record(z.string()).optional(),
    /**
     * Seats only: the question that exposes a rival, asked from this seat, where the rival's own `ask` would backfire
     * because the seat shares its lane (outside audit 2026-12-06: Cohere's "which could run on a frontier API?" argued
     * against Mistral's own self-hosted pitch). Keyed by rival id; the rival's `ask` covers every other seat.
     */
    asks: z.record(z.string()).optional()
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
  cached ??= checked(competitionSchema, registry);
  return cached;
}

export function layerPlayers(competition: Competition, clusterId: ClusterId): Player[] {
  return competition.layers[clusterId] ?? [];
}

/** Companies a learner can sell for in this layer. */
export function seatsFor(competition: Competition, clusterId: ClusterId): Player[] {
  return layerPlayers(competition, clusterId).filter((player) => player.narrative && player.counters);
}

/** A seat by id in a layer, if it is one. */
export function seatById(competition: Competition, clusterId: ClusterId, seatId?: string): Player | undefined {
  return seatId ? seatsFor(competition, clusterId).find((seat) => seat.id === seatId) : undefined;
}

/** The field-signal vendor name of the learner's company, so its own proof can lead. */
export function seatVendor(clusterId: ClusterId, seatId?: string, competition: Competition = loadCompetition()): string | undefined {
  return seatById(competition, clusterId, seatId)?.vendor;
}

/**
 * The industries a learner can pick for this company: every industry it credibly sells into. curriculum/plays.json
 * marks the rest "none" (Harvey sells to law firms only), and onboarding hides them (product fit, 2026-11-30).
 */
export function seatVerticals(seat: Player | undefined): VerticalId[] {
  const industries = seat ? (plays.seats as Record<string, { industries?: Partial<Record<VerticalId, string>> }>)[seat.id]?.industries : undefined;
  return VERTICAL_IDS.filter((id) => industries?.[id] !== 'none');
}

/** "OpenAI · Anthropic · Google +2": every company in the category is counted, so none looks missing (QA 2026-11-30, B-013). */
export function companiesLine(names: string[], shown = 3): string {
  const rest = names.length - shown;
  return `${names.slice(0, shown).join(' · ')}${rest > 0 ? ` +${rest}` : ''}`;
}

/** A player by id in a layer. */
export function playerById(competition: Competition, clusterId: ClusterId, id?: string): Player | undefined {
  return id ? layerPlayers(competition, clusterId).find((player) => player.id === id) : undefined;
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

/** Up to `count` of a player's newest field signals in its layer, the learner's vertical first. */
export function latestProofs(clusterId: ClusterId, player: Player, verticalId?: VerticalId, count = 3, signals: FieldSignal[] = loadFieldSignals().signals): FieldSignal[] {
  if (!player.vendor) return [];
  return signals
    .filter((signal) => signal.cluster === clusterId && signal.vendor === player.vendor)
    .sort((a, b) => Number(b.vertical === verticalId) - Number(a.vertical === verticalId) || newestFirst(a, b))
    .slice(0, count);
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
