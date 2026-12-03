export type SkillMasteryTier = 'unstarted' | 'practiced' | 'proven' | 'crowned';

export interface SellerProfile {
  displayName: string;
  roleTitle: string;
  targetTrack?: string;
}

export interface TrophyPlate {
  pillarIndex: 1 | 2 | 3 | 4;
  pillarTitle: string;
  label: string;
  proofSummary: string;
  unlocked: boolean;
}

export interface DealTrophy {
  pathId: string;
  vendorName: string;
  verticalName: string;
  stackLayer: string;
  displacedRival: string;
  vetoHolderLabel: string;
  signalsVerified: number;
  signalsTotal: number;
  plates: [TrophyPlate, TrophyPlate, TrophyPlate, TrophyPlate];
  isClaimed: boolean;
  claimedAt?: string;
}

export interface SkillMasteryRecord {
  skillId: string;
  category: 'Sales fundamentals' | 'MEDDPICC' | 'Consumption selling' | 'Executive selling';
  label: string;
  tier: SkillMasteryTier;
  provenPathIds: string[];
  distinctVerticalCount: number;
}
