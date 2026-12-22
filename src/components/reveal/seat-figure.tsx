import { publicAsset } from '@/lib/logos';
import { FIGURE_POSES, figureSrc, type FigurePose } from '@/lib/figures';

/** One seated person. All six poses are stacked on the same head position, so a mood change is a short fade, never a jump. */
export function SeatFigure({ castId, pose }: { castId: string; pose: FigurePose }) {
  return (
    <span className="room-figure-poses" data-figure={castId} data-pose={pose} aria-hidden="true">
      {FIGURE_POSES.map((item) => (
        <img key={item} src={publicAsset(figureSrc(castId, item))} alt="" decoding="async" fetchPriority={item === pose ? 'high' : 'low'} draggable={false} data-shown={item === pose ? '' : undefined} />
      ))}
    </span>
  );
}
