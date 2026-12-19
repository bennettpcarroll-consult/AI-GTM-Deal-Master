export const STORAGE_KEY = 'deal-master:v1';
export const CHANGE_EVENT = 'deal-master:change';
/** Meetings in one deal, numbered 1 to 12 across pillars (src/lib/path.ts). Here so light pages need not load the path. */
export const DEAL_MEETINGS = 12;
export const CREDIT_THRESHOLD = 85;
export const DRILL_IDS = ['d1', 'd2', 'd3'] as const;
export const STAGES = ['LAGGING', 'EXPERIMENTING', 'PILOT PURGATORY', 'IN PRODUCTION', 'PROFIT'] as const;

export type Stage = (typeof STAGES)[number];

/** The seller's display name and role on the trophy. Cleared with everything else by "Clear all data". */
export const SELLER_PROFILE_KEY = 'dealmaster.sellerProfile';
