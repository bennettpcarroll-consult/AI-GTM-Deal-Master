'use client';

import { useEffect, useLayoutEffect, useRef, useState, type MutableRefObject } from 'react';
import { anchorDelta, foldCompensation, scrollCameFromUser } from './reveal-scroll';
import type { RevealBeat } from '@/lib/reveal';
import { MOTION, RADIUS } from '@/lib/tokens';
import { track } from '@/lib/telemetry';

const ANCHOR: Partial<Record<RevealBeat, string>> = {
  commit: 'commit',
  thinking: 'thinking',
  reply: 'reply',
  read: 'read',
  state: 'read',
  sheet: 'sheet',
  next: 'options',
  ready: 'options'
};

/** Keeps the newest beat on screen, and stops following if the learner scrolls up to read. */
export function useBeatScroll(beat: RevealBeat, active: boolean, reduced: boolean, finger: MutableRefObject<DOMRect | null>) {
  const [userScrolledUp, setUserScrolledUp] = useState(false);
  const fromCode = useRef(false);
  const lastY = useRef(0);
  const readyAt = useRef(0);
  const readyY = useRef(0);
  const reported = useRef(false);

  useEffect(() => {
    if (beat === 'commit') setUserScrolledUp(false);
    if (beat === 'ready') {
      readyAt.current = performance.now();
      readyY.current = window.scrollY;
      reported.current = false;
    }
  }, [beat]);

  useEffect(() => {
    lastY.current = window.scrollY;
    const up = (deltaY: number) => {
      if (!scrollCameFromUser({ deltaY, fromCode: false })) return;
      setUserScrolledUp(true);
    };
    const onWheel = (event: WheelEvent) => up(event.deltaY);
    let touchY = 0;
    const onTouchStart = (event: TouchEvent) => {
      touchY = event.touches[0]?.clientY ?? 0;
    };
    const onTouchMove = (event: TouchEvent) => {
      const y = event.touches[0]?.clientY ?? touchY;
      up(touchY - y);
      touchY = y;
    };
    const onScroll = () => {
      const delta = window.scrollY - lastY.current;
      lastY.current = window.scrollY;
      if (scrollCameFromUser({ deltaY: delta, fromCode: fromCode.current })) setUserScrolledUp(true);
      if (beat === 'ready' && !reported.current && performance.now() - readyAt.current < 3000 && readyY.current - window.scrollY > 120) {
        reported.current = true;
        track('scroll_back', { px: Math.round(readyY.current - window.scrollY), msFromReady: Math.round(performance.now() - readyAt.current) });
      }
    };
    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('scroll', onScroll);
    };
  }, [beat]);

  useLayoutEffect(() => {
    if (!active || beat === 'sheet') return;
    // Mark programmatic scrolls before they happen, so the fold compensation is not read as the learner scrolling up.
    fromCode.current = true;
    const bubble = document.querySelector<HTMLElement>('[data-anchor="commit"]');
    if (beat === 'commit' && finger.current && bubble) {
      const shift = foldCompensation(finger.current.top, bubble.getBoundingClientRect().top);
      if (Math.abs(shift) >= 1) window.scrollBy({ top: shift, behavior: 'auto' });
      if (!reduced) morph(bubble, finger.current);
      finger.current = null;
    }
    const name = ANCHOR[beat] ?? 'reply';
    let target = document.querySelector<HTMLElement>(`[data-anchor="${name}"]`);
    if (!target && name === 'read') target = document.querySelector<HTMLElement>('[data-anchor="reply"]');
    const hold = window.setTimeout(() => {
      fromCode.current = false;
    }, reduced ? MOTION.dur.instant : MOTION.beat.reflect);
    if (!target) return () => window.clearTimeout(hold);
    const keepName = beat === 'next' || beat === 'ready' ? 'reply' : 'you';
    const keep = document.querySelector<HTMLElement>(`[data-keep="${keepName}"]`);
    const header = document.querySelector('[data-room-header]')?.getBoundingClientRect().bottom ?? 0;
    const footer = document.querySelector('[data-room-footer]')?.getBoundingClientRect().height ?? 0;
    let delta = anchorDelta({
      headerBottom: header,
      floor: window.innerHeight - footer,
      target: target.getBoundingClientRect(),
      keep: keep ? keep.getBoundingClientRect() : null,
      userScrolledUp
    });
    if (beat === 'commit' && !userScrolledUp) {
      const top = target.getBoundingClientRect().top;
      const desired = header + 8 + window.innerHeight * 0.33;
      if (top - delta > desired) delta += top - delta - desired;
    }
    const behavior: ScrollBehavior = reduced ? 'auto' : 'smooth';
    if (Math.abs(delta) >= 1) {
      try {
        window.scrollBy({ top: delta, behavior });
      } catch {
        window.scrollBy(0, delta);
      }
    }
    return () => window.clearTimeout(hold);
  }, [active, beat, finger, reduced, userScrolledUp]);

  return {
    userScrolledUp,
    jumpLatest() {
      setUserScrolledUp(false);
    }
  };
}

function morph(el: HTMLElement, from: DOMRect) {
  el.style.transition = 'none';
  el.style.width = `${from.width}px`;
  el.style.borderRadius = RADIUS.panel;
  window.requestAnimationFrame(() => {
    el.style.transition = `width ${MOTION.dur.morph}ms ${MOTION.ease.settle}, border-radius ${MOTION.dur.morph}ms ${MOTION.ease.settle}`;
    el.style.width = '';
    el.style.borderRadius = '';
  });
}
