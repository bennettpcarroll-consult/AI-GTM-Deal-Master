'use client';

import type { ReactNode } from 'react';
import { publicAsset } from '@/lib/logos';
import { figureFrame, nameplateAt } from '@/lib/figures';
import { seatAnchor, SHARED_LAYERS, type RoomStageManifest, type StageSeatSlot } from '@/lib/room-stages';

const SLOTS: StageSeatSlot[] = ['left', 'topLeft', 'topCenter', 'topRight', 'right'];

/** The phone build and the desktop build of one image, as `src` and `srcSet`. */
function sources(image: { desktop: string; mobile: string }) {
  const small = publicAsset(image.mobile);
  return { src: small, srcSet: `${small} 960w, ${publicAsset(image.desktop)} 1920w` };
}

/**
 * The boardroom stage (multi-room registry, 2026-12-20), four layers on one 16:9 camera:
 *   z 0   the deal's room (`resolveRoomStage`): one static daylight background, nothing crossfades;
 *   z 20  the seats, standing at the room's anchors;
 *   z 30  the shared tabletop in front of them, and the huddle's prop when it is carried;
 *   z 40  the buyer's line on the table.
 */
export function BoardroomStage({
  stage,
  prop,
  ended,
  topSpeaker,
  seats,
  figures,
  phoneFigure,
  aside,
  absent,
  children
}: {
  stage: RoomStageManifest;
  /** A carried prop to lay on the table (a key of `SHARED_LAYERS.props`), or null. */
  prop: string | null;
  ended: boolean;
  topSpeaker: boolean;
  seats: Partial<Record<StageSeatSlot, ReactNode>>;
  /** People painted in their chairs (living meeting trial). A seat with a figure keeps only a nameplate on the table edge. */
  figures?: Partial<Record<StageSeatSlot, ReactNode>>;
  /** Phones have no seats on the stage: the speaker alone sits behind their line. */
  phoneFigure?: ReactNode;
  aside?: ReactNode;
  absent?: string | null;
  children: ReactNode;
}) {
  const propImage = prop ? SHARED_LAYERS.props[prop] : undefined;
  const fiveSeats = Boolean(seats.topCenter);

  return (
    <section
      aria-label="Wide table deal room stage"
      data-room-art={stage.id}
      data-top-speaker={topSpeaker ? 'true' : 'false'}
      data-figures={figures ? '' : undefined}
      className="wide-table-stage painted-room mt-2 lg:mt-0"
    >
      <div className="room-art-frame" aria-hidden="true" data-meeting-ended={ended ? '' : undefined}>
        <div className="room-art-box">
          <img {...sources(stage.background)} sizes="100vw" alt="" decoding="async" fetchPriority="high" draggable={false} data-room-bg="" className="room-art-layer" />
        </div>
      </div>

      {figures && (
        <div className="room-art-frame room-art-figures hidden lg:block" aria-hidden="true">
          <div className="room-art-box">
            {SLOTS.map((slot) =>
              figures[slot] ? (
                <div key={slot} className="room-figure" style={figureFrame(stage, slot, fiveSeats)}>
                  {figures[slot]}
                </div>
              ) : null
            )}
          </div>
        </div>
      )}
      {figures && <div className="room-figure-phone lg:hidden">{phoneFigure}</div>}

      {/* Seats stand at the room's chairs; the shared tabletop is drawn in front of them, so it grounds each card. */}
      <div className="room-art-frame room-art-seats hidden lg:block">
        <div className="room-art-box">
          {SLOTS.map((slot) =>
            seats[slot] ? (
              <div
                key={slot}
                data-stage-seat={slot}
                className="room-art-seat"
                style={figures?.[slot] ? nameplateAt(stage, slot, fiveSeats) : { left: `${seatAnchor(stage, slot, fiveSeats).x}%`, top: `${seatAnchor(stage, slot, fiveSeats).y}%` }}
                data-nameplate={figures?.[slot] ? '' : undefined}
              >
                {seats[slot]}
              </div>
            ) : null
          )}
        </div>
      </div>
      <div className="room-art-frame room-art-front" aria-hidden="true">
        <div className="room-art-box">
          <img {...sources(SHARED_LAYERS.tableForeground)} sizes="100vw" alt="" decoding="async" fetchPriority="high" draggable={false} data-room-table="" className="room-art-layer" />
          {propImage && (
            <img
              src={publicAsset(propImage.mobile)}
              srcSet={`${publicAsset(propImage.mobile)} 240w, ${publicAsset(propImage.desktop)} 480w`}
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
          <span data-absent-seats="" className="mt-2 hidden whitespace-nowrap rounded-full border border-tableHairline bg-paper px-3 py-0.5 text-small text-slate sm:inline xl:absolute xl:bottom-0 xl:left-full xl:ml-4">
            {absent}
          </span>
        )}
      </div>

      {aside && <div className="table-aside-slot mt-2 flex justify-end sm:mt-4 lg:mt-0">{aside}</div>}
    </section>
  );
}
