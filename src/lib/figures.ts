import built from '@/data/cast/figures.json';
import type { Posture } from './deal-room';
import { seatAnchor, type RoomStageManifest, type StageSeatSlot } from './room-stages';

/**
 * People in the chairs of every deal (Benney, 2026-12-22). Each person has their own gesture for each buyer mood, painted
 * from the front (far seats) and from the side (near seats; the right one is mirrored). `figures.json` is written by
 * `scripts/build-figures.mjs`: one letter per pose in `FIGURE_POSES` order, the same letter meaning the same gesture; the
 * poses with the head turned away; then where the head is in each seated pose (sideways and down in 600ths of the frame, tilt in degrees).
 */
export const FIGURE_POSES = ['listening', 'leaning-in', 'guarded', 'checking-out', 'speaking', 'leaving'] as const;
export type FigurePose = (typeof FIGURE_POSES)[number];
export type FigureAngle = 'side' | 'front';
export const FIGURES = built as unknown as Record<string, [gestures: string, turned: string, ...head: number[]]>;

export const figureAngle = (slot: StageSeatSlot): FigureAngle => (slot === 'left' || slot === 'right' ? 'side' : 'front');

/** A figure can sit only where their every pose is painted for that seat. */
export const figureFits = (person: number, slot: StageSeatSlot): boolean => `${person}-${figureAngle(slot)}` in FIGURES;

export const figureSrc = (person: number, angle: FigureAngle, pose: FigurePose): string => `/figures/cast-${person}/${angle}-${pose}.webp`;

/** Someone on their feet stands this much taller (600ths of the frame, as `scripts/build-figures.mjs` draws them). */
const STAND = -116;
const headAt = (person: number, angle: FigureAngle, pose: FigurePose): number[] => {
  const from = 2 + FIGURE_POSES.indexOf(pose) * 3;
  return pose === 'leaving' ? [0, STAND, 0] : (FIGURES[`${person}-${angle}`]!.slice(from, from + 3) as number[]);
};

/**
 * Carries one pose's head to where the shown pose has it. The pose going out travels to the new place while the pose
 * coming in arrives from the old one, so the eye follows one head moving and never sees two.
 */
export function carryHead(person: number, angle: FigureAngle, pose: FigurePose, shown: FigurePose): { transform: string; transformOrigin: string } {
  const own = headAt(person, angle, pose);
  const [x, y, tilt] = headAt(person, angle, shown).map((value, index) => value - own[index]!) as [number, number, number];
  // It turns about the head's own centre: half way across the frame and a third of the way down, as the build draws it.
  return { transform: `translate(${(x / 6).toFixed(2)}%, ${(y / 8).toFixed(2)}%) rotate(${tilt}deg)`, transformOrigin: `${(50 + own[0]! / 6).toFixed(2)}% ${(33 + own[1]! / 8).toFixed(2)}%` };
}

/** A turned face cannot blend with one looking at you, so that change is cut fast, while the body moves quickest. */
export const turnsHead = (person: number, angle: FigureAngle, from: FigurePose, to: FigurePose): boolean =>
  [from, to].some((pose) => FIGURES[`${person}-${angle}`]![1].includes(String(FIGURE_POSES.indexOf(pose))));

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
  // A whole table or nobody: painted people never sit beside portrait cards.
  if (!seats.every((seat) => figureFits(seat.person, seat.slot))) return [];
  const shown = new Set<string>();
  const gesture = ({ person, slot }: FigureSeat, pose: FigurePose) => `${pose}:${FIGURES[`${person}-${figureAngle(slot)}`]?.[0][FIGURE_POSES.indexOf(pose)]}`;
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
