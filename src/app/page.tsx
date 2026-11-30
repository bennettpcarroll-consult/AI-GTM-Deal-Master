'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Loading } from '@/components/ui';
import { useAppState } from '@/lib/use-app-state';

/** Why train: the stakes for the seller, not the mechanics of the shift. */
const WHY = [
  ['Stay relevant', 'Before evolution makes your skills redundant.'],
  ['Level up', 'Master how AI gets bought.'],
  ['Land the dream seat', 'At companies defining the new future.']
] as const;

/** The brand gradient, shared by every hand-drawn mark. */
function Ink({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#d9480f" />
        <stop offset="0.5" stopColor="#c2255c" />
        <stop offset="1" stopColor="#7048e8" />
      </linearGradient>
    </defs>
  );
}

/**
 * The front door. Every visitor lands here, returning learners included. One promise, one line of
 * stakes, one action, three reasons. Three marker strokes (a circle, an arrow, an unfinished line)
 * make it read as a strategy wall mid-thought: a chapter of a longer shift, not a finished brochure.
 */
export default function FrontDoor() {
  const { state } = useAppState();
  if (!state) return <Loading />;
  const returning = state.trajectories.length > 0;

  return (
    <main className="board relative isolate mx-auto flex min-h-dvh w-full max-w-[1440px] flex-col px-6 pb-10 pt-8 sm:px-10 lg:px-16">
      <header className="flex items-center justify-between">
        <span className="t-brand">Deal Master</span>
        <span className="t-label">Chapter 01</span>
      </header>

      <section className="flex flex-1 flex-col justify-center gap-8 py-14 sm:gap-10 lg:py-20">
        <h1 className="hero">
          Own GTM
          <br />
          <span className="text-brand">
            in the{' '}
            <span className="relative inline-block">
              AI era.
            <svg className="mark mark-circle" viewBox="0 0 400 150" preserveAspectRatio="none" aria-hidden="true">
              <Ink id="ink-circle" />
              <path
                pathLength={1}
                stroke="url(#ink-circle)"
                d="M58 34 C150 6 330 8 378 52 C410 84 360 128 250 138 C140 148 30 132 18 92 C8 58 60 30 140 22"
              />
              </svg>
            </span>
          </span>
        </h1>

        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:gap-10">
          <p className="t-heading">Enterprise selling has changed.</p>
          <div className="relative">
            <svg className="mark mark-arrow" viewBox="0 0 120 60" aria-hidden="true">
              <Ink id="ink-arrow" />
              <path pathLength={1} stroke="url(#ink-arrow)" d="M6 10 C40 2 84 8 104 40" />
              <path pathLength={1} stroke="url(#ink-arrow)" className="head" d="M88 34 L105 44 L110 24" />
            </svg>
            <Link
              href={returning ? '/path' : '/start'}
              className="btn-lit sm:w-auto sm:px-10"
            >
              {returning ? 'Continue my path' : 'Enter the deal room'} <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section aria-label="Why train" className="relative">
        <svg className="mark mark-line" viewBox="0 0 1000 24" preserveAspectRatio="none" aria-hidden="true">
          <Ink id="ink-line" />
          <path pathLength={1} stroke="url(#ink-line)" d="M2 12 C200 8 420 16 640 11 C700 10 740 12 790 12" />
          <path className="dash" stroke="#5e6672" d="M800 12 L980 12" />
          <path className="tip" stroke="#5e6672" d="M970 5 L986 12 L970 19" />
        </svg>
        <span className="t-label absolute right-0 top-8 hidden lg:block">Next chapter</span>
        <ol className="why">
          {WHY.map(([title, line], i) => (
            <li key={title} style={{ '--d': `${900 + i * 160}ms` } as React.CSSProperties}>
              <span className="t-label">0{i + 1}</span>
              <strong>{title}</strong>
              <span className="t-small">{line}</span>
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}
