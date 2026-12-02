import type { SignalId } from './curriculum/schema';
import type { Turn } from './simulator';

/**
 * The Minutes rail, as exchanges. Pure: it only selects strings the session already holds.
 * It never writes, shortens or paraphrases a line. A visual clamp is the component's job;
 * the words here are the turn's own content.
 */

export interface RecordRead {
  verdict: string;
  thought: string;
  by: string;
  good: boolean;
}

export interface Exchange {
  index: number;
  learner: Turn | null;
  buyers: Turn[];
  verdict: string | null;
  heard: { by: string; thought: string } | null;
  /** Set only for a buyer turn whose reveal is verbatim. The words are that turn's content. */
  proof: { label: string; words: string; turnId: string } | null;
  /** A miss cooled the exchange. Verbatim proof warmed it. Otherwise the row shows no change. */
  posture: 'up' | 'down' | null;
}

export function buildExchanges(
  turns: Turn[],
  reads: Record<string, RecordRead>,
  signalLabel: (id: SignalId) => string
): Exchange[] {
  const groups: { learner: Turn | null; buyers: Turn[] }[] = [];
  for (const turn of turns) {
    if (!turn.content.trim()) continue;
    if (turn.speaker === 'learner') {
      groups.push({ learner: turn, buyers: [] });
      continue;
    }
    // Someone cutting in starts their own row, so the pair before them stays intact.
    if (turn.interrupt) {
      groups.push({ learner: null, buyers: [turn] });
      continue;
    }
    const last = groups.at(-1);
    if (!last) {
      groups.push({ learner: null, buyers: [turn] });
      continue;
    }
    last.buyers.push(turn);
  }
  return groups.map((group, index) => toExchange(group, index + 1, reads, signalLabel));
}

function toExchange(
  group: { learner: Turn | null; buyers: Turn[] },
  index: number,
  reads: Record<string, RecordRead>,
  signalLabel: (id: SignalId) => string
): Exchange {
  const read = group.buyers.map((turn) => reads[turn.id]).find((note) => note);
  const proofTurn = group.buyers.find((turn) => turn.reveal === 'verbatim' && turn.signal);
  const proof = proofTurn?.signal
    ? { label: signalLabel(proofTurn.signal), words: proofTurn.content, turnId: proofTurn.id }
    : null;
  return {
    index,
    learner: group.learner,
    buyers: group.buyers,
    verdict: read?.verdict ?? null,
    heard: read?.thought ? { by: read.by, thought: read.thought } : null,
    proof,
    posture: proof ? 'up' : read && !read.good ? 'down' : null
  };
}

/** Every string a row can show. Callers check each one already lives in the session or the curriculum. */
export function exchangeStrings(exchange: Exchange): string[] {
  const strings = [
    exchange.learner?.content,
    exchange.learner?.speakerRole,
    ...exchange.buyers.flatMap((turn) => [turn.content, turn.speakerRole]),
    exchange.verdict,
    exchange.heard?.by,
    exchange.heard?.thought,
    exchange.proof?.label,
    exchange.proof?.words
  ];
  return strings.filter((value): value is string => Boolean(value && value.trim()));
}
