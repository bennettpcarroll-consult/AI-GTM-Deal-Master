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
    <main className="mx-auto flex min-h-dvh w-full max-w-[560px] flex-col px-5 pb-8 pt-8">
      <span className="font-display text-[17px] font-extrabold">Deal Master</span>

      <div className="flex flex-1 flex-col justify-center gap-10 py-12">
        <h1 className="t-display">
          Own GTM
          <br />
          <span className="text-brand">in the AI era.</span>
        </h1>

        <ul className="shift" aria-label="How AI is bought now">
          {SHIFT.map(([from, to], i) => (
            <li key={to} style={{ '--d': `${200 + i * 450}ms` } as React.CSSProperties}>
              <s>
                <span className="sr-only">Not </span>
                {from}
              </s>
              <strong>{to}</strong>
            </li>
          ))}
        </ul>

        <Link href={returning ? '/path' : '/start'} className="btn-lit">
          {returning ? 'Continue my path' : 'Enter the deal room'} <ArrowRight className="h-5 w-5" aria-hidden="true" />
        </Link>
      </div>
    </main>
  );
}
