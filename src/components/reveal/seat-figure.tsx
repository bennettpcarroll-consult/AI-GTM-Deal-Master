import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { publicAsset } from '@/lib/logos';
import { carryHead, FIGURE_POSES, figureAngle, figureSrc, turnsHead, type FigureSeat } from '@/lib/figures';

/**
 * One seated person. All six poses are stacked; a change of mood carries the head from the old pose to the new one while
 * they cross-fade, so it reads as a person moving. It waits until the new pose is ready to paint, so nothing pops in.
 * `delay` lets a reaction travel around the table: people never move in unison.
 */
export function SeatFigure({ person, slot, pose, delay, hidden = false }: FigureSeat & { delay: number; hidden?: boolean }) {
  const [{ shown, turning }, setShown] = useState({ shown: pose, turning: false });
  const images = useRef<Partial<Record<string, HTMLImageElement | null>>>({});
  const angle = figureAngle(slot);

  useEffect(() => {
    let current = true;
    const show = () => current && setShown((was) => ({ shown: pose, turning: turnsHead(person, angle, was.shown, pose) }));
    // `decode` fails only for a broken image; the pose changes anyway, so a person never freezes in an old mood.
    const ready = images.current[pose]?.decode?.();
    if (ready) ready.then(show, show);
    else show();
    return () => {
      current = false;
    };
  }, [person, angle, pose]);

  return (
    <span
      className="room-figure-poses"
      data-figure={person}
      data-pose={shown}
      data-turning={turning ? '' : undefined}
      data-mirrored={slot === 'right' ? '' : undefined}
      data-away={hidden ? '' : undefined}
      aria-hidden="true"
      style={{ '--figure-wait': `${delay}ms` } as CSSProperties}
    >
      {FIGURE_POSES.map((item) => (
        <img
          key={item}
          ref={(node) => {
            images.current[item] = node;
          }}
          src={publicAsset(figureSrc(person, angle, item))}
          alt=""
          // Lazy, so a phone never loads the desktop table it does not show.
          loading="lazy"
          decoding="async"
          fetchPriority={item === pose && !hidden ? 'high' : 'low'}
          draggable={false}
          data-shown={item === shown ? '' : undefined}
          style={carryHead(person, angle, item, shown)}
        />
      ))}
    </span>
  );
}
