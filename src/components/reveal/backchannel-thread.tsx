'use client';

import { useEffect, useRef, useState } from 'react';
import { Lock } from 'lucide-react';
import type { BackchannelMessage } from '@/lib/anti-quiz';
import { COLOR } from '@/lib/tokens';
import { RolePortrait } from './role-portrait';

/**
 * Option 3: Persistent Multi-Person `#call-backchannel` Mini-Thread (Anti-Quiz Step 2 + Account Pod).
 * Displays live coaching from your named Account Pod (`SE`, `RVP`, `Legal`) using canonical
 * `PORTRAIT_MANIFEST` portraits with subtle teal-ink rings (`ring-scale/40`), dimmed prior whisper,
 * hairline `New` badge divider, warm-paper active container, and a brief CSS-only typing pulse
 * (`prefers-reduced-motion` safe, zero focus theft from `Keys 1–3`).
 */
export function BackchannelThread({
  messages,
  onlineCount = 3,
  showOnline = true
}: {
  messages: BackchannelMessage[];
  onlineCount?: number;
  showOnline?: boolean;
}) {
  const latestId = messages.at(-1)?.id ?? null;
  const latestSender = messages.at(-1)?.senderName ?? 'Your SE';
  const prevIdRef = useRef<string | null>(latestId);
  const [typingName, setTypingName] = useState<string | null>(null);

  useEffect(() => {
    if (!latestId || prevIdRef.current === latestId) {
      prevIdRef.current = latestId;
      return;
    }
    prevIdRef.current = latestId;
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    setTypingName(latestSender);
    const timer = window.setTimeout(() => setTypingName(null), 300);
    return () => window.clearTimeout(timer);
  }, [latestId, latestSender]);

  if (messages.length === 0) return null;

  const prior = messages.length >= 2 ? messages[0]! : null;
  const latest = messages[messages.length - 1]!;
  const isAlert = latest.severity === 'critical';
  const isWarning = latest.severity === 'warning';

  const renderAvatar = (msg: BackchannelMessage, live: boolean) => (
    <div className="relative shrink-0">
      {msg.senderAssignment ? (
        <div className="rounded-tile bg-scale-soft/50 p-0.5">
          <RolePortrait
            assignment={msg.senderAssignment}
            size="sm"
            ringClass="ring-1 ring-scale/40"
          />
        </div>
      ) : (
        <span
          className={`grid h-7 w-7 place-items-center rounded-tile border border-hairline text-small font-medium ${
            live ? 'bg-paper text-ink' : 'bg-deep text-charcoal'
          }`}
          aria-hidden="true"
        >
          {msg.senderInitials}
        </span>
      )}
      {live && (
        <span
          className="absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full bg-profit ring-2 ring-paper"
          aria-hidden="true"
        />
      )}
    </div>
  );

  return (
    <section
      aria-label="Account pod backchannel thread"
      className="overflow-hidden rounded-panel border border-hairline bg-paper shadow-sm"
    >
      {/* Slim padlock header with online count */}
      <div className="flex items-center justify-between gap-2 border-b border-hairline px-4 py-2">
        <span className="inline-flex items-center gap-1.5 text-small font-medium text-ink">
          <Lock className="h-3 w-3 text-slate" strokeWidth={1.75} aria-hidden="true" />
          #call-backchannel
        </span>
        {showOnline && (
          <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-small font-medium text-slate">
            <span className="live-dot h-2 w-2 rounded-full bg-profit" aria-hidden="true" />
            {onlineCount} online
          </span>
        )}
      </div>

      <div className="flex flex-col gap-3 p-3">
        {/* Prior message (capped at 1 to keep right rail compact) */}
        {prior && (
          <div className="flex items-start gap-2 opacity-75">
            {renderAvatar(prior, false)}
            <div className="min-w-0 flex-1">
              <p className="flex flex-wrap items-center gap-1 text-small font-medium text-slate">
                <span className="font-medium text-charcoal">{prior.senderName}</span>
                {prior.senderTag && (
                  <span className="rounded-xs bg-deep px-1 py-0.5 text-small font-medium text-slate">
                    {prior.senderTag}
                  </span>
                )}
                <span>· {prior.timestampLabel}</span>
              </p>
              <p className="mt-0.5 t-small leading-snug text-charcoal">{prior.body}</p>
            </div>
          </div>
        )}

        {/* Hairline unread divider when >= 2 messages */}
        {prior && (
          <div className="flex items-center gap-2" aria-hidden="true">
            <span className="rounded-full bg-ink px-2 py-0.5 text-small font-medium text-paper">New</span>
            <span className="h-px flex-1 bg-hairline" />
          </div>
        )}

        {/* Brief CSS-only typing indicator -> settles into latest active message (immediately visible at opacity 1, P0-6) */}
        {typingName ? (
          <div
            style={{ background: COLOR.warmPaper }}
            className="flex items-center gap-2 rounded-tile border border-hairline px-3 py-3"
            aria-live="polite"
          >
            <span className="live-dot h-2 w-2 rounded-full bg-scale" aria-hidden="true" />
            <span className="text-small font-medium text-slate">{typingName} is typing…</span>
          </div>
        ) : (
          <div
            key={latest.id}
            style={!isAlert && !isWarning ? { background: COLOR.warmPaper } : undefined}
            className={`flex items-start gap-2 rounded-tile border p-3 ${
              isAlert
                ? 'border-ink bg-paper'
                : isWarning
                  ? 'border-rule-strong bg-deep/50'
                  : 'border-hairline'
            }`}
          >
            {renderAvatar(latest, true)}
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-1">
                <p className="flex flex-wrap items-center gap-1 text-small font-medium text-slate">
                  <span className="font-medium text-ink">{latest.senderName}</span>
                  {latest.senderTag && (
                    <span className="rounded-xs bg-scale-soft px-1.5 py-0.5 text-small font-medium text-scale-ink">
                      {latest.senderTag}
                    </span>
                  )}
                  <span>· {latest.timestampLabel}</span>
                </p>
                {latest.tag && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-small font-medium ${
                      isAlert ? 'bg-ink text-paper' : 'bg-deep text-ink'
                    }`}
                  >
                    {latest.tag}
                  </span>
                )}
              </div>
              <p className="mt-1 t-small leading-snug text-ink">{latest.body}</p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
