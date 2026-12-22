import { z } from 'zod';
import registry from '../../curriculum/field_signals.json';
import type { Curriculum } from './curriculum/load';
import { ALL_VERTICAL_IDS, CLUSTER_IDS, TIERS, VERTICAL_IDS, type ClusterId, type Tier, type VerticalId } from './curriculum/ids';
import { pathDrillSkillIds } from './skills';
import { checked } from './curriculum/checked';

/**
 * Field signals: real, dated, cited customer proof from public announcements.
 * One registry (`curriculum/field_signals.json`) feeds every surface. A screen asks for proof
 * with a layer, a vertical and the skills it practices, and the matcher falls back in three
 * tiers so 30 cards cover 30 trajectories x 12 drills:
 *   1. layer + vertical + skill
 *   2. layer + vertical
 *   3. layer + skill
 * `pathSignals` plans a whole path at once, so no card repeats on it and vendors rotate.
 * Signals are passive context. They never enter the deal room and are never quizzed.
 */

export const SIGNAL_KINDS = ['win', 'expansion', 'shift', 'governance'] as const;
export type SignalKind = (typeof SIGNAL_KINDS)[number];

export const KIND_LABEL: Record<SignalKind, string> = {
  win: 'Customer win',
  expansion: 'Expansion',
  shift: 'Market shift',
  governance: 'Risk and governance'
};

const isoMonth = z.string().regex(/^\d{4}-\d{2}(-\d{2})?$/, 'date is YYYY-MM or YYYY-MM-DD');

export const fieldSignalSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9-]+$/),
    kind: z.enum(SIGNAL_KINDS),
    cluster: z.enum(CLUSTER_IDS),
    /** Omit when the proof is cross-industry. */
    vertical: z.enum(ALL_VERTICAL_IDS).optional(),
    /** Skills whose drills this proof sharpens. Drives the tier 1 and tier 3 matches. */
    skills: z.array(z.string()).default([]),
    customer: z.string().min(1),
    /**
     * The customer is a software company selling into this industry (a legal-tech vendor on a law-firm card), not a
     * buyer in it. Such a card shows the job is real but is not proof that the industry itself buys (fit audit round 3).
     */
    vendor_customer: z.boolean().optional(),
    vendor: z.string().min(1),
    /** The concrete outcome, 12 words at most. */
    headline: z.string().min(1),
    /** When it was announced. Undated case studies use the month they were checked and set `undated`. */
    date: isoMonth,
    undated: z.boolean().optional(),
    source: z.object({ name: z.string().min(1), url: z.string().url().startsWith('https://') }),
    /** When a person last opened the source and confirmed the headline. */
    checked: z.string().regex(/^\d{4}-\d{2}-\d{2}$/)
  })
  .strict();
export type FieldSignal = z.infer<typeof fieldSignalSchema>;

export const fieldSignalRegistrySchema = z
  .object({
    /** A signal whose `checked` date is older than this is due for a re-check. */
    recheck_days: z.number().int().positive(),
    /** A signal announced longer ago than this is retired from the app. */
    max_age_months: z.number().int().positive(),
    signals: z.array(fieldSignalSchema).min(1)
  })
  .strict();
export type FieldSignalRegistry = z.infer<typeof fieldSignalRegistrySchema>;

/** Sort key, newest first. An undated case study ranks after every dated announcement. */
export function newestFirst(a: FieldSignal, b: FieldSignal): number {
  return Number(Boolean(a.undated)) - Number(Boolean(b.undated)) || b.date.localeCompare(a.date);
}

let cached: FieldSignalRegistry | undefined;
export function loadFieldSignals(): FieldSignalRegistry {
  cached ??= checked(fieldSignalRegistrySchema, registry);
  return cached;
}

export interface SignalQuery {
  clusterId: ClusterId;
  verticalId: VerticalId;
  skills?: string[];
}

/** Every match for a query, best tier first, newest first inside a tier. */
export function matchSignals(signals: FieldSignal[], query: SignalQuery): FieldSignal[] {
  const skills = new Set(query.skills ?? []);
  const sharesSkill = (signal: FieldSignal) => signal.skills.some((skill) => skills.has(skill));
  const tier = (signal: FieldSignal): number => {
    if (signal.cluster !== query.clusterId) return 0;
    const sameVertical = signal.vertical === query.verticalId;
    if (sameVertical && sharesSkill(signal)) return 3;
    if (sameVertical) return 2;
    if (sharesSkill(signal)) return 1;
    return 0;
  };
  return signals
    .map((signal) => ({ signal, tier: tier(signal) }))
    .filter(({ tier }) => tier > 0)
    .sort((a, b) => b.tier - a.tier || newestFirst(a.signal, b.signal))
    .map(({ signal }) => signal);
}

/**
 * The proof a path may show. On a company path that is the company's own customer proof only: a rival's win on the
 * seller's own card reads as theirs to quote (QA 2026-11-30, A-010 to A-015, B-008). Rivals' proof stays on their
 * Competition rows, where it is labelled as theirs. With no own proof, the card is hidden rather than filled by a rival.
 */
export function pathPool(signals: FieldSignal[], clusterId: ClusterId, seatVendor?: string, verticalId?: VerticalId): FieldSignal[] {
  return signals.filter(
    (signal) => signal.cluster === clusterId && (!seatVendor || (signal.vendor === seatVendor && (!verticalId || signal.vertical === verticalId)))
  );
}

/**
 * Proof for the market briefing: up to two from this layer and vertical, else the layer's newest. On a company path,
 * only that company's own proof from this vertical, or none.
 */
export function briefingSignals(signals: FieldSignal[], clusterId: ClusterId, verticalId: VerticalId, seatVendor?: string): FieldSignal[] {
  const pool = pathPool(signals, clusterId, seatVendor, verticalId);
  if (seatVendor) return [...pool].sort(newestFirst).slice(0, 2);
  const here = pool.filter((signal) => signal.vertical === verticalId).sort(newestFirst);
  return here.length > 0 ? here.slice(0, 2) : [...pool].sort(newestFirst).slice(0, 1);
}

export interface PathDrill {
  /** Stable key, e.g. "2-d3". */
  key: string;
  skills: string[];
}

/** "<tier>-d<n>", the key a drill's card is filed under in a plan. */
export function signalKey(tier: Tier, drillIndex: number): string {
  return `${tier}-d${drillIndex + 1}`;
}

/** The plan for one learner path: every drill in course order with the skills it practices there. */
export function planForPath(signals: FieldSignal[], curriculum: Curriculum, path: { clusterId: ClusterId; verticalId: VerticalId; seatVendor?: string }): PathSignalPlan {
  const drills = TIERS.flatMap((tier) =>
    curriculum.rubrics[tier].drills.map((_, index) => ({ key: signalKey(tier, index), skills: pathDrillSkillIds(curriculum, path, tier, index) }))
  );
  return pathSignals(signals, { ...path, drills });
}

export interface PathSignalPlan {
  briefing: FieldSignal[];
  drills: Record<string, FieldSignal | undefined>;
}

/**
 * Plans every card on one path at once so none repeats: the briefing first, then each drill in
 * path order takes the best unused card: same vertical first, then the vendor shown least so far,
 * then proof on the drill's skills, then a new customer, then the newest. Cards rotate across the
 * layer's companies instead of looping one vendor's story.
 */
/** Most drill cards one vendor gets on a path before other vendors' cards win priority. */
const VENDOR_CAP = 4;

export function pathSignals(signals: FieldSignal[], query: { clusterId: ClusterId; verticalId: VerticalId; drills: PathDrill[]; seatVendor?: string }): PathSignalPlan {
  const briefing = briefingSignals(signals, query.clusterId, query.verticalId, query.seatVendor);
  const used = new Set(briefing.map((signal) => signal.id));
  const vendorsSeen = new Map<string, number>();
  const customersSeen = new Set<string>();
  const see = (signal: FieldSignal) => {
    used.add(signal.id);
    vendorsSeen.set(signal.vendor, (vendorsSeen.get(signal.vendor) ?? 0) + 1);
    customersSeen.add(signal.customer);
  };
  briefing.forEach(see);

  const layer = pathPool(signals, query.clusterId, query.seatVendor, query.verticalId);
  // One company's own proof has no rivals to rotate with, so the vendor cap only applies on a path without a company.
  const cap = query.seatVendor ? Number.POSITIVE_INFINITY : VENDOR_CAP;
  const drills: Record<string, FieldSignal | undefined> = {};
  for (const drill of query.drills) {
    const skills = new Set(drill.skills);
    // A vendor that already fills a third of the drills loses its same-vertical priority, so one
    // or two vendors cannot crowd out the layer's other partners.
    const sameVertical = (signal: FieldSignal) =>
      Number(signal.vertical === query.verticalId && (vendorsSeen.get(signal.vendor) ?? 0) < cap);
    const sharesSkill = (signal: FieldSignal) => Number(signal.skills.some((skill) => skills.has(skill)));
    // Stay in the learner's vertical, rotate vendors, then prefer proof on this drill's skills.
    const pick = layer
      .filter((signal) => !used.has(signal.id))
      .sort(
        (a, b) =>
          sameVertical(b) - sameVertical(a) ||
          (vendorsSeen.get(a.vendor) ?? 0) - (vendorsSeen.get(b.vendor) ?? 0) ||
          sharesSkill(b) - sharesSkill(a) ||
          Number(customersSeen.has(a.customer)) - Number(customersSeen.has(b.customer)) ||
          newestFirst(a, b)
      )[0];
    drills[drill.key] = pick;
    if (pick) see(pick);
  }
  return { briefing, drills };
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** "Sep 2026". */
export function signalMonth(date: string): string {
  const [year, month] = date.split('-');
  return `${MONTHS[Number(month) - 1] ?? ''} ${year}`;
}

export function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

export function monthsBetween(from: string, to: Date): number {
  const [year, month] = from.split('-').map(Number);
  return (to.getUTCFullYear() - (year ?? 0)) * 12 + (to.getUTCMonth() + 1 - (month ?? 0));
}

export interface StaleReport {
  id: string;
  reason: string;
}

/** Signals to fix before they ship: past their age limit, overdue a re-check, or dated in the future. */
export function staleSignals(registry: FieldSignalRegistry, today: Date): StaleReport[] {
  const reports: StaleReport[] = [];
  for (const signal of registry.signals) {
    const age = monthsBetween(signal.date, today);
    if (age < 0) reports.push({ id: signal.id, reason: `dated ${signal.date}, in the future` });
    if (age > registry.max_age_months) reports.push({ id: signal.id, reason: `announced ${age} months ago, past ${registry.max_age_months}` });
    const sinceCheck = Math.floor((today.getTime() - Date.parse(`${signal.checked}T00:00:00Z`)) / 86_400_000);
    if (sinceCheck > registry.recheck_days) reports.push({ id: signal.id, reason: `source last checked ${sinceCheck} days ago` });
    if (sinceCheck < 0) reports.push({ id: signal.id, reason: `checked date ${signal.checked} is in the future` });
  }
  return reports;
}

export interface SignalFilter {
  clusterId: ClusterId | 'all';
  verticalId: VerticalId | 'all';
  query?: string;
}

/** The searchable list: layer and vertical filters, then a match on customer, vendor, headline or source. Newest first. */
export function filterSignals(signals: FieldSignal[], filter: SignalFilter): FieldSignal[] {
  const needle = (filter.query ?? '').trim().toLowerCase();
  return signals
    .filter((signal) => filter.clusterId === 'all' || signal.cluster === filter.clusterId)
    .filter((signal) => filter.verticalId === 'all' || signal.vertical === filter.verticalId)
    .filter((signal) => !needle || [signal.customer, signal.vendor, signal.headline, signal.source.name].some((field) => field.toLowerCase().includes(needle)))
    .sort(newestFirst);
}
