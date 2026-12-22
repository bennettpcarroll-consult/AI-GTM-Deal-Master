import { dealBrief } from './brief';
import type { Curriculum } from './curriculum/load';
import { scenarioFor } from './curriculum/load';
import type { ClusterId, VerticalId } from './curriculum/schema';
import { standingPrice, type PriceMove } from './meeting-result';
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
  /** What the buyer commits in year one, after any discount given (thousands, A$). The deal figure. */
  yearOneK: number;
  /** Year 1 plus two years of the full forecast at the stated growth (thousands, A$). */
  threeYearK: number;
  yearOneSharePct: number;
  /** Percent off Year 1 the seller has given away across the deal. */
  discountPct: number;
  growthPct: number;
  /** The title of the buyer who holds the volume (the forecast line's speaker). */
  volumeHolder: string;
  /** The economic buyer's stated signing limit (thousands), when their line names one. */
  signingLimitK: number | null;
  /** Who signs above it, in the economic buyer's words. */
  coSigner: string;
  /** The 3-year commit passes the signing limit, so the co-signer must sign (Round 14, T6). */
  overLimit: boolean;
  /** Today's volume, in the buyer's words. */
  volume: string;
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
  const discountPct = standingPrice(trajectory.sessions)?.pct ?? 0;
  const yearOneK = Math.round((runRateK * profile.year_one_share_pct * (100 - discountPct)) / 10_000);
  const growth = Math.min(profile.growth_pct, GROWTH_CAP_PCT) / 100;
  const threeYearK = Math.round(yearOneK + runRateK * (1 + growth) + runRateK * (1 + growth) ** 2);
  return {
    runRateK,
    yearOneK,
    threeYearK,
    yearOneSharePct: profile.year_one_share_pct,
    discountPct,
    growthPct: profile.growth_pct,
    volumeHolder: profile.reveals.forecast.speaker,
    signingLimitK: profile.signing_limit_k ?? null,
    coSigner: profile.co_signer,
    overLimit: profile.signing_limit_k !== undefined && threeYearK > profile.signing_limit_k,
    volume: profile.current_volume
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
  outcome: { passed: boolean; soft?: boolean; ended?: string | null; sized: boolean; walkedOutBy: string | null; signerKnown?: boolean; price?: PriceMove },
  words: { approved: string; unsized: string; none: string; soft: string; walked: string; cosign: string; conceded: string; now: string; traded: string }
): string {
  if (outcome.ended) return outcome.ended;
  if (outcome.walkedOutBy) return words.walked.replace('{name}', outcome.walkedOutBy);
  if (!outcome.passed) return outcome.soft ? words.soft : words.none;
  // A price past the desk's band is never approved, whatever else the meeting won.
  if (outcome.price?.answer === 'conceded') {
    return `${words.conceded.replace('{pct}', String(outcome.price.pct))}${outcome.sized ? words.now.replace('{amount}', formatMoneyK(economics.yearOneK)) : ''}`;
  }
  const traded = outcome.price?.answer === 'traded' ? words.traded.replace('{pct}', String(outcome.price.pct)) : '';
  if (!outcome.sized) return `${words.unsized}${traded}`;
  if (traded) return `${words.approved.replace('{amount}', formatMoneyK(economics.yearOneK))}${traded}`;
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

/**
 * The champion's note between meetings (Round 14, T7, 3 of 3): one line from the inside, chosen deterministically from
 * deal state, never a live agent (G08). A slip asks for the next step in writing; a 3-year commit over the signing limit
 * warns that the co-signer wants the 3-year view; a sized deal asks what Year 1 buys. Nothing new, no note.
 */
export type ChampionNoteKind = 'warning' | 'postponed' | 'slipped' | 'cosign' | 'sized';
type NoteState = { warned?: boolean; postponed?: boolean; slippedBy: string | null; sized: boolean; signerKnown: boolean; beforeProcurement: boolean };

/** Which note the champion sends, in order: the last warning, a meeting moved back, a slip, the co-signer's 3-year view, then what Year 1 buys. */
export function championNoteKind(economics: DealEconomics, state: NoteState): ChampionNoteKind | null {
  if (state.warned) return 'warning';
  if (state.postponed) return 'postponed';
  if (state.slippedBy) return 'slipped';
  if (state.signerKnown && economics.overLimit && state.beforeProcurement) return 'cosign';
  if (state.sized) return 'sized';
  return null;
}

const fillNote = (template: string, economics: DealEconomics, state: NoteState) =>
  template
    .replace('{name}', state.slippedBy ?? '')
    .replace('{signer}', economics.coSigner)
    .replace('{amount}', formatMoneyK(economics.threeYearK));

export function championNote(economics: DealEconomics, state: NoteState, words: { warning: string; postponed: string; slipped: string; cosign: string; sized: string }): string | null {
  const kind = championNoteKind(economics, state);
  if (kind === 'sized') return words.sized.replace('{amount}', formatMoneyK(economics.yearOneK));
  return kind ? fillNote(words[kind], economics, state) : null;
}

/**
 * The meeting goal that answers the note (Deal Pulse, 2026-12-15): the hero and the goal are one story, so the goal
 * names the same person or the same ask the note does. Null when there is no note; the card then states the targets.
 */
export function championGoal(
  economics: DealEconomics,
  state: NoteState,
  n: number,
  words: { goal_warning: string; goal_postponed: string; goal_slipped: string; goal_cosign: string; goal_sized: string }
): string | null {
  const kind = championNoteKind(economics, state);
  if (!kind) return null;
  const template = { warning: words.goal_warning, postponed: words.goal_postponed, slipped: words.goal_slipped, cosign: words.goal_cosign, sized: words.goal_sized }[kind].replace('{n}', String(n));
  if (kind === 'sized') return template.replace('{amount}', formatMoneyK(economics.yearOneK));
  return fillNote(template, economics, state);
}

export interface CostSheet {
  rows: { label: string; value: string }[];
  /** The row Finance would send back. */
  wrong: number;
  why: string;
  /** The sheet with the wrong row put right: what Meera carries into the room (2026-12-15, the pick follows you in). */
  fixed: { label: string; value: string }[];
}

/**
 * Catch the row (Round 14, T8, 3 of 3): the SE's cost sheet, three rows from the deal model, one of them wrong the way
 * a rushed sheet is. Over the signing limit, the 3-year row names the wrong signer; otherwise the Year 1 row prices the
 * full forecast instead of the share the buyer committed. Deterministic, one tap, unscored, every path.
 */
export function costSheet(
  economics: DealEconomics,
  ebName: string,
  words: { volume: string; year_one: string; three_year: string; share: string; off: string; signs: string; why_cosign: string; why_commit: string }
): CostSheet {
  const fillWords = (template: string, values: Record<string, string | number>) => template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ''));
  // A discounted figure says so, or the share and the amount would not add up.
  const off = economics.discountPct > 0 ? fillWords(words.off, { pct: economics.discountPct }) : '';
  const committed = `${fillWords(words.share, { pct: economics.yearOneSharePct, amount: formatMoneyK(economics.yearOneK) })}${off}`;
  const signerWrong = economics.overLimit && economics.signingLimitK !== null;
  const yearOne = signerWrong
    ? committed
    : fillWords(words.share, { pct: 100, amount: formatMoneyK(economics.runRateK) });
  const threeYear = fillWords(words.signs, { amount: formatMoneyK(economics.threeYearK), name: signerWrong ? ebName : economics.overLimit ? economics.coSigner : ebName });
  const rows = [
    { label: words.volume, value: economics.volume },
    { label: words.year_one, value: yearOne },
    { label: words.three_year, value: threeYear }
  ];
  const fixed = rows.map((row, index) =>
    index === 1 && !signerWrong
      ? { ...row, value: committed }
      : index === 2 && signerWrong
        ? { ...row, value: fillWords(words.signs, { amount: formatMoneyK(economics.threeYearK), name: economics.coSigner }) }
        : row
  );
  return {
    rows,
    fixed,
    wrong: signerWrong ? 2 : 1,
    why: signerWrong
      ? fillWords(words.why_cosign, { limit: formatMoneyK(economics.signingLimitK!), signer: economics.coSigner, name: ebName })
      : fillWords(words.why_commit, { pct: economics.yearOneSharePct })
  };
}
