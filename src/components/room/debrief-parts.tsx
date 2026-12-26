import { useEffect, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import type { PodMember } from '@/lib/account-pod';
import type { CoachRead } from '@/lib/coach-read';
import { loadCurriculum } from '@/lib/curriculum/load';
import { fillBoard } from '@/lib/deal-board';
import type { MutualPlan } from '@/lib/mutual-plan';
import type { ArchetypeAssignment } from '@/lib/role-archetypes';
import { MOTION } from '@/lib/tokens';
import { RolePortrait } from '../reveal/role-portrait';
import { useReducedMotion } from '../reveal/use-reveal';

/** The line that won the meeting, in the buyer's own words, where the result is read. The record below keeps the full board. */
export function WonQuote({ quote, name, role, face }: { quote: string; name: string; role: string; face: ArchetypeAssignment | null }) {
  return (
    <figure data-won-quote="" className="flex items-start gap-4">
      {/* On a phone the same face is in the row just under the quote, so the words get the width. */}
      {face && (
        <span className="hidden sm:block">
          <RolePortrait assignment={face} size="lg" posture="leaning_in" />
        </span>
      )}
      <div className="flex min-w-0 flex-col gap-1">
        <blockquote className="t-spoken text-ink">“{quote}”</blockquote>
        <figcaption className="t-small text-slate">
          <span className="font-medium text-ink">{name}</span>
          {role && role !== name ? ` · ${role}` : ''}
        </figcaption>
      </div>
    </figure>
  );
}

/** One line from the room once the door has closed (after-you-left.ts). */
export function DoorCloses({ name, line }: { name: string; line: string }) {
  return (
    <p data-door-closes="" className="border-l-2 border-hairline pl-4 t-body text-charcoal">
      <span className="t-small font-medium text-slate">{fillBoard(loadCurriculum().room.after.label, { name })}</span>
      <br />“{line}”
    </p>
  );
}

/** The plan agreed as meeting 7 closed, first step to go-live, and what a late step cost. */
export function PlanStrip({ plan }: { plan: MutualPlan }) {
  const words = loadCurriculum().room.plan;
  // The plan was placed back from go-live, so it reads forward the other way round.
  const steps = [...plan.order].reverse();
  return (
    <div data-plan-strip="" className="flex flex-col gap-2">
      <p className="t-small text-slate">
        <span className="font-medium text-ink">{words.title}</span> · {plan.late ? words.late[plan.late as 'test' | 'legal' | 'approvals'].replace('{n}', String(plan.slip)) : words.holds}
      </p>
      <ol className="flex flex-wrap items-center gap-x-1 gap-y-2">
        {steps.map((step) => (
          <li key={step} data-plan-strip-step={step} className="flex items-center gap-1">
            <span className={`rounded-full px-3 py-1 text-small font-medium ${plan.late === step ? 'bg-leak-soft text-leak-ink' : 'border border-hairline bg-paper text-ink'}`}>{words.steps[step]}</span>
            <ChevronRight className="h-4 w-4 shrink-0 text-slate" aria-hidden="true" />
          </li>
        ))}
        <li className="rounded-full bg-deep px-3 py-1 text-small font-medium text-ink">{words.go_live}</li>
      </ol>
    </div>
  );
}

/** Your VP in the corridor: what earned it or turned it, what the buyer took from it, and what to do next time. */
export function VpRead({ coach, vp, nameOf, quoted, ended }: { coach: CoachRead; vp: PodMember; nameOf: (speaker: string) => string; quoted: string | null; ended: boolean }) {
  const words = loadCurriculum().room.coach;
  // The line already quoted above the read is not read out again.
  const heard = quoted && coach.heard === `“${quoted}”` ? null : coach.heard;
  return (
    <div className="flex items-start gap-4 rounded-panel border border-hairline bg-coolPaper p-4 lg:p-5">
      <RolePortrait assignment={vp.assignment} size="lg" />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <h2 className="t-small font-medium text-ink">
          {vp.shortName} <span className="text-slate">· {vp.roleTag}</span>
        </h2>
        <p className="t-body text-ink">
          <span className="text-slate">{coach.won ? words.earned : words.turned}</span> “{coach.move}”
        </p>
        {heard && (
          <p className="t-body text-ink">
            <span className="text-slate">{fillBoard(words.heard, { name: nameOf(coach.by) })}</span> {heard}
          </p>
        )}
        <p data-coach-next="" className="t-body font-medium text-ink">
          <span className="font-normal text-slate">{words.next}</span> {coach.next}
          {coach.returnsWith && !ended && (
            <span data-coach-returns="" className="text-caution-ink"> {fillBoard(words.returns, { name: nameOf(coach.returnsWith) })}</span>
          )}
        </p>
      </div>
    </div>
  );
}

/** Proof that went up a level reads what it was for a beat, then settles on what it is. */
export function Settles({ from, to }: { from: string | null; to: string }) {
  const reduced = useReducedMotion();
  const [landed, setLanded] = useState(!from || from === to);
  useEffect(() => {
    if (landed) return;
    const timer = window.setTimeout(() => setLanded(true), MOTION.dur.scene * 2);
    return () => window.clearTimeout(timer);
  }, [landed]);
  const now = landed || reduced;
  return (
    <span data-settles={from && from !== to ? '' : undefined} className={from && now && !reduced ? 'animate-pop' : ''}>
      <span className="sr-only">{to}</span>
      <span aria-hidden="true">{now ? to : from}</span>
    </span>
  );
}
