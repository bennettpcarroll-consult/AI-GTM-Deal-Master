import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { STORAGE_KEY } from '../../src/lib/constants';
import { createMoveHover } from '../../src/components/room/moves';
import { challengeHref } from '../../src/lib/challenge';
import { fetchOnce } from '../../src/lib/curriculum/deals';
import { clearAllData, hasSavedPath, loadAppState, saveAppState, updateAppState } from '../../src/lib/persistence';
import { progressIsSaved } from '../../src/lib/unsaved';
import { LIVING } from '../../src/lib/living';
import { addOrActivateTrajectory, emptyAppState } from '../../src/lib/store';

/** Reliability (outside audit 2026-12-25): a blocked browser, a dropped connection or a bad link never ends in a crash. */
const read = (path: string) => readFileSync(join(process.cwd(), path), 'utf8');

function browserWith(setItem: (key: string, value: string) => void) {
  const store = new Map<string, string>();
  const storage = {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      setItem(key, value);
      store.set(key, value);
    },
    removeItem: (key: string) => void store.delete(key)
  };
  const dispatchEvent = vi.fn(() => true);
  (globalThis as { window?: unknown }).window = { localStorage: storage, sessionStorage: storage, dispatchEvent };
  return { store, dispatchEvent };
}

afterEach(() => {
  clearAllData();
  vi.useRealTimers();
  delete (globalThis as { window?: unknown }).window;
});

describe('a browser that refuses to store', () => {
  it('plays on from memory, says so, and saves again once it can', () => {
    let blocked = true;
    const { store, dispatchEvent } = browserWith(() => {
      if (blocked) throw new DOMException('full', 'QuotaExceededError');
    });
    const picked = addOrActivateTrajectory(emptyAppState(), 'foundation_models', 'banking_fsi', []);
    expect(() => saveAppState(picked)).not.toThrow();
    expect(dispatchEvent).toHaveBeenCalledTimes(1);
    expect(progressIsSaved()).toBe(false);
    expect(loadAppState()).toBe(picked);
    expect(hasSavedPath()).toBe(true);
    updateAppState((state) => ({ ...state, sound: false }));
    expect(loadAppState()).toMatchObject({ sound: false, activeTrajectoryId: picked.activeTrajectoryId });

    blocked = false;
    updateAppState((state) => ({ ...state, sound: true }));
    expect(progressIsSaved()).toBe(true);
    expect(JSON.parse(store.get(STORAGE_KEY)!)).toMatchObject({ sound: true, activeTrajectoryId: picked.activeTrajectoryId });
  });

  it('clears the memory copy with everything else', () => {
    browserWith(() => {
      throw new Error('blocked');
    });
    saveAppState(addOrActivateTrajectory(emptyAppState(), 'foundation_models', 'banking_fsi', []));
    clearAllData();
    expect(loadAppState()).toEqual(emptyAppState());
    expect(progressIsSaved()).toBe(true);
  });

  it('is told in the workspace, and never loses the session to an automatic reload', () => {
    expect(read('src/components/app-shell.tsx')).toMatch(/!progressIsSaved\(\) && \([\s\S]{0,200}role="status"/);
    expect(read('src/components/fresh-build.tsx')).toContain("BUILD_ID === 'dev' || !progressIsSaved()");
    expect(read('src/app/error.tsx')).toContain('progressIsSaved() && " Your progress is saved."');
  });
});

describe('a deal file on a poor connection', () => {
  it('is requested once however many screens ask', async () => {
    const file = vi.fn(async () => ({ arcs: [] }));
    const [first, second] = await Promise.all([fetchOnce('a', file), fetchOnce('a', file)]);
    expect(file).toHaveBeenCalledTimes(1);
    expect(first).toBe(second);
  });

  it('is tried twice, then handed to the error screen, and can be asked for again', async () => {
    vi.useFakeTimers();
    const drops = vi.fn().mockRejectedValueOnce(new Error('dropped')).mockResolvedValue({ arcs: [] });
    const recovered = fetchOnce('b', drops);
    await vi.runAllTimersAsync();
    await expect(recovered).resolves.toEqual({ arcs: [] });

    const dead = vi.fn().mockRejectedValue(new Error('gone'));
    const failed = expect(fetchOnce('c', dead)).rejects.toThrow('gone');
    await vi.runAllTimersAsync();
    await failed;
    expect(dead).toHaveBeenCalledTimes(2);
    await expect(fetchOnce('c', async () => ({ arcs: [] }))).resolves.toEqual({ arcs: [] });
  });
});

describe('a screen that cannot open', () => {
  it('has a branded page for a bad link and for a layout that fails', () => {
    for (const file of ['src/app/not-found.tsx', 'src/app/global-error.tsx', 'src/app/error.tsx']) expect(existsSync(join(process.cwd(), file)), file).toBe(true);
    expect(read('src/app/not-found.tsx')).toContain('/path/`}');
    // It replaces the whole document, so it brings its own html, body and stylesheet.
    expect(read('src/app/global-error.tsx')).toMatch(/import '\.\/globals\.css';[\s\S]*<html[\s\S]*<body/);
  });
});

describe('the browser copy of the schema library', () => {
  it('builds every schema a screen imports, and refuses to run one', async () => {
    vi.resetModules();
    vi.doMock('zod', () => import('../../src/lib/curriculum/zod-browser'));
    for (const file of ['acumen', 'cases', 'competition', 'field-signals', 'region']) await expect(import(`../../src/lib/${file}.ts`), file).resolves.toBeTruthy();
    const { citedFactSchema } = await import('../../src/lib/curriculum/cited-fact');
    expect(() => citedFactSchema.parse({})).toThrow('only in Node');
    vi.doUnmock('zod');
    vi.resetModules();
  });
});

describe('moving between screens', () => {
  it('keeps one copy of the saved state, so the next screen opens on it in one pass', () => {
    const hook = read('src/lib/use-app-state.ts');
    expect(hook).toMatch(/useSyncExternalStore\(subscribe, \(\) => shown, \(\) => WAITING\)/);
    // A deal still on its way holds a newly opened screen back; it never opens on the state from before.
    expect(hook).toContain('if (now.settled) last.current = now.state;');
    for (const page of ['start', 'path', 'brief', 'reps', 'skills/module']) expect(read(`src/app/${page}/page.tsx`), page).toMatch(/useLayoutEffect\(\(\) => \{[\s\S]{0,120}window\.location\.search/);
  });

  it('sends every retired link where its page sends it', () => {
    const redirects = (JSON.parse(read('vercel.json')) as { redirects: { source: string; destination: string; permanent: boolean }[] }).redirects;
    for (const { source, destination, permanent } of redirects) {
      expect(permanent, source).toBe(false);
      const route = source.replace('{/}?', '');
      if (route === '/living') expect(destination).toBe(`${challengeHref({ ...LIVING.deal, tier: 1 })}&living=1`);
      else expect(read(`src/app${route}/page.tsx`), route).toContain(`router.replace('${destination.slice(0, -1)}')`);
    }
    expect(redirects).toHaveLength(6);
  });
});

describe('pointing at a move', () => {
  it('tells the table once per change, and a late leave never clears the next move', () => {
    const hover = createMoveHover();
    const heard = vi.fn();
    const stop = hover.listen(heard);
    hover.set(1);
    hover.set(1);
    expect(heard).toHaveBeenCalledTimes(1);
    hover.set(2);
    hover.leave(1);
    expect(hover.index).toBe(2);
    hover.leave(2);
    expect(hover.index).toBeNull();
    stop();
    hover.set(0);
    expect(heard).toHaveBeenCalledTimes(3);
  });

  it('never redraws the room: the hover is not in the session state', () => {
    const session = read('src/components/room-session.tsx');
    expect(session).toContain('useState(createMoveHover)');
    expect(session).not.toMatch(/setHover|targetStakeholdersForMove/);
    expect(session).toContain('<TargetedTable');
  });
});

describe('the front door for a returner', () => {
  it('shows the right button from the first paint', () => {
    const page = read('src/app/page.tsx');
    expect(page).toContain("setAttribute('data-returning','')");
    expect(page.indexOf('__html: RETURNING')).toBeLessThan(page.indexOf('<PrimaryCta'));
    expect(read('src/app/front-door.css')).toContain("html[data-returning] [data-cta='start'] { display: none; }");
  });

  it('fetches the other poses after the page has loaded, or at the first touch', () => {
    const hero = read('src/components/home/hero-room.tsx');
    expect(hero).toContain("window.addEventListener('load', settle, { once: true })");
    expect(hero).toMatch(/const touch = \(\) => \{\s*touched\.current = true;\s*setWarm\(POSES\)/);
  });
});

describe('motion that stays off the layout', () => {
  it('moves the seats and the docking quote by transform and opacity only', () => {
    expect(read('src/app/globals.css')).not.toMatch(/transition:[^;]*\b(width|left|top) \d/);
    const dock = read('src/components/room/table.tsx');
    expect(dock).toContain("transitionProperty: 'transform, opacity'");
    expect(dock).toContain('return () => window.clearTimeout(landed);');
  });
});
