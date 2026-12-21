'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Check, ChevronDown, FileText } from 'lucide-react';
import type { SignalLedgerStatus } from '@/lib/anti-quiz';
import type { PodMember } from '@/lib/account-pod';
import { SIGNAL_IDS, type SignalId } from '@/lib/curriculum/schema';
import { RolePortrait } from './role-portrait';

/** What you carried in from the huddle (2026-12-15): its label on the chip, its contents one tap away. */
export interface CarriedPick {
  label: string;
  /** The chip's words in the header ("Cost sheet"); the full label leads the peek, so the header never runs long. */
  short?: string;
  title: string;
  rows?: { label: string; value: string }[];
  line?: string;
}

/**
 * One spine (2026-12-20, Tactical Boardroom wave 2): the room has one header row. `slot="win"` sits beside Brief, the
 * win conditions with the buyer's verbatim words on hover once proven; `slot="team"` sits beside Hints and Sound.
 *
 * The room's one HUD line (2026-12-15, Benney: Deal card, huddle and room read as one product). Left: the meeting's win
 * conditions, the same targets the Deal card and the huddle name, in full words, each filling green when the buyer
 * proves it. Right: what you carried in from the huddle, then your team's backchannel with Marcus and Meera's faces.
 * The deal ledger (money line, debts, quotes) sits behind the win conditions (L); the meeting's one counter lives in
 * the top bar.
 */
export function DealTelemetryRibbon({
  slot,
  anchor,
  proofs = {},
  deltaSignal = null,
  label,
  signals,
  signalStatuses,
  signalLabel,
  unreadCount,
  badgePulseKey = 0,
  ledgerDelta = 0,
  ledgerDeltaRisk = false,
  ledgerPulseKey = 0,
  onOpenLedger,
  onOpenBackchannel,
  team = [],
  teamLabel = 'Team',
  carried = null,
  teamTip,
  attn
}: {
  /** Which half of the spine this renders. */
  slot: 'win' | 'team';
  /** The buyer's verbatim words for each proven signal, shown on hover or focus (replaces the slips under the table). */
  proofs?: Partial<Record<SignalId, string>>;
  /** The signal the latest unseen update belongs to: its +1 sits on that chip. */
  deltaSignal?: SignalId | null;
  /** The Team coachmark (onboarding, 2026-12-19), anchored under the team button. */
  teamTip?: ReactNode;
  /** Attention level for this beat (tokens.ts BEAT_ATTENTION). */
  attn?: number;
  /** The mission sentence, for screen readers. */
  anchor: string;
  /** "Win" (room.json). */
  label: string;
  signals: SignalId[];
  signalStatuses: Record<SignalId, SignalLedgerStatus>;
  signalLabel: (signal: SignalId) => string;
  unreadCount: number;
  badgePulseKey?: number;
  /** Unseen in-room MEDDPICC unlocks/re-tests since the Deal Ledger drawer was last opened (Beat 1). */
  ledgerDelta?: number;
  ledgerDeltaRisk?: boolean;
  ledgerPulseKey?: number;
  onOpenLedger: () => void;
  onOpenBackchannel: () => void;
  /** Your huddle team: they did not leave, they moved to the backchannel. */
  team?: PodMember[];
  teamLabel?: string;
  carried?: CarriedPick | null;
}) {
  // Only verified signals count: the grader passes a drill on 4 bars, so an opened signal never reads as won (UX R1, C7).
  const progressedCount = signals.filter((signal) => signalStatuses[signal] === 'verified').length;

  const delta =
    ledgerDelta > 0 ? (
      <span
        key={ledgerPulseKey}
        data-ledger-delta={ledgerDeltaRisk ? 'risk' : 'verified'}
        className={`animate-badge-pulse inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-small font-medium tabular-nums text-paper ${
          ledgerDeltaRisk ? 'bg-caution' : 'bg-profit'
        }`}
      >
        {ledgerDeltaRisk ? '!' : `+${ledgerDelta}`}
      </span>
    ) : null;
  const deltaOn = deltaSignal && signals.includes(deltaSignal) ? deltaSignal : null;

  if (slot === 'win') {
    return (
      <div aria-label="Deal telemetry ribbon" data-attn={attn} className="hidden min-w-0 items-center lg:flex">
        {/* The win conditions, one per target: tap for the Deal drawer (money line, debts, quotes). */}
        <button
          type="button"
          onClick={onOpenLedger}
          aria-keyshortcuts="L"
          aria-label={`${anchor} Signals verified ${progressedCount} of ${signals.length}.${ledgerDelta > 0 ? ` ${ledgerDelta} new update.` : ''} Deal (L)`}
          title="Deal (L)"
          data-win-conditions=""
          className="group/win relative inline-flex min-h-tap min-w-0 shrink items-center gap-3 rounded-full border border-tableHairline bg-paper px-4 transition hover:border-ink"
        >
          <span className="hidden text-small font-medium text-slate xl:inline">{label}</span>
          {SIGNAL_IDS.filter((signal) => signals.includes(signal)).map((signal) => {
            const st = signalStatuses[signal] ?? 'pending';
            const isRisk = st === 'at_risk' || st === 'blocked';
            const isDone = st === 'verified';
            const isOpened = st === 'opened';
            const proof = isDone ? proofs[signal] : undefined;
            return (
              <span key={signal} data-signal-pill={signal} className="group/chip relative inline-flex items-center gap-1.5 whitespace-nowrap text-small font-medium">
                <span
                  aria-hidden="true"
                  className={`grid h-4 w-4 shrink-0 place-items-center rounded-full ${
                    isRisk
                      ? 'bg-caution'
                      : isDone
                        ? 'bg-profit text-paper'
                        : isOpened
                          ? 'border-2 border-profit'
                          : 'border border-rule-strong'
                  }`}
                >
                  {isDone && <Check className="h-3 w-3" strokeWidth={3} />}
                </span>
                <span className={isDone ? 'text-ink' : 'text-charcoal'}>
                  {signalLabel(signal)}
                </span>
                {deltaOn === signal && delta}
                {proof && (
                  <span
                    role="tooltip"
                    data-signal-proof={signal}
                    className="pointer-events-none absolute left-0 top-full z-40 mt-2 hidden w-max max-w-column rounded-tile border border-hairline bg-paper px-3 py-2 text-left t-small font-normal text-ink shadow-float group-hover/chip:block group-focus-visible/win:block"
                  >
                    “{proof}”
                  </span>
                )}
              </span>
            );
          })}
          {!deltaOn && delta}
        </button>
      </div>
    );
  }

  return (
    <div className="hidden shrink-0 items-center gap-2 lg:flex">
      {carried?.rows && carried.rows.length > 0 && <CarriedChip carried={carried} />}
      {/* #call-backchannel (C): the huddle team, by face. */}
      <span className="relative inline-flex">
        <button
          type="button"
          onClick={onOpenBackchannel}
          aria-keyshortcuts="C"
          aria-label={`Open #call-backchannel thread (C)${unreadCount > 0 ? `, ${unreadCount} new` : ''}`}
          title="#call-backchannel (C)"
          data-team-backchannel=""
          className="inline-flex h-8 items-center gap-2 rounded-full border border-hairline bg-paper pl-1 pr-3 text-small font-medium text-ink transition hover:border-rule-strong"
        >
          <span className="flex -space-x-2" aria-hidden="true">
            {team.slice(0, 2).map((member) => (
              <span key={member.id} className="rounded-tile ring-2 ring-paper">
                <RolePortrait assignment={member.assignment} size="xs" />
              </span>
            ))}
          </span>
          <span className="hidden wide:inline">{teamLabel}</span>
          {unreadCount > 0 && (
            <span
              key={badgePulseKey}
              className="animate-badge-pulse inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-ink px-1.5 text-small font-medium tabular-nums text-paper"
            >
              {unreadCount}
            </span>
          )}
        </button>
        {teamTip}
      </span>
    </div>
  );
}

/** An artifact carried in from the huddle (the cost sheet's rows): tap to peek at it mid-turn. A pick that is only a
 * line is not docked (2026-12-20): its peek repeated Meera's huddle line, a control with nothing new behind it. */
export function CarriedChip({ carried }: { carried: CarriedPick }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        setOpen(false);
      }
    };
    const onPointer = (event: PointerEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('keydown', onKey, true);
    document.addEventListener('pointerdown', onPointer);
    return () => {
      document.removeEventListener('keydown', onKey, true);
      document.removeEventListener('pointerdown', onPointer);
    };
  }, [open]);
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        data-carried-pick=""
        aria-expanded={open}
        aria-label={carried.label}
        onClick={() => setOpen((value) => !value)}
        className="inline-flex min-h-tap max-w-column items-center gap-2 rounded-full border border-tableHairline bg-paper px-4 text-small font-medium text-ink transition hover:border-ink"
      >
        <FileText className="h-4 w-4 shrink-0 text-slate" strokeWidth={1.75} aria-hidden="true" />
        {/* Icon only below 1440 (2026-12-20): at 1288 the chip, the team and the counter did not fit on one row. */}
        <span className="hidden truncate wide:inline" data-allow-truncate="">{carried.short ?? carried.label}</span>
        <ChevronDown className={`h-4 w-4 shrink-0 text-slate transition-transform duration-pop ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      {open && (
        <div
          data-carried-peek=""
          className="absolute right-0 top-full z-30 mt-2 flex w-max max-w-coachmark flex-col lg:max-w-column gap-2 rounded-tile border border-hairline bg-paper p-4 shadow-float"
        >
          <p className="text-small font-medium text-slate">{carried.title}</p>
          {carried.short && <p className="t-small font-medium text-ink">{carried.label}</p>}
          {carried.rows && (
            <ul className="flex flex-col gap-1">
              {carried.rows.map((row) => (
                <li key={row.label} className="flex items-baseline justify-between gap-6 border-b border-hairline py-1 last:border-b-0">
                  <span className="text-small font-medium text-slate">{row.label}</span>
                  <span className="t-small tabular-nums text-ink">{row.value}</span>
                </li>
              ))}
            </ul>
          )}
          {carried.line && <p className="t-small text-ink">{carried.line}</p>}
        </div>
      )}
    </div>
  );
}
