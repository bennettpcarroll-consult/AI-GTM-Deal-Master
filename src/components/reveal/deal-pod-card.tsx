'use client';

import type { AccountPod, DelegationOption, PreCallPlay } from '@/lib/account-pod';
import { COLOR } from '@/lib/tokens';
import { RolePortrait } from './role-portrait';

/**
 * Stage 1 Drill Briefing right-rail card (`YOUR DEAL POD`).
 * Introduces the 3-person internal Account Pod with teal-ink avatar polarity (`ring-scale/40`)
 * directly beneath `DEAL LEDGER` so `#call-backchannel` voices never arrive unannounced.
 * Strictly uses `tokens.ts` palette, 4px spacing grid, and 400/500 font weights.
 */
export function DealPodCard({
  pod,
  activePlay,
  delegated
}: {
  pod: AccountPod;
  activePlay?: PreCallPlay | null;
  /** The asset delegated in the breakout. The SE's note names it, so the brief never says she prepped the other one (its B6). */
  delegated?: DelegationOption | null;
}) {
  const se = pod.members.se;
  const note = delegated
    ? `Bringing the ${delegated.title}. Its “${delegated.unlocksProofChip.label}” chip opens when proof does.`
    : (activePlay?.preCallNote ?? se.preCallNote);

  return (
    <section
      aria-label="Your deal pod"
      className="overflow-hidden rounded-panel border border-hairline bg-paper shadow-sm"
    >
      <div className="flex items-center justify-between gap-2 border-b border-hairline px-4 py-3">
        <span className="t-label">Your deal pod</span>
        <span className="inline-flex items-center gap-1.5 t-chip text-slate">
          <span className="live-dot h-2 w-2 rounded-full bg-profit" aria-hidden="true" />
          {pod.activeCount} on bridge
        </span>
      </div>

      <ul className="flex flex-col divide-y divide-hairline px-4">
        {pod.ordered.map((member) => {
          const isOnCall = member.presence === 'on_call';
          const isListening = member.presence === 'listening';
          const presenceText = isOnCall ? 'On call' : isListening ? 'Listening' : 'On standby';
          const dotClass = isOnCall ? 'bg-profit' : isListening ? 'bg-slate' : 'bg-muted';

          return (
            <li key={member.id} className="flex items-center gap-3 py-3">
              <div className="rounded-tile bg-scale-soft/50 p-0.5">
                <RolePortrait
                  assignment={member.assignment}
                  size="sm"
                  ringClass="ring-1 ring-scale/40"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate t-small font-medium text-ink">{member.displayName}</p>
                <p className="truncate t-chip text-slate">{member.title}</p>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1.5 t-chip text-slate">
                <span className={`h-1.5 w-1.5 rounded-full ${dotClass}`} aria-hidden="true" />
                {presenceText}
              </span>
            </li>
          );
        })}
      </ul>

      {note && (
        <div className="border-t border-hairline p-3">
          <div
            style={{ background: COLOR.warmPaper }}
            className="rounded-tile border border-hairline p-3"
          >
            <p className="t-chip font-medium text-scale-ink">
              Pre-call · {se.shortName}
            </p>
            <p className="mt-1 t-small leading-snug text-charcoal">{note}</p>
          </div>
        </div>
      )}
    </section>
  );
}
