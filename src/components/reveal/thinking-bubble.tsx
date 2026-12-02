import type { ReactNode } from 'react';
import { Check } from 'lucide-react';
import type { SignalId } from '@/lib/curriculum/schema';
import { splitSpeaker } from '@/lib/reveal';
import type { Turn } from '@/lib/simulator';
import type { ReadNote } from './use-reveal';

function initials(label: string): string {
  const parts = label.split(/[\s,]+/).filter((word) => word && !/^(of|the|and)$/i.test(word) && /[A-Za-z]/.test(word));
  const letter = (word: string) => word.match(/[A-Za-z]/)?.[0] ?? '';
  if (parts.length === 0) return '';
  if (parts.length === 1) return parts[0]!.replace(/[^A-Za-z]/g, '').slice(0, 2).toUpperCase();
  return `${letter(parts[0]!)}${letter(parts[parts.length - 1]!)}`.toUpperCase();
}

/**
 * Earlier turns of the live deal-room conversation (U1).
 * Keeps prior exchanges legible above the active turn so the meeting reads as one
 * continuous dialogue rather than a vanishing single-card prompt.
 */
export function ConversationHistory({
  turns,
  reads,
  signalShort
}: {
  turns: Turn[];
  reads: Record<string, ReadNote>;
  signalShort: (signal: SignalId) => string;
}) {
  const visible = turns.filter((turn) => turn.content.trim().length > 0);
  if (visible.length === 0) return null;
  return (
    <ol className="flex flex-col gap-4 pb-6" aria-label="Earlier in the meeting">
      {visible.map((turn) => {
        const you = turn.speaker === 'learner';
        if (you) {
          return (
            <li key={turn.id} data-turn-id={turn.id} className="flex justify-end">
              <div className="max-w-bubble rounded-panel bg-deep px-4 py-3">
                <p className="t-chip font-semibold text-slate">You</p>
                <p className="mt-1 t-body text-charcoal">{turn.content}</p>
              </div>
            </li>
          );
        }
        const who = splitSpeaker(turn.speakerRole);
        const note = reads[turn.id];
        const verified = turn.reveal === 'verbatim' && turn.signal;
        return (
          <li key={turn.id} data-turn-id={turn.id} className="flex items-start gap-3">
            <span
              className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-deep t-chip font-bold text-ink ring-1 ring-rule-strong"
              aria-hidden="true"
            >
              {initials(who.name)}
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="t-small font-semibold text-ink">{who.name}</span>
                {who.role && <span className="t-chip text-slate">{who.role}</span>}
                {verified && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-profit-soft px-2 py-0.5 t-chip font-semibold text-profit-ink">
                    <Check className="h-3 w-3" aria-hidden="true" />
                    {signalShort(turn.signal!)}
                  </span>
                )}
              </div>
              <p className="t-body text-charcoal">“{turn.content}”</p>
              {note && (
                <ReadLine turnId={note.turnId} by={note.by} thought={note.thought} verdict={note.verdict} good={note.good} />
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/**
 * The active turn on stage at the foot of the conversation thread.
 * Buyer speech leads with commanding .t-stage typography and a clear sentence-case byline;
 * a just-committed learner move sits in a grounded seller bubble while the buyer responds.
 */
export function StageLine({
  turn,
  hasHistory = false,
  read,
  anchor,
  keep,
  reduced
}: {
  turn: Turn;
  hasHistory?: boolean;
  read?: ReactNode;
  anchor?: string;
  keep?: string;
  reduced: boolean;
}) {
  if (!turn.content.trim()) return null;
  const you = turn.speaker === 'learner';
  if (you) {
    return (
      <div
        data-anchor={anchor}
        data-keep={keep}
        data-turn-id={turn.id}
        className={`flex justify-end ${hasHistory ? 'border-t border-hairline pt-5' : ''} ${reduced ? '' : 'animate-rise'}`}
      >
        <div className="max-w-bubble rounded-panel bg-deep px-4 py-3">
          <p className="t-chip font-semibold text-slate">You</p>
          <p className="mt-1 t-body text-ink">{turn.content}</p>
        </div>
      </div>
    );
  }
  const who = splitSpeaker(turn.speakerRole);
  return (
    <figure
      data-anchor={anchor}
      data-keep={keep}
      data-turn-id={turn.id}
      className={`${hasHistory ? 'border-t border-hairline pt-6' : ''} ${reduced ? '' : 'animate-rise'}`}
    >
      <blockquote className="t-stage max-w-stage text-ink">“{turn.content}”</blockquote>
      {read}
      <figcaption className="mt-3 flex items-center gap-2 t-small font-semibold text-ink">
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-ink t-chip font-bold text-white" aria-hidden="true">
          {initials(who.name)}
        </span>
        <span>
          {who.name}
          {who.role ? <span className="font-normal text-slate">, {who.role}</span> : null}
        </span>
      </figcaption>
    </figure>
  );
}

/** What the buyer heard, under the line they just spoke. One word, then the thought. Not a pill. */
export function ReadLine({
  turnId,
  by,
  thought,
  verdict,
  good
}: {
  turnId: string;
  by: string;
  thought: string;
  verdict: string;
  good: boolean;
}) {
  return (
    <p data-read-for={turnId} data-anchor="read" className={`mt-2 border-l-2 pl-3 t-small italic text-charcoal ${good ? 'border-profit' : 'border-leak'}`}>
      <span className="not-italic font-semibold text-ink">{verdict}</span>
      {thought ? ` ${by.split(',')[0]} hears “${thought}”` : ''}
    </p>
  );
}

/** One live region for the whole reveal, so a beat is announced once, in order. */
export function RevealAnnouncer({ text }: { text: string }) {
  return (
    <div className="sr-only" role="status">
      {text}
    </div>
  );
}
