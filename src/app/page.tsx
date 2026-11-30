'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Loading } from '@/components/ui';
import { useAppState } from '@/lib/use-app-state';

/** Why train: the stakes for the seller, not the mechanics of the shift. */
const WHY = [
  ['Stay relevant', 'Deals now run on a new AI stack. Don’t be the rep still selling the old one.'],
  ['Level up', 'Master how AI is really bought: P&L cases, consumption, veto committees.'],
  ['Land the dream seat', 'Top AI companies hire a handful of sellers. Be the one who stands out.']
] as const;

/**
 * The front door. Every visitor lands here, returning learners included. One promise, one line of
 * stakes, three reasons to train, one action. Nothing else.
 */
export default function FrontDoor() {
  const { state } = useAppState();
  if (!state) return <Loading />;
  const returning = state.trajectories.length > 0;

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[1120px] flex-col px-6 pb-10 pt-8 sm:px-10">
      <span className="t-brand">Deal Master</span>

      <div className="grid flex-1 content-center gap-y-14 py-16 lg:grid-cols-[1.1fr_1fr] lg:gap-x-24 lg:gap-y-12">
        <div className="flex flex-col gap-5 lg:col-start-1 lg:row-start-1 lg:self-end">
          <h1 className="hero">
            Own GTM
            <br />
            <span className="text-brand">in the AI era.</span>
          </h1>
          <p className="t-lede max-w-[30ch] font-semibold text-ink">
            AI is rewriting how every deal is bought. Get fluent, or get left behind.
          </p>
        </div>

        <Link
          href={returning ? '/path' : '/start'}
          className="btn-lit lg:col-start-1 lg:row-start-2 lg:w-auto lg:self-start lg:justify-self-start lg:px-10"
        >
          {returning ? 'Continue my path' : 'Enter the deal room'} <ArrowRight className="h-5 w-5" aria-hidden="true" />
        </Link>

        <ul className="why lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-center" aria-label="Why train">
          {WHY.map(([title, line], i) => (
            <li key={title} style={{ '--d': `${200 + i * 220}ms` } as React.CSSProperties}>
              <strong>{title}</strong>
              <span>{line}</span>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
