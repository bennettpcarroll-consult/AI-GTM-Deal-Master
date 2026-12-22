'use client';

import { useEffect, useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { loadCurriculum } from '@/lib/curriculum/load';
import { planSettled, type MutualPlan, type PlanRow, type PlanStep } from '@/lib/mutual-plan';

/**
 * The mutual plan, in the dock as the meeting closes. The row of steps is the plan itself: time runs left to right (top
 * to bottom on a phone), go-live is fixed at the end, and each step you pick moves in front of the last one.
 */
export function PlanBeat({
  rows,
  nameFor,
  champion,
  plan,
  onPlan,
  onFinish
}: {
  rows: PlanRow[];
  nameFor: (role: string) => string;
  champion: string;
  /** Set once every step is placed. */
  plan: MutualPlan | null;
  onPlan: (order: PlanStep[]) => void;
  onFinish: () => void;
}) {
  const words = loadCurriculum().room.plan;
  const [placed, setPlaced] = useState<PlanStep[]>(plan?.order ?? []);
  const open = plan ? [] : rows.filter((row) => !placed.includes(row.step));
  const shown = [...open, ...[...placed].reverse().map((step) => rows.find((row) => row.step === step)!)];

  const place = (step: PlanStep) => {
    if (plan) return;
    const next = [...placed, step];
    // Steps that start together have no order between them, so the last ones place themselves.
    const order = planSettled(next) ? [...next, ...rows.map((row) => row.step).filter((other) => !next.includes(other))] : next;
    setPlaced(order);
    if (order.length === rows.length) onPlan(order);
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.repeat || document.querySelector('[role="dialog"]')) return;
      // Enter on a step presses that step; the room's own Enter waits until the plan is done.
      if (!plan && (event.key === 'Enter' || event.key === ' ')) return event.stopImmediatePropagation();
      const row = open[Number(event.key) - 1];
      if (!row) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      place(row.step);
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  });

  const result = plan && (plan.late ? words.late[plan.late as 'test' | 'legal' | 'approvals'].replace('{n}', String(plan.slip)) : words.holds);
  return (
    <section data-plan-beat="" aria-label={words.title} className="flex animate-rise flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3 px-1">
        <p aria-live="polite" className={`t-small font-medium ${plan?.late ? 'text-leak-ink' : plan ? 'text-profit-ink' : 'text-ink'}`}>
          {result || (placed.length === 0 ? words.ask.replace('{name}', champion) : words.before.replace('{step}', words.steps[placed.at(-1)!]))}
        </p>
        {plan && (
          <button type="button" data-finish="" onClick={onFinish} className="btn-ink-cta">
            <span>See your debrief</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
            <span className="hidden rounded-xs bg-paper/15 px-1.5 py-0.5 text-small font-medium text-paper sm:inline">Enter</span>
          </button>
        )}
      </div>
      <ol className="grid grid-cols-1 gap-2 lg:grid-cols-5 lg:gap-3">
        {shown.map((row) => {
          const at = open.indexOf(row);
          const late = plan?.late === row.step;
          const body = (
            <span className="flex min-w-0 flex-1 flex-col gap-1 text-left">
              <span className="t-small font-medium text-ink">{words.steps[row.step]}</span>
              <span className="text-small text-charcoal">{row.quote ? `${nameFor(row.owner!)}: “${row.quote}”` : words.unknown}</span>
            </span>
          );
          return (
            <li key={row.step} data-plan-step={row.step} className="flex">
              {at >= 0 ? (
                <button type="button" data-choice-card="" onClick={() => place(row.step)} className="choice w-full items-start gap-3 px-4 py-3">
                  <span className="keycap shrink-0" aria-hidden="true">{at + 1}</span>
                  {body}
                </button>
              ) : (
                <div className={`flex w-full animate-pop items-start gap-3 rounded-panel border px-4 py-3 ${!plan ? 'border-rule-strong bg-deep' : late ? 'border-leak/30 bg-leak-soft/60' : 'border-profit/30 bg-profit-soft/40'}`}>{body}</div>
              )}
            </li>
          );
        })}
        <li className="flex items-center gap-2 rounded-panel bg-deep px-4 py-3 t-small font-medium text-ink">
          <Check className="h-4 w-4 shrink-0 text-slate" aria-hidden="true" />
          {words.go_live}
        </li>
      </ol>
    </section>
  );
}
