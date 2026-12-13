'use client';

import type { ReactNode } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import type { PodMember } from '@/lib/account-pod';
import { RolePortrait } from './role-portrait';

export interface HuddleOption {
  id: string;
  label: string;
}

/**
 * The huddle (Round 8, T2): the one stop before a meeting, in the room's light. It replaces the Strategy Room and the
 * briefing. Your team talks, in their own voices: the RVP says what this meeting is for and what the last one left,
 * the SE asks the one question, you answer it, and you walk in carrying one sentence (the anchor).
 */
export function Huddle({
  label,
  anchor,
  faces,
  rvp,
  rvpLines,
  se,
  ask,
  options,
  selectedId,
  onSelect,
  reply,
  ready,
  footer,
  walkIn,
  onWalkIn
}: {
  label: string;
  anchor: string;
  faces: ReactNode;
  rvp: PodMember;
  rvpLines: string[];
  se: PodMember;
  ask: string | null;
  options: HuddleOption[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  reply: string | null;
  /** False until the one pick is made: nothing arrives ticked (Round 9, A-013). */
  ready: boolean;
  footer: ReactNode;
  walkIn: string;
  onWalkIn: () => void;
}) {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-5 py-6">
      {faces}
      {/* The huddle fills the frame (Round 10, B-008): the team on the left, the one pick beside it. It says only what
          the Deal page does not: what the last meeting left, then the one question (Round 10, A-023, B-007). */}
      <section data-huddle="" aria-label="Huddle" className="lit-set grid animate-rise grid-cols-1 gap-6 rounded-card border border-tableHairline p-5 shadow-sm lg:grid-cols-12 lg:gap-8 lg:p-8">
        <div className="flex min-w-0 flex-col gap-6 lg:col-span-7">
          <div className="flex flex-col gap-2">
            <p className="t-small font-medium text-slate">{label}</p>
            <h1 data-anchor-line="" className="t-title text-ink">
              {anchor}
            </h1>
          </div>

          <ol className="flex flex-col gap-4" aria-label="Your team">
            {rvpLines.length > 0 && <HuddleLine member={rvp} lines={rvpLines} />}
            {ask && <HuddleLine member={se} lines={[ask]} />}
          </ol>
        </div>

        {ask && options.length > 0 && (
          <div data-huddle-pick="" className="flex min-w-0 flex-col justify-end gap-4 border-t border-tableHairline pt-5 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
            <div className="grid grid-cols-1 gap-2" role="radiogroup" aria-label={ask}>
              {options.map((option) => {
                const active = option.id === selectedId;
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => onSelect(option.id)}
                    className={`flex items-center justify-between gap-3 rounded-tile border-2 bg-paper px-4 py-3 text-left transition-colors duration-pop ${
                      active ? 'border-ink' : 'border-hairline hover:border-rule-strong'
                    }`}
                  >
                    <span className={`t-small font-medium leading-snug ${active ? 'text-ink' : 'text-charcoal'}`}>{option.label}</span>
                    {active && <Check className="h-4 w-4 shrink-0 text-ink" strokeWidth={2.25} aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
            {reply && (
              <ol aria-live="polite">
                <HuddleLine member={se} lines={[reply]} quiet />
              </ol>
            )}
          </div>
        )}
        {/* On a phone only Walk in pins; the field signal and rules sit here, so the last line clears the footer (Round 9, A-023). */}
        <div className="flex flex-col gap-1 sm:hidden empty:hidden">{footer}</div>
      </section>

      {/* One action. On a phone the row stays pinned in view (Round 7, B-020); the field signal rides in it (UX-09). */}
      <div className="sticky bottom-3 z-10 flex flex-col gap-3 rounded-panel border border-hairline bg-paper px-6 py-4 shadow-card sm:flex-row sm:items-center sm:justify-between lg:static lg:shadow-sm">
        <div className="hidden min-w-0 flex-col gap-1 sm:flex">{footer}</div>
        <button type="button" className="btn-primary shrink-0 whitespace-nowrap sm:w-auto sm:px-10" onClick={onWalkIn} disabled={!ready}>
          <span>{walkIn}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
          {/* No keycap on a disabled action (Round 10, A-015): it shows once Walk in is live. */}
          {ready && <span className="hidden rounded-xs bg-canvasPaper/15 px-1.5 py-0.5 text-small font-medium text-canvasPaper sm:inline">Enter</span>}
        </button>
      </div>
    </div>
  );
}

/** One teammate speaking: their face, their first name, their words. No chips, no status. */
function HuddleLine({ member, lines, quiet = false }: { member: PodMember; lines: string[]; quiet?: boolean }) {
  return (
    <li className="flex items-start gap-3">
      <RolePortrait assignment={member.assignment} size="md" />
      <div className="flex min-w-0 flex-col gap-1">
        <p className="text-small font-medium text-slate">
          <span className="font-medium text-ink">{member.shortName}</span> · {member.roleTag}
        </p>
        {lines.map((line) => (
          <p key={line} className={`t-body leading-relaxed ${quiet ? 'text-charcoal' : 'text-ink'}`}>
            {line}
          </p>
        ))}
      </div>
    </li>
  );
}
