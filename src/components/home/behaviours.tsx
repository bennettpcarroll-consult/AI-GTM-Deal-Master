'use client';

import { useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import type { FigurePose } from '@/lib/figures';
import { Actor, useSeen } from './stage';

export interface BehavioursProps {
  headline: string[];
  choose: string;
  record: string;
  people: number[];
  ways: { name: string; pose: FigurePose; then: string; earns: string; proven?: boolean }[];
}

/** How you sell changes how they buy: three behaviours, the same five people, and what each earns on the deal record. It opens on the pitch, then shows asking. */
export function Behaviours({ headline, choose, record, people, ways }: BehavioursProps) {
  const [way, setWay] = useState(0);
  const held = useRef(false);
  const row = useRef<HTMLDivElement>(null);
  const seen = useSeen(row, 0.35);
  const { pose, then, earns, proven } = ways[way]!;

  useEffect(() => {
    if (!seen) return;
    const turn = window.setTimeout(() => !held.current && setWay(1), 2600);
    return () => window.clearTimeout(turn);
  }, [seen]);

  return (
    <section className="fd-behaviours">
      <h2 className="t-title fd-scene">
        {headline[0]} <br />
        {headline[1]}
      </h2>
      <div ref={row} className="fd-row" data-pose={pose}>
        {people.map((person, index) => (
          <Actor key={person} person={person} angle="front" frame={{ left: 12 + index * 19, top: 2, width: 25 }} pose={pose} delay={Math.abs(index - 2) * 120} warm={seen ? ways.map((item) => item.pose) : []} />
        ))}
      </div>
      <div className="relative z-10 pb-6" aria-live="polite">
        <div key={way} className="animate-rise">
          <p className="t-title text-ink">{then}</p>
          {/* What a meeting is graded on: only what the buyer said counts. */}
          <p className="t-body flex flex-wrap items-center justify-center gap-x-2 pt-2 text-slate" data-record={proven ? 'proven' : 'open'}>
            {record}
            <span className={proven ? 'inline-flex items-center gap-1 font-medium text-profit-ink' : 'font-medium text-ink'}>
              {proven && <Check className="h-4 w-4 shrink-0" strokeWidth={3} aria-hidden="true" />}
              {earns}
            </span>
          </p>
        </div>
      </div>
      <div className="fd-ways" role="group" aria-label={choose}>
        {ways.map(({ name }, index) => (
          <button
            key={name}
            type="button"
            aria-pressed={index === way}
            onClick={() => {
              held.current = true;
              setWay(index);
            }}
          >
            {name}
          </button>
        ))}
      </div>
    </section>
  );
}
