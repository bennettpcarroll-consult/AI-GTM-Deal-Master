import { publicAsset } from '@/lib/logos';
import { SCENE_BACKDROPS, type SceneBackdropId } from '@/lib/room-stages';

/**
 * The ambient ink-and-wash scene behind Deal Center and the huddle, so the
 * Deal page, the huddle and the room read as one place. Fixed full bleed,
 * decorative only: it never takes a click, a selection or a screen reader's time.
 * Deal Center fades to ivory down the page; the huddle opens out from an ivory centre.
 */
export function SceneBackdrop({ scene }: { scene: SceneBackdropId }) {
  const image = SCENE_BACKDROPS[scene];
  const small = publicAsset(image.mobile);
  const huddle = scene === 'huddle';
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 select-none">
      <img
        src={small}
        srcSet={`${small} 960w, ${publicAsset(image.desktop)} 1920w`}
        // Full bleed: the default sizes (100vw) picks the file.
        alt=""
        className={`h-full w-full object-cover ${huddle ? 'opacity-50' : 'opacity-45'}`}
      />
      <div className={huddle ? 'scene-veil-radial absolute inset-0' : 'absolute inset-0 bg-gradient-to-b from-deep/25 via-deep/65 to-deep/95'} />
    </div>
  );
}
