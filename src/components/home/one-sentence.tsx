'use client';

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { BuyerQuote } from '@/components/ui';
import type { FigurePose } from '@/lib/figures';
import { Actor, Backdrop, Camera, nearSeat, prefersCalm, Table, useSeen, type RoomImage } from './stage';

export interface OneSentenceProps {
  headline: string;
  slider: string;
  line: string;
  weak: { you: string; then: string };
  strong: { you: string; then: string };
  people: number[];
  room: RoomImage;
}

function Meeting({ people, room, poses }: { people: number[]; room: RoomImage; poses: [FigurePose, FigurePose, FigurePose] }) {
  return (
    <Camera>
      <Backdrop image={room} />
      <Actor person={people[0]!} angle="side" frame={nearSeat(21)} pose={poses[0]} />
      <Actor person={people[1]!} angle="front" frame={{ left: 50, top: 25, width: 25 }} pose={poses[1]} />
      <Actor person={people[2]!} angle="side" frame={nearSeat(79)} pose={poses[2]} mirrored />
      <Table />
    </Camera>
  );
}

/** One meeting, two sentences: drag the line and the same people take the other turn. */
export function OneSentence({ headline, slider, line, weak, strong, people, room }: OneSentenceProps) {
  const root = useRef<HTMLElement>(null);
  const [cut, setCut] = useState(50);
  const [held, setHeld] = useState(false);
  const seen = useSeen(root, 0.6);

  // One slow sway shows that the line moves, then it rests in the middle.
  useEffect(() => {
    if (!seen || held || prefersCalm()) return;
    const began = performance.now();
    let frame = requestAnimationFrame(function sway(now) {
      const turn = (now - began) / 5000;
      setCut(turn >= 1 ? 50 : 50 + Math.sin(turn * Math.PI * 2) * 30);
      if (turn < 1) frame = requestAnimationFrame(sway);
    });
    return () => cancelAnimationFrame(frame);
  }, [seen, held]);

  // Only a press moves the line: a pointer passing over it while you scroll must not (audit, 2026-12-23).
  const drag = (event: PointerEvent<HTMLElement>) => {
    if (event.type === 'pointermove' && !event.buttons) return;
    const box = event.currentTarget.getBoundingClientRect();
    setHeld(true);
    setCut(Math.max(4, Math.min(96, ((event.clientX - box.left) / box.width) * 100)));
  };

  return (
    <section ref={root} className="fd-split" style={{ '--cut': `${cut}%` } as CSSProperties} onPointerMove={drag} onPointerDown={drag}>
      <div className="fd-weak">
        <Meeting people={people} room={room} poses={['checking-out', 'leaving', 'checking-out']} />
      </div>
      <h2 className="t-title fd-scene">{headline}</h2>
      <div className="fd-strong" aria-hidden="true">
        <Meeting people={people} room={room} poses={['leaning-in', 'speaking', 'leaning-in']} />
        <p className="t-title fd-scene">{headline}</p>
      </div>
      <div className="fd-shade" />
      <div className="fd-cut" aria-hidden="true">
        <span>‹ ›</span>
      </div>
      <input
        type="range"
        min={4}
        max={96}
        value={Math.round(cut)}
        aria-label={slider}
        onChange={(event) => {
          setHeld(true);
          setCut(Number(event.target.value));
        }}
      />
      <div className="fd-split-words">
        <div className="fd-line">
          <BuyerQuote embedded>{line}</BuyerQuote>
        </div>
        <div className="fd-two">
          {[weak, strong].map(({ you, then }, index) => (
            <div key={you} data-dim={(index === 0 ? cut < 28 : cut > 72) ? '' : undefined}>
              <p className="t-heading">You: “{you}”</p>
              <p className="t-body pt-2 text-slate">{then}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
