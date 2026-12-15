import { SIGNAL_IDS, type SignalId } from './curriculum/schema';

/**
 * The Deal hero's one list (the signals this meeting can prove). The chips, the Needs line and the
 * board's dashed highlights all read it, so they cannot drift apart. A signal is red when it slipped
 * (a failed meeting still has not proved it) or is at risk (this meeting's target, still open, while
 * the deal has slipped a stage). The risk slot picks one threat, in this order: slipped signal, the
 * veto holder's stance, a rival still in the deal, then finance scrutiny of the Year 1 figure.
 */
export interface DealHeader {
  /** Board order. Chips, Needs and highlights are this array. */
  targets: SignalId[];
  /** Targets the deal already proved, back under test: their chip reads "Re-test". Open targets carry no prefix. */
  retest: SignalId[];
  highlight: SignalId[];
  needsLabels: string[];
  slipped: SignalId[];
  atRisk: SignalId[];
  /** Slipped signals, then this meeting's at-risk targets. Dots and chips turn red from this. */
  red: SignalId[];
  risk: 'slipped' | 'veto' | 'rival' | 'finance' | 'clear';
  /** The slipped signal the risk slot names, in board order. */
  riskSignal: SignalId | null;
}

export function dealHeader(args: {
  targets: readonly SignalId[];
  labels: Readonly<Partial<Record<SignalId, string>>>;
  proven: ReadonlySet<SignalId>;
  failedTargets: readonly SignalId[];
  dealSlipped: boolean;
  hasVeto: boolean;
  rivalActive: boolean;
  financeScrutiny: boolean;
}): DealHeader {
  const targets = SIGNAL_IDS.filter((signal) => args.targets.includes(signal));
  const slipped = SIGNAL_IDS.filter((signal) => args.failedTargets.includes(signal) && !args.proven.has(signal));
  const slippedSet = new Set(slipped);
  const atRisk = targets.filter((signal) => args.dealSlipped && !args.proven.has(signal) && !slippedSet.has(signal));
  const red = SIGNAL_IDS.filter((signal) => slippedSet.has(signal) || atRisk.includes(signal));
  const risk = slipped.length > 0 ? 'slipped' : args.hasVeto ? 'veto' : args.rivalActive ? 'rival' : args.financeScrutiny ? 'finance' : 'clear';
  return {
    targets,
    retest: targets.filter((signal) => args.proven.has(signal)),
    highlight: targets,
    needsLabels: targets.map((signal) => args.labels[signal] ?? signal),
    slipped,
    atRisk,
    red,
    risk,
    riskSignal: slipped[0] ?? null
  };
}

/** One line under the signal: what this meeting is there to win, from its target phrases. */
export function meetingGoal(n: number, phrases: readonly string[], words: { one: string; two: string; more: string }): string {
  const clean = phrases.map((phrase) => phrase.trim()).filter(Boolean);
  if (clean.length === 0) return '';
  if (clean.length === 1) return words.one.replace('{n}', String(n)).replace('{a}', clean[0] ?? '');
  if (clean.length === 2) return words.two.replace('{n}', String(n)).replace('{a}', clean[0] ?? '').replace('{b}', clean[1] ?? '');
  const list = `${clean.slice(0, -1).join(', ')} and ${clean.at(-1)}`;
  return words.more.replace('{n}', String(n)).replace('{a}', list);
}
