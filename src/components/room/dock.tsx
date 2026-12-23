'use client';

import { useState, type ReactNode } from 'react';
import { ArrowRight, Check, MessageSquareWarning, X, Zap } from 'lucide-react';
import { loadCurriculum } from '@/lib/curriculum/load';
import { type SignalId } from '@/lib/curriculum/schema';
import { type Outcome } from '@/lib/deal-room';
import { verdictWord } from '@/lib/reveal';
import { MOTION } from '@/lib/tokens';
import { HoldTheLineInline } from '../reveal/hold-the-line';
import { type PushbackChoice, type PushbackBeat } from '@/lib/anti-quiz';
import type { Turn } from '@/lib/simulator';

/**
 * Spatial Spec — Flex-Aware Row 4 Reaction Dock (P0-2, D-02, D-04, Lens 5).
 * Strict Non-Duplication: the buyer's spoken quote and inner-thought reaction live ONLY on the
 * tabletop above. Row 4 renders a clean 2-column horizontal split:
 *   Left:  `You:` turn receipt (max 2 lines) + Signal/Ledger impact badge (+ Hold-the-Line consequence if resolved)
 *   Right: Solid Editorial Ink `Continue → [Enter]` pill CTA (zero rainbow gradient, zero external footer)
 */
export function ReactionCard({
  reaction,
  status,
  settled,
  lessonReady,
  speakerName,
  completion,
  done,
  walkedOut,
  finishLabel = 'See your debrief',
  reduced,
  pushbackChoice,
  onResolvePushback,
  onContinue,
  onFinish
}: {
  reaction: {
    learnerTurn: Turn | null;
    replyTurns: Turn[];
    outcome: Outcome;
    upgraded: { signal: SignalId; level: 'opened' | 'verified' } | null;
    pushback?: PushbackBeat | null;
  };
  /** Who has the floor while the exchange plays (2026-12-20): the one line the dock says until Continue. */
  status: string | null;
  /** False while the reveal plays: the learner's line shows, the verdict lands on the `state` beat. */
  settled: boolean;
  /** A miss lands in the room first (the cool reply, the posture), then its lesson and Continue (Round 11, T5). */
  lessonReady: boolean;
  speakerName?: string | null;
  /** Set on the last beat: how the meeting ended, shown before the CTA. */
  completion: { verified: number; total: number; forecast: { before: string; after: string; fell?: boolean } | null } | null;
  done: boolean;
  walkedOut: boolean;
  /** What the last button opens: the debrief, or the plan the champion asks for first. */
  finishLabel?: string;
  reduced: boolean;
  pushbackChoice: PushbackChoice | null;
  onResolvePushback: (decision: PushbackChoice) => void;
  onContinue: () => void;
  onFinish: () => void;
}) {
  const { outcome, pushback } = reaction;
  const good = outcome.kind === 'elite';
  const waitingPushback = Boolean(pushback && pushbackChoice === null);
  const rise = reduced ? '' : 'animate-rise';

  if (waitingPushback && pushback && settled) {
    return (
      <div data-reaction-card className={`flex flex-col justify-center ${rise}`}>
        <HoldTheLineInline
          pushback={pushback}
          speakerName={speakerName}
          choice={pushbackChoice}
          onResolve={onResolvePushback}
        />
      </div>
    );
  }

  return (
    <div data-reaction-card className={`flex flex-col gap-2 ${rise}`} aria-label="Buyer reaction">
      {pushback && pushbackChoice !== null && (
        <HoldTheLineInline
          pushback={pushback}
          speakerName={speakerName}
          choice={pushbackChoice}
          onResolve={onResolvePushback}
        />
      )}

      <div className="room-reaction-bar flex flex-wrap items-center justify-between gap-3">
        {/* The lesson sits under the buyer's line it explains (2026-12-20, playthrough audit); the dock keeps who has the
            floor and the one action. */}
        <div className="flex min-w-0 flex-col justify-center gap-1.5">
          <YouStatus status={status} />
        </div>

        <div className={`flex items-center gap-4 ${settled && completion ? 'w-full justify-between sm:justify-end' : 'ml-auto shrink-0 justify-end'}`}>
          {settled && completion && (
            <div
              data-drill-complete=""
              className={`flex min-w-0 flex-col sm:items-end sm:border-l sm:border-tableHairline sm:pl-4 sm:text-right ${rise}`}
              style={reduced ? undefined : { animationDelay: `${MOTION.beat.stagger * 2}ms` }}
            >
              <p className="t-small font-medium text-ink">{walkedOut ? loadCurriculum().room.meeting_end.walked_out : loadCurriculum().room.meeting_end.closed}</p>
              <p className="text-small font-medium tabular-nums text-charcoal">
                {/* One number per meeting (Round 9, A-009): the debrief owns the score, so the closed frame counts signals only. */}
                {completion.verified}/{completion.total} signals
              </p>
              {/* Forecast only when the meeting moved it (Round 7, B-009): an unchanged stage is not news on the last beat. */}
              {completion.forecast && completion.forecast.before !== completion.forecast.after && (
                <p className="text-small font-medium text-charcoal">
                  {completion.forecast.before === completion.forecast.after ? (
                    <>Forecast: {completion.forecast.after}</>
                  ) : (
                    <>
                      {completion.forecast.before} <ArrowRight className="inline h-3 w-3" aria-hidden="true" />{' '}
                      <span className={`font-medium ${completion.forecast.fell ? 'text-leak-ink' : 'text-profit-ink'}`}>{completion.forecast.after}</span>
                    </>
                  )}
                </p>
              )}
            </div>
          )}
          {!settled || (!good && !done && !lessonReady) ? (
            // The consequence is still landing (AG-UX-17): no primary button yet, only a quiet skip. Enter and Space skip too.
            <button type="button" data-skip="" onClick={onContinue} className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-small font-medium text-slate transition hover:text-ink">
              Skip
              <span className="hidden rounded-xs border border-rule-strong px-1 t-small font-medium text-slate lg:inline">Enter</span>
            </button>
          ) : done ? (
            <button type="button" data-finish="" onClick={onFinish} className="btn-ink-cta">
              <span>{walkedOut ? 'See what went wrong' : finishLabel}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
              <span className="hidden rounded-xs bg-paper/15 px-1.5 py-0.5 text-small font-medium text-paper sm:inline">Enter</span>
            </button>
          ) : good && !pushback ? null : (
            <button type="button" onClick={onContinue} className="btn-ink-cta">
              <span>Continue</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
              <span className="hidden rounded-xs bg-paper/15 px-1.5 py-0.5 text-small font-medium text-paper sm:inline">Enter</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/** Who has the floor, in the dock (2026-12-20): replaces the floating table pill, so the room never says it twice. */
export function YouStatus({ status }: { status: string | null }) {
  if (!status) return <span aria-hidden="true" />;
  const speaking = status === 'You · Speaking';
  return (
    <p data-you-status="" aria-live="polite" className="inline-flex items-center gap-2 t-small font-medium text-slate">
      <span className={`h-2 w-2 shrink-0 rounded-full ${speaking ? 'live-dot bg-profit' : 'bg-slate/60'}`} aria-hidden="true" />
      {status}
    </p>
  );
}

/**
 * A miss's lesson, under the buyer's line it explains (2026-12-20, playthrough audit: the sting landed on the table and
 * its reason sat at the floor's far edge). One feedback stack: the failure, its rule, and the elite move one tap away (E).
 */
export function MissLesson({ outcome, said }: { outcome: Outcome; said?: string | null }) {
  const [showElite, setShowElite] = useState(false);
  const headline = outcome.lost ?? outcome.failure?.label ?? verdictWord(outcome.verdict);
  const why = outcome.failure?.lesson ?? outcome.why;
  return (
    <div data-feedback-stack="" className="animate-rise mt-3 flex flex-col gap-1.5 border-t border-tableHairline pt-2 text-left">
      {/* One row on a desktop, so a long lesson never pushes the card over the people behind it. */}
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 lg:flex-nowrap">
        <span data-verdict="" className="inline-flex shrink-0 items-center gap-1 rounded-full bg-deep px-3 py-1 text-small font-medium text-ink">
          <MessageSquareWarning className="h-3.5 w-3.5" aria-hidden="true" />
          {headline}
        </span>
        {why && <p className="order-last w-full t-small font-medium text-ink lg:order-none lg:w-auto lg:flex-1">{why}</p>}
        <button
          type="button"
          data-elite-toggle=""
          onClick={(event) => {
            event.stopPropagation();
            setShowElite((open) => !open);
          }}
          aria-expanded={showElite}
          aria-keyshortcuts="E"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-2 py-1 text-small font-medium text-charcoal transition hover:text-ink"
        >
          {showElite ? 'Hide elite move' : 'Elite move'}
          <span className="hidden rounded-xs border border-rule-strong px-1 t-small font-medium text-charcoal lg:inline">E</span>
        </button>
      </div>
      {/* The Elite diff (room redesign spec 4.6): what you said, muted, over the move that wins, so the gap reads in one
          look. Your line is only repeated here when it is not already held above the reply (say it once). */}
      {showElite && (
        <dl data-elite-diff="" className="flex flex-col gap-1 rounded-tile border border-tableHairline bg-paper px-3 py-1.5 text-small">
          {said && (
            <div className="flex gap-2">
              <dt className="w-16 shrink-0 font-medium text-slate">You said</dt>
              <dd className="line-clamp-2 text-slate">“{said}”</dd>
            </div>
          )}
          <div className="flex gap-2">
            <dt className="w-16 shrink-0 font-medium text-profit-ink">Elite</dt>
            <dd className="font-medium text-ink">“{outcome.elite}”</dd>
          </div>
        </dl>
      )}
    </div>
  );
}

/** The tray's label (UX-02): what the decision is and the keys that make it, at ink, beside each other on every width with a keyboard. */
export function TrayLabel({ label, detail, count, catching = false, aside }: { label: string; detail?: string; count: number; catching?: boolean; aside?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-2 px-1">
      <p className="flex items-center gap-2 t-small font-medium text-ink">
        {catching && <Zap className="h-3.5 w-3.5" aria-hidden="true" />}
        {label}
        {detail && <span className="font-normal text-slate">· {detail}</span>}
      </p>
      {aside && <div data-carried-phone="" className="lg:hidden">{aside}</div>}
      <span className="hidden items-center gap-1 text-small font-medium text-slate lg:inline-flex" aria-hidden="true">
        Press
        {Array.from({ length: count }, (_, index) => (
          <span key={index} className="rounded-xs border border-rule-strong px-1.5 t-small font-medium text-charcoal">
            {index + 1}
          </span>
        ))}
      </span>
    </div>
  );
}

/** The verdict on "Catch the line", inline above the moves it leads to. No extra tap. */
export function CatchVerdict({ good, risk, why }: { good: boolean; risk: string; why?: string }) {
  return (
    <p className={`flex animate-pop items-start gap-2 rounded-panel px-3 py-2 t-small ${good ? 'bg-profit-soft text-profit-ink' : 'bg-deep text-ink'}`}>
      {good ? <Check className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> : <X className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />}
      <span>
        <span className="font-medium">{good ? 'Caught it.' : 'Missed the risk.'}</span>
        {!good && <span className="text-charcoal"> It was “{risk}”</span>}
        {/* The reason, in one clause, caught or not (QA round 4, A-416: a bare "Missed the risk." taught nothing). */}
        {why && <span className="text-charcoal"> {why}</span>}
      </span>
    </p>
  );
}
