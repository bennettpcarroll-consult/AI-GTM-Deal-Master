import { dealBrief } from './brief';
import type { Curriculum } from './curriculum/load';
import { scenarioFor } from './curriculum/load';
import type { ClusterId, VerticalId } from './curriculum/schema';
import type { Trajectory } from './store';

/**
 * One deal model from the buyers' own lines (Round 14, T1; docs/flywheel/round-14-synthesis.md section 4).
 *
 * The full-forecast run rate is today's simulated price anchor: the account's authored value where an arc states one
 * ("About A$1.2M a year", at full volume), otherwise a layer base times an industry multiplier. The deal figure is what
 * the buyer said they would sign: their Year 1 share of that forecast (`year_one_share_pct`), the rest on demand.
 * The 3-year commit follows their ramp: Year 1, then the full forecast growing at their stated rate (capped at 50%).
 * Every figure is simulated and says so; on Australian paths it is in Australian dollars.
 */

const LAYER_BASE_K: Record<ClusterId, number> = {
  compute_infra: 850,
  foundation_models: 620,
  data_context: 480,
  agentic_harness: 390,
  vertical_agents: 320
};

const VERTICAL_MULTIPLIER: Partial<Record<VerticalId, number>> = {
  banking_fsi: 1.35,
  insurance: 1.15,
  defence: 1.4,
  government: 1.25,
  telco: 1.2,
  healthcare: 1.1,
  grocery: 1.1,
  retail: 1.0,
  liquor: 0.95,
  law_firms: 0.9,
  consumer_brands: 0.95,
  software_tech: 1.05
};

/** Growth above this is a usage story, not a commit a CFO signs. */
const GROWTH_CAP_PCT = 50;

export type DealEconomics = {
  /** The full forecast at today's volume, a year (thousands, A$). */
  runRateK: number;
  /** What the buyer commits in year one (thousands, A$). The deal figure. */
  yearOneK: number;
  /** Year 1 plus two years of the full forecast at the stated growth (thousands, A$). */
  threeYearK: number;
  yearOneSharePct: number;
  growthPct: number;
  /** The title of the buyer who holds the volume (the forecast line's speaker). */
  volumeHolder: string;
  /** The economic buyer's stated signing limit (thousands), when their line names one. */
  signingLimitK: number | null;
  /** Who signs above it, in the economic buyer's words. */
  coSigner: string;
  /** The 3-year commit passes the signing limit, so the co-signer must sign (Round 14, T6). */
  overLimit: boolean;
};

/** A$336k, A$1.1M, A$2.4M. */
export function formatMoneyK(k: number): string {
  if (k >= 1000) return `A$${(Math.round(k / 100) / 10).toFixed(1).replace(/\.0$/, '')}M`;
  return `A$${Math.round(k)}k`;
}

function authoredRunRateK(amount: string | undefined): number | null {
  const match = amount?.match(/A\$\s*([\d.]+)\s*([Mk])/i);
  if (!match) return null;
  const value = Number(match[1]);
  return match[2]!.toLowerCase() === 'm' ? value * 1000 : value;
}

export function dealEconomics(curriculum: Curriculum, trajectory: Trajectory): DealEconomics {
  const scenario = scenarioFor(curriculum, trajectory.clusterId, trajectory.verticalId, trajectory.seatId ?? undefined);
  const profile = scenario.consumption_profile;
  const authored = authoredRunRateK(dealBrief(curriculum, trajectory).account.value?.amount);
  const runRateK = authored ?? Math.round(((LAYER_BASE_K[trajectory.clusterId] ?? 400) * (VERTICAL_MULTIPLIER[trajectory.verticalId] ?? 1)) / 10) * 10;
  const yearOneK = Math.round((runRateK * profile.year_one_share_pct) / 100);
  const growth = Math.min(profile.growth_pct, GROWTH_CAP_PCT) / 100;
  const threeYearK = Math.round(yearOneK + runRateK * (1 + growth) + runRateK * (1 + growth) ** 2);
  return {
    runRateK,
    yearOneK,
    threeYearK,
    yearOneSharePct: profile.year_one_share_pct,
    growthPct: profile.growth_pct,
    volumeHolder: profile.reveals.forecast.speaker,
    signingLimitK: profile.signing_limit_k ?? null,
    coSigner: profile.co_signer,
    overLimit: profile.signing_limit_k !== undefined && threeYearK > profile.signing_limit_k
  };
}

/** The one money line: "A$336k Year 1 · Simulated" once the volume is proven, else who holds it. */
export function moneyLine(
  economics: DealEconomics,
  sized: boolean,
  words: { sized: string; unsized: string },
  holderName?: string
): string {
  return sized
    ? words.sized.replace('{amount}', formatMoneyK(economics.yearOneK))
    : words.unsized.replace('{holder}', holderName ?? economics.volumeHolder);
}

/** The deal desk's one line on the debrief (Round 14, T3): deterministic, from the meeting's outcome and the model. */
export function deskLine(
  economics: DealEconomics,
  outcome: { passed: boolean; sized: boolean; walkedOutBy: string | null; signerKnown?: boolean },
  words: { approved: string; unsized: string; none: string; walked: string; cosign: string }
): string {
  if (outcome.walkedOutBy) return words.walked.replace('{name}', outcome.walkedOutBy);
  if (!outcome.passed) return words.none;
  if (!outcome.sized) return words.unsized;
  const approved = words.approved.replace('{amount}', formatMoneyK(economics.yearOneK));
  // The signing limit is deal state (Round 14, T6): once the economic buyer has named it, a 3-year commit above it
  // says who must still sign.
  return outcome.signerKnown && economics.overLimit
    ? `${approved}${words.cosign.replace('{signer}', economics.coSigner).replace('{amount}', formatMoneyK(economics.threeYearK))}`
    : approved;
}

/** "the CFO", "the management committee": a title reads with "the", a name-like role ("Executive Director") too. */
export function signerPhrase(coSigner: string): string {
  return /^the /i.test(coSigner) ? coSigner : `the ${coSigner}`;
}
