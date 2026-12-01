import type { ReactNode } from 'react';
import { splitSpeaker } from '@/lib/reveal';
import type { Turn } from '@/lib/simulator';

/** The line on stage. A buyer speaks in a pull-quote. Your own line is the same shape, set quieter. */
export function StageLine({
  turn,
  read,
  anchor,
  keep,
  reduced
}: {
  turn: Turn;
  read?: ReactNode;
  anchor?: string;
  keep?: string;
  reduced: boolean;
}) {
  if (!turn.content.trim()) return null;
  const you = turn.speaker === 'learner';
  const who = you ? { name: 'You', role: '' } : splitSpeaker(turn.speakerRole);
  return (
    <figure data-anchor={anchor} data-keep={keep} data-turn-id={turn.id} className={`mt-6 max-w-measure ${reduced ? '' : 'animate-rise'}`}>
      <figcaption className="t-small font-semibold text-ink">
        {who.name}
        {who.role ? <span className="font-normal text-slate"> · {who.role}</span> : null}
      </figcaption>
      <blockquote className={you ? 'mt-2 border-l-2 border-rule pl-3 t-body text-ink' : 'mt-2 t-quote text-ink'}>{turn.content}</blockquote>
      {read}
    </figure>
  );
}

/** Lines that have left the stage. Speaker, then the words, like minutes. No bubbles. */
export function Minutes({ turns, reads = {} }: { turns: Turn[]; reads?: Record<string, { verdict: string; thought: string; by: string }> }) {
  if (turns.length === 0) return null;
  return (
    <section className="mt-8 border-t border-rule pt-5" aria-label="Minutes">
      <h2 className="t-label">Minutes</h2>
      <ol className="mt-3 flex flex-col gap-4">
        {turns.map((turn) => {
          const you = turn.speaker === 'learner';
          const who = you ? { name: 'You', role: '' } : splitSpeaker(turn.speakerRole);
          const heard = reads[turn.id];
          if (!turn.content.trim()) return null;
          return (
            <li key={turn.id} className="t-small">
              <p className="font-semibold text-ink">
                {who.name}
                {who.role ? <span className="font-normal text-slate"> · {who.role}</span> : null}
              </p>
              <p className="mt-1 text-charcoal">{turn.content}</p>
              {heard?.thought ? <p className="mt-1 italic text-slate">{heard.verdict} {heard.by.split(',')[0]} hears “{heard.thought}”</p> : null}
            </li>
          );
        })}
      </ol>
    </section>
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
    <p data-read-for={turnId} data-anchor="read" className={`mt-3 border-l-2 pl-3 t-small italic text-charcoal ${good ? 'border-profit' : 'border-leak'}`}>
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
