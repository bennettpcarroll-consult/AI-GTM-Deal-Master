'use client';

import { useEffect, useRef, useState } from 'react';
import type { FigurePose } from '@/lib/figures';
import { Actor, useSeen } from './stage';

export interface BehavioursProps {
  headline: string[];
  choose: string;
  people: number[];
  ways: { name: string; pose: FigurePose; then: string }[];
}

/** How you sell changes how they buy: three behaviours, the same five people. It opens on the pitch, then shows asking. */
export function Behaviours({ headline, choose, people, ways }: BehavioursProps) {
  const [way, setWay] = useState(0);
  const held = useRef(false);
  const row = useRef<HTMLDivElement>(null);
  const seen = useSeen(row, 0.35);
  const { pose, then } = ways[way]!;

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
      <p className="t-title relative z-10 pb-6 text-ink" aria-live="polite">
        <span key={way} className="inline-block animate-rise">
          {then}
        </span>
      </p>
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
