'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Actor, Backdrop, Camera, farSeat, nearSeat, prefersCalm, Table, useSeen, type RoomImage } from './stage';

export interface StackFloor {
  id: string;
  name: string;
  what: string;
  pays: string;
  learn: string;
  companies: string[];
  room: RoomImage;
  people: number[];
}
export interface StackBuildingProps {
  headline: string;
  sub: string;
  labels: { pays: string; learn: string; companies: string };
  start: string;
  /** Top floor first. */
  floors: StackFloor[];
}

const CHAIRS = [21, 42, 58, 79];
const SIZES = '(min-width: 761px) 64vw, 150vw';

/**
 * The AI stack as one building: compute on the ground floor, vertical agents at the top, a buying committee on every
 * floor. Left alone on a large screen, the lift rises a floor at a time; the first tap stops it.
 */
export function StackBuilding({ headline, sub, labels, start, floors }: StackBuildingProps) {
  const [open, setOpen] = useState(floors.length - 1);
  const [held, setHeld] = useState(false);
  const root = useRef<HTMLElement>(null);
  const seen = useSeen(root, 0.4);

  useEffect(() => {
    if (!seen || held || open === 0 || prefersCalm() || !window.matchMedia('(min-width: 761px)').matches) return;
    const lift = window.setTimeout(() => setOpen(open - 1), 3600);
    return () => window.clearTimeout(lift);
  }, [seen, held, open]);

  const pick = (index: number) => {
    setHeld(true);
    setOpen(index);
  };

  return (
    <section ref={root} id="stack" className="fd-stack">
      <h2 className="t-title fd-scene fd-gutter">{headline}</h2>
      <p className="t-heading fd-gutter pb-5 pt-2 text-forest">{sub}</p>
      <div>
        {floors.map((floor, index) => {
          const on = index === open;
          return (
            <div key={floor.id} className="fd-floor" data-floor={floor.id} data-on={on ? '' : undefined}>
              <div className="fd-window" onClick={() => pick(index)}>
                <Camera>
                  <Backdrop image={floor.room} sizes={SIZES} />
                  {floor.people.map((person, chair) => {
                    const near = chair === 0 || chair === 3;
                    const x = CHAIRS[chair]!;
                    return (
                      <Actor
                        key={person}
                        person={person}
                        angle={near ? 'side' : 'front'}
                        frame={near ? nearSeat(x) : farSeat(x)}
                        mirrored={chair === 3}
                        pose={on && seen ? (chair === 1 ? 'speaking' : 'leaning-in') : 'listening'}
                        delay={240 + chair * 140}
                      />
                    );
                  })}
                  <Table sizes={SIZES} />
                </Camera>
              </div>
              <div className="fd-floor-text">
                <h3>
                  <button type="button" className="fd-floor-head" aria-expanded={on} aria-controls={`floor-${floor.id}`} onClick={() => pick(index)}>
                    <span className="t-title block text-forest">{floor.name}</span>
                    <span className="t-body block text-slate">{floor.what}</span>
                  </button>
                </h3>
                <div id={`floor-${floor.id}`} className="fd-floor-more">
                  {/* Keyed, so the facts arrive again each time the floor opens. */}
                  <div key={String(on)} className="cascade">
                    <dl className="t-body">
                      <dt>{labels.pays}</dt>
                      <dd>{floor.pays}</dd>
                      <dt>{labels.learn}</dt>
                      <dd>{floor.learn}</dd>
                      <dt>{labels.companies}</dt>
                      <dd>{floor.companies.join(', ')}</dd>
                    </dl>
                    <Link href={`/start?cluster=${floor.id}`} className="btn-primary w-auto">
                      {start}
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
