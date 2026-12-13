'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronRight, Lock, Minus, X } from 'lucide-react';
import type { BackchannelMessage } from '@/lib/anti-quiz';
import { COLOR, MOTION } from '@/lib/tokens';
import { RolePortrait } from './role-portrait';

export type TeamAsideMode = 'ping' | 'pill' | 'drawer';

// The coach follows the buyer's line by one stagger, not 650 ms of dead air (R2, AG-UX-16).
const STAGGER_ENTRANCE_MS = MOTION.beat.stagger;

/**
 * Spatial Spec — Right-Sized `#call-backchannel` Side Nudge UX.
 * - Generous 330–370px card, 14px/16px padding, 14px radius, 1.5px border + 3px left accent stripe.
 * - 24px avatar moved into the header row alongside sender name + role badge so body owns 100% width.
 * - 14px body text (`text-small`, line-height 1.45, `COLOR.tableInkBorder`) for <2s scan legibility.
 * - Timing: one stagger after the buyer's line, 260ms slide-up/fade-in. On desktop it docks in flow under the
 *   table as one row, so it never covers a seat or the table (R2, AG-UX-16),
 *   and persistent until read (ZERO auto-dismiss while on that beat).
 */
export function TeamAside({
  mode,
  onModeChange,
  messages,
  onNudgeVisible,
  attn
}: {
  /** Attention level for this beat (tokens.ts BEAT_ATTENTION): the coach never outshines the move. */
  attn?: number;
  mode: TeamAsideMode;
  onModeChange: (next: TeamAsideMode) => void;
  messages: BackchannelMessage[];
  onNudgeVisible?: (visible: boolean, senderName?: string, messageId?: string) => void;
}) {
  const latest = messages.at(-1);
  const latestId = latest?.id ?? null;
  const [revealedId, setRevealedId] = useState<string | null>(null);

  // Staggered entrance: one beat stagger after the buyer's line so the player reads the buyer first.
  useEffect(() => {
    if (mode !== 'ping' || !latestId) {
      setRevealedId(null);
      return;
    }
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setRevealedId(latestId);
      return;
    }
    setRevealedId(null);
    const timer = window.setTimeout(() => {
      setRevealedId(latestId);
    }, STAGGER_ENTRANCE_MS);
    return () => window.clearTimeout(timer);
  }, [mode, latestId]);

  const isVisible = Boolean(latest && mode === 'ping' && revealedId === latest.id);

  useEffect(() => {
    onNudgeVisible?.(isVisible, latest?.senderName, latest?.id);
  }, [isVisible, latest?.senderName, latest?.id, onNudgeVisible]);

  if (!latest || mode === 'drawer') return null;

  const isAlert = latest.severity === 'critical';

  if (mode === 'pill') {
    return (
      <button
        type="button"
        onClick={() => onModeChange('ping')}
        aria-label="Expand team whisper"
        data-attn={attn}
        className="inline-flex items-center gap-2 rounded-full border border-tableHairline bg-paper px-3 py-2 text-small font-medium text-ink shadow-sm transition hover:border-ink lg:hidden"
      >
        <span className="live-dot h-2 w-2 rounded-full bg-profit" aria-hidden="true" />
        <span>
          Team whisper · {latest.senderName}
          {latest.senderTag ? ` (${latest.senderTag})` : ''}
        </span>
        <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full border border-rule-strong bg-deep px-1 text-small font-medium tabular-nums text-ink">
          {messages.length}
        </span>
      </button>
    );
  }

  if (!isVisible) return null;

  return (
    <aside
      key={latest.id}
      data-backchannel-nudge=""
      aria-label="Team aside whisper"
      data-attn={attn}
      style={{ background: COLOR.paper }}
      className={`team-aside-card animate-nudge-in rounded-nudge border-l-3 lg:flex lg:items-center lg:gap-3 ${
        // One miss, one red (Round 7, T3): an alert from the pod is an ink rule, never a second red surface.
        isAlert ? 'border-tableHairline border-l-ink bg-paper' : 'border-tableHairline border-l-profit bg-paper'
      }`}
    >
      {/* Header row with 24px avatar + sender name + role badge so body owns 100% width */}
      <div className="flex items-center justify-between gap-2 lg:shrink-0">
        <div className="flex min-w-0 items-center gap-2">
          {latest.senderAssignment && (
            <div className="shrink-0">
              <RolePortrait
                assignment={latest.senderAssignment}
                size="xs"
                ringClass="ring-1 ring-tableHairline"
              />
            </div>
          )}
          <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
            <span
              className={`animate-ping-soft absolute inline-flex h-full w-full rounded-full ${
                isAlert ? 'bg-ink' : 'bg-profit'
              }`}
            />
            <span
              className={`relative inline-flex h-2 w-2 rounded-full ${
                isAlert ? 'bg-ink' : 'bg-profit'
              }`}
            />
          </span>
          <span className="truncate t-small font-medium text-tableInkBorder">
            {latest.senderName}
          </span>
          {latest.senderTag && (
            <span className="shrink-0 rounded-xs bg-deep px-1.5 py-0.5 text-small font-medium text-charcoal">
              {latest.senderTag}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={() => onModeChange('pill')}
          aria-label="Minimize team whisper"
          className="grid h-6 w-6 shrink-0 place-items-center rounded-full text-slate transition hover:bg-deep hover:text-ink"
        >
          <Minus className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      {/* Full-width 14px high-contrast message body */}
      <p data-nudge-body="" className="mt-1.5 w-full text-small text-tableInkBorder lg:mt-0 lg:min-w-0 lg:flex-1">
        {latest.body}
      </p>

      <div className="mt-2 flex items-center justify-between gap-2 border-t border-tableHairline pt-1.5 lg:mt-0 lg:shrink-0 lg:border-t-0 lg:pt-0">
        <span className="inline-flex items-center gap-1 text-small font-medium text-slate lg:hidden">
          <Lock className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
          #call-backchannel
        </span>
        <button
          type="button"
          onClick={() => onModeChange('drawer')}
          className="inline-flex shrink-0 items-center gap-0.5 text-small font-medium text-tableInkBorder transition hover:opacity-75"
        >
          Thread ({messages.length})
          <ChevronRight className="h-3 w-3" aria-hidden="true" />
        </button>
      </div>
    </aside>
  );
}

/**
 * State C (`drawer`): Full on-demand right-anchored overlay drawer (Esc / backdrop closes) showing the
 * live Deal Ledger, verified buyer quotes, active Deal Debt, and chronological `#call-backchannel` thread.
 */
export function TeamAsideDrawer({
  open,
  onClose,
  onlineCount,
  children
}: {
  open: boolean;
  onClose: () => void;
  onlineCount: number;
  children: React.ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const drawer = (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-ink/30 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Deal ledger and backchannel drawer"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="flex h-full w-full max-w-column flex-col border-l border-hairline bg-deep shadow-float sm:max-w-sheet">
        <div className="flex items-center justify-between gap-3 border-b border-hairline bg-paper px-4 py-3">
          <div className="flex min-w-0 items-center gap-2">
            <Lock className="h-4 w-4 shrink-0 text-slate" strokeWidth={1.75} aria-hidden="true" />
            <span className="truncate t-small font-medium text-ink">Deal ledger &amp; #call-backchannel</span>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-small font-medium text-slate">
              <span className="live-dot h-2 w-2 rounded-full bg-profit" aria-hidden="true" />
              {onlineCount} online
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close drawer"
              className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-slate transition hover:bg-deep hover:text-ink"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-4">{children}</div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(drawer, document.body) : drawer;
}
