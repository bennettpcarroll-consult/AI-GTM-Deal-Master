import type { ReactNode } from 'react';
import { splitSpeaker } from '@/lib/reveal';
import type { Turn } from '@/lib/simulator';

function initials(label: string): string {
  const parts = label.split(/[\s,]+/).filter((word) => word && !/^(of|the|and)$/i.test(word) && /[A-Za-z]/.test(word));
  const letter = (word: string) => word.match(/[A-Za-z]/)?.[0] ?? '';
  if (parts.length === 0) return '';
  if (parts.length === 1) return parts[0]!.replace(/[^A-Za-z]/g, '').slice(0, 2).toUpperCase();
  return `${letter(parts[0]!)}${letter(parts[parts.length - 1]!)}`.toUpperCase();
}

/**
 * The line on stage. The words come first. The byline follows, in sentence case.
 * `prior` is the previous turn's own content, shown in full and faded. It is never rewritten.
 */
export function StageLine({
  turn,
  prior,
  read,
  anchor,
  keep,
  reduced
}: {
  turn: Turn;
  prior?: Turn | null;
  read?: ReactNode;
  anchor?: string;
  keep?: string;
  reduced: boolean;
}) {
  if (!turn.content.trim()) return null;
  const you = turn.speaker === 'learner';
  const who = you ? { name: 'You', role: '' } : splitSpeaker(turn.speakerRole);
  return (
    <figure data-anchor={anchor} data-keep={keep} data-turn-id={turn.id} className={`mt-6 max-w-stage ${reduced ? '' : 'animate-rise'}`}>
      {prior?.content.trim() ? (
        <p data-allow-truncate="" className="mb-2 line-clamp-1 t-body text-slate opacity-40">
          {prior.content}
        </p>
      ) : null}
      <blockquote className={you ? 't-lede' : 't-stage text-ink'}>{you ? turn.content : `“${turn.content}”`}</blockquote>
      {read}
      <figcaption className="mt-2 flex items-center gap-2 t-small font-semibold text-ink">
        <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full t-chip font-bold ${you ? 'bg-deep text-ink' : 'bg-ink text-white'}`} aria-hidden="true">
          {you ? 'You' : initials(who.name)}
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
