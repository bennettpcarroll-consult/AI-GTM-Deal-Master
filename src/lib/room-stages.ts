import type { VerticalId } from './curriculum/schema';

/**
 * Painted boardroom stages (Pilot #1, Benney's boardroom PRD, 2026-12-20). A stage is a stack of ink-and-wash layers
 * painted on one 2720x1530 camera: the view (one pass per mood), the room shell with its windows and the table cut out,
 * the tabletop in front of the seats, and props. One manifest per room; `WideTableStage` draws any of them, so a new
 * room is data, never room-specific CSS. Images are built by `scripts/build-room-assets.cjs` into `public/rooms/<id>/`.
 *
 * Rollout (2026-12-20, Benney: "roll out the new boardroom across the site"): `fsi-glass-boardroom` plays every room,
 * every industry, four or five seats. A room of its own for an industry is one more manifest and one line in
 * `STAGE_FOR_VERTICAL`.
 */

/** The room's weather, read from the meeting, never set for show (see `roomMood`). */
export type RoomMood = 'neutral' | 'guarded' | 'approved';
/** Where seats stand, in `WideTableStage`'s seat order. `topCenter` is used only by the five-seat table. */
export type StageSeatSlot = 'left' | 'topLeft' | 'topCenter' | 'topRight' | 'right';

export interface RoomStageManifest {
  id: 'fsi-glass-boardroom';
  /** Layer base names; `stageImage` adds the width and extension. */
  layers: {
    exterior: Record<RoomMood, string>;
    roomShell: string;
    tableForeground: string;
    props: Record<string, string>;
  };
  /**
   * Where each seat card stands, in percent of the painted frame: x is the card's centre, y its bottom edge, just above
   * the chair back, so the tabletop grounds it. Measured on the master at 2720x1530.
   */
  seatAnchors: Record<StageSeatSlot, { x: number; y: number }>;
  /** Five seats: the far chairs spread so the third stands between them, and the flanks step out so the speaker's
   * larger card never covers a neighbour. */
  fiveSeatAnchors: Partial<Record<StageSeatSlot, { x: number; y: number }>>;
  /** Where a carried prop lies on the table (percent of the frame), clear of the line in the middle. */
  propSlot: { x: number; y: number; widthPct: number };
}

export const ROOM_STAGES: Record<RoomStageManifest['id'], RoomStageManifest> = {
  'fsi-glass-boardroom': {
    id: 'fsi-glass-boardroom',
    layers: {
      exterior: { neutral: 'exterior-neutral', guarded: 'exterior-guarded', approved: 'exterior-approved' },
      roomShell: 'room-shell',
      tableForeground: 'table-foreground',
      props: { 'cost-sheet': 'prop-cost-sheet' }
    },
    seatAnchors: {
      left: { x: 19, y: 64 },
      topLeft: { x: 40, y: 60 },
      topCenter: { x: 50, y: 60 },
      topRight: { x: 60, y: 60 },
      right: { x: 81, y: 64 }
    },
    fiveSeatAnchors: {
      left: { x: 14, y: 64 },
      topLeft: { x: 33, y: 60 },
      topRight: { x: 67, y: 60 },
      right: { x: 86, y: 64 }
    },
    propSlot: { x: 86, y: 80, widthPct: 12 }
  }
};

/** Rooms of their own, by industry. Every industry not listed plays the glass boardroom. */
const STAGE_FOR_VERTICAL: Partial<Record<VerticalId, RoomStageManifest['id']>> = {};

/** The painted stage for a room. Every room has one; the seat count picks the anchors (`seatAnchor`). */
export function stageFor(verticalId: VerticalId): RoomStageManifest {
  return ROOM_STAGES[STAGE_FOR_VERTICAL[verticalId] ?? 'fsi-glass-boardroom'];
}

/** Where a seat stands: the five-seat table spreads the far side for its third seat. */
export function seatAnchor(stage: RoomStageManifest, slot: StageSeatSlot, fiveSeats: boolean): { x: number; y: number } {
  return (fiveSeats && stage.fiveSeatAnchors[slot]) || stage.seatAnchors[slot];
}

/** `public/` path of one layer at a built width (1920 for desktop, 960 for phones). */
export function stageImage(stage: RoomStageManifest, layer: string, width: 1920 | 960): string {
  return `/rooms/${stage.id}/${layer}-${width}.webp`;
}

/**
 * The room's weather from the meeting itself. Approved once every win condition is verified; guarded while a signal is
 * at risk or someone at the table is still cold from a miss; neutral otherwise.
 */
export function roomMood(input: { statuses: string[]; coldSeats: number }): RoomMood {
  if (input.statuses.length > 0 && input.statuses.every((status) => status === 'verified')) return 'approved';
  if (input.coldSeats > 0 || input.statuses.some((status) => status === 'at_risk' || status === 'blocked')) return 'guarded';
  return 'neutral';
}
