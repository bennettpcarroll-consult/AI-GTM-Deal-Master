import type { Posture } from './deal-room';
import { seatAnchor, type RoomStageManifest, type StageSeatSlot } from './room-stages';

/** People in the chairs (living meeting trial, 2026-12-22): who has painted poses, and the pose each buyer mood shows. */
export const FIGURE_POSES = ['listening', 'speaking', 'leaning-in', 'guarded', 'checking-out', 'leaving'] as const;
export type FigurePose = (typeof FIGURE_POSES)[number];

/** Cast members built by `scripts/build-figures.mjs`, and the way they face: a side seat needs a body turned to the table. */
export const FIGURES: Record<string, 'left' | 'right' | 'front'> = {
  'cast-14': 'right',
  'cast-39': 'front',
  'cast-53': 'front',
  'cast-33': 'left'
};

const FACING: Record<StageSeatSlot, 'left' | 'right' | 'front'> = { left: 'right', topLeft: 'front', topCenter: 'front', topRight: 'front', right: 'left' };

/** A figure sits only where their body faces the table; anyone else keeps their portrait card. */
export function figureFits(castId: string, slot: StageSeatSlot): boolean {
  return FIGURES[castId] === FACING[slot];
}

export function figureSrc(castId: string, pose: FigurePose): string {
  return `/figures/${castId}/${pose}.webp`;
}

/** Mood first: a buyer who has gone cold stays cold while they talk, so the body never says less than the engine knows. */
export function figurePose(posture: Posture, speaking: boolean): FigurePose {
  if (posture === 'gone') return 'leaving';
  if (posture === 'checking_out') return 'checking-out';
  if (posture === 'guarded') return 'guarded';
  if (speaking) return 'speaking';
  return posture === 'leaning_in' ? 'leaning-in' : 'listening';
}

/** Where a figure's 3:4 frame stands, in percent of the painted room: near seats larger, far seats behind the table edge. */
export function figureFrame(stage: RoomStageManifest, slot: StageSeatSlot, fiveSeats: boolean): { left: string; top: string; width: string } {
  const near = slot === 'left' || slot === 'right';
  return { left: `${seatAnchor(stage, slot, fiveSeats).x}%`, top: near ? '25.7%' : '31.6%', width: near ? '27.9%' : '19.9%' };
}

/** With a body in the chair the card becomes a nameplate on the table in front of them; near plates stand clear of the line. */
export function nameplateAt(stage: RoomStageManifest, slot: StageSeatSlot, fiveSeats: boolean): { left: string; top: string } {
  if (slot === 'left') return { left: '13%', top: '86%' };
  if (slot === 'right') return { left: '87%', top: '86%' };
  return { left: `${seatAnchor(stage, slot, fiveSeats).x}%`, top: '73%' };
}
