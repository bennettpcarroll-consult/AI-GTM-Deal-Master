'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Loading } from '@/components/ui';
import { useAppState } from '@/lib/use-app-state';

/** How enterprise AI is bought now, against how it used to be. */
const SHIFT = [
  ['Pilots', 'P&L'],
  ['Seats', 'Consumption'],
  ['One champion', 'Veto committee']
] as const;

/**
 * The front door. Every visitor lands here, returning learners included. One promise, the market
 * shift from A to B, one action. Nothing else.
 */
export default function FrontDoor() {
  const { state } = useAppState();
  if (!state) return <Loading />;
  const returning = state.trajectories.length > 0;

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[1120px] flex-col px-6 pb-10 pt-8 sm:px-10">
      <span className="font-display text-[17px] font-extrabold">Deal Master</span>

      <div className="grid flex-1 content-center gap-y-14 py-16 lg:grid-cols-[1.1fr_1fr] lg:gap-x-24 lg:gap-y-12">
        <h1 className="hero lg:col-start-1 lg:row-start-1 lg:self-end">
          Own GTM
          <br />
          <span className="text-brand">in the AI era.</span>
        </h1>

        <ul className="shift lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-center" aria-label="How AI is bought now">
          {SHIFT.map(([from, to], i) => (
            <li key={to} style={{ '--d': `${250 + i * 450}ms` } as React.CSSProperties}>
              <s>
                <span className="sr-only">Not </span>
                {from}
              </s>
              <strong>{to}</strong>
            </li>
          ))}
        </ul>

        <Link
          href={returning ? '/path' : '/start'}
          className="btn-lit lg:col-start-1 lg:row-start-2 lg:w-auto lg:self-start lg:justify-self-start lg:px-10"
        >
          {returning ? 'Continue my path' : 'Enter the deal room'} <ArrowRight className="h-5 w-5" aria-hidden="true" />
        </Link>
      </div>
    </main>
  );
}
