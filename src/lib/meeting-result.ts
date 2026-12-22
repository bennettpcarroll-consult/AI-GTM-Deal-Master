import type { SignalId } from './curriculum/schema';
import type { Binding } from './simulator';
import type { SessionRecord } from './store';

/**
 * What one meeting did to the deal (rigor audit 2026-12-21, wave 1). A meeting is graded once, saved as one session, and
 * the room's last beat, the debrief, the Deal card and the follow-up all read that session, so no two screens can say
 * different things about the same meeting. These are the readings they share.
 */
type Tested = { tested?: SignalId[]; bindings: Partial<Record<SignalId, Binding>> };

/**
 * The signals a meeting put in play. Only these can reopen when it fails: a session saves all eight bindings, so the
 * ones nobody raised must never count as challenged. Sessions saved before `tested` count what the buyer spoke to.
 */
export function testedSignals(session: Tested): Set<SignalId> {
  if (session.tested) return new Set(session.tested);
  return new Set(Object.values(session.bindings).flatMap((binding) => (binding && binding.bars > 1 ? [binding.signal] : [])));
}

/** What the seller did when the buyer squeezed the price. */
export type PriceAnswer = 'held' | 'traded' | 'conceded';

export interface PriceMove {
  answer: PriceAnswer;
  /** Percent off Year 1. Zero when the price held. */
  pct: number;
}

export type PricedSession = Pick<SessionRecord, 'tier' | 'mode' | 'drillId' | 'price'>;
const meetingOf = (session: Pick<SessionRecord, 'tier' | 'mode' | 'drillId'>) => `${session.tier}:${session.mode}:${session.drillId ?? ''}`;

/**
 * The discount this deal carries: the deepest one given in the latest run of each meeting. A price given away stays
 * given; only holding the line in that same meeting takes it back.
 */
export function standingPrice(sessions: PricedSession[], except?: Pick<SessionRecord, 'tier' | 'mode' | 'drillId'>): PriceMove | null {
  const latest = new Map<string, PriceMove | undefined>();
  for (const session of sessions) latest.set(meetingOf(session), session.price);
  if (except) latest.delete(meetingOf(except));
  let deepest: PriceMove | null = null;
  for (const price of latest.values()) {
    if (price && price.pct > (deepest?.pct ?? 0)) deepest = price;
  }
  return deepest;
}
