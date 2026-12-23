import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it } from 'vitest';
import { CHANGE_EVENT, SELLER_PROFILE_KEY, STORAGE_KEY } from '../../src/lib/constants';
import { clearAllData, LOCAL_KEYS, loadAppState, MEETING_KEY, ONBOARDING_KEY, saveAppState, SESSION_KEYS, TRACK_KEY } from '../../src/lib/persistence';
import { addOrActivateTrajectory, emptyAppState } from '../../src/lib/store';

/**
 * Benney, 2026-12-06: "Clear all data" must leave a brand-new learner, and a new learner always goes from the
 * home page through setup. The home hero used to create a path on its own (MuleSoft Agent Fabric x Software & Tech),
 * so a cleared learner landed on a picked path and never saw onboarding.
 */
const read = (path: string) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');

class MemoryStorage {
  private store = new Map<string, string>();
  getItem(key: string) {
    return this.store.get(key) ?? null;
  }
  setItem(key: string, value: string) {
    this.store.set(key, value);
  }
  removeItem(key: string) {
    this.store.delete(key);
  }
  get size() {
    return this.store.size;
  }
}

function fakeWindow() {
  const events: string[] = [];
  const win = {
    localStorage: new MemoryStorage(),
    sessionStorage: new MemoryStorage(),
    dispatchEvent: (event: Event) => {
      events.push(event.type);
      return true;
    }
  };
  (globalThis as { window?: unknown }).window = win;
  return { win, events };
}

afterEach(() => {
  delete (globalThis as { window?: unknown }).window;
});

describe('clear all data starts a new learner', () => {
  it('removes every saved key, so nothing picks a path after a clear', () => {
    const { win, events } = fakeWindow();
    saveAppState(addOrActivateTrajectory(emptyAppState(), 'agentic_harness', 'software_tech', [], undefined, 'mulesoft'));
    win.localStorage.setItem(SELLER_PROFILE_KEY, JSON.stringify({ displayName: 'A', roleTitle: 'AE' }));
    win.localStorage.setItem(TRACK_KEY, '[]');
    win.localStorage.setItem(ONBOARDING_KEY, '{}');
    win.sessionStorage.setItem(MEETING_KEY, JSON.stringify({ key: 'k', moves: [0] }));
    expect(loadAppState().activeTrajectoryId).toBe('agentic_harness__software_tech__mulesoft');

    clearAllData();

    expect(win.localStorage.size).toBe(0);
    expect(win.sessionStorage.size).toBe(0);
    expect(loadAppState()).toEqual(emptyAppState());
    expect(events.at(-1)).toBe(CHANGE_EVENT);
  });

  it('knows every storage key the app writes', () => {
    expect(LOCAL_KEYS).toEqual(expect.arrayContaining([STORAGE_KEY, SELLER_PROFILE_KEY, TRACK_KEY, ONBOARDING_KEY]));
    expect(SESSION_KEYS).toContain(MEETING_KEY);
    // A new localStorage or sessionStorage key must be added to the clear list.
    const writers = ['src/lib/persistence.ts', 'src/lib/trophy.ts'];
    for (const file of writers) {
      for (const match of read(file).matchAll(/(local|session)Storage\.setItem\((\w+)/g)) {
        expect(['STORAGE_KEY', 'SELLER_PROFILE_KEY', 'TRACK_KEY', 'MEETING_KEY', 'ONBOARDING_KEY'], `${file} writes ${match[2]}`).toContain(match[2]);
      }
    }
  });

  it('settings clears with clearAllData and sends the learner home', () => {
    const settings = read('src/app/settings/page.tsx');
    expect(settings).toContain('clearAllData()');
    expect(settings).toContain("router.replace('/')");
  });
});

describe('a new learner always goes through setup', () => {
  it('the home page never creates a path on its own', () => {
    const home = read('src/app/page.tsx');
    expect(home).not.toMatch(/addOrActivateTrajectory/);
    // A returning learner resumes; a new one builds a deal through setup (Option 2: curated showcase + /start full catalog).
    expect(read('src/components/home/resume-link.tsx')).toMatch(/href=\{saved \? '\/path' : '\/start'\}/);
  });

  it('the hero demo room never creates a path', () => {
    expect(read('src/components/home/hero-room.tsx')).not.toMatch(/addOrActivateTrajectory|useAppState|localStorage/);
  });

  it('only an explicit pick creates a path: setup, an added industry or an accepted challenge', () => {
    // /cases forwards to Brief › Account (2026-12-06), so a case file no longer creates a path.
    // /path/ creates a path only when the URL names a cluster and a vertical (the homepage matrix and Enter the room).
    const allowed = ['src/app/start/page.tsx', 'src/components/add-industry.tsx', 'src/app/challenge/page.tsx', 'src/app/path/page.tsx'];
    const callers = execSync("grep -rl 'addOrActivateTrajectory(' src --include=*.tsx", { cwd: new URL('../../', import.meta.url) })
      .toString()
      .trim()
      .split('\n')
      .sort();
    expect(callers).toEqual([...allowed].sort());
  });
});

describe('an open tab picks up a new deploy', () => {
  it('checks the build on every page change and on window focus, not only on tab switch', () => {
    // A tab kept open across PR 194 ran the old home page for hours: switching apps fires no visibilitychange.
    const fresh = read('src/components/fresh-build.tsx');
    expect(fresh).toMatch(/usePathname\(\)/);
    expect(fresh).toMatch(/\}, \[pathname\]\);/);
    expect(fresh).toMatch(/addEventListener\('focus'/);
  });

  it('the live site runs the fresh-start flow after every deploy', () => {
    const live = read('.github/workflows/live-check.yml');
    expect(live).toContain('node scripts/fresh-start-check.cjs https://dealmaster.tech');
  });
});
