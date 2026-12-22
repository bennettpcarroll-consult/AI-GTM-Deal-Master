import type { PriceAnswer, PriceMove } from './meeting-result';
import type { AccountPod, DelegationOption, PodRole, PreCallPlay } from './account-pod';
import type { SignalId, Tier } from './curriculum/schema';
import type { DealDebt } from './deal-debt';
import type { Beat, Pick } from './deal-room';
import type { ArchetypeAssignment } from './role-archetypes';
import type { Binding } from './simulator';

/**
 * Anti-Quiz Deal Room Adapter (Steps 1–4 + Account Pod engine).
 *
 * Pure deterministic enrichment layer sitting on top of existing paths, scenarios, and
 * authored arcs—zero root content rewrite. Drives:
 * 1. Reversible signal ledger states (`at_risk` / `blocked`); the floor percentage was retired in Round 14
 * 2. Multi-person `#call-backchannel` Account Pod thread (SE, RVP, Deal Desk & Legal)
 * 3. Deterministic 4-chip Proof Pinning sets (including delegated breakout assets),
 *    Stakeholder Cut-Ins, and Hold-the-Line pushbacks
 */

export type SignalLedgerStatus = 'pending' | 'opened' | 'verified' | 'at_risk' | 'blocked';

export interface BackchannelMessage {
  id: string;
  turnIndex: number;
  senderRole?: PodRole;
  senderName: string;
  senderTag?: 'SE' | 'RVP' | 'Legal';
  senderInitials: string;
  senderAssignment?: ArchetypeAssignment;
  timestampLabel: string;
  body: string;
  severity: 'coach' | 'warning' | 'critical';
  tag?: string;
  isUnread: boolean;
}

export interface StakeholderCutIn {
  role: string;
  displayRole: string;
  backchannelAlert: string;
}

export interface PushbackBeat {
  beatId: string;
  buyerChallenge: string;
  holdLineLabel: string;
  /** Inside the band: the discount the desk allows with a 3-year term (Round 14, T9). */
  tradeLabel: string;
  concedeLabel: string;
  /** What the buyer asks for: just past the band. */
  acvConcessionPct: number;
  /** The desk band: what the seller gives alone, and the ceiling with a 3-year term. */
  bandOwnPct: number;
  bandTermPct: number;
}

export type PushbackChoice = PriceAnswer;

/** What an answer to the squeeze takes off Year 1: the full ask, the term trade, or nothing. */
export const priceMoveFor = (answer: PushbackChoice): PriceMove => ({
  answer,
  pct: answer === 'conceded' ? DISCOUNT_BAND.askPct : answer === 'traded' ? DISCOUNT_BAND.termPct : 0
});

/** The deal desk's discount band (Round 14, T9; Grok B-009): 10% alone, 20% with a 3-year term; the buyer asks 22%. */
export const DISCOUNT_BAND = { ownPct: 10, termPct: 20, askPct: 22 } as const;

/**
 * Derives reversible UI ledger statuses for every target signal without mutating
 * `sim.bindings` (preserving `assertEvidenceInvariant` strictly).
 * A verified signal flips visually to `at_risk` if a subsequent trap in the same
 * meeting damages credibility after that signal was earned.
 */
export function deriveSignalLedgerStatuses(
  signals: SignalId[],
  bindings: Record<SignalId, Binding>,
  picks: Pick[],
  debts: DealDebt[]
): Record<SignalId, SignalLedgerStatus> {
  const out = {} as Record<SignalId, SignalLedgerStatus>;
  const detonatedCategories = new Set(debts.filter((d) => !d.resolved && d.detonated).map((d) => d.category));

  // Track the latest index where each signal was earned cleanly vs. the latest trap index.
  const lastTrapIdx = picks.reduce((last, pick, idx) => (pick.kind === 'trap' ? idx : last), -1);

  for (const signal of signals) {
    const binding = bindings[signal];
    if (binding.bars === 4) {
      const earnedIdx = picks.reduce(
        (last, pick, idx) => (pick.signal === signal && pick.kind === 'elite' ? idx : last),
        -1
      );
      if (lastTrapIdx > earnedIdx && earnedIdx >= 0) {
        out[signal] = 'at_risk';
      } else {
        out[signal] = 'verified';
      }
    } else if (binding.bars === 3) {
      out[signal] = 'opened';
    } else if (
      (signal === 'paper_process' && detonatedCategories.has('security_gap')) ||
      (signal === 'economic_buyer' && detonatedCategories.has('single_threaded')) ||
      (signal === 'metrics' && detonatedCategories.has('roi_unproven'))
    ) {
      out[signal] = 'blocked';
    } else {
      out[signal] = 'pending';
    }
  }
  return out;
}

const SIGNAL_WHISPERS: Record<SignalId, string> = {
  metrics: 'Pin a hard baseline number before talking price. Directional ROI dies in Finance.',
  economic_buyer: 'Confirm who owns budget sign-off and what metric moves their board.',
  decision_criteria: 'Anchor evaluation criteria on production accuracy and auditability, not demo polish.',
  decision_process: 'Map the exact sequence from technical sign-off to procurement release.',
  paper_process: 'Surface InfoSec and Legal redlines early so zero-retention terms do not stall close.',
  identify_pain: 'Tie the workflow pain to a measurable P&L cost or compliance risk.',
  champion: 'Test whether your sponsor can sell internally when you are not in the room.',
  competition: 'Expose the rival gap with a neutral question; never trash-talk the incumbent.'
};

/**
 * Builds the live multi-person `#call-backchannel` Account Pod thread for the right rail.
 * Routes commercial floor/discount guidance to the RVP, compliance/paper risk to Deal Desk & Legal,
 * and architecture/proof coaching to the Principal SE. Caps visible history cleanly to the latest 2 messages.
 */
export function deriveBackchannelThread({
  picks,
  beat,
  debts,
  signalStatuses,
  signalLabel,
  skillLabel,
  tier,
  cutIn,
  pushbackOutcome,
  pod,
  selectedPlay,
  delegatedOption,
  ended
}: {
  picks: Pick[];
  beat: Beat | null;
  debts: DealDebt[];
  signalStatuses: Record<SignalId, SignalLedgerStatus>;
  signalLabel: (signal: SignalId) => string;
  skillLabel: (skillId: string) => string;
  tier: Tier;
  cutIn?: StakeholderCutIn | null;
  pushbackOutcome?: PushbackChoice | null;
  pod?: AccountPod;
  selectedPlay?: PreCallPlay | null;
  delegatedOption?: DelegationOption | null;
  /** The meeting is over (closed or walked out): the pod stops coaching the next turn (Round 7, T2). */
  ended?: boolean;
}): BackchannelMessage[] {
  const messages: BackchannelMessage[] = [];

  const senderFor = (role: PodRole) => {
    const member = pod?.members[role];
    if (member) {
      return {
        senderRole: role,
        senderName: member.shortName,
        senderTag: member.roleTag,
        senderInitials: member.roleTag.slice(0, 2).toUpperCase(),
        senderAssignment: member.assignment
      };
    }
    return {
      senderRole: role,
      senderName: role === 'rvp' ? 'Your RVP' : role === 'deal_desk' ? 'Deal Desk' : 'Your SE',
      senderTag: (role === 'rvp' ? 'RVP' : role === 'deal_desk' ? 'Legal' : 'SE') as 'SE' | 'RVP' | 'Legal',
      senderInitials: role === 'rvp' ? 'VP' : role === 'deal_desk' ? 'DD' : 'SE'
    };
  };

  // 1. Detonated cross-pillar Deal Debt surfaces immediately on entry into Pillars 03–04.
  const detonated = debts.filter((d) => !d.resolved && d.detonated);
  if (detonated.length > 0 && picks.length === 0) {
    const first = detonated[0]!;
    const debtRole: PodRole =
      first.category === 'security_gap' ? 'deal_desk' : first.category === 'single_threaded' ? 'rvp' : 'se';
    messages.push({
      id: `bc-debt-${first.id}`,
      turnIndex: 0,
      ...senderFor(debtRole),
      timestampLabel: 'Opening',
      body: `Heads up: ${first.label.toLowerCase()} is still open from an earlier meeting, and it puts Year 1 at risk.`,
      severity: 'critical',
      tag: 'Deal Debt',
      isUnread: false
    });
  } else if (picks.length === 0 && (delegatedOption || selectedPlay)) {
    // Carry Stage 1 Pre-Call Play or Stage 3 Delegated Asset cleanly into Turn 1 backchannel.
    const openingRole: PodRole =
      selectedPlay?.focusTag === 'economic_buyer' && !delegatedOption ? 'rvp' : 'se';
    messages.push({
      id: `bc-opening-${delegatedOption?.id ?? selectedPlay?.id ?? 'start'}`,
      turnIndex: 0,
      ...senderFor(openingRole),
      timestampLabel: 'Opening',
      body: delegatedOption
        ? `Your ${delegatedOption.title} is on the table: ${delegatedOption.proof}.`
        : selectedPlay!.openingBackchannelHint,
      severity: 'coach',
      tag: delegatedOption ? 'Delegated asset' : 'Pre-call play',
      isUnread: false
    });
  }

  // 2. React to the most recent pick in this meeting.
  const lastPick = picks.at(-1);
  if (lastPick && !ended) {
    const atRiskSignal = (Object.entries(signalStatuses) as [SignalId, SignalLedgerStatus][]).find(
      ([, st]) => st === 'at_risk'
    )?.[0];

    if (lastPick.kind === 'trap') {
      const trapRole: PodRole = lastPick.signal === 'paper_process' ? 'deal_desk' : 'rvp';
      messages.push({
        id: `bc-pick-${picks.length}`,
        turnIndex: picks.length,
        ...senderFor(trapRole),
        timestampLabel: beat ? 'Earlier' : 'Just now',
        body: atRiskSignal
          ? `That trap shook buyer trust and put ${signalLabel(atRiskSignal)} at risk. Re-anchor on hard evidence next.`
          : 'Careful, that answer cooled the room. Recover on the next turn.',
        severity: 'critical',
        tag: atRiskSignal ? 'Signal at risk' : 'Room cooled',
        isUnread: !beat
      });
    } else if (lastPick.kind === 'elite' && lastPick.signal) {
      // A weak pick draws no coach line: the dock names its own failure mode, and a stock "too passive" contradicted it
      // on most weak options (UX teardown R1, C2). A strong pick speaks only when it moved a named signal.
      const earned = signalLabel(lastPick.signal);
      const winRole: PodRole = lastPick.signal === 'economic_buyer' ? 'rvp' : 'se';
      messages.push({
        id: `bc-pick-${picks.length}`,
        turnIndex: picks.length,
        ...senderFor(winRole),
        timestampLabel: beat ? 'Earlier' : 'Just now',
        body: `Clean move on ${earned}. Keep pushing for the buyer's own words.`,
        severity: 'coach',
        isUnread: !beat
      });
    }
  }

  // 3. Active beat coaching whisper (Stakeholder Cut-In alert overrides generic whisper when present).
  if (beat) {
    // The coach speaks only with something specific: the beat's own whisper, or the target signal's play.
    // A skill-name template ("Focus on X—make the buyer quantify…") read as generic every beat (UX teardown R1, T2).
    const whisper = beat.whisper ?? (beat.signal ? SIGNAL_WHISPERS[beat.signal] : null);

    if (cutIn) {
      const cutInRole: PodRole =
        cutIn.role === 'CISO' ? 'deal_desk' : cutIn.role === 'CFO' ? 'rvp' : 'se';
      messages.push({
        id: `bc-cutin-${beat.id}`,
        turnIndex: picks.length + 1,
        ...senderFor(cutInRole),
        timestampLabel: 'Just now',
        body: cutIn.backchannelAlert,
        severity: 'warning',
        tag: `${cutIn.displayRole} joined`,
        isUnread: true
      });
    } else if (whisper) {
      const beatRole: PodRole =
        beat.signal === 'paper_process' && tier >= 3
          ? 'deal_desk'
          : beat.signal === 'economic_buyer' && tier >= 2
            ? 'rvp'
            : 'se';
      messages.push({
        id: `bc-beat-${beat.id}`,
        turnIndex: picks.length + 1,
        ...senderFor(beatRole),
        timestampLabel: 'Just now',
        body: whisper,
        severity: beat.kind === 'interrupt' ? 'warning' : 'coach',
        ...(beat.kind === 'interrupt' ? { tag: 'Curveball' } : {}),
        isUnread: true
      });
    }
  }

  // 4. The RVP on how you answered the price squeeze.
  if (pushbackOutcome === 'held') {
    messages.push({
      id: `bc-hold-ok-${picks.length}`,
      turnIndex: picks.length + 3,
      ...senderFor('rvp'),
      timestampLabel: 'Just now',
      body: 'Text-book conviction. Holding price kept Year 1 intact.',
      severity: 'coach',
      tag: '!! Brilliant',
      isUnread: true
    });
  } else if (pushbackOutcome === 'traded') {
    messages.push({
      id: `bc-hold-trade-${picks.length}`,
      turnIndex: picks.length + 3,
      ...senderFor('rvp'),
      timestampLabel: 'Just now',
      body: `Good trade. ${DISCOUNT_BAND.termPct}% for three years is inside the band; the desk signs it.`,
      severity: 'coach',
      tag: 'Inside the band',
      isUnread: true
    });
  } else if (pushbackOutcome === 'conceded') {
    messages.push({
      id: `bc-hold-drop-${picks.length}`,
      turnIndex: picks.length + 3,
      ...senderFor('rvp'),
      timestampLabel: 'Just now',
      body: `You gave ${DISCOUNT_BAND.askPct}% under pressure, past the ${DISCOUNT_BAND.termPct}% band. The deal desk will block it.`,
      severity: 'critical',
      tag: `-${DISCOUNT_BAND.askPct}% Year 1`,
      isUnread: true
    });
  }

  // Keep at most the last 2 messages (1 prior dimmed + 1 active) so the rail never overflows.
  return messages.slice(-2);
}

/**
 * Deterministic stakeholder cut-in metadata for Pillar 2–4 high-stakes beats.
 * Always maps to role titles (never real named executives — G10). Only someone who speaks in this meeting cuts in: a
 * "joined" badge for a person who never says a word promised a voice the room did not have (2026-12-22).
 */
export function cutInForBeat(beat: Beat | null, tier: Tier, speakers: readonly string[]): StakeholderCutIn | null {
  const cutIn = cutInRole(beat, tier);
  return cutIn && speakers.some((role) => role.includes(cutIn.role) || role.includes(cutIn.displayRole)) ? cutIn : null;
}

function cutInRole(beat: Beat | null, tier: Tier): StakeholderCutIn | null {
  if (!beat || tier < 2 || !beat.signal) return null;
  if (beat.signal === 'paper_process') {
    return {
      role: 'CISO',
      displayRole: 'InfoSec Lead',
      backchannelAlert: 'InfoSec just joined silently—lock down zero-retention and audit logging before committing timelines.'
    };
  }
  if (beat.signal === 'metrics' || beat.signal === 'decision_process') {
    return {
      role: 'CFO',
      displayRole: 'VP Finance',
      backchannelAlert: 'Finance joined the line—tie every number to hard P&L capacity or expect a floor haircut.'
    };
  }
  if (beat.signal === 'competition') {
    return {
      role: 'VP Engineering',
      displayRole: 'Principal Architect',
      backchannelAlert: 'Architecture joined—stay factual on integration depth and upkeep cost.'
    };
  }
  return null;
}

/**
 * Deterministic 1-beat "Hold the Line" commercial squeeze triggered on pivotal Pillar 2–4 beats
 * after the learner lands an elite move.
 */
export function pushbackForBeat(
  beat: Beat | null,
  tier: Tier,
  words: { challenge: string; hold: string; trade: string; concede: string }
): PushbackBeat | null {
  if (!beat || tier < 2) return null;
  if (beat.signal !== 'metrics' && beat.signal !== 'paper_process' && beat.signal !== 'competition') return null;
  const fill = (template: string) =>
    template.replace('{ask}', String(DISCOUNT_BAND.askPct)).replace('{band}', String(DISCOUNT_BAND.termPct)).replace('{own}', String(DISCOUNT_BAND.ownPct));
  return {
    beatId: beat.id,
    // The ask comes from the band, just past it (Round 14, T9): no Friday promise, no flat 15%.
    buyerChallenge: fill(words.challenge),
    holdLineLabel: fill(words.hold),
    tradeLabel: fill(words.trade),
    concedeLabel: fill(words.concede),
    acvConcessionPct: DISCOUNT_BAND.askPct / 100,
    bandOwnPct: DISCOUNT_BAND.ownPct,
    bandTermPct: DISCOUNT_BAND.termPct
  };
}
