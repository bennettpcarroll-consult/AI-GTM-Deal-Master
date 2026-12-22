import { publicAsset } from '@/lib/logos';
import { FIGURE_POSES, figureAngle, figureSrc, type FigureSeat } from '@/lib/figures';

/**
 * One seated person. All six poses are stacked on the same head position, so a mood change is a short fade, never a jump.
 * `delay` lets a reaction travel around the table: people never move in unison.
 */
export function SeatFigure({ person, slot, pose, delay }: FigureSeat & { delay: number }) {
  return (
    <span className="room-figure-poses" data-figure={person} data-pose={pose} data-mirrored={slot === 'right' ? '' : undefined} aria-hidden="true">
      {FIGURE_POSES.map((item) => (
        <img
          key={item}
          src={publicAsset(figureSrc(person, figureAngle(slot), item))}
          alt=""
          // Lazy, so a phone never loads the desktop table it does not show.
          loading="lazy"
          decoding="async"
          fetchPriority={item === pose ? 'high' : 'low'}
          draggable={false}
          data-shown={item === pose ? '' : undefined}
          style={{ transitionDelay: `${delay}ms` }}
        />
      ))}
    </span>
  );
}
