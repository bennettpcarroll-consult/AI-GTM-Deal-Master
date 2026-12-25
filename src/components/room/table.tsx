'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, FileText } from 'lucide-react';
import { SignalIcon } from '../signal-icon';
import { loadCurriculum } from '@/lib/curriculum/load';
import { type SignalId } from '@/lib/curriculum/schema';
import { type Posture, type RoomState } from '@/lib/deal-room';
import { MOTION } from '@/lib/tokens';
import { openBrief } from '../brief/brief-sheet';
import { deriveSignalLedgerStatuses } from '@/lib/anti-quiz';
import { dealBoard, liveLevel } from '@/lib/deal-board';
import type { Turn } from '@/lib/simulator';
import { SignalState } from '../ui';
import type { Reaction } from './meeting';

/** "MEDDPICC 3/8" pill. Opens to each signal's state and the buyer's own words. */
export function SignalTracker({
  turns,
  bindings,
  signals,
  label,
  signalLabel,
  signalShort,
  named = false,
  seats = [],
  stage
}: {
  /** The ledger (QA round 5, LU-03): everyone met so far with their posture, and the deal's stage. */
  seats?: { role: string; posture: Posture }[];
  stage?: string;
  turns: Turn[];
  bindings: RoomState['sim']['bindings'];
  signals: SignalId[];
  label: string;
  signalLabel: (signal: SignalId) => string;
  signalShort: (signal: SignalId) => string;
  /** A drill names its signals in the pill, each ticking as it is won, instead of a bare count (QA round 4, A-407). */
  named?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const verified = signals.filter((signal) => bindings[signal].bars === 4).length;

  useEffect(() => {
    if (!open) return;
    const onDown = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className={`relative ${named ? 'min-w-0' : 'shrink-0'}`}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        data-no-skip
        aria-expanded={open}
        className="flex min-h-tap max-w-full items-center gap-1.5 rounded-full border border-rule-strong bg-paper px-3 t-small font-medium tabular-nums text-ink hover:bg-deep"
      >
        {named ? (
          <span className="flex min-w-0 items-center gap-2">
            {signals.map((signal) => {
              const won = bindings[signal].bars === 4;
              return (
                <span key={`${signal}-${won}`} data-signal-pill={signal} className={`flex min-w-0 items-center gap-1 ${won ? 'animate-pop text-profit-ink' : 'text-slate'}`}>
                  {won ? <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /> : <span className="h-2.5 w-2.5 shrink-0 rounded-full border border-dashed border-slate" aria-hidden="true" />}
                  {/* On a phone the dots alone, so the meeting phase beside them stays readable (Round 10, A-016). */}
                  <span className="hidden truncate sm:inline">{signalShort(signal)}</span>
                  <span className="sr-only">{`${signalShort(signal)} ${won ? 'proven' : 'open'}`}</span>
                </span>
              );
            })}
          </span>
        ) : (
          <span className={verified === signals.length ? 'text-profit-ink' : ''}>
            {label} {verified}/{signals.length}
          </span>
        )}
        <ChevronDown className={`h-4 w-4 text-slate transition ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      {open && (
        <div className="absolute right-0 top-12 z-30 w-popover-lg animate-rise rounded-panel border border-hairline bg-paper p-2 shadow-float">
          {stage && <p className="px-3 pt-2 t-small font-medium">Deal · {stage}</p>}
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              openBrief();
            }}
            className="flex min-h-tap w-full items-center gap-2 rounded-tile px-3 t-small font-medium text-ink hover:bg-deep sm:hidden"
          >
            <FileText className="h-4 w-4 text-slate" strokeWidth={1.75} aria-hidden="true" /> Brief
          </button>
          {seats.length > 0 && (
            <ul className="flex flex-col gap-1 border-b border-hairline px-3 py-2" aria-label="In the room">
              {seats.map((seat) => (
                <li key={seat.role} className="flex items-center justify-between gap-3 t-small">
                  <span className="truncate text-ink">{seat.role.split(',')[0]}</span>
                  <span className="flex shrink-0 items-center gap-1.5 font-medium text-ink">
                    <span className={`h-2 w-2 rounded-full ${POSTURE_DOT[seat.posture]}`} aria-hidden="true" />
                    {loadCurriculum().room.posture[seat.posture]}
                  </span>
                </li>
              ))}
            </ul>
          )}
          <ul className="flex flex-col">
            {signals.map((signal) => {
              const binding = bindings[signal];
              const quote = binding.bars >= 3 ? turns.find((turn) => turn.signal === signal && turn.reveal === (binding.bars === 4 ? 'verbatim' : 'partial'))?.content : undefined;
              return (
                <li key={signal} className="flex flex-col gap-1 rounded-tile px-3 py-3">
                  <span className="flex items-center gap-2">
                    <SignalIcon signal={signal} className="h-4 w-4 text-slate" />
                    <SignalState bars={binding.bars} label={signalLabel(signal)} />
                  </span>
                  {quote && <span className="t-small pl-6 italic">“{quote}”</span>}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}

const POSTURE_DOT: Record<Posture, string> = {
  leaning_in: 'bg-profit',
  open: 'bg-rule-strong',
  guarded: 'bg-leak',
  checking_out: 'bg-leak-ink',
  gone: 'bg-leak-ink'
};

/**
 * "The quote docks" (QA round 5, LU-14): when the buyer says the words that verify a signal, the first few of them lift
 * out of the bubble and settle on that signal's pill in the header, about 300ms. One motion for every proof; none at
 * all with reduced motion, where the pill's own tick still shows.
 */
export function QuoteDock({ turns }: { turns: Turn[] }) {
  const [flight, setFlight] = useState<{ key: string; text: string; from: DOMRect; to: DOMRect; landed: boolean } | null>(null);
  const seen = useRef(new Set(turns.filter((turn) => turn.reveal === 'verbatim').map((turn) => turn.id)));
  useEffect(() => {
    const proof = [...turns].reverse().find((turn) => turn.reveal === 'verbatim' && turn.signal && !seen.current.has(turn.id));
    if (!proof || !proof.signal) return;
    seen.current.add(proof.id);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // Wait a frame so the new bubble and the ticked pill are on screen before measuring them.
    const frame = window.requestAnimationFrame(() => {
      const from = document.querySelector(`[data-turn-id="${proof.id}"]`)?.getBoundingClientRect();
      const target = [...document.querySelectorAll(`[data-signal-pill="${proof.signal}"]`)].find(
        (node) => node.getBoundingClientRect().width > 0
      );
      const to = target?.getBoundingClientRect();
      if (!from || !to) return;
      const text = proof.content.split(/\s+/).slice(0, 5).join(' ');
      setFlight({ key: proof.id, text: `“${text}…”`, from, to, landed: false });
      window.requestAnimationFrame(() => setFlight((current) => (current ? { ...current, landed: true } : current)));
    });
    return () => window.cancelAnimationFrame(frame);
  }, [turns]);
  // Timed by the flight itself, not the turn: a new turn mid-flight must not strand it on screen.
  const flying = flight?.key;
  useEffect(() => {
    if (!flying) return;
    const landed = window.setTimeout(() => setFlight(null), MOTION.dur.dock + MOTION.dur.morph);
    return () => window.clearTimeout(landed);
  }, [flying]);
  if (!flight) return null;
  const { to, landed } = flight;
  return (
    <span
      key={flight.key}
      aria-hidden="true"
      className="pointer-events-none fixed z-40 max-w-bubble truncate rounded-full bg-profit-soft px-3 py-1 t-small font-medium text-profit-ink shadow-float transition duration-dock ease-out"
      // It lands on the pill's right edge and fades out as it lands (audit 2026-12-05, P0): a ghost left at 20%
      // opacity over the row read as text overlapping the signal's icon and label.
      style={{
        transitionProperty: 'transform, opacity',
        left: to.right + 8,
        top: to.top + to.height / 2,
        opacity: landed ? 0 : 1,
        transform: landed ? 'translate(0, -50%) scale(0.85)' : 'translate(20px, -50%) scale(1)',
        transformOrigin: 'left center'
      }}
    >
      {flight.text}
    </span>
  );
}

/** The proof the last drill won, said by the buyer who gave it. It opens drills 2 and 3 and is never graded again. */
export function LastMeeting({ quote }: { quote: { content: string; speakerRole: string } }) {
  return (
    <figure className="mb-5 flex flex-col gap-1 border-l-2 border-profit pl-3" aria-label="From the last meeting">
      <figcaption className="flex items-center gap-1 text-small font-medium">
        <Check className="h-3.5 w-3.5" aria-hidden="true" />
        Last meeting · {quote.speakerRole.split(',')[0]}
      </figcaption>
      <blockquote className="t-small text-charcoal">“{quote.content}”</blockquote>
    </figure>
  );
}

/** What the move did to the deal, under the buyer's line: a signal won (and how far its stage has come), or one to re-test. */
export function SignalVerdict({
  reaction,
  roomSignals,
  signalStatuses,
  shownBindings,
  priorBoard,
  signalLabel,
  meetingNumber,
  nameFor
}: {
  reaction: Reaction;
  meetingNumber: number | null;
  roomSignals: SignalId[];
  signalStatuses: ReturnType<typeof deriveSignalLedgerStatuses>;
  shownBindings: RoomState['sim']['bindings'];
  priorBoard: ReturnType<typeof dealBoard>;
  signalLabel: (signal: SignalId) => string;
  nameFor: (role: string) => string;
}) {
  const curriculum = loadCurriculum();
  const { cooled } = reaction.outcome;
  const captured = reaction.upgraded?.level === 'verified' ? reaction.upgraded.signal : null;
  const retest = !captured && reaction.outcome.kind === 'trap' ? roomSignals.find((s) => signalStatuses[s] === 'at_risk') ?? null : null;
  if (captured) {
    const gateIdx = curriculum.room.forecast.gates.findIndex((gate) => gate.includes(captured));
    const gateSignals = gateIdx >= 0 ? curriculum.room.forecast.gates[gateIdx]! : [];
    const gateName = gateIdx >= 0 ? curriculum.room.forecast.stages[gateIdx] : null;
    const provenSet = new Set<SignalId>([
      ...priorBoard.filter((row) => row.state === 'proven').map((row) => row.signal),
      ...roomSignals.filter((s) => shownBindings[s]?.bars === 4)
    ]);
    const gateDone = gateSignals.filter((s) => provenSet.has(s)).length;
    const gateCleared = gateSignals.length > 0 && gateDone === gateSignals.length;
    // Proven in an earlier meeting: the buyer confirms it, and no gate is announced twice.
    const already = priorBoard.some((row) => row.signal === captured && row.state === 'proven');
    return (
      <div
        data-discovery-captured={captured}
        className="animate-rise mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-profit/30 pt-2 t-small font-medium"
      >
        <span className="inline-flex items-center gap-1.5 text-profit-ink">
          <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={2.75} aria-hidden="true" />
          <span>{curriculum.room.board[liveLevel(priorBoard, captured, meetingNumber)]} · {signalLabel(captured)}</span>
        </span>
        {/* Winning one person can cool another. It takes the stage count's place, so the row never grows. */}
        {cooled && (
          <span data-cooled={cooled.role} className="inline-flex items-center gap-1.5 text-charcoal">
            <span className={`h-2 w-2 shrink-0 rounded-full ${POSTURE_DOT.guarded}`} aria-hidden="true" />
            <span>
              {curriculum.room.cools.replace('{name}', nameFor(cooled.role))} · {cooled.why}
            </span>
          </span>
        )}
        {gateName && !already && !cooled && (
          <span className="tabular-nums text-slate">
            {gateName} {gateDone}/{gateSignals.length}
            {gateCleared ? ' · Stage cleared →' : ''}
          </span>
        )}
      </div>
    );
  }
  if (retest) {
    return (
      <div
        data-retest-triggered={retest}
        className="animate-rise mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-caution/40 pt-2 t-small font-medium"
      >
        <span className="inline-flex items-center gap-1.5 text-caution-ink">
          <span className="h-2 w-2 shrink-0 rounded-full bg-caution" aria-hidden="true" />
          <span>Re-test triggered · {signalLabel(retest)}</span>
        </span>
        <span className="text-slate">Needs buyer re-verification</span>
      </div>
    );
  }
  return null;
}
