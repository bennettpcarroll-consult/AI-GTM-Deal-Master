'use client';

import { Fragment } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Loading } from '@/components/ui';
import { useAppState } from '@/lib/use-app-state';
import { Masthead } from '@/components/masthead';
import { HeroSandbox } from '@/components/home/hero-sandbox';
import { Mark } from '@/components/logo';
import { COLOR } from '@/lib/tokens';

/** Why train: the stakes for the seller, not the mechanics of the shift. */

const FACTS = ['Simulated sales training.', 'Learn what makes & breaks enterprise AI deals.', 'Free'] as const;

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
        <stop offset="0" stopColor={COLOR['brand-ink'].orange} />
        <stop offset="0.5" stopColor={COLOR['brand-ink'].pink} />
        <stop offset="1" stopColor={COLOR['brand-ink'].violet} />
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
    <main className="board page">
      {/* Who it's for on the left, who's behind it on the right (Benney's card lives on /connect) */}
      <Masthead
        start={
          <p className="t-label inline-flex min-w-0 items-center gap-3">
            <Mark className="h-8 w-8" /> For Sellers and Revenue Leaders
          </p>
        }
        end={{ href: '/connect', label: 'Connect' }} />
      {returning && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-panel border border-hairline bg-paper px-4 py-3 shadow-sm">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-profit" aria-hidden="true" />
            <span className="t-small font-semibold text-ink">Active territory in progress</span>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/start"
              className="rounded-full border border-hairline bg-paper px-3 py-1.5 t-chip font-semibold text-charcoal transition hover:bg-deep"
            >
              Switch territory
            </Link>
            <Link
              href="/path"
              className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-1.5 t-chip font-semibold text-white transition hover:bg-charcoal"
            >
              Resume drill
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      )}
      <section className="flex flex-1 flex-col justify-center gap-stack py-section">
        <hgroup className="flex flex-col gap-4 sm:gap-6">
          <h1 className="marque">Deal Master</h1>
          <p className="marque-sub">
            <span className="circled relative inline-block">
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
            <span className="text-gradient">in the AI era.</span>
          </p>
        </hgroup>

        <div className="flex flex-col items-start gap-4">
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
          {/* Breaks only between the three facts, balanced, so no word is left alone on a phone */}
          <p className="t-small [text-wrap:balance]">
            {FACTS.map((fact, i) => (
              <Fragment key={fact}>
                {i > 0 && ' '}
                <span className="whitespace-nowrap">{fact}</span>
              </Fragment>
            ))}
          </p>
        </div>
      </section>

      <section aria-label="Why train" className="relative">
        <svg className="mark mark-line" viewBox="0 0 1000 24" preserveAspectRatio="none" aria-hidden="true">
          <Ink id="ink-line" />
          <path pathLength={1} stroke="url(#ink-line)" d="M2 12 C200 8 420 16 640 11 C700 10 740 12 790 12" />
          <path className="dash" stroke={COLOR.slate} d="M800 12 L996 12" />
          <path className="tip" stroke={COLOR.slate} d="M985 5 L999 12 L985 19" />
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

      <HeroSandbox />
    </main>
  );
}
