'use client';

import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react';
import { carryHead, figureSrc, turnsHead, type FigureAngle, type FigurePose } from '@/lib/figures';
import { publicAsset } from '@/lib/logos';
import { SHARED_LAYERS } from '@/lib/room-stages';

/**
 * The front door's painted stage (2026-12-23): the room's own camera, people and table, without the meeting engine.
 * People move by the same rules as in a deal (`carryHead`, `.room-figure-poses`), but a pose is fetched only when it is
 * first needed, so the page opens on one image a person.
 */
export interface Frame {
  left: number;
  top: number;
  width: number;
}

/** Near seats are painted from the side and stand larger; far seats sit behind the table's edge. */
export const nearSeat = (left: number): Frame => ({ left, top: 25.7, width: 27.9 });
export const farSeat = (left: number): Frame => ({ left, top: 31.6, width: 19.9 });

interface ActorProps {
  person: number;
  angle: FigureAngle;
  pose: FigurePose;
  frame: Frame;
  /** A reaction travels round the table: people never move in unison. */
  delay?: number;
  mirrored?: boolean;
  away?: boolean;
  /** Poses to fetch ahead, once the scene is on screen. */
  warm?: readonly FigurePose[];
  lazy?: boolean;
}

export function Actor({ person, angle, pose, frame, delay = 0, mirrored = false, away = false, warm = [], lazy = true }: ActorProps) {
  const [{ shown, turning }, setShown] = useState({ shown: pose, turning: false });
  const images = useRef<Partial<Record<FigurePose, HTMLImageElement | null>>>({});
  const mounted = useRef(new Set<FigurePose>());
  for (const item of [shown, pose, ...warm]) mounted.current.add(item);

  useEffect(() => {
    let current = true;
    const show = () => current && setShown((was) => (was.shown === pose ? was : { shown: pose, turning: turnsHead(person, angle, was.shown, pose) }));
    // `decode` fails only for a broken image; the pose changes anyway.
    const ready = images.current[pose]?.decode?.();
    if (ready) ready.then(show, show);
    else show();
    return () => {
      current = false;
    };
  }, [person, angle, pose]);

  return (
    <span className="room-figure" style={{ left: `${frame.left}%`, top: `${frame.top}%`, width: `${frame.width}%` }} aria-hidden="true">
      <span
        className="room-figure-poses"
        data-figure={person}
        data-pose={shown}
        data-turning={turning ? '' : undefined}
        data-mirrored={mirrored ? '' : undefined}
        data-away={away ? '' : undefined}
        style={{ '--figure-wait': `${delay}ms` } as CSSProperties}
      >
        {[...mounted.current].map((item) => (
          <img
            key={item}
            ref={(node) => {
              images.current[item] = node;
            }}
            src={publicAsset(figureSrc(person, angle, item))}
            alt=""
            loading={lazy && item === shown ? 'lazy' : 'eager'}
            decoding="async"
            draggable={false}
            data-shown={item === shown ? '' : undefined}
            style={carryHead(person, angle, item, shown)}
          />
        ))}
      </span>
    </span>
  );
}

export interface RoomImage {
  src: string;
  srcSet?: string;
}

/** A 16:9 camera that always covers its box. `at` is who it looks at, in percent across the room. */
export function Camera({ at = 50, close = false, children }: { at?: number; close?: boolean; children: ReactNode }) {
  return (
    <div className="fd-set">
      <div className="fd-cam" data-close={close ? '' : undefined} style={{ '--at': at } as CSSProperties}>
        {children}
      </div>
    </div>
  );
}

export function Backdrop({ image, sizes = '100vw', lazy = true, first = false }: { image: RoomImage; sizes?: string; lazy?: boolean; /** The page's first painting: it is what the visitor sees arrive. */ first?: boolean }) {
  return <img src={image.src} srcSet={image.srcSet} sizes={image.srcSet ? sizes : undefined} alt="" loading={lazy ? 'lazy' : 'eager'} fetchPriority={first ? 'high' : undefined} decoding="async" draggable={false} className="fd-plate" />;
}

export function Table({ sizes = '100vw', lazy = true }: { sizes?: string; lazy?: boolean }) {
  const { mobile, desktop } = SHARED_LAYERS.tableForeground;
  return <Backdrop image={{ src: publicAsset(mobile), srcSet: `${publicAsset(mobile)} 960w, ${publicAsset(desktop)} 1920w` }} sizes={sizes} lazy={lazy} />;
}

export const prefersCalm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** True once this much of the element has been on screen. */
export function useSeen(ref: RefObject<HTMLElement | null>, threshold: number): boolean {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node || seen) return;
    const watcher = new IntersectionObserver((entries) => entries.some((entry) => entry.isIntersecting) && setSeen(true), { threshold });
    watcher.observe(node);
    return () => watcher.disconnect();
  }, [ref, seen, threshold]);
  return seen;
}
