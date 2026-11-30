'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Loading } from '@/components/ui';
import { useAppState } from '@/lib/use-app-state';

/** Why train: the stakes for the seller, not the mechanics of the shift. */
const LINKEDIN = 'https://www.linkedin.com/in/bennett-carroll-05a0083b/';
const PNP = 'https://profitnotpilot.com/about';
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

const WHY = [
  ['Stay relevant', 'Evolve your sales process.'],
  ['Level up', 'Master how AI gets bought across the whole stack.'],
  ['Land your dream seat', 'At companies defining the new future.']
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
 * stakes, one action, three reasons. The brand is the marque; the promise is the subhead. Three marker strokes (a circle, an arrow, an unfinished line)
 * make it read as a strategy wall mid-thought: a chapter of a longer shift, not a finished brochure.
 */
export default function FrontDoor() {
  const { state } = useAppState();
  if (!state) return <Loading />;
  const returning = state.trajectories.length > 0;

  return (
    <main className="board relative isolate mx-auto flex min-h-dvh w-full max-w-[1440px] flex-col px-6 pb-10 pt-8 sm:px-10 lg:px-16">
      <section className="flex flex-1 flex-col justify-center gap-10 py-14 lg:gap-20 lg:py-20">
        <hgroup className="flex flex-col gap-4 sm:gap-6">
          <p className="t-label">For Sellers and Revenue Leaders</p>
          <h1 className="marque">Deal Master</h1>
          <p className="marque-sub">
            <span className="relative mr-[0.1em] inline-block">
              Own GTM
              <svg className="mark mark-circle" viewBox="0 0 400 150" preserveAspectRatio="none" aria-hidden="true">
                <Ink id="ink-circle" />
                <path
                  pathLength={1}
                  stroke="url(#ink-circle)"
                  d="M58 34 C150 6 330 8 378 52 C410 84 360 128 250 138 C140 148 30 132 18 92 C8 58 60 30 140 22"
                />
              </svg>
            </span>{' '}
            <span className="text-brand">in the AI era.</span>
          </p>
        </hgroup>

        <div className="flex">
          <div className="relative w-full sm:w-auto">
            <svg className="mark mark-arrow" viewBox="0 0 72 130" aria-hidden="true">
              <Ink id="ink-arrow" />
              <path pathLength={1} stroke="url(#ink-arrow)" d="M58 4 C14 18 4 86 60 104" />
              <path pathLength={1} stroke="url(#ink-arrow)" className="head" d="M44 90 L62 104 L44 118" />
            </svg>
            <Link
              href={returning ? '/path' : '/start'}
              className="btn-lit sm:w-auto sm:px-10"
            >
              {returning ? 'Continue my path' : 'Enter the deal room'} <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </Link>
          </div>
        </div>
        <p className="t-small -mt-6 lg:-mt-16">Scripted buyer rooms · Graded on verbatim evidence · Free</p>
      </section>

      <section aria-label="Why train" className="relative">
        <svg className="mark mark-line" viewBox="0 0 1000 24" preserveAspectRatio="none" aria-hidden="true">
          <Ink id="ink-line" />
          <path pathLength={1} stroke="url(#ink-line)" d="M2 12 C200 8 420 16 640 11 C700 10 740 12 790 12" />
          <path className="dash" stroke="#5e6672" d="M800 12 L980 12" />
          <path className="tip" stroke="#5e6672" d="M970 5 L986 12 L970 19" />
        </svg>
        <ol className="why">
          {WHY.map(([title, line], i) => (
            <li key={title} style={{ '--d': `${900 + i * 160}ms` } as React.CSSProperties}>
              <strong>{title}</strong>
              <span className="t-small">{line}</span>
            </li>
          ))}
        </ol>
      </section>

      {/* Who's behind it: the same face and links as profitnotpilot.com, so X traffic meets the person it followed */}
      <footer className="mt-24 flex items-center justify-between gap-6 border-t border-rule pt-8">
        <div className="flex items-center gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`${BASE}/benney.jpg`} alt="Benney" width={48} height={48} className="h-12 w-12 shrink-0 rounded-full bg-[#1c2630] object-cover" />
          <div>
            <p className="t-item">Built by Benney</p>
            <p className="t-small">
              Ex-Google AI lead ·{' '}
              <a href={PNP} target="_blank" rel="noreferrer" className="whitespace-nowrap underline decoration-rule-strong underline-offset-2 hover:text-ink">
                Profit, Not Pilot
              </a>
            </p>
          </div>
        </div>
        <a href={LINKEDIN} target="_blank" rel="noreferrer" className="btn-quiet btn-small shrink-0">Connect</a>
      </footer>
    </main>
  );
}
