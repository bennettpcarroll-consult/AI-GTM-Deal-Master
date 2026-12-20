'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { publicAsset } from '@/lib/logos';
import { seatAnchor, stageImage, type RoomMood, type RoomStageManifest, type StageSeatSlot } from '@/lib/room-stages';

const MOODS: RoomMood[] = ['neutral', 'guarded', 'approved'];
const SLOTS: StageSeatSlot[] = ['left', 'topLeft', 'topCenter', 'topRight', 'right'];

/** The phone build and the desktop build of one layer, as `src` and `srcSet`. */
function sources(stage: RoomStageManifest, layer: string) {
  const small = publicAsset(stageImage(stage, layer, 960));
  return { src: small, srcSet: `${small} 960w, ${publicAsset(stageImage(stage, layer, 1920))} 1920w` };
}

/** One painted layer: the phone gets the 960 build, a desktop the 1920 one. Decorative, never in the reading order. */
function Layer({ stage, layer, className, eager = false }: { stage: RoomStageManifest; layer: string; className?: string; eager?: boolean }) {
  return (
    <img
      {...sources(stage, layer)}
      sizes="100vw"
      alt=""
      aria-hidden="true"
      decoding="async"
      fetchPriority={eager ? 'high' : 'low'}
      draggable={false}
      className={`room-art-layer ${className ?? ''}`}
    />
  );
}

/**
 * The painted boardroom (Pilot #1, 2026-12-20): the view through the glass, the room around it, the seats in its four
 * chairs, the tabletop in front of them, then the line on the table. The view changes with the meeting (`roomMood`):
 * slate when someone is cold or a signal is at risk, warm once every win condition is verified. The two mood passes
 * load after the first paint, so the room opens on the three layers it needs.
 */
export function PaintedRoom({
  stage,
  mood,
  prop,
  ended,
  topSpeaker,
  seats,
  aside,
  absent,
  children
}: {
  stage: RoomStageManifest;
  mood: RoomMood;
  /** A carried prop to lay on the table (a key of `stage.layers.props`), or null. */
  prop: string | null;
  ended: boolean;
  topSpeaker: boolean;
  seats: Partial<Record<StageSeatSlot, ReactNode>>;
  aside?: ReactNode;
  absent?: string | null;
  children: ReactNode;
}) {
  const [moodsReady, setMoodsReady] = useState(false);
  useEffect(() => {
    const id = window.setTimeout(() => setMoodsReady(true), 0);
    return () => window.clearTimeout(id);
  }, []);
  const propLayer = prop ? stage.layers.props[prop] : undefined;
  const fiveSeats = Boolean(seats.topCenter);

  return (
    <section
      aria-label="Wide table deal room stage"
      data-room-art={stage.id}
      data-mood={mood}
      data-top-speaker={topSpeaker ? 'true' : 'false'}
      className="wide-table-stage painted-room mt-2 lg:mt-0"
    >
      <div className="room-art-frame" aria-hidden="true" data-meeting-ended={ended ? '' : undefined}>
        <div className="room-art-box">
          {MOODS.map((name) =>
            name === 'neutral' || moodsReady ? (
              <Layer
                key={name}
                stage={stage}
                layer={stage.layers.exterior[name]}
                eager={name === 'neutral'}
                className={`room-art-view transition-opacity duration-scene ease-settle ${mood === name || (name === 'neutral' && !moodsReady) ? 'opacity-100' : 'opacity-0'}`}
              />
            ) : null
          )}
          <Layer stage={stage} layer={stage.layers.roomShell} eager />
        </div>
      </div>

      {/* Seats stand in the painting's chairs; the tabletop is painted in front of them, so it grounds each card. */}
      <div className="room-art-frame room-art-seats hidden lg:block">
        <div className="room-art-box">
        {SLOTS.map((slot) =>
          seats[slot] ? (
            <div
              key={slot}
              data-stage-seat={slot}
              className="room-art-seat"
              style={{ left: `${seatAnchor(stage, slot, fiveSeats).x}%`, top: `${seatAnchor(stage, slot, fiveSeats).y}%` }}
            >
              {seats[slot]}
            </div>
          ) : null
        )}
        </div>
      </div>
      <div className="room-art-frame room-art-front" aria-hidden="true">
        <div className="room-art-box">
          <Layer stage={stage} layer={stage.layers.tableForeground} eager />
          {propLayer && (
            <img
              {...sources(stage, propLayer)}
              sizes={`${stage.propSlot.widthPct}vw`}
              alt=""
              data-table-prop={prop ?? undefined}
              decoding="async"
              draggable={false}
              className="room-art-prop animate-rise hidden lg:block"
              style={{ left: `${stage.propSlot.x}%`, top: `${stage.propSlot.y}%`, width: `${stage.propSlot.widthPct}%` }}
            />
          )}
        </div>
      </div>

      <div className="painted-room-line mx-auto w-full max-w-stage" data-table-surface="">
        {children}
        {absent && (
          <span data-absent-seats="" className="mt-2 hidden text-small text-slate sm:inline">
            {absent}
          </span>
        )}
      </div>

      {aside && <div className="table-aside-slot mt-2 flex justify-end sm:mt-4 lg:mt-0">{aside}</div>}
    </section>
  );
}
