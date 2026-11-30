'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Award, Check, ChevronDown, Lock } from 'lucide-react';
import { AppShell } from '@/components/app-shell';
import { Glyph } from '@/components/glyph';
import { play } from '@/components/sound';
import { PillarIcon } from '@/components/pillar-icon';
import { Loading } from '@/components/ui';
import { PILLAR_BAND } from '@/lib/brand';
import { loadCurriculum } from '@/lib/curriculum/load';
import type { Tier } from '@/lib/curriculum/schema';
import { pathFor, progressBeat, type PathNode, type PillarPath, type ProgressBeat } from '@/lib/path';
import { setReviewer, tierUnlocked } from '@/lib/store';
import { useAppState } from '@/lib/use-app-state';

/** Zig-zag offsets so the path reads as a trail, not a list. */
// Path buttons press their inner face, never the link itself: a link that moves under the pointer on press can swallow the click.
const OFFSETS = ['0px', '48px', '-40px', '24px', '-24px', '40px'];

export default function PathPage() {
  const { state, update } = useAppState();
  const curriculum = loadCurriculum();
  const ready = Boolean(state);
  // The progress beat: a finished step arrives here as ?done=<its href>. The link is read once and
  // cleared, so a refresh or a back tap never replays it.
  const [doneHref, setDoneHref] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(true);
  useEffect(() => {
    const done = new URLSearchParams(window.location.search).get('done');
    if (!done) return;
    window.history.replaceState(null, '', window.location.pathname);
    setDoneHref(done);
    setRevealed(false);
  }, []);
  const activeTrajectory = state?.trajectories.find((candidate) => candidate.id === state.activeTrajectoryId);
  const beat: ProgressBeat | null = state && activeTrajectory ? progressBeat(pathFor(curriculum, state, activeTrajectory), doneHref) : null;
  const playing = Boolean(beat);
  useEffect(() => {
    if (!playing) return;
    // A beat to see where you were, then the step fills, the bar moves and the next step unlocks.
    const timer = window.setTimeout(() => {
      setRevealed(true);
      play('tick', state?.sound !== false);
    }, 450);
    return () => window.clearTimeout(timer);
    // Runs once per beat.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing]);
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
  // Before the beat plays, the finished step still looks open and the next step still looks locked.
  const held = Boolean(beat) && !revealed;
  const staged = (node: PathNode): PathNode =>
    !held || !beat ? node : node.key === beat.node.key && node.href === beat.node.href ? { ...node, state: 'open' } : node.state === 'current' ? { ...node, state: 'locked' } : node;
  // "Start" only before the first step is played. After that the marker says "Up next".
  const fresh = !allNodes.some(({ nodes }) => nodes.some((node) => node.state === 'done'));
  return (
    <AppShell state={state} trajectory={trajectory}>
      {/* The path opens straight on the pillars: no daily goal, no optional side quests. Reps live in their own tab. */}
      {state.reviewer && (
        <p className="t-small -mt-1 mb-4 flex items-center justify-between gap-3 rounded-full bg-deep px-4 py-2 font-semibold text-ink">
          Reviewer mode · all pillars open
          <button type="button" className="underline underline-offset-2" onClick={() => update((current) => setReviewer(current, false))}>
            Exit
          </button>
        </p>
      )}
      {allNodes.map(({ tier, pillar, nodes }, pillarIndex) => {
        const rubric = curriculum.rubrics[tier];
        const unlocked = tierUnlocked(trajectory, tier, state.reviewer);
        const passedSteps = nodes.filter((node) => node.state === 'done').length;
        const complete = passedSteps === nodes.length;
        const pillarCurrent = nodes.find((node) => node.state === 'current');
        const stage = pillar?.stage ?? rubric.transition_banner.title;
        const trail = (
          <ol className="mt-8 flex flex-col items-center gap-6">
            {nodes.map((node, index) => (
              <li
                key={node.key}
                className="flex flex-col items-center gap-2.5"
                style={{ transform: `translateX(${OFFSETS[index] ?? '0px'})` }}
              >
                <PathButton node={staged(node)} fresh={fresh} beat={beat?.node.key === node.key && beat.tier === tier ? 'done' : node.state === 'current' && beat ? 'next' : undefined} />
                {/* The label is part of the target too: a tap on the name opens the step, like a tap on the node. */}
                {staged(node).state === 'locked' ? (
                  <span className="max-w-[208px] text-balance text-center t-body font-semibold leading-snug text-slate">{node.title}</span>
                ) : (
                  <Link
                    href={node.href}
                    tabIndex={-1}
                    aria-hidden="true"
                    className={`max-w-[208px] text-balance text-center t-body leading-snug ${staged(node).state === 'current' ? 'font-bold text-ink' : 'font-semibold text-charcoal'}`}
                  >
                    {node.title}
                  </Link>
                )}
              </li>
            ))}
          </ol>
        );

        if (!unlocked || complete) {
          // Finished and locked pillars fold to one short line: number, role and a state symbol. Order says what unlocks next.
          return (
            <details key={tier} className={`group ${pillarIndex === 0 ? '' : 'mt-3'}`}>
              <summary
                className="flex cursor-pointer list-none items-center gap-3.5 rounded-panel bg-deep p-3.5 [&::-webkit-details-marker]:hidden"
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
                  <span className={`t-body font-bold ${complete ? 'text-ink' : 'text-charcoal'}`}>{rubric.role_title}</span>
                </span>
                <ChevronDown className="h-4 w-4 text-slate transition group-open:rotate-180" aria-hidden="true" />
              </summary>
              {trail}
            </details>
          );
        }

        return (
          <section key={tier} className={pillarIndex === 0 ? '' : 'mt-8'} aria-labelledby={`pillar-${tier}`}>
            {/* The unit header: the one element at the top. Where you are (pillar and title) and how far through the course,
                on a solid band in the pillar's own colour. The next step is the gradient node below it, not a second button. */}
            <header className="rounded-panel p-5 text-white" style={{ background: PILLAR_BAND[tier as Tier] }}>
              <div className="flex items-start gap-3.5">
                <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                  {/* Steps done in this pillar, so progress reads as a number as well as a bar. It counts up with the beat. */}
                  <p className="t-label text-white/80">
                    Pillar {rubric.pillar} · {rubric.role_title} ·{' '}
                    <span className="tabular-nums text-white">
                      {held && beat?.tier === tier ? beat.before : passedSteps}/{nodes.length}
                    </span>
                  </p>
                  <h2 id={`pillar-${tier}`} className="t-heading text-white">
                    {stage}
                  </h2>
                </div>
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/15 text-white" aria-hidden="true">
                  <PillarIcon name={rubric.icon} className="h-5 w-5" />
                </span>
              </div>
              <CourseSegments pillars={allNodes} held={held && beat ? { tier: beat.tier, value: beat.before } : undefined} />
            </header>
            {trail}
          </section>
        );
      })}

      <section
        className="mt-3 flex items-center gap-3.5 rounded-panel border-2 border-dashed border-rule-strong p-3"
        aria-label={trajectory.finalReview?.passed ? 'Certificate earned' : 'Certificate, earned after the final review'}
      >
        <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${trajectory.finalReview?.passed ? 'bg-profit text-white' : 'bg-deep text-slate'}`} aria-hidden="true">
          <Award className="h-5 w-5" />
        </span>
        <span className="flex flex-1 flex-col leading-tight">
          <span className="t-label">{trajectory.finalReview?.passed ? 'Earned' : 'After the final review'}</span>
          <span className="t-body font-bold text-charcoal">Deal playbook certificate</span>
        </span>
      </section>
    </AppShell>
  );
}

/** Course progress inside the unit header: one segment per pillar, filled by the steps done. */
function CourseSegments({ pillars, held }: { pillars: PillarPath[]; held?: { tier: Tier; value: number } }) {
  return (
    <div className="mt-4 flex gap-1.5">
      {pillars.map(({ tier, nodes }) => {
        // During a beat the finished pillar's segment starts one step back, then slides forward.
        const done = held?.tier === tier ? held.value : nodes.filter((node) => node.state === 'done').length;
        return (
          <span
            key={tier}
            className="block h-1.5 flex-1 overflow-hidden rounded-full bg-white/25"
            role="progressbar"
            aria-label={`Pillar 0${tier}`}
            aria-valuenow={done}
            aria-valuemin={0}
            aria-valuemax={nodes.length}
          >
            <span className="block h-full rounded-full bg-white transition-[width] duration-500 ease-out" style={{ width: `${Math.round((done / nodes.length) * 100)}%` }} />
          </span>
        );
      })}
    </div>
  );
}

function PathButton({ node, fresh, beat }: { node: PathNode; fresh: boolean; beat?: 'done' | 'next' }) {
  const size = 'h-[72px] w-[72px] rounded-full';
  const kindLabel = { lesson: 'Lesson', concept: 'Concept', drill: 'Drill', recap: 'Recap', review: 'Final review' }[node.kind];
  const label = `${kindLabel}: ${node.title}, ${node.state === 'current' ? (fresh ? 'start here' : 'up next') : node.state === 'open' ? 'open' : node.state}`;
  // Every node shows its topic. The state reads from the fill, plus a small badge for done and locked.
  const glyph = <Glyph name={node.glyph} className="h-[30px] w-[30px]" strokeWidth={node.state === 'current' ? 2.25 : 2} />;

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
      <Link href={node.href} aria-label={`${label}, practice again`} className={`group block ${size} ${beat === 'done' ? 'animate-pop' : ''}`}>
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
    // Open but not next (a skipped briefing, or every step in reviewer mode): playable, but neutral. Only the next step wears the action gradient.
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
    <span className={`relative flex scroll-mb-28 scroll-mt-20 flex-col items-center ${beat === 'next' ? 'animate-rise' : ''}`} data-current="true">
      <span className="t-label relative mb-3 whitespace-nowrap rounded-full border border-rule-strong bg-paper px-2.5 py-1 text-ink shadow-sm after:absolute after:left-1/2 after:top-full after:-ml-[5px] after:border-x-[5px] after:border-t-[5px] after:border-x-transparent after:border-t-rule-strong">
        {fresh ? 'Start' : 'Up next'}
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
