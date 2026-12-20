import type { VerticalId } from './curriculum/schema';

/**
 * Painted boardroom stages (Pilot #1, Benney's boardroom PRD, 2026-12-20). A stage is a stack of ink-and-wash layers
 * painted on one 2720x1530 camera: the view (one pass per mood), the room shell with its windows and the table cut out,
 * the tabletop in front of the seats, and props. One manifest per room; `WideTableStage` draws any of them, so a new
 * room is data, never room-specific CSS. Images are built by `scripts/build-room-assets.cjs` into `public/rooms/<id>/`.
 *
 * Pilot scope: `fsi-glass-boardroom` on banking and financial services rooms with the four-seat table. Every other
 * room, and any five-seat table, keeps the drawn stage.
 */

/** The room's weather, read from the meeting, never set for show (see `roomMood`). */
export type RoomMood = 'neutral' | 'guarded' | 'approved';
/** The four chairs of the four-seat table, in `WideTableStage`'s seat order. */
export type StageSeatSlot = 'left' | 'topLeft' | 'topRight' | 'right';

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
      topRight: { x: 60, y: 60 },
      right: { x: 81, y: 64 }
    },
    propSlot: { x: 86, y: 80, widthPct: 12 }
  }
};

/** Pilot #1: the glass boardroom plays the banking and financial services rooms only. */
const STAGE_FOR_VERTICAL: Partial<Record<VerticalId, RoomStageManifest['id']>> = {
  banking_fsi: 'fsi-glass-boardroom'
};

/** The painted stage for a room, or null for the drawn one. Four seats only: the painting has four chairs. */
export function stageFor(verticalId: VerticalId, seatCount: number): RoomStageManifest | null {
  const id = STAGE_FOR_VERTICAL[verticalId];
  return id && seatCount <= 4 ? ROOM_STAGES[id] : null;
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
