import { z } from 'zod';
import acumenData from '../../curriculum/acumen.json';
import type { FlowQuestion } from '@/components/question-flow';
import { ALL_VERTICAL_IDS, CLUSTER_IDS, type ClusterId, type VerticalId } from './curriculum/ids';
import { checked } from './curriculum/checked';

export const ACUMEN_DOMAINS = ['regulatory', 'industry_pnl', 'market_context', 'competitor_dynamics'] as const;
export type AcumenDomain = (typeof ACUMEN_DOMAINS)[number];

export const ACUMEN_DOMAIN_LABELS: Record<AcumenDomain, string> = {
  regulatory: 'Regulatory & Compliance',
  industry_pnl: 'Industry & P&L',
  market_context: 'Market Context',
  competitor_dynamics: 'Competitor Dynamic'
};

const nonEmpty = z.string().min(1);

export const acumenCardSchema = z.object({
  id: z.string().regex(/^[a-z0-9_]+$/, 'Acumen card ids use lowercase letters, digits and underscores'),
  domain: z.enum(ACUMEN_DOMAINS),
  clusters: z.array(z.enum(CLUSTER_IDS)),
  verticals: z.array(z.enum(ALL_VERTICAL_IDS)),
  /** A card about one jurisdiction's law (EU AI Act, HIPAA). Absent means it holds anywhere. Round 13: Australian sellers
   * see Australian and universal cards only (Benney 2026-12-14: Australia for every industry). */
  region: z.enum(['AU', 'EU', 'US']).optional(),
  prompt: nonEmpty,
  options: z.array(nonEmpty).length(3),
  answer: z.number().int().min(0).max(2),
  why: nonEmpty,
  source: z
    .object({
      name: nonEmpty,
      url: z.string().url(),
      date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Expected YYYY-MM-DD')
    })
    .optional()
});

export const acumenPackSchema = z.object({
  version: nonEmpty,
  cards: z.array(acumenCardSchema).min(1)
});

export type AcumenCard = z.infer<typeof acumenCardSchema>;
export type AcumenPack = z.infer<typeof acumenPackSchema>;

let cached: AcumenPack | null = null;

export function loadAcumen(): AcumenPack {
  if (cached) return cached;
  cached = checked(acumenPackSchema, acumenData);
  return cached;
}

function seedHash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Picks senior-grade commercial acumen cards for a daily rep set.
 * Cards matching the learner's active stack layer and industry rank first, followed by universal
 * enterprise acumen, rotating deterministically by `seed` so each day's briefing stays fresh.
 */
export function pickAcumenCards(
  pack: AcumenPack,
  path: { clusterId?: ClusterId; verticalId?: VerticalId } | undefined,
  seed: string,
  count: number,
  focusDomain?: AcumenDomain,
  region: 'AU' | 'EU' | 'US' = 'AU'
): AcumenCard[] {
  if (count <= 0) return [];
  const local = pack.cards.filter((card) => !card.region || card.region === region);
  const pool = focusDomain ? local.filter((card) => card.domain === focusDomain) : local;
  const scored = pool.map((card) => {
    const clusterMatch = path?.clusterId ? card.clusters.includes(path.clusterId) : false;
    const verticalMatch = path?.verticalId ? card.verticals.includes(path.verticalId) : false;
    const universal = card.clusters.length === 0 && card.verticals.length === 0;
    const relevance = (clusterMatch ? 2 : 0) + (verticalMatch ? 2 : 0) + (universal ? 1 : 0);
    return { card, relevance, tie: seedHash(`${seed}:${card.id}`) };
  });
  scored.sort((a, b) => b.relevance - a.relevance || a.tie - b.tie);

  if (focusDomain) return scored.slice(0, count).map((entry) => entry.card);

  // Spread across domains so a single set never repeats the same domain back to back when possible.
  const picked: AcumenCard[] = [];
  const usedDomains = new Set<AcumenDomain>();
  for (const entry of scored) {
    if (picked.length >= count) break;
    if (!usedDomains.has(entry.card.domain)) {
      picked.push(entry.card);
      usedDomains.add(entry.card.domain);
    }
  }
  for (const entry of scored) {
    if (picked.length >= count) break;
    if (!picked.includes(entry.card)) picked.push(entry.card);
  }
  return picked;
}

/** Converts an acumen card into a FlowQuestion with deterministically shuffled options. */
export function acumenToQuestion(card: AcumenCard, seed: string): FlowQuestion {
  const order = card.options
    .map((_, index) => index)
    .sort((a, b) => seedHash(`${seed}:${card.id}:${a}`) - seedHash(`${seed}:${card.id}:${b}`));
  return {
    id: `acumen:${card.id}`,
    kicker: ACUMEN_DOMAIN_LABELS[card.domain],
    prompt: card.prompt,
    options: order.map((index) => card.options[index]!),
    answer: order.indexOf(card.answer),
    why: card.source ? `${card.why} (${card.source.name})` : card.why,
    kind: 'fact'
  };
}
