import { loadCompetition, seatById } from './competition';
import { SELLER_PROFILE_KEY } from './constants';
import type { Curriculum } from './curriculum/load';
import { forecastFor } from './forecast';
import { tierUnlocked, type Trajectory } from './store';
import type { DealTrophy, SellerProfile, TrophyPlate } from '@/types/trophy';


/** The four trophy plates, one per pillar, in order. The front door shows them as the career ladder. */
export const PLATE_LABELS = ['01 Veto Mapped', '02 Rival Displaced', '03 Production Cleared', '04 Closed Won'] as const;

export const DEFAULT_SELLER_PROFILE: SellerProfile = {
  displayName: 'Enterprise Seller',
  roleTitle: 'Account Executive'
};

export function loadSellerProfile(): SellerProfile {
  if (typeof window === 'undefined') return DEFAULT_SELLER_PROFILE;
  try {
    const raw = window.localStorage.getItem(SELLER_PROFILE_KEY);
    if (!raw) return DEFAULT_SELLER_PROFILE;
    const parsed = JSON.parse(raw) as Partial<SellerProfile>;
    return {
      displayName: parsed.displayName?.trim() || DEFAULT_SELLER_PROFILE.displayName,
      roleTitle: parsed.roleTitle?.trim() || DEFAULT_SELLER_PROFILE.roleTitle,
      targetTrack: parsed.targetTrack?.trim() || undefined
    };
  } catch {
    return DEFAULT_SELLER_PROFILE;
  }
}

export function saveSellerProfile(profile: SellerProfile): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SELLER_PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // ignore storage quota errors
  }
}

export function deriveDealTrophy(
  curriculum: Curriculum,
  trajectory: Trajectory
): DealTrophy {
  const cluster = curriculum.clusters[trajectory.clusterId];
  const vertical = curriculum.verticals[trajectory.verticalId];
  const scenarioKey = `${trajectory.clusterId}__${trajectory.verticalId}`;
  const scenario = curriculum.scenarios[scenarioKey];
  // The company's display name (Mistral), never its id (mistral).
  const vendorName = seatById(loadCompetition(), trajectory.clusterId, trajectory.seatId ?? undefined)?.name ?? cluster?.display_name ?? trajectory.clusterId;
  const verticalName = vertical?.display_name ?? trajectory.verticalId;
  const stackLayer = cluster?.display_name ?? trajectory.clusterId;
  const displacedRival = 'Status Quo';
  const vetoHolderLabel = scenario?.deal?.veto_holder?.role ?? 'Executive Sponsor';

  // One name per pillar: the plate reads the rubric's role title, the same one the path shows (outside audit 2026-12-06:
  // Pillar 02 was "Value Challenger" on the path and "Value Architect" on its plate).
  const pillarTitle = (tier: 1 | 2 | 3 | 4) => curriculum.rubrics[tier].role_title;
  const t1 = tierUnlocked(trajectory, 2);
  const t2 = tierUnlocked(trajectory, 3);
  const t3 = tierUnlocked(trajectory, 4);
  const t4 = Boolean(trajectory.finalReview?.passed);

  const plates: [TrophyPlate, TrophyPlate, TrophyPlate, TrophyPlate] = [
    {
      pillarIndex: 1,
      pillarTitle: pillarTitle(1),
      label: PLATE_LABELS[0],
      proofSummary: vetoHolderLabel,
      unlocked: t1
    },
    {
      pillarIndex: 2,
      pillarTitle: pillarTitle(2),
      label: PLATE_LABELS[1],
      proofSummary: `Displaced ${displacedRival}`,
      unlocked: t2
    },
    {
      pillarIndex: 3,
      pillarTitle: pillarTitle(3),
      label: PLATE_LABELS[2],
      proofSummary: 'Exit gates & ramp signed',
      unlocked: t3
    },
    {
      pillarIndex: 4,
      pillarTitle: pillarTitle(4),
      label: PLATE_LABELS[3],
      proofSummary: 'Board case & paper closed',
      unlocked: t4
    }
  ];

  const forecast = forecastFor(curriculum, trajectory);
  const signalsVerified = forecast.verified;
  const signalsTotal = Math.max(forecast.slots, 1);
  const isClaimed = plates.every((p) => p.unlocked);

  return {
    pathId: trajectory.id,
    vendorName,
    verticalName,
    stackLayer,
    displacedRival,
    vetoHolderLabel,
    signalsVerified,
    signalsTotal,
    plates,
    isClaimed
  };
}
