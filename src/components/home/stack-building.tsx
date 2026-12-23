'use client';

import { useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import Link from 'next/link';
import { Actor, Backdrop, Camera, farSeat, nearSeat, Table, useSeen, type RoomImage } from './stage';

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
 * floor. It opens on the top floor, where you arrive, and moves only when you do.
 */
export function StackBuilding({ headline, sub, labels, start, floors }: StackBuildingProps) {
  const [open, setOpen] = useState(0);
  const root = useRef<HTMLElement>(null);
  const seen = useSeen(root, 0.4);

  return (
    <section ref={root} id="stack" className="fd-stack">
      <h2 className="t-title fd-scene fd-gutter">{headline}</h2>
      <p className="t-heading fd-gutter pb-5 pt-2 text-forest">{sub}</p>
      <div>
        {floors.map((floor, index) => {
          const on = index === open;
          return (
            <div key={floor.id} className="fd-floor" data-floor={floor.id} data-on={on ? '' : undefined}>
              <div className="fd-window" onClick={() => setOpen(index)}>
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
                  <button type="button" className="fd-floor-head" aria-expanded={on} aria-controls={`floor-${floor.id}`} onClick={() => setOpen(index)}>
                    <span className="t-title fd-floor-name">
                      {floor.name}
                      <ChevronDown className="h-5 w-5 shrink-0 text-slate" strokeWidth={1.75} aria-hidden="true" />
                    </span>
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
