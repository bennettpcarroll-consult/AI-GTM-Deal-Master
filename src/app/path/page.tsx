'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { ArrowRight, Award, Check, ChevronDown, Lock } from 'lucide-react';
import { AppShell } from '@/components/app-shell';
import { Glyph } from '@/components/glyph';
import { PillarIcon } from '@/components/pillar-icon';
import { Loading } from '@/components/ui';
import { PILLAR_TINT } from '@/lib/brand';
import { loadCurriculum } from '@/lib/curriculum/load';
import type { Tier } from '@/lib/curriculum/schema';
import { courseProgress, pathFor, type PathNode, type PillarPath } from '@/lib/path';
import { setReviewer, tierUnlocked } from '@/lib/store';
import { useAppState } from '@/lib/use-app-state';

/** Zig-zag offsets so the path reads as a trail, not a list. */
// Path buttons press their inner face, never the link itself: a link that moves under the pointer on press can swallow the click.
const OFFSETS = ['0px', '64px', '-48px', '24px', '-24px'];

export default function PathPage() {
  const { state, update } = useAppState();
  const curriculum = loadCurriculum();
  const ready = Boolean(state);
  useEffect(() => {
    // Land on the step that is up next, so returning to the path always answers "where am I".
    if (!ready) return;
    const current = document.querySelector('[data-current="true"]');
    if (!current) return;
    const { top, bottom } = current.getBoundingClientRect();
    if (top < 80 || bottom > window.innerHeight - 96) current.scrollIntoView({ block: 'nearest' });
  }, [ready]);
  if (!state) return <Loading />;
  const trajectory = state.trajectories.find((candidate) => candidate.id === state.activeTrajectoryId);

  if (!trajectory) {
    return (
      <AppShell state={state}>
        <div className="card mt-6 flex flex-col items-start gap-3 p-6">
          <h1 className="t-heading">No path yet</h1>
          <p className="t-body text-slate">Pick what you sell and who you sell to, and your path appears here.</p>
          <Link href="/start" className="btn-lit mt-2">
            Get started
          </Link>
        </div>
      </AppShell>
    );
  }

  const allNodes = pathFor(curriculum, state, trajectory);
  const course = courseProgress(allNodes);
  return (
    <AppShell state={state} trajectory={trajectory}>
      {/* The path opens straight on the pillars: no daily goal, no optional side quests. Reps live in their own tab. */}
      {state.reviewer && (
        <p className="t-small -mt-1 mb-4 flex items-center justify-between gap-3 rounded-full bg-people-soft px-4 py-2 font-semibold text-people-ink">
          Reviewer mode · all pillars open
          <button type="button" className="underline underline-offset-2" onClick={() => update((current) => setReviewer(current, false))}>
            Exit
          </button>
        </p>
      )}
      <CourseBar pillars={allNodes} />
      {allNodes.map(({ tier, pillar, nodes }, pillarIndex) => {
        const rubric = curriculum.rubrics[tier];
        const unlocked = tierUnlocked(trajectory, tier, state.reviewer);
        const passedSteps = nodes.filter((node) => node.state === 'done').length;
        const complete = passedSteps === nodes.length;
        const pillarCurrent = nodes.find((node) => node.state === 'current');
        const stage = pillar?.stage ?? rubric.transition_banner.title;
        const trail = (
          <ol className="mt-6 flex flex-col items-center gap-5">
            {nodes.map((node, index) => (
              <li
                key={node.key}
                className="flex flex-col items-center gap-2"
                style={{ transform: `translateX(${OFFSETS[index] ?? '0px'})` }}
              >
                <PathButton node={node} />
                <span
                  className={`max-w-[160px] text-center text-[13px] leading-tight ${
                    node.state === 'current' ? 'font-bold text-ink' : node.state === 'locked' ? 'font-semibold text-slate' : 'font-semibold text-charcoal'
                  }`}
                >
                  {node.title}
                </span>
              </li>
            ))}
          </ol>
        );

        if (!unlocked || complete) {
          // Finished and locked pillars fold to one short line: number, role and a state symbol. Order says what unlocks next.
          return (
            <details key={tier} className={`group ${pillarIndex === 0 ? '' : 'mt-2.5'}`}>
              <summary
                className="flex min-h-[60px] cursor-pointer list-none items-center gap-3 rounded-[18px] bg-deep px-3.5 py-2.5 [&::-webkit-details-marker]:hidden"
                aria-label={`Pillar ${rubric.pillar}, ${rubric.role_title}, ${complete ? 'complete' : 'locked'}`}
              >
                <span
                  className={`relative grid h-10 w-10 shrink-0 place-items-center rounded-xl ${complete ? 'bg-profit text-white' : 'bg-paper'}`}
                  style={complete ? undefined : { color: rubric.text_color }}
                  aria-hidden="true"
                >
                  {complete ? <Check className="h-5 w-5" strokeWidth={3} /> : <PillarIcon name={rubric.icon} className="h-5 w-5" />}
                  {!complete && (
                    <span className="absolute -bottom-1 -right-1 grid h-[18px] w-[18px] place-items-center rounded-full bg-paper text-slate ring-2 ring-deep">
                      <Lock className="h-2.5 w-2.5" strokeWidth={2.75} />
                    </span>
                  )}
                </span>
                <span className="flex flex-1 flex-col leading-tight">
                  <span className="t-label">Pillar {rubric.pillar}</span>
                  <span className={`text-[15px] font-bold ${complete ? 'text-ink' : 'text-charcoal'}`}>{rubric.role_title}</span>
                </span>
                <ChevronDown className="h-4 w-4 text-slate transition group-open:rotate-180" aria-hidden="true" />
              </summary>
              {trail}
            </details>
          );
        }

        return (
          <section key={tier} className={pillarIndex === 0 ? '' : 'mt-8'} aria-labelledby={`pillar-${tier}`}>
            <div className="flex items-center gap-4 rounded-[20px] p-4" style={{ background: PILLAR_TINT[tier as Tier] }}>
              <div className="flex flex-1 flex-col gap-1">
                <p className="t-label" style={{ color: rubric.text_color }}>
                  Pillar {rubric.pillar} · {rubric.role_title}
                </p>
                <h2 id={`pillar-${tier}`} className="t-heading">
                  {stage}
                </h2>
                <div className="mt-1.5 flex items-center gap-2.5">
                  <Meter value={passedSteps} max={nodes.length} label={`Pillar ${rubric.pillar} progress`} track="bg-paper" />
                  <span className="t-small shrink-0 font-semibold tabular-nums text-charcoal">
                    {passedSteps} of {nodes.length}
                  </span>
                </div>
              </div>
              <span className="grid h-12 w-12 shrink-0 place-items-center self-start rounded-2xl bg-paper" style={{ color: rubric.text_color }} aria-hidden="true">
                <PillarIcon name={rubric.icon} className="h-6 w-6" />
              </span>
            </div>
            {pillarCurrent && (
              <Link href={pillarCurrent.href} className="btn-lit mt-3">
                {course.done === 0 ? 'Start' : 'Continue'} <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </Link>
            )}
            {trail}
          </section>
        );
      })}

      <section
        className="mt-2.5 flex min-h-[60px] items-center gap-3 rounded-[18px] border-2 border-dashed border-rule-strong px-3.5 py-2.5"
        aria-label={trajectory.finalReview?.passed ? 'Certificate earned' : 'Certificate, earned after the final review'}
      >
        <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${trajectory.finalReview?.passed ? 'bg-profit text-white' : 'bg-deep text-slate'}`} aria-hidden="true">
          <Award className="h-5 w-5" />
        </span>
        <span className="flex flex-1 flex-col leading-tight">
          <span className="t-label">{trajectory.finalReview?.passed ? 'Earned' : 'After the final review'}</span>
          <span className="text-[15px] font-bold text-charcoal">Deal playbook certificate</span>
        </span>
      </section>
    </AppShell>
  );
}

/** A thin progress track. Completed progress is profit green everywhere, the same green as a done step. */
function Meter({ value, max, label, track = 'bg-deep' }: { value: number; max: number; label: string; track?: string }) {
  const percent = max === 0 ? 0 : Math.round((value / max) * 100);
  return (
    <span className={`block h-1.5 flex-1 overflow-hidden rounded-full ${track}`} role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={max}>
      <span className="block h-full rounded-full bg-profit transition-[width] duration-500 ease-out" style={{ width: `${percent}%` }} />
    </span>
  );
}

/** Where am I in the course: one segment per pillar, filled by the steps done. */
function CourseBar({ pillars }: { pillars: PillarPath[] }) {
  return (
    <div className="mb-5 flex items-center gap-3">
      <span className="t-label shrink-0">Course</span>
      <span className="flex flex-1 gap-1">
        {pillars.map(({ tier, nodes }) => (
          <Meter key={tier} value={nodes.filter((node) => node.state === 'done').length} max={nodes.length} label={`Pillar 0${tier}`} />
        ))}
      </span>
    </div>
  );
}

function PathButton({ node }: { node: PathNode }) {
  const size = node.kind === 'review' ? 'h-[88px] w-[88px] rounded-[28px]' : 'h-[76px] w-[76px] rounded-full';
  const kindLabel = { lesson: 'Lesson', concept: 'Concept', drill: 'Drill', recap: 'Recap', review: 'Final review' }[node.kind];
  const label = `${kindLabel}: ${node.title}, ${node.state === 'current' ? 'start here' : node.state === 'open' ? 'upcoming' : node.state}`;
  // Every node shows its topic. The state reads from the fill, plus a small badge for done and locked.
  const glyph = <Glyph name={node.glyph} className="h-8 w-8" strokeWidth={node.state === 'current' ? 2.25 : 2} />;

  if (node.state === 'locked') {
    return (
      <span className={`relative grid place-items-center border-2 border-dashed border-rule-strong bg-deep text-slate/50 ${size}`} role="img" aria-label={label}>
        {glyph}
        <Badge className="bg-paper text-slate ring-rule-strong">
          <Lock className="h-3 w-3" strokeWidth={2.5} />
        </Badge>
      </span>
    );
  }
  if (node.state === 'done') {
    return (
      <Link href={node.href} aria-label={`${label}, practice again`} className={`group block ${size}`}>
        <span className={`relative grid h-full w-full place-items-center bg-profit text-white shadow-[0_5px_0_#08734f] transition group-active:translate-y-[3px] group-active:shadow-[0_2px_0_#08734f] ${size}`}>
          {glyph}
          <Badge className="bg-paper text-profit-ink ring-profit">
            <Check className="h-3.5 w-3.5" strokeWidth={3.5} />
          </Badge>
        </span>
      </Link>
    );
  }
  if (node.state === 'open') {
    // Upcoming: open to play, but neutral. Only the next step wears the action gradient.
    return (
      <Link href={node.href} aria-label={label} className={`group block ${size}`}>
        <span className={`grid h-full w-full place-items-center border-[3px] border-rule-strong bg-paper text-slate shadow-[0_5px_0_#e5e7eb] transition group-hover:text-ink group-active:translate-y-[3px] ${size}`}>
          {glyph}
        </span>
      </Link>
    );
  }
  // You are here: the one gradient node, a halo, and a small marker above it.
  return (
    <span className="relative flex scroll-mb-28 scroll-mt-20 flex-col items-center" data-current="true">
      <span className="t-label relative mb-3 whitespace-nowrap rounded-full border border-rule-strong bg-paper px-2.5 py-1 text-ink shadow-sm after:absolute after:left-1/2 after:top-full after:-ml-[5px] after:border-x-[5px] after:border-t-[5px] after:border-x-transparent after:border-t-rule-strong">
        Up next
      </span>
      <Link href={node.href} aria-label={label} className={`group block ${size}`}>
        <span
          className={`action-lit grid h-full w-full place-items-center text-white transition group-active:translate-y-[3px] ${size}`}
          style={{ boxShadow: '0 5px 0 rgb(14 17 22 / 0.22), 0 0 0 8px rgb(121 80 242 / 0.14)' }}
        >
          {glyph}
        </span>
      </Link>
    </span>
  );
}

/** A small state badge on a node's lower right: a check when done, a padlock when locked. */
function Badge({ className, children }: { className: string; children: React.ReactNode }) {
  return (
    <span className={`absolute -bottom-0.5 -right-0.5 grid h-6 w-6 place-items-center rounded-full ring-2 ${className}`} aria-hidden="true">
      {children}
    </span>
  );
}
