import built from '@/data/cast/figures.json';
import type { Posture } from './deal-room';
import { seatAnchor, type RoomStageManifest, type StageSeatSlot } from './room-stages';

/**
 * People in the chairs of every deal (Benney, 2026-12-22). Each person has their own gesture for each buyer mood, painted
 * from the front (far seats) and from the side (near seats; the right one is mirrored). `figures.json` is written by
 * `scripts/build-figures.mjs`: one letter per pose in `FIGURE_POSES` order, the same letter meaning the same gesture.
 */
export const FIGURE_POSES = ['listening', 'leaning-in', 'guarded', 'checking-out', 'speaking', 'leaving'] as const;
export type FigurePose = (typeof FIGURE_POSES)[number];
export type FigureAngle = 'side' | 'front';
export const FIGURES = built as Record<string, string>;

export const figureAngle = (slot: StageSeatSlot): FigureAngle => (slot === 'left' || slot === 'right' ? 'side' : 'front');

/** A figure sits only where their every pose is painted for that seat; anyone else keeps their portrait card. */
export const figureFits = (person: number, slot: StageSeatSlot): boolean => `${person}-${figureAngle(slot)}` in FIGURES;

export const figureSrc = (person: number, angle: FigureAngle, pose: FigurePose): string => `/figures/cast-${person}/${angle}-${pose}.webp`;

/** Mood first: a buyer who has gone cold stays cold while they talk, so the body never says less than the engine knows. */
export function figurePose(posture: Posture, speaking: boolean): FigurePose {
  if (posture === 'gone') return 'leaving';
  if (posture === 'checking_out') return 'checking-out';
  if (posture === 'guarded') return 'guarded';
  if (speaking) return 'speaking';
  return posture === 'leaning_in' ? 'leaning-in' : 'listening';
}

export interface FigureSeat {
  person: number;
  slot: StageSeatSlot;
  pose: FigurePose;
}

const CALMER: Partial<Record<FigurePose, FigurePose>> = { 'leaning-in': 'listening', guarded: 'listening', 'checking-out': 'guarded' };

/** Nobody mirrors the person beside them: a second seat about to make the same gesture holds a quieter pose instead. */
export function tableOfFigures(seats: FigureSeat[]): FigureSeat[] {
  const shown = new Set<string>();
  const gesture = ({ person, slot }: FigureSeat, pose: FigurePose) => `${pose}:${FIGURES[`${person}-${figureAngle(slot)}`]?.[FIGURE_POSES.indexOf(pose)]}`;
  return seats.map((seat) => {
    let pose = seat.pose;
    while (shown.has(gesture(seat, pose)) && CALMER[pose]) pose = CALMER[pose]!;
    shown.add(gesture(seat, pose));
    return { ...seat, pose };
  });
}

/** Where a figure's 3:4 frame stands, in percent of the painted room: near seats larger, far seats behind the table edge. */
export function figureFrame(stage: RoomStageManifest, slot: StageSeatSlot, fiveSeats: boolean): { left: string; top: string; width: string } {
  const near = figureAngle(slot) === 'side';
  return { left: `${seatAnchor(stage, slot, fiveSeats).x}%`, top: near ? '25.7%' : '31.6%', width: near ? '27.9%' : '19.9%' };
}

/** With a body in the chair the card becomes a nameplate on the table in front of them; near plates stand clear of the line. */
export function nameplateAt(stage: RoomStageManifest, slot: StageSeatSlot, fiveSeats: boolean): { left: string; top: string } {
  if (slot === 'left') return { left: '11.5%', top: '86%' };
  if (slot === 'right') return { left: '88.5%', top: '86%' };
  return { left: `${seatAnchor(stage, slot, fiveSeats).x}%`, top: '70.5%' };
}
