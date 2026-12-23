import type { VerticalId } from './curriculum/schema';

/**
 * Boardroom stages (2026-12-20). Pilot #1 painted one room; Benney then asked for a multi-room registry: one painted
 * background per room, one shared tabletop in front of the seats, and every deal in its own room for all its meetings.
 *
 * Every background is painted on the same 2720x1530 camera with the table in the same place, so one shared
 * `_shared/table-foreground` lies on any room without a seam, and the seats stand between the two. Images are built by
 * `node scripts/build-room-assets.mjs` into `public/rooms/<id>/bg-{1920,960}.webp` and `public/rooms/_shared/`.
 * Each room has one daylight background: no mood passes, nothing crossfades.
 */

/** Every room with a built background. `scripts/build-room-assets.mjs` fails when this list and the built rooms differ. */
export const ROOM_IDS = [
  'fsi-harbor-boardroom',
  'csuite-deal-desk',
  'retail-brand-atelier',
  'tech-architecture-lab',
  'health-clinical-briefing',
  'industrial-ops-command'
] as const;
export type RoomId = (typeof ROOM_IDS)[number];

/** Where seats stand, in `WideTableStage`'s seat order. `topCenter` is used only by the five-seat table. */
export type StageSeatSlot = 'left' | 'topLeft' | 'topCenter' | 'topRight' | 'right';
type Point = { x: number; y: number };

export interface RoomStageManifest {
  id: RoomId;
  /** The room's one background, desktop and phone builds (paths under `public/`). */
  background: { desktop: string; mobile: string };
  /**
   * Where each seat card stands, in percent of the painted frame: x is the card's centre, y its bottom edge, just above
   * the chair back, so the shared tabletop grounds it. Measured on each room's master.
   */
  seatAnchors: Record<StageSeatSlot, Point>;
  /** Five seats: the far chairs spread so the third stands between them, and the flanks step out. */
  fiveSeatAnchors: Partial<Record<StageSeatSlot, Point>>;
  /** Where the buyer's line sits on the tabletop (percent of the frame); seats stand above its top edge. */
  quoteSafeZone: { top: number; left: number; right: number };
  /** Where a carried prop lies on the table (percent of the frame), clear of the line in the middle. */
  propSlot: { x: number; y: number; widthPct: number };
}

/** The tabletop and the props every room shares (same camera, same table). */
export const SHARED_LAYERS = {
  tableForeground: { desktop: '/rooms/_shared/table-foreground-1920.webp', mobile: '/rooms/_shared/table-foreground-960.webp' },
  // Painted props (2026-12-21, Benney's Nano Banana batch): 480 and 240 wide, built by scripts/build-room-assets.mjs.
  props: Object.fromEntries(
    ['cost-sheet-v2', 'security-brief', 'redline-msa', 'competitor-battlecard', 'mutual-action-plan'].map((name) => [
      name.replace('-v2', ''),
      { desktop: `/rooms/_shared/props/prop-${name}-480.webp`, mobile: `/rooms/_shared/props/prop-${name}-240.webp` }
    ])
  ) as Record<string, { desktop: string; mobile: string }>
};

/** The ambient scenes around the room (Bridge B ink-and-wash): Deal Center (/path/), the huddle, Skills and Settings. */
const scene = (name: string) => ({ desktop: `/rooms/_shared/${name}-1920.webp`, mobile: `/rooms/_shared/${name}-960.webp` });
/**
 * Rooms softened for text (Benney, 2026-12-23: "you dont have to strain your eyes"): the 960 plate at 960x540, blurred by
 * 9px and lightened 42% to white. Large type never sits on a sharp painting; the people in front stay sharp.
 */
export const SOFT_ROOMS = {
  meeting: '/rooms/_shared/industrial-ops-command-soft.webp',
  clinic: '/rooms/_shared/health-clinical-briefing-soft.webp'
};
export const SCENE_BACKDROPS = {
  dealCenter: scene('bg-deal-center'),
  huddle: scene('bg-huddle'),
  skills: scene('bg-skills-library'),
  start: scene('bg-onboarding-threshold'),
  settings: scene('bg-settings-study')
};

export type SceneBackdropId = keyof typeof SCENE_BACKDROPS;

const QUOTE_SAFE_ZONE = { top: 66, left: 26, right: 74 };
const PROP_SLOT = { x: 86, y: 80, widthPct: 12 };

/** One room: its background paths from its id, its chairs measured on its master. */
function room(id: RoomId, side: { x: number; y: number }, far: { x: number; y: number }): RoomStageManifest {
  return {
    id,
    background: { desktop: `/rooms/${id}/bg-1920.webp`, mobile: `/rooms/${id}/bg-960.webp` },
    seatAnchors: {
      left: { x: side.x, y: side.y },
      topLeft: { x: 50 - far.x, y: far.y },
      topCenter: { x: 50, y: far.y },
      topRight: { x: 50 + far.x, y: far.y },
      right: { x: 100 - side.x, y: side.y }
    },
    fiveSeatAnchors: {
      left: { x: Math.min(side.x, 14), y: side.y },
      topLeft: { x: 33, y: far.y },
      topRight: { x: 67, y: far.y },
      right: { x: 100 - Math.min(side.x, 14), y: side.y }
    },
    quoteSafeZone: QUOTE_SAFE_ZONE,
    propSlot: PROP_SLOT
  };
}

/** `side` is the near-left chair (the right one mirrors it); `far.x` is each far chair's distance from the centre. */
export const ROOM_STAGES: Record<RoomId, RoomStageManifest> = {
  'fsi-harbor-boardroom': room('fsi-harbor-boardroom', { x: 19, y: 64 }, { x: 10, y: 60 }),
  'csuite-deal-desk': room('csuite-deal-desk', { x: 17, y: 64 }, { x: 8, y: 60 }),
  'retail-brand-atelier': room('retail-brand-atelier', { x: 15, y: 65 }, { x: 8, y: 60 }),
  'tech-architecture-lab': room('tech-architecture-lab', { x: 21, y: 63 }, { x: 7, y: 60 }),
  'health-clinical-briefing': room('health-clinical-briefing', { x: 21, y: 63 }, { x: 7, y: 60 }),
  'industrial-ops-command': room('industrial-ops-command', { x: 21, y: 63 }, { x: 7, y: 60 })
};

/** The room nothing else resolves to, and the room of any id this build does not know. */
export const DEFAULT_ROOM: RoomId = 'fsi-harbor-boardroom';

/**
 * The rooms that fit each industry, best fit first. A deal plays the best-fit room two times in three, or the second
 * when its hash says so, so two deals in one industry can meet in different rooms. An industry not listed draws from
 * every room.
 */
const ROOMS_FOR_VERTICAL: Partial<Record<VerticalId, RoomId[]>> = {
  banking_fsi: ['fsi-harbor-boardroom', 'csuite-deal-desk'],
  insurance: ['csuite-deal-desk', 'fsi-harbor-boardroom'],
  law_firms: ['csuite-deal-desk', 'fsi-harbor-boardroom'],
  consumer_brands: ['retail-brand-atelier', 'csuite-deal-desk'],
  healthcare: ['health-clinical-briefing', 'tech-architecture-lab'],
  software_tech: ['tech-architecture-lab', 'industrial-ops-command'],
  government: ['csuite-deal-desk', 'fsi-harbor-boardroom'],
  defence: ['industrial-ops-command', 'csuite-deal-desk'],
  retail: ['retail-brand-atelier', 'industrial-ops-command'],
  grocery: ['retail-brand-atelier', 'industrial-ops-command'],
  liquor: ['retail-brand-atelier', 'csuite-deal-desk'],
  telco: ['tech-architecture-lab', 'industrial-ops-command']
};

/**
 * FNV-1a, 32 bit, with a final avalanche (murmur3's fmix32) so ids that differ only early (`compute_infra__x`,
 * `data_context__x`) still land in different rooms: the same deal id always gives the same number, on every device.
 */
export function stableHash(value: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  hash ^= hash >>> 16;
  hash = Math.imul(hash, 0x85ebca6b);
  hash ^= hash >>> 13;
  hash = Math.imul(hash, 0xc2b2ae35);
  hash ^= hash >>> 16;
  return hash >>> 0;
}

/**
 * The room a deal plays in. It reads only the deal and its industry, never the meeting, so every meeting of a deal
 * (huddle, room, close) resolves to the same room; distinct deals spread across the industry's rooms by a stable hash.
 */
export function resolveRoomStage({ dealId, verticalId }: { dealId: string; verticalId: VerticalId }): RoomStageManifest {
  const fit = ROOMS_FOR_VERTICAL[verticalId];
  // The best fit holds two of every three draws, so most deals in an industry meet in its own room.
  const pool = (fit ? [fit[0], ...fit] : [...ROOM_IDS]).filter((id) => id in ROOM_STAGES);
  const id = pool.length > 0 ? pool[stableHash(dealId) % pool.length] : DEFAULT_ROOM;
  return ROOM_STAGES[id] ?? ROOM_STAGES[DEFAULT_ROOM];
}

/** Where a seat stands: the five-seat table spreads the far side for its third seat. */
export function seatAnchor(stage: RoomStageManifest, slot: StageSeatSlot, fiveSeats: boolean): Point {
  return (fiveSeats && stage.fiveSeatAnchors[slot]) || stage.seatAnchors[slot];
}
