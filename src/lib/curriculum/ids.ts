/** The curriculum's fixed ids and their types. No zod here, so a screen that only needs an id does not load the schemas. */
export const CLUSTER_IDS = ['compute_infra', 'foundation_models', 'data_context', 'agentic_harness', 'vertical_agents'] as const;
/** The market industries: every layer and company plays each of these, and every gate iterates them. */
export const VERTICAL_IDS = ['banking_fsi', 'insurance', 'law_firms', 'consumer_brands', 'healthcare', 'software_tech'] as const;
/**
 * Case industries: played only where a company has its own case and arc (Mistral ANZ Public Sector, 2026-12-06).
 * They never show as a market industry; a case track opens them. Every gate reaches them through allPaths.
 */
export const CASE_VERTICAL_IDS = ['government', 'defence', 'retail', 'grocery', 'liquor', 'telco'] as const;
export const ALL_VERTICAL_IDS = [...VERTICAL_IDS, ...CASE_VERTICAL_IDS] as const;
export const SIGNAL_IDS = ['metrics', 'economic_buyer', 'decision_criteria', 'decision_process', 'paper_process', 'identify_pain', 'champion', 'competition'] as const;
export const TIERS = [1, 2, 3, 4] as const;
export const ICON_IDS = ['target', 'node-graph', 'users', 'layers'] as const;
/**
 * Presentation symbols, one thin-stroke set. Rendered by src/components/glyph.tsx.
 * Markets, verticals, skill families, skills and path modules all draw from this list.
 */
export const GLYPH_IDS = [
  // Markets, verticals and skill families
  'cpu', 'sparkles', 'database', 'workflow', 'bot', 'landmark', 'shopping-bag', 'phone', 'umbrella', 'scale', 'stethoscope', 'code', 'compass', 'target', 'gauge', 'briefcase',
  // Skills and drill topics
  'chart-line', 'wallet', 'list-checks', 'route', 'pen-line', 'signature', 'flame', 'user-check', 'swords',
  'search', 'message-circle-question', 'ear', 'handshake', 'shield', 'shield-check', 'calendar-check',
  'presentation', 'users', 'message-square-text', 'calculator', 'hourglass',
  'coins', 'milestone', 'trending-up', 'receipt', 'sprout',
  // Path steps that are not drills
  'newspaper', 'lightbulb', 'flag', 'graduation-cap'
] as const;
export type GlyphId = (typeof GLYPH_IDS)[number];
export const FAMILY_IDS = ['fundamentals', 'meddpicc', 'consumption', 'executive'] as const;
export const SCENARIO_REVEAL_IDS = ['forecast', 'ramp'] as const;

export type ClusterId = (typeof CLUSTER_IDS)[number];
export type VerticalId = (typeof ALL_VERTICAL_IDS)[number];
export type MarketVerticalId = (typeof VERTICAL_IDS)[number];
export type SignalId = (typeof SIGNAL_IDS)[number];
export type Tier = (typeof TIERS)[number];
export type IconId = (typeof ICON_IDS)[number];
export type FamilyId = (typeof FAMILY_IDS)[number];
export type ScenarioRevealId = (typeof SCENARIO_REVEAL_IDS)[number];
