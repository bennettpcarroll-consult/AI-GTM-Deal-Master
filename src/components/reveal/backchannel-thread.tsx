'use client';

import { Lock } from 'lucide-react';
import type { BackchannelMessage } from '@/lib/anti-quiz';
import { COLOR } from '@/lib/tokens';

/**
 * Option 3: Persistent `#call-backchannel` Mini-Thread (Anti-Quiz Step 2).
 * Replaces the static `Private ping · Your SE` card beneath `DEAL LEDGER` with a live,
 * multi-turn internal Slack-style thread: dimmed prior message, hairline `New` badge divider,
 * and warm-paper highlighted active message (or crimson alert for Deal Debt / traps).
 * Strictly uses `tokens.ts` palette, 400/500 weights, and CSS-only `animate-rise` motion.
 */
export function BackchannelThread({ messages }: { messages: BackchannelMessage[] }) {
  if (messages.length === 0) return null;

  const prior = messages.length >= 2 ? messages[0]! : null;
  const latest = messages[messages.length - 1]!;
  const isAlert = latest.severity === 'critical';
  const isWarning = latest.severity === 'warning';

  return (
    <section
      aria-label="SE backchannel thread"
      className="overflow-hidden rounded-panel border border-hairline bg-paper shadow-sm"
    >
      {/* Slim padlock header with online indicator */}
      <div className="flex items-center justify-between gap-2 border-b border-hairline px-4 py-2">
        <span className="inline-flex items-center gap-1.5 t-chip font-medium text-ink">
          <Lock className="h-3 w-3 text-slate" strokeWidth={1.75} aria-hidden="true" />
          #call-backchannel
        </span>
        <span className="inline-flex items-center gap-1.5 t-chip text-slate">
          <span className="live-dot h-2 w-2 rounded-full bg-profit" aria-hidden="true" />
          2 online
        </span>
      </div>

      <div className="flex flex-col gap-3 p-3">
        {/* Prior message (capped at 1 to keep right rail compact) */}
        {prior && (
          <div className="flex items-start gap-2 opacity-60">
            <span
              className="grid h-7 w-7 shrink-0 place-items-center rounded-tile bg-deep t-chip font-medium text-charcoal"
              aria-hidden="true"
            >
              {prior.senderInitials}
            </span>
            <div className="min-w-0 flex-1">
              <p className="t-chip text-slate">
                <span className="font-medium text-charcoal">{prior.senderName}</span> · {prior.timestampLabel}
              </p>
              <p className="mt-0.5 t-small leading-snug text-charcoal">{prior.body}</p>
            </div>
          </div>
        )}

        {/* Hairline unread divider when >= 2 messages */}
        {prior && (
          <div className="flex items-center gap-2" aria-hidden="true">
            <span className="rounded-full bg-leak px-2 py-0.5 t-chip font-medium text-white">New</span>
            <span className="h-px flex-1 bg-hairline" />
          </div>
        )}

        {/* Latest active message */}
        <div
          key={latest.id}
          style={!isAlert && !isWarning ? { background: COLOR.warmPaper } : undefined}
          className={`animate-rise flex items-start gap-2 rounded-tile border p-3 ${
            isAlert
              ? 'border-leak/30 bg-leak-soft/50'
              : isWarning
                ? 'border-rule-strong bg-deep/50'
                : 'border-hairline'
          }`}
        >
          <div className="relative shrink-0">
            <span
              className="grid h-7 w-7 place-items-center rounded-tile border border-hairline bg-paper t-chip font-medium text-ink"
              aria-hidden="true"
            >
              {latest.senderInitials}
            </span>
            <span
              className="absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full bg-profit ring-2 ring-paper"
              aria-hidden="true"
            />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center justify-between gap-1">
              <p className="t-chip text-slate">
                <span className="font-medium text-ink">{latest.senderName}</span> · {latest.timestampLabel}
              </p>
              {latest.tag && (
                <span
                  className={`rounded-full px-2 py-0.5 t-chip font-medium ${
                    isAlert ? 'bg-leak text-white' : 'bg-deep text-ink'
                  }`}
                >
                  {latest.tag}
                </span>
              )}
            </div>
            <p className="mt-1 t-small leading-snug text-ink">{latest.body}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
