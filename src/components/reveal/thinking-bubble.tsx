'use client';

import { Fragment, useEffect, useState, type ReactNode } from 'react';
import { Check, ChevronRight, History, X } from 'lucide-react';
import type { SignalId } from '@/lib/curriculum/schema';
import { splitSpeaker } from '@/lib/reveal';
import { assignmentForRole, type ArchetypeAssignment } from '@/lib/role-archetypes';
import type { Turn } from '@/lib/simulator';
import { BuyerQuote } from '@/components/ui';
import { RolePortrait } from './role-portrait';
import type { ReadNote } from './use-reveal';

function shortExcerpt(text: string, maxWords = 7): string {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length <= maxWords) return words.join(' ');
  return `${words.slice(0, maxWords).join(' ')}…`;
}

/**
 * Full chronological transcript rendered inside the slide-over Transcript Drawer (U9).
 * Keeps every earlier turn accessible on demand without clogging the live one-beat stage.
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
    <ol className="flex flex-col gap-4" aria-label="Earlier in the meeting">
      {visible.map((turn) => {
        const you = turn.speaker === 'learner';
        if (you) {
          return (
            <li key={turn.id} data-turn-id={turn.id} className="flex justify-end">
              <div className="max-w-bubble rounded-panel bg-deep px-4 py-3">
                <p className="text-small font-medium text-slate">You</p>
                <p className="mt-1 t-small text-charcoal">{turn.content}</p>
              </div>
            </li>
          );
        }
        const who = splitSpeaker(turn.speakerRole);
        const note = reads[turn.id];
        const verified = turn.reveal === 'verbatim' && turn.signal;
        return (
          <li key={turn.id} data-turn-id={turn.id} className="flex items-start gap-3">
            <RolePortrait assignment={assignmentForRole(turn.speakerRole)} size="sm" />
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="t-small font-medium text-ink">{who.name}</span>
                {who.role && <span className="text-small font-medium text-slate">{who.role}</span>}
                {verified && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-profit-soft px-2 py-0.5 text-small font-medium text-profit-ink">
                    <Check className="h-3 w-3" aria-hidden="true" />
                    {signalShort(turn.signal!)}
                  </span>
                )}
              </div>
              <p className="t-small text-charcoal">“{turn.content}”</p>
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
 * 1-line Prior Context Whisper + slide-over Transcript Drawer (U9).
 * Replaces inline stacked prior turns so the live stage holds strict one-beat focus.
 */
export function PriorWhisper({
  turns,
  reads,
  signalShort
}: {
  turns: Turn[];
  reads: Record<string, ReadNote>;
  signalShort: (signal: SignalId) => string;
}) {
  const [open, setOpen] = useState(false);
  const visible = turns.filter((turn) => turn.content.trim().length > 0);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  if (visible.length === 0) return null;

  const last = [...visible].reverse().find((turn) => turn.speaker === 'buyer') ?? visible.at(-1)!;
  const lastWho = last.speaker === 'learner' ? 'You' : splitSpeaker(last.speakerRole).name;
  const snippet = shortExcerpt(last.content, 7);

  return (
    <>
      <button
        type="button"
        data-no-skip
        data-prior-whisper
        onClick={() => setOpen(true)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-3 rounded-panel border border-hairline bg-paper px-4 py-2 text-left transition hover:border-rule-strong"
      >
        <span className="flex min-w-0 flex-1 items-center gap-2">
          <History className="h-4 w-4 shrink-0 text-slate" aria-hidden="true" />
          <span className="text-small font-medium shrink-0 font-medium text-ink tabular-nums">
            {visible.length} earlier {visible.length === 1 ? 'turn' : 'turns'}
          </span>
          <span className="text-small font-medium hidden text-slate sm:inline" aria-hidden="true">·</span>
          <span data-allow-truncate className="hidden min-w-0 flex-1 truncate text-small font-medium font-normal text-slate sm:inline">
            Last: {lastWho} — “{snippet}”
          </span>
        </span>
        <ChevronRight className="h-4 w-4 shrink-0 text-slate" aria-hidden="true" />
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-ink/30"
          role="dialog"
          aria-modal="true"
          aria-label="Meeting transcript"
          data-no-skip
          onClick={() => setOpen(false)}
        >
          <div
            className="flex h-full w-full max-w-column flex-col bg-paper shadow-float"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex h-14 shrink-0 items-center justify-between border-b border-hairline px-5">
              <p className="text-body font-medium text-ink">
                Earlier in the meeting ({visible.length})
              </p>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close transcript"
                className="grid h-11 w-11 place-items-center rounded-full text-slate hover:bg-deep"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">
              <ConversationHistory turns={visible} reads={reads} signalShort={signalShort} />
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/**
 * The active turn on stage.
 * Buyer speech leads with commanding .t-stage typography and a clear sentence-case byline;
 * a just-committed learner move sits in a grounded seller strip while the buyer responds.
 */
export function StageLine({
  turn,
  read,
  anchor,
  keep,
  reduced,
  cast,
  onTable = false,
  proof = null,
  sentences = null,
  onSentence
}: {
  turn: Turn;
  /** The words that proved a signal, [start, end) in turn.content: underlined in the quote (src/lib/proof-span.ts). */
  proof?: [number, number] | null;
  /** Catch the line: the sentences of this line, each one a choice. */
  sentences?: readonly string[] | null;
  onSentence?: (index: number, source?: HTMLElement) => void;
  /** On the tabletop your line sits centred, where the buyer's line will land (R2, T10). */
  onTable?: boolean;
  /** The speaker as the table casts them (castLookup), so the phone caption shows the same face and first name. */
  cast?: (ArchetypeAssignment & { firstName: string }) | null;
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
        className={`flex ${onTable ? 'justify-center' : 'justify-end'} ${reduced ? '' : 'animate-rise'}`}
      >
        {onTable ? (
          <div data-your-line="" className="max-w-stage border-l-2 border-ink pl-4 text-left">
            <p className="t-small font-medium text-slate">You</p>
            <p className="mt-1 text-body font-medium text-ink">{turn.content}</p>
          </div>
        ) : (
          <div className="max-w-bubble rounded-panel bg-deep px-4 py-3">
            <p className="text-small font-medium text-slate">You</p>
            <p className="mt-1 t-body text-ink">{turn.content}</p>
          </div>
        )}
      </div>
    );
  }
  const who = splitSpeaker(turn.speakerRole);
  return (
    <figure
      data-anchor={anchor}
      data-keep={keep}
      data-turn-id={turn.id}
      className={reduced ? '' : 'animate-rise'}
    >
      <blockquote className="t-stage max-w-stage font-serif font-normal text-ink">
        “
        {sentences ? (
          sentences.map((sentence, index) => (
            <Fragment key={sentence}>
              {index > 0 && ' '}
              {/* A span, not a button element: a button is a box, and a boxed sentence cannot wrap with the rest of the line. */}
              <span
                role="button"
                tabIndex={0}
                data-catch-sentence=""
                aria-keyshortcuts={String(index + 1)}
                onKeyDown={(event) => {
                  if (event.key !== 'Enter' && event.key !== ' ') return;
                  event.preventDefault();
                  event.stopPropagation();
                  onSentence?.(index, event.currentTarget);
                }}
                onClick={(event) => {
                  event.stopPropagation();
                  onSentence?.(index, event.currentTarget);
                }}
                className="catch-sentence"
              >
                <span className="keycap mr-1.5 font-sans" aria-hidden="true">
                  {index + 1}
                </span>
                {sentence}
              </span>
            </Fragment>
          ))
        ) : proof ? (
          <>
            {turn.content.slice(0, proof[0])}
            {/* Proof in their own words (room redesign spec 4.5): the phrase that verified the signal, in the profit ink. */}
            <mark data-proof-span="" className="bg-transparent text-ink underline decoration-profit-ink decoration-2 underline-offset-4">
              {turn.content.slice(proof[0], proof[1])}
            </mark>
            {turn.content.slice(proof[1])}
          </>
        ) : (
          turn.content
        )}
        ”
      </blockquote>
      {read}
      <figcaption className="mt-2 flex items-center gap-2 t-small font-medium text-ink sm:hidden">
        <RolePortrait assignment={cast ?? assignmentForRole(turn.speakerRole)} size="sm" ringClass="ring-1 ring-ink" />
        <span>
          {cast ? cast.firstName : who.name}
          {cast ? (
            <span className="font-normal text-slate">, {who.role || who.name}</span>
          ) : who.role ? (
            <span className="font-normal text-slate">, {who.role}</span>
          ) : null}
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
      <span className="not-italic font-medium text-ink">{verdict}</span>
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

/**
 * The key win on the debrief (Benney, Round 11: "the high level so what, this is the key win that you had"): the buyer
 * line that verified a signal you came for, in the room's voice, and who said it.
 */
export function WonLine({
  turn,
  name,
  role,
  cast
}: {
  turn: Turn;
  name: string;
  role: string;
  cast: (ArchetypeAssignment & { firstName: string }) | null;
}) {
  return (
    <figure data-won-line="" className="flex flex-col gap-2">
      <BuyerQuote embedded>{turn.content}</BuyerQuote>
      <figcaption className="flex items-center gap-2 t-small font-medium text-slate">
        <RolePortrait assignment={cast ?? assignmentForRole(turn.speakerRole)} size="md" />
        <span>
          <span className="text-ink">{name}</span>, {role}
        </span>
      </figcaption>
    </figure>
  );
}
