'use client';

import { useRef, useState } from 'react';
import { BuyerQuote } from '@/components/ui';
import type { FigurePose } from '@/lib/figures';
import { Actor, Backdrop, Camera, nearSeat, Table, useSeen, type RoomImage } from './stage';

type Side = 'weak' | 'strong';
interface Reply {
  you: string;
  /** What the buyer does, then why. */
  does: string;
  means: string;
}
export interface OneSentenceProps {
  headline: string;
  line: string;
  ask: string;
  other: string;
  both: string;
  weak: Reply;
  strong: Reply;
  people: number[];
  room: RoomImage;
}

/** Left, middle, right: the middle one spoke, so they react first. */
const POSES: Record<'even' | Side, [FigurePose, FigurePose, FigurePose]> = {
  even: ['listening', 'speaking', 'listening'],
  weak: ['checking-out', 'leaving', 'checking-out'],
  strong: ['leaning-in', 'leaning-in', 'leaning-in']
};
const AIR = { even: 'even', weak: 'cold', strong: 'warm' };

/** One buyer line, two things you could say: choose one and the room takes that turn (Benney, 2026-12-23: a choice, not a drag). */
export function OneSentence({ headline, line, ask, other, both, weak, strong, people, room }: OneSentenceProps) {
  const root = useRef<HTMLElement>(null);
  const [said, setSaid] = useState<Side[]>([]);
  const seen = useSeen(root, 0.2);
  const now = said.at(-1) ?? 'even';
  const tried = new Set(said).size;
  const warm = (seat: 0 | 1 | 2) => (seen ? [POSES.weak[seat], POSES.strong[seat]] : []);

  return (
    <section ref={root} className="fd-sentence" data-air={AIR[now]}>
      <Camera>
        <Backdrop image={room} />
        <Actor person={people[0]!} angle="side" frame={nearSeat(21)} pose={POSES[now][0]} warm={warm(0)} delay={160} />
        <Actor person={people[1]!} angle="front" frame={{ left: 50, top: 25, width: 25 }} pose={POSES[now][1]} warm={warm(1)} />
        <Actor person={people[2]!} angle="side" frame={nearSeat(79)} pose={POSES[now][2]} warm={warm(2)} delay={280} mirrored />
        <Table />
      </Camera>
      <div className="fd-shade" />
      <h2 className="t-title fd-scene">{headline}</h2>
      <div className="fd-talk">
        <div className="fd-line">
          <BuyerQuote embedded>{line}</BuyerQuote>
        </div>
        <p className="t-body font-medium text-forest" aria-live="polite">
          {[ask, other, both][tried]}
        </p>
        <div className="fd-two">
          {([['weak', weak], ['strong', strong]] as const).map(([side, { you, does, means }]) => (
            <div key={side}>
              <button type="button" className="fd-move" aria-pressed={now === side} data-on={now === side ? '' : undefined} onClick={() => setSaid((was) => [...was, side])}>
                “{you}”
              </button>
              {/* The space is held, so nothing moves when the reaction arrives. */}
              <p className="fd-reaction t-body text-slate" data-shown={said.includes(side) ? '' : undefined} aria-live="polite">
                <span className="block font-medium text-ink">{does}</span> {means}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
