'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { progressIsSaved } from '@/lib/unsaved';

const BUILD_ID = process.env.NEXT_PUBLIC_BUILD_ID ?? 'dev';
const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

/**
 * Keeps open tabs on the current release. The app is a static site whose pages navigate on the
 * client, so a tab opened before a deploy keeps running the old code until it reloads. On load
 * and whenever the tab comes back into view, this checks version.json and reloads once if a newer
 * build is live. Progress lives in localStorage, so a reload loses nothing; where storage is blocked it never reloads.
 *
 * It also checks when the window regains focus and on every page change (Benney, 2026-12-06): switching apps leaves
 * the window visible, so no visibilitychange fires, and a tab kept open across PR 194 ran the old home page for hours.
 */
let lastCheck = 0;
async function checkBuild(force = false): Promise<void> {
  if (BUILD_ID === 'dev' || !progressIsSaved()) return;
  // At most one fetch every 15 seconds, however often the learner changes page.
  if (!force && Date.now() - lastCheck < 15_000) return;
  lastCheck = Date.now();
  try {
    const response = await fetch(`${BASE_PATH}/version.json?t=${Date.now()}`, { cache: 'no-store' });
    if (!response.ok) return;
    const { id } = (await response.json()) as { id?: string };
    if (!id || id === BUILD_ID) return;
    // Reload at most once per new build, so a CDN serving mixed versions cannot loop.
    const key = 'deal-master:reloaded-for';
    if (window.sessionStorage.getItem(key) === id) return;
    window.sessionStorage.setItem(key, id);
    window.location.reload();
  } catch {
    // Offline or blocked: keep running the current build.
  }
}

/** After the page has loaded and gone quiet, so the check never competes with the first paint. Returns a cancel. */
function whenSettled(run: () => void): () => void {
  if (document.readyState === 'complete') {
    run();
    return () => undefined;
  }
  let timer = 0;
  const onLoad = () => {
    timer = window.setTimeout(run, 1000);
  };
  window.addEventListener('load', onLoad, { once: true });
  return () => {
    window.removeEventListener('load', onLoad);
    window.clearTimeout(timer);
  };
}

export function FreshBuild() {
  const pathname = usePathname();
  // Every page change: the page just opened reloads from the new build before the learner taps anything on it.
  useEffect(() => {
    return whenSettled(() => void checkBuild());
  }, [pathname]);
  useEffect(() => {
    if (BUILD_ID === 'dev') return;
    // The first load is checked by the page-change effect above.
    const onVisible = () => document.visibilityState === 'visible' && void checkBuild(true);
    const onFocus = () => void checkBuild();
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('focus', onFocus);
    // A page whose code chunk 404s (the HTML or cache is from an older build) recovers instead of crashing (R2/A-201).
    const onError = (event: ErrorEvent | PromiseRejectionEvent) => {
      if (isChunkFailure(event)) recoverFromStaleChunk();
    };
    window.addEventListener('error', onError, true);
    window.addEventListener('unhandledrejection', onError);
    return () => {
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('focus', onFocus);
      window.removeEventListener('error', onError, true);
      window.removeEventListener('unhandledrejection', onError);
    };
  }, []);
  return null;
}

/** True when an error is a code chunk that failed to load: a script tag 404 or a failed dynamic import. */
export function isChunkFailure(event: ErrorEvent | PromiseRejectionEvent | Error | unknown): boolean {
  if (typeof window === 'undefined') return false;
  if (event instanceof Event && 'target' in event && event.target instanceof HTMLScriptElement) return event.target.src.includes('/_next/static/');
  const error = event instanceof PromiseRejectionEvent ? event.reason : event instanceof ErrorEvent ? event.error : event;
  const text = error instanceof Error ? `${error.name} ${error.message}` : String(error ?? '');
  return /ChunkLoadError|Loading chunk|Loading CSS chunk|dynamically imported module|_next\/static\/chunks/i.test(text);
}

/**
 * Loads the page again from the network, once per page per session, so the HTML and its chunks come from one build.
 * The query string skips a CDN copy of the old HTML. Returns false when it already tried, so the caller can show a
 * plain message instead of looping.
 */
export function recoverFromStaleChunk(): boolean {
  try {
    const key = `deal-master:chunk-retry:${window.location.pathname}`;
    if (window.sessionStorage.getItem(key)) return false;
    window.sessionStorage.setItem(key, String(Date.now()));
    const url = new URL(window.location.href);
    url.searchParams.set('v', String(Date.now()));
    window.location.replace(url.toString());
    return true;
  } catch {
    return false;
  }
}
