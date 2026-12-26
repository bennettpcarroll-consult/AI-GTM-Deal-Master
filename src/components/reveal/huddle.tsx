'use client';

import { useState, type ReactNode } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import type { PodMember } from '@/lib/account-pod';
import { Eyebrow, HuddleSplitLayout, PageTitle } from '@/components/ui';
import { RolePortrait } from './role-portrait';
import { spotArt } from '@/lib/art';

export interface HuddleOption {
  id: string;
  label: string;
  /** Who it is for and why them, from the deal so far. */
  note?: string;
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
  legal = null,
  ask,
  options,
  selectedId,
  onSelect,
  reply,
  sheet = null,
  ready,
  footer,
  walkIn,
  onWalkIn,
  conditions = [],
  retestLabel = '',
  hint
}: {
  label: string;
  anchor: string;
  faces: ReactNode;
  rvp: PodMember;
  rvpLines: string[];
  se: PodMember;
  /** Your Legal, on the meetings the contract is open (after-you-left.ts). */
  legal?: { member: PodMember; line: string } | null;
  ask: string | null;
  options: HuddleOption[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  reply: string | null;
  /** Catch the row (Round 14, T8): the SE's cost sheet, one row Finance would send back. One tap, unscored. */
  sheet?: { title: string; ask: string; rows: { label: string; value: string }[]; wrong: number; why: string; right: string; notThat: string } | null;
  /** False until the one pick is made: nothing arrives ticked (Round 9, A-013). */
  ready: boolean;
  footer: ReactNode;
  walkIn: string;
  onWalkIn: () => void;
  /** The meeting's win conditions, the Deal card's chips word for word (2026-12-15). */
  conditions?: { signal: string; label: string; retest: boolean }[];
  retestLabel?: string;
  /** The first-run hint strip above the pick (onboarding, 2026-12-19). */
  hint?: ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-3 py-3 sm:gap-5 sm:py-6">
      {faces}
      {/* The huddle fills the frame (Round 10, B-008): the team on the left, the one pick beside it. It says only what
          the Deal page does not: what the last meeting left, then the one question (Round 10, A-023, B-007). */}
      <section data-huddle="" aria-label="Huddle" className="lit-set animate-rise rounded-card border border-tableHairline p-4 shadow-sm sm:p-5 lg:p-8">
        <HuddleSplitLayout
          pick={
            ask && options.length > 0 ? (
              <>
            {hint}
            <Eyebrow>Your pick</Eyebrow>
            <div className="grid grid-cols-1 gap-2" role="radiogroup" aria-label={ask}>
              {options.map((option, index) => {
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
                    <span className="flex min-w-0 items-center gap-3">
                      <span className="keycap shrink-0" aria-hidden="true">
                        {index + 1}
                      </span>
                      <span className="flex min-w-0 flex-col gap-1">
                        <span className={`t-small font-medium leading-snug ${active ? 'text-ink' : 'text-charcoal'}`}>{option.label}</span>
                        {option.note && <span data-prep-anchor="" className="t-small leading-snug text-slate">{option.note}</span>}
                      </span>
                    </span>
                    {active && <Check className="h-4 w-4 shrink-0 text-ink" strokeWidth={2.25} aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
            {sheet && <CostSheetCard sheet={sheet} />}
              </>
            ) : undefined
          }
        >
          <div className="flex flex-col gap-2">
            <Eyebrow>{label}</Eyebrow>
            <PageTitle data-anchor-line="">{anchor}</PageTitle>
            {conditions.length > 0 && (
              <ul data-huddle-targets="" className="mt-1 flex flex-wrap gap-2">
                {conditions.map((item) => (
                  <li key={item.signal} data-signal={item.signal} className="whitespace-nowrap rounded-full border border-hairline bg-paper px-3 py-1 t-small font-medium text-ink">
                    {item.retest && <span className="text-slate">{retestLabel} · </span>}
                    {item.label}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <ol className="flex flex-col gap-4" aria-label="Your team">
            {rvpLines.length > 0 && <HuddleLine member={rvp} lines={rvpLines} />}
            {legal && <HuddleLine member={legal.member} lines={[legal.line]} data-legal-line="" />}
            {/* Meera once (2026-12-20, redesign spec 4.7): her one bubble asks, and after the pick the same bubble
                answers, so the question is never said twice and the right column holds only the picks. */}
            {ask && <HuddleLine member={se} lines={[reply || ask]} live data-se-line={reply ? 'answer' : 'ask'} />}
          </ol>
        </HuddleSplitLayout>
        <div className="mt-6 flex flex-col gap-1 sm:hidden empty:hidden">{footer}</div>
        <div data-phone-dock="" className="phone-dock phone-dock-card mt-6 flex flex-col gap-3 border-t border-hairline pt-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="hidden min-w-0 sm:block">{footer}</div>
          <button type="button" className="btn-primary w-full shrink-0 whitespace-nowrap sm:w-auto sm:px-10" onClick={onWalkIn} disabled={!ready}>
            <span>{walkIn}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
            {/* No keycap on a disabled action (Round 10, A-015): it shows once Walk in is live. */}
            {ready && <span className="hidden rounded-xs bg-paper/15 px-1.5 py-0.5 t-small font-medium text-paper sm:inline">Enter</span>}
          </button>
        </div>
      </section>
    </div>
  );
}

/** One teammate speaking: their face, their first name, their words. No chips, no status. */
function HuddleLine({
  member,
  lines,
  live = false,
  'data-se-line': seLine,
  'data-legal-line': legalLine
}: {
  member: PodMember;
  lines: string[];
  live?: boolean;
  'data-se-line'?: string;
  'data-legal-line'?: string;
}) {
  return (
    <li className="flex items-start gap-3" aria-live={live ? 'polite' : undefined} data-se-line={seLine} data-legal-line={legalLine}>
      <RolePortrait assignment={member.assignment} size="md" />
      <div className="flex min-w-0 flex-col gap-1">
        <p className="text-small font-medium text-slate">
          <span className="font-medium text-ink">{member.shortName}</span> · {member.roleTag}
        </p>
        {lines.map((line) => (
          <p key={line} className="t-body leading-relaxed text-ink">
            {line}
          </p>
        ))}
      </div>
    </li>
  );
}

/** The SE's cost sheet: three rows, tap the one Finance would send back; the verdict says why in one line. */
function CostSheetCard({ sheet }: { sheet: NonNullable<Parameters<typeof Huddle>[0]['sheet']> }) {
  const [tapped, setTapped] = useState<number | null>(null);
  return (
    <div data-cost-sheet="" className="flex flex-col gap-2 rounded-tile border border-hairline bg-paper p-3">
      <p className="flex items-center justify-between gap-2 text-small font-medium text-slate">
        <span>{sheet.title}</span>
        {/* A sheet handed to you in the corridor (2026-12-21, Benney's Nano Banana batch 2). */}
        <img data-sheet-clip="" {...spotArt('huddle-clip')} alt="" aria-hidden="true" className="-my-2 h-10 w-10 shrink-0 object-contain" />
      </p>
      <p className="t-small font-medium text-ink">{sheet.ask}</p>
      <ul className="flex flex-col gap-1" role="group" aria-label={sheet.ask}>
        {sheet.rows.map((row, index) => {
          const picked = tapped === index;
          const reveal = tapped !== null && index === sheet.wrong;
          return (
            <li key={row.label}>
              <button
                type="button"
                data-sheet-row=""
                disabled={tapped !== null}
                onClick={() => setTapped(index)}
                className={`flex w-full items-baseline justify-between gap-3 rounded-xs border px-3 py-2 text-left transition-colors duration-pop ${
                  reveal ? 'border-leak bg-leak-soft/40' : picked ? 'border-ink' : 'border-hairline hover:border-rule-strong'
                }`}
              >
                <span className="shrink-0 text-small font-medium text-slate">{row.label}</span>
                <span className="t-small tabular-nums text-ink">{row.value}</span>
              </button>
            </li>
          );
        })}
      </ul>
      {tapped !== null && (
        <p data-sheet-verdict="" aria-live="polite" className="t-small text-charcoal">
          <span className={`font-medium ${tapped === sheet.wrong ? 'text-profit-ink' : 'text-ink'}`}>{tapped === sheet.wrong ? sheet.right : sheet.notThat}</span> {sheet.why}
        </p>
      )}
    </div>
  );
}
