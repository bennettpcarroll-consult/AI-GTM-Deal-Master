'use client';

import { useEffect, useId, useLayoutEffect, useReducer, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { loadCurriculum } from '@/lib/curriculum/load';
import {
  completeCue,
  defaultOnboarding,
  initialOnboarding,
  isComplete,
  markDealSeen,
  parseOnboarding,
  winningCue,
  type CompletableCue,
  type CueId,
  type OnboardingState
} from '@/lib/onboarding';
import { loadAppState, loadOnboarding, ONBOARDING_EVENT, saveOnboarding } from '@/lib/persistence';

/**
 * First-run signposts, browser side (2026-12-19). The store lives in `dm_onboarding_v1` (src/lib/persistence.ts), the
 * rules in src/lib/onboarding.ts. Three patterns only: `MicroBrief`, `Coachmark` and `HintStrip`. Every cue goes through
 * `useOnboardingCue`, the single-cue mutex, so at most one is on screen; every target control calls
 * `completeOnboarding` on first use, so a curious seller never sees a tip for something they already found.
 *
 * No cue takes focus or wears the dialog role: the room's 1 to 3, Q to R and Enter keys skip while a dialog is open, so a
 * tip must never silence them. Esc dismisses the visible cue unless a modal drawer is open (the drawer closes first).
 */

let cached: OnboardingState | null = null;
const storeListeners = new Set<() => void>();

function read(): OnboardingState {
  if (cached) return cached;
  const stored = parseOnboarding(loadOnboarding());
  cached = initialOnboarding(stored, loadAppState());
  return cached;
}

function write(next: OnboardingState) {
  if (next === cached) return;
  cached = next;
  saveOnboarding(next);
}

function subscribe(listener: () => void) {
  storeListeners.add(listener);
  const sync = () => {
    cached = null;
    for (const notify of storeListeners) notify();
  };
  if (storeListeners.size === 1) {
    window.addEventListener(ONBOARDING_EVENT, sync);
    window.addEventListener('storage', sync);
  }
  return () => {
    storeListeners.delete(listener);
    if (storeListeners.size === 0) {
      window.removeEventListener(ONBOARDING_EVENT, sync);
      window.removeEventListener('storage', sync);
    }
  };
}

/** The signposts store, or null before the browser has read it (no cue renders on the server). */
export function useOnboardingState(): OnboardingState | null {
  // The first read seeds a returning seller; persist it after render, so the seed holds once more meetings are played.
  useEffect(() => {
    if (!parseOnboarding(loadOnboarding())) saveOnboarding(read());
  }, []);
  return useSyncExternalStore(subscribe, read, () => null);
}

/** Settings' "Reset onboarding tips": back to defaults (no returning-seller seed), deals untouched. */
export function resetOnboarding() {
  cached = null;
  saveOnboarding(defaultOnboarding());
}

/** Silent organic completion: call from any target control on first use, before or after its cue fired. */
export function completeOnboarding(id: CompletableCue) {
  if (typeof window === 'undefined') return;
  write(completeCue(read(), id));
}

/** The new-deal brief completes per deal. */
export function markOnboardingDeal(dealId: string) {
  if (typeof window === 'undefined') return;
  write(markDealSeen(read(), dealId));
}

/* ---------- The single-cue mutex ---------- */

const claims = new Map<symbol, CueId>();
const mutexListeners = new Set<() => void>();
const notifyMutex = () => {
  for (const notify of mutexListeners) notify();
};
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/**
 * Asks to show `candidate` (or nothing, with null). Returns the cue to render: the candidate when it is not yet
 * complete and no higher-priority cue is asking anywhere on the page, else null. The claim is taken in a layout effect
 * and counted on the first render too, so a cue never pops in a frame late and shifts the layout.
 */
export function useOnboardingCue(candidate: CueId | null, dealId?: string): CueId | null {
  const state = useOnboardingState();
  const eligible = state && candidate && !isComplete(state, candidate, dealId) ? candidate : null;
  const owner = useRef<symbol>(Symbol('cue'));
  const [, rerender] = useReducer((count: number) => count + 1, 0);
  useEffect(() => {
    mutexListeners.add(rerender);
    return () => {
      mutexListeners.delete(rerender);
    };
  }, []);
  useIsoLayoutEffect(() => {
    const key = owner.current;
    if (eligible) claims.set(key, eligible);
    else claims.delete(key);
    notifyMutex();
    return () => {
      claims.delete(key);
      notifyMutex();
    };
  }, [eligible]);
  if (!eligible) return null;
  return winningCue([...claims.values(), eligible]) === eligible ? eligible : null;
}

/** Shared behaviour of a visible cue: stamp when it showed, and let Esc dismiss it. */
function useVisibleCue(onDismiss: () => void) {
  const dismiss = useRef(onDismiss);
  dismiss.current = onDismiss;
  useEffect(() => {
    if (cached) write({ ...read(), lastShownAt: new Date().toISOString() });
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      // A modal drawer or a confirm takes Esc first.
      if (document.querySelector('[aria-modal="true"], [role="alertdialog"]')) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      dismiss.current();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, []);
}

const words = () => loadCurriculum().room.onboarding;

/* ---------- Pattern 1: the Deal Entry micro-brief ---------- */

export function MicroBrief({ id, title, body, onDismiss }: { id: CueId; title: string; body: string; onDismiss: () => void }) {
  useVisibleCue(onDismiss);
  const titleId = useId();
  return (
    <section
      role="status"
      aria-live="polite"
      aria-labelledby={titleId}
      data-onboarding-cue={id}
      data-cue-kind="brief"
      className="flex animate-rise flex-col gap-3 rounded-card border border-l-2 border-hairline border-l-forest bg-paper p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between lg:px-6"
    >
      <div className="flex min-w-0 flex-col gap-1">
        <h2 id={titleId} className="t-body font-medium text-ink">
          {title}
        </h2>
        <p className="t-small text-charcoal">{body}</p>
      </div>
      <button type="button" data-cue-dismiss="" onClick={onDismiss} className="btn-quiet btn-small shrink-0 self-start sm:self-auto">
        {words().got_it}
      </button>
    </section>
  );
}

/* ---------- Pattern 2: the anchored coachmark ---------- */

/**
 * One beat on one live control. The caller wraps the control in a `relative` box and places the coachmark with
 * `className` (a popover under it on desktop; a full-width sheet pinned under its bar on a phone).
 */
export function Coachmark({
  id,
  title,
  body,
  onDismiss,
  className = 'absolute right-0 top-full mt-2',
  arrow = 'right',
  width = 'w-coachmark'
}: {
  id: CueId;
  title: string;
  body: ReactNode;
  onDismiss: () => void;
  className?: string;
  arrow?: 'left' | 'right' | 'none';
  /** A popover keeps the coachmark width; a phone sheet spans its bar (`w-auto` with `inset-x-*`). */
  width?: string;
}) {
  useVisibleCue(onDismiss);
  const titleId = useId();
  const bodyId = useId();
  return (
    <div
      role="status"
      aria-live="polite"
      aria-labelledby={titleId}
      aria-describedby={bodyId}
      data-onboarding-cue={id}
      data-cue-kind="coachmark"
      data-no-skip=""
      className={`z-40 ${width} animate-drop rounded-panel border border-hairline bg-paper p-4 text-left opacity-100 shadow-float ${className}`}
    >
      {arrow !== 'none' && (
        <span
          aria-hidden="true"
          className={`absolute -top-1 h-2 w-2 rotate-45 border-l border-t border-hairline bg-paper ${arrow === 'right' ? 'right-6' : 'left-6'}`}
        />
      )}
      <p id={titleId} className="t-small font-medium text-ink">
        {title}
      </p>
      <p id={bodyId} className="mt-1 t-small text-charcoal">
        {body}
      </p>
      <div className="mt-2 flex justify-end">
        <button type="button" data-cue-dismiss="" onClick={onDismiss} className="inline-flex min-h-tap items-center rounded-full px-3 t-small font-medium text-forest-ink transition hover:bg-deep">
          {words().got_it}
        </button>
      </div>
    </div>
  );
}

/* ---------- Pattern 3: the inline first-run hint strip ---------- */

export function HintStrip({ id, title, body, onDismiss, className = '' }: { id: CueId; title: string; body: ReactNode; onDismiss: () => void; className?: string }) {
  useVisibleCue(onDismiss);
  return (
    <div
      role="status"
      aria-live="polite"
      data-onboarding-cue={id}
      data-cue-kind="strip"
      data-no-skip=""
      className={`flex min-w-0 animate-rise items-center gap-2 rounded-r-panel border-l-2 border-forest bg-paper/90 py-1 pl-3 ${className}`}
    >
      <p className="min-w-0 flex-1 t-small text-charcoal">
        <span className="font-medium text-forest-ink">{title}</span>
        <span aria-hidden="true"> · </span>
        {body}
      </p>
      <button
        type="button"
        data-cue-dismiss=""
        onClick={(event) => {
          event.stopPropagation();
          onDismiss();
        }}
        aria-label={words().dismiss}
        className="grid h-tap w-tap shrink-0 place-items-center rounded-full text-slate transition hover:text-ink"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}

/** True from `px` up, read after mount: a cue whose anchor is hidden at this width never claims the mutex. */
export function useMinWidth(px: number): boolean {
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const query = window.matchMedia(`(min-width: ${px}px)`);
    const sync = () => setWide(query.matches);
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, [px]);
  return wide;
}
