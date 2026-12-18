'use client';

import { useEffect, useState, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { COLOR } from '@/lib/tokens';

const TETHER_DISABLED = process.env.NEXT_PUBLIC_TETHER === '0';

export interface TurnHandoffTetherProps {
  originRef: RefObject<HTMLElement | null>;
  targetRef: RefObject<HTMLElement | null>;
  isActive: boolean;
  /** Recomputes tether geometry whenever hover/focus moves between move cards. */
  activeIndex?: number | null;
}

interface Coords {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  midY: number;
}

/**
 * PRD v2 P2-F: Orthogonal TurnHandoffTether.
 * Renders a neutral dotted tether from the AE pill to the hovered/focused move card,
 * routing above the dock header so it never crosses header text.
 * Portaled to document.body so fixed viewport coordinates are never clipped by animate-rise transforms.
 */
export function TurnHandoffTether({ originRef, targetRef, isActive, activeIndex = null }: TurnHandoffTetherProps) {
  const [coords, setCoords] = useState<Coords | null>(null);
  const [scrolling, setScrolling] = useState(false);

  useEffect(() => {
    if (TETHER_DISABLED || !isActive) {
      setCoords(null);
      return;
    }

    const compute = () => {
      if (typeof window === 'undefined' || window.innerWidth < 768) {
        setCoords(null);
        return;
      }
      const origin = originRef.current;
      const target = targetRef.current;
      if (!origin || !target) {
        setCoords(null);
        return;
      }
      const oRect = origin.getBoundingClientRect();
      const tRect = target.getBoundingClientRect();
      if (oRect.width === 0 || tRect.width === 0) {
        setCoords(null);
        return;
      }
      const x1 = oRect.left + oRect.width / 2;
      const y1 = oRect.bottom;
      const x2 = tRect.left + tRect.width / 2;
      const y2 = tRect.top;
      const midY = y1 + Math.max(10, Math.min(22, (y2 - y1) * 0.35));
      setCoords({ x1, y1, x2, y2, midY });
    };

    compute();

    let scrollTimer: ReturnType<typeof setTimeout> | null = null;
    const onScroll = () => {
      setScrolling(true);
      if (scrollTimer) clearTimeout(scrollTimer);
      scrollTimer = setTimeout(() => {
        setScrolling(false);
        compute();
      }, 120);
    };

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(compute) : null;
    if (ro && originRef.current) ro.observe(originRef.current);
    if (ro && targetRef.current) ro.observe(targetRef.current);

    window.addEventListener('resize', compute, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true, capture: true });

    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', compute);
      window.removeEventListener('scroll', onScroll, true);
      if (scrollTimer) clearTimeout(scrollTimer);
    };
  }, [isActive, activeIndex, originRef, targetRef]);

  if (TETHER_DISABLED || !isActive || scrolling || !coords) return null;

  const d = `M ${coords.x1} ${coords.y1} L ${coords.x1} ${coords.midY} L ${coords.x2} ${coords.midY} L ${coords.x2} ${coords.y2}`;

  const svg = (
    <svg
      data-turn-handoff-tether=""
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 hidden h-full w-full md:block"
    >
      <path
        d={d}
        fill="none"
        stroke={COLOR.slate}
        strokeWidth="1.75"
        strokeDasharray="3 4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={coords.x2} cy={coords.y2} r="4" fill={COLOR.tableInkBorder} />
    </svg>
  );

  return typeof document !== 'undefined' ? createPortal(svg, document.body) : svg;
}
