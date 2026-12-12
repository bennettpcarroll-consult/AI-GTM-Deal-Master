'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronRight, Lock, Minus, X } from 'lucide-react';
import type { BackchannelMessage } from '@/lib/anti-quiz';
import { COLOR } from '@/lib/tokens';
import { RolePortrait } from './role-portrait';

export type TeamAsideMode = 'ping' | 'pill' | 'drawer';

const AUTO_COLLAPSE_MS = 4500;

/**
 * Spatial Spec v4.1 — 3-State Diegetic Team Aside (`#call-backchannel`).
 * - State A (`ping`): Transient whisper card confined strictly to Row 3 / Col 3 (`<= 248px`).
 *   Auto-collapses after 4.5s (pauses on pointer hover) into Row 2's `#call-backchannel` resting pill.
 * - State B (`pill`): Collapsed resting state — hidden on desktop (`lg+`) because Row 2's resting
 *   pill owns the collapsed anchor; stays compact on mobile (`<lg`).
 */
export function TeamAside({
  mode,
  onModeChange,
  messages
}: {
  mode: TeamAsideMode;
  onModeChange: (next: TeamAsideMode) => void;
  messages: BackchannelMessage[];
}) {
  const [hovered, setHovered] = useState(false);
  const latest = messages.at(-1);

  // Auto-collapse Whisper Ping after 4500ms unless pointer is hovering over it (D-03).
  useEffect(() => {
    if (mode !== 'ping' || hovered || !latest) return;
    const handle = window.setTimeout(() => {
      onModeChange('pill');
    }, AUTO_COLLAPSE_MS);
    return () => window.clearTimeout(handle);
  }, [mode, hovered, latest, onModeChange]);

  if (!latest || mode === 'drawer') return null;

  const isAlert = latest.severity === 'critical';

  if (mode === 'pill') {
    return (
      <button
        type="button"
        onClick={() => onModeChange('ping')}
        aria-label="Expand team whisper"
        className="inline-flex items-center gap-2 rounded-full border border-tableHairline bg-paper px-3 py-2 t-chip font-medium text-ink shadow-sm transition hover:border-ink lg:hidden"
      >
        <span className="live-dot h-2 w-2 rounded-full bg-profit" aria-hidden="true" />
        <span>
          Team whisper · {latest.senderName}
          {latest.senderTag ? ` (${latest.senderTag})` : ''}
        </span>
        <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-ink px-1 t-chip tabular-nums text-paper">
          {messages.length}
        </span>
      </button>
    );
  }

  return (
    <aside
      key={latest.id}
      aria-label="Team aside whisper"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={!isAlert ? { background: COLOR.paper } : undefined}
      className={`team-aside-card animate-whisper-in rounded-card border p-3 shadow-float ${
        isAlert ? 'border-leak bg-leak-soft/95' : 'border-ink/85 bg-paper/95'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
            <span
              className={`animate-ping-soft absolute inline-flex h-full w-full rounded-full ${
                isAlert ? 'bg-leak' : 'bg-profit'
              }`}
            />
            <span
              className={`relative inline-flex h-2 w-2 rounded-full ${
                isAlert ? 'bg-leak' : 'bg-profit'
              }`}
            />
          </span>
          <span className="truncate t-chip font-medium text-ink">
            {latest.senderName}
          </span>
          {latest.senderTag && (
            <span className="shrink-0 rounded-xs bg-scale-soft px-1.5 py-0.5 t-chip font-medium text-scale-ink">
              {latest.senderTag}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={() => onModeChange('pill')}
          aria-label="Collapse team whisper"
          className="grid h-6 w-6 shrink-0 place-items-center rounded-full text-slate transition hover:bg-deep hover:text-ink"
        >
          <Minus className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      <div className="mt-2 flex items-start gap-2">
        {latest.senderAssignment && (
          <div className="shrink-0 rounded-tile bg-scale-soft/50 p-0.5">
            <RolePortrait
              assignment={latest.senderAssignment}
              size="sm"
              ringClass="ring-1 ring-scale/40"
            />
          </div>
        )}
        <p className="min-w-0 flex-1 t-chip leading-snug text-charcoal">
          {latest.body}
        </p>
      </div>

      <div className="mt-2 flex items-center justify-between gap-2 border-t border-tableHairline pt-2">
        <span className="inline-flex items-center gap-1 t-chip text-slate">
          <Lock className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
          #call-backchannel
        </span>
        <button
          type="button"
          onClick={() => onModeChange('drawer')}
          className="inline-flex shrink-0 items-center gap-0.5 t-chip font-medium text-ink transition hover:opacity-75"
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
            <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap t-chip text-slate">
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
