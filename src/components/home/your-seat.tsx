'use client';

import { useRef } from 'react';
import type { FigurePose } from '@/lib/figures';
import { PrimaryCta } from './resume-link';
import { Actor, Backdrop, Camera, farSeat, nearSeat, Table, useSeen, type RoomImage } from './stage';

const LOOK_UP: FigurePose[] = ['listening', 'leaning-in', 'listening'];

/** The close: three people look up as you arrive, and one chair is empty. */
export function YourSeat({ headline, cta, note, people, room }: { headline: string; cta: string; note: string; people: number[]; room: RoomImage }) {
  const root = useRef<HTMLElement>(null);
  const seen = useSeen(root, 0.55);
  return (
    <section ref={root} className="fd-seat">
      <Camera at={56}>
        <Backdrop image={room} />
        {people.map((person, index) => {
          const near = index !== 1;
          return <Actor key={person} person={person} angle={near ? 'side' : 'front'} frame={near ? nearSeat(index ? 83 : 17) : farSeat(42)} mirrored={index === 2} pose={seen ? LOOK_UP[index]! : 'checking-out'} delay={480 + index * 320} />;
        })}
        <Table />
      </Camera>
      <div className="fd-shade" />
      <div className="fd-close">
        <h2 className="t-title fd-scene">{headline}</h2>
        <PrimaryCta className="btn-primary w-auto" start={cta} />
        <p className="t-small">{note}</p>
      </div>
    </section>
  );
}
