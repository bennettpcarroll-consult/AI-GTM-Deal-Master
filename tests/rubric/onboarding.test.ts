import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it } from 'vitest';
import { STORAGE_KEY } from '../../src/lib/constants';
import { loadCurriculum } from '../../src/lib/curriculum/load';
import {
  COMPLETABLE,
  CUE_IDS,
  CUE_KIND,
  DAY_ZERO,
  MAX_CUE_WORDS,
  completeCue,
  completedMeetings,
  cueWords,
  defaultOnboarding,
  entryCue,
  fillCue,
  initialOnboarding,
  markDealSeen,
  parseOnboarding,
  winningCue
} from '../../src/lib/onboarding';
import { LOCAL_KEYS, loadOnboarding, ONBOARDING_KEY, saveOnboarding } from '../../src/lib/persistence';
import { addOrActivateTrajectory, emptyAppState, type AppState, type SessionRecord } from '../../src/lib/store';

/**
 * First-run signposts (Benney, 2026-12-19, onboarding audit): one store apart from deal progress, at most one cue on
 * screen, every target control completes its own cue, returning sellers skip day 0, and every line is one benefit in
 * at most 18 words. Guards src/lib/onboarding.ts, src/components/onboarding.tsx and the screens that place the cues.
 */
const read = (path: string) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');

const session = (id: string): SessionRecord =>
  ({ id, tier: 1, mode: 'drill', drillId: 'd1', score: 80, passed: true, autoFailIds: [], bindings: {}, transcript: [], createdAt: '2026-12-19T00:00:00Z' }) as unknown as SessionRecord;

function withMeetings(count: number): AppState {
  const app = addOrActivateTrajectory(emptyAppState(), 'compute_infra', 'healthcare', [], undefined, 'nvidia');
  return { ...app, trajectories: app.trajectories.map((t) => ({ ...t, sessions: Array.from({ length: count }, (_, i) => session(`s${i}`)) })) };
}

class MemoryStorage {
  store = new Map<string, string>();
  getItem(key: string) {
    return this.store.get(key) ?? null;
  }
  setItem(key: string, value: string) {
    this.store.set(key, value);
  }
  removeItem(key: string) {
    this.store.delete(key);
  }
}

afterEach(() => {
  delete (globalThis as { window?: unknown }).window;
});

describe('dm_onboarding_v1 store', () => {
  it('starts with every cue open and parses only its own version', () => {
    const fresh = defaultOnboarding();
    expect(Object.keys(fresh.completed).sort()).toEqual([...COMPLETABLE].sort());
    expect(Object.values(fresh.completed).every((done) => done === false)).toBe(true);
    expect(parseOnboarding({ version: 2, completed: {} })).toBeNull();
    expect(parseOnboarding('nope')).toBeNull();
    const parsed = parseOnboarding({ ...fresh, completed: { ...fresh.completed, onb_skills_intro: true }, activeCueId: 'onb_skills_intro' });
    expect(parsed?.completed.onb_skills_intro).toBe(true);
    // The live mutex runs in memory: a stored active cue never locks a fresh page.
    expect(parsed?.activeCueId).toBeNull();
  });

  it('seeds a returning seller (two meetings or more) past the day-0 cues, and counts their deals as seen', () => {
    expect(initialOnboarding(null, withMeetings(1))).toEqual(defaultOnboarding());
    const seeded = initialOnboarding(null, withMeetings(2));
    for (const id of DAY_ZERO) expect(seeded.completed[id]).toBe(true);
    expect(seeded.completed.onb_deal_switcher).toBe(false);
    expect(seeded.seenDeals).toEqual(['compute_infra__healthcare__nvidia']);
    // An existing store is never re-seeded.
    const stored = defaultOnboarding();
    expect(initialOnboarding(stored, withMeetings(5))).toBe(stored);
  });

  it('shows the first-arrival brief once, then a new-deal brief per fresh deal', () => {
    const app = withMeetings(0);
    const deal = app.trajectories[0]!;
    let state = defaultOnboarding();
    expect(entryCue(state, app, deal)).toBe('onb_first_arrival');
    state = markDealSeen(completeCue(state, 'onb_first_arrival'), deal.id);
    expect(entryCue(state, app, deal)).toBeNull();
    const second = addOrActivateTrajectory(app, 'foundation_models', 'banking_fsi', [], undefined, undefined);
    const fresh = second.trajectories.find((t) => t.id !== deal.id)!;
    expect(entryCue(state, second, fresh)).toBe('onb_new_deal_brief');
    expect(entryCue(markDealSeen(state, fresh.id), second, fresh)).toBeNull();
    // A deal already played never shows an entry brief.
    expect(entryCue(defaultOnboarding(), withMeetings(1), withMeetings(1).trajectories[0]!)).toBeNull();
    expect(completedMeetings(withMeetings(3))).toBe(3);
  });

  it('lets one cue win at a time, in priority order', () => {
    expect(winningCue([])).toBeNull();
    expect(winningCue(['onb_pin_proofs', 'onb_room_controls'])).toBe('onb_room_controls');
    expect(winningCue(['onb_settings_power', 'onb_first_arrival'])).toBe('onb_first_arrival');
    expect(CUE_IDS.length).toBe(11);
    expect(Object.values(CUE_KIND).filter((kind) => kind === 'coachmark').length).toBe(4);
  });

  it('lives under its own key: reset clears the tips and never a deal, clear all data removes it', () => {
    const local = new MemoryStorage();
    (globalThis as { window?: unknown }).window = { localStorage: local, dispatchEvent: () => true };
    local.setItem(STORAGE_KEY, 'deal');
    saveOnboarding(completeCue(defaultOnboarding(), 'onb_skills_intro'));
    expect(parseOnboarding(loadOnboarding())?.completed.onb_skills_intro).toBe(true);
    // Settings' reset writes plain defaults (no returning-seller seed) through the same save.
    expect(read('src/components/onboarding.tsx')).toMatch(/export function resetOnboarding\(\) \{[^}]*saveOnboarding\(defaultOnboarding\(\)\)/);
    saveOnboarding(defaultOnboarding());
    expect(parseOnboarding(loadOnboarding())).toEqual(defaultOnboarding());
    expect(local.getItem(STORAGE_KEY)).toBe('deal');
    expect(ONBOARDING_KEY).toBe('dm_onboarding_v1');
    expect(LOCAL_KEYS).toContain(ONBOARDING_KEY);
  });
});

describe('signpost copy', () => {
  const words = loadCurriculum().room.onboarding;
  // The longest real values: names from the cast, the longest deal label and rival on any path.
  const values = { meetings: 12, signals: 8, deal: 'Microsoft Foundry × Healthcare', rival: 'Google Vertex AI', veto: 'Alexandra', se: 'Meera', rvp: 'Marcus' };
  const bodies: [string, string][] = [
    ['first_arrival', words.first_arrival.body],
    ['new_deal', [words.new_deal.rival, words.new_deal.veto, words.new_deal.body].join(' ')],
    ['deal_switcher', words.deal_switcher.body],
    ['huddle_strategy', words.huddle_strategy.body],
    ['room_controls', `${words.room_controls.body} ${words.room_controls.keys}`],
    ['pin_proofs', words.pin_proofs.body],
    ['brief_drawer', words.brief_drawer.body],
    ['team_drawer', words.team_drawer.body],
    ['debrief_delta', words.debrief_delta.body],
    ['skills_intro', words.skills_intro.body],
    ['settings_power', words.settings_power.body]
  ];

  it('is one benefit in at most 18 words, with no em dash', () => {
    for (const [id, body] of bodies) {
      const filled = fillCue(body, values);
      expect(cueWords(filled), `${id}: ${filled}`).toBeLessThanOrEqual(MAX_CUE_WORDS);
      expect(filled, id).not.toMatch(/—|\{\w+\}/);
    }
  });

  it('never claims pinning is scored: the SE flags fit, the grade comes from buyer proof', () => {
    expect(words.pin_proofs.body).not.toMatch(/score|trust|points/i);
  });
});

describe('signposts are wired where their controls live', () => {
  const kit = read('src/components/onboarding.tsx');
  const room = read('src/components/room-session.tsx');

  it('uses three patterns, no dialog role and no stolen focus', () => {
    expect(kit).toMatch(/export function MicroBrief/);
    expect(kit).toMatch(/export function Coachmark/);
    expect(kit).toMatch(/export function HintStrip/);
    // role="dialog" would silence the room's 1 to 3, Q to R and Enter keys, which skip while a dialog is open.
    expect(kit).not.toMatch(/role="dialog"|autoFocus|\.focus\(/);
    expect(kit).toMatch(/aria-live="polite"/);
    // Esc dismisses a cue, after any modal drawer has had it.
    expect(kit).toMatch(/aria-modal="true"\], \[role="alertdialog"\]/);
  });

  it('places every cue through the one mutex', () => {
    const sources = ['src/components/deal-entry-brief.tsx', 'src/components/app-shell.tsx', 'src/components/room-session.tsx', 'src/app/skills/page.tsx', 'src/app/settings/page.tsx']
      .map(read)
      .join('\n');
    for (const id of CUE_IDS.filter((cue) => cue !== 'onb_first_arrival' && cue !== 'onb_new_deal_brief')) {
      expect(sources, id).toContain(`'${id}'`);
    }
    expect(read('src/components/deal-entry-brief.tsx')).toMatch(/useOnboardingCue\(onboarding \? entryCue/);
    expect(read('src/app/path/page.tsx')).toContain('<DealEntryBrief');
  });

  it('completes each cue when its control is used, before or after the cue fires', () => {
    expect(read('src/components/app-shell.tsx')).toMatch(/panel === 'trajectory'\) completeOnboarding\('onb_deal_switcher'\)/);
    expect(read('src/app/start/page.tsx')).toMatch(/completeOnboarding\('onb_deal_switcher'\)/);
    expect(read('src/components/brief/brief-sheet.tsx').match(/completeOnboarding\('onb_brief_drawer'\)/g)?.length).toBe(3);
    const card = read('src/components/deal-card.tsx');
    expect(card).toMatch(/completeOnboarding\('onb_brief_drawer'\)/);
    expect(card).toMatch(/completeOnboarding\('onb_first_arrival'\);\s*markOnboardingDeal\(trajectory\.id\)/);
    expect(room).toMatch(/if \(next === 'drawer'\) \{\s*completeOnboarding\('onb_team_drawer'\)/);
    expect(room).toMatch(/if \(next\.length === 2\) completeOnboarding\('onb_pin_proofs'\)/);
    expect(room).toMatch(/chooseMove\(rc, room, index\);\s*completeOnboarding\('onb_room_controls'\)/);
    expect(room).toMatch(/if \(!huddlePicked\) return;\s*completeOnboarding\('onb_huddle_strategy'\)/);
    expect(room.match(/completeOnboarding\('onb_debrief_delta'\)/g)?.length).toBeGreaterThanOrEqual(4);
    expect(read('src/app/skills/page.tsx')).toMatch(/onClick=\{\(\) => completeOnboarding\('onb_skills_intro'\)\}/);
    expect(read('src/app/settings/page.tsx').match(/completeOnboarding\('onb_settings_power'\)/g)?.length).toBeGreaterThanOrEqual(4);
  });

  it('stages the coachmarks: Brief in meeting 1 from turn 3, Team in meeting 2, the switcher after meeting 1', () => {
    expect(room).toMatch(/meetingNumber === 1 && room\.picks\.length >= 2/);
    expect(room).toMatch(/meetingNumber === 2 && teamAnchorShown/);
    expect(read('src/components/app-shell.tsx')).toMatch(/completedMeetings\(state\) >= 1 \? 'onb_deal_switcher'/);
  });

  it('frames the loop on /start, labels dashed targets, explains the empty Team drawer and resets the tips', () => {
    expect(read('src/app/start/page.tsx')).toContain('data-start-loop');
    expect(read('src/components/deal-board.tsx')).toContain('data-target-pill');
    expect(read('src/components/reveal/deal-sheet.tsx')).toContain('data-backchannel-empty');
    const settings = read('src/app/settings/page.tsx');
    expect(settings).toContain('resetOnboarding()');
    // The reset sits above the red wipe box, outside the destructive confirm.
    expect(settings.indexOf('data-reset-tips')).toBeLessThan(settings.indexOf('border-leak/25'));
  });
});

describe('room keys and layout from the audit', () => {
  const room = read('src/components/room-session.tsx');
  it('opens the debrief on Enter once the meeting is over, before any reveal check', () => {
    const handler = room.slice(room.indexOf('keyHandlerRef.current = (event'), room.indexOf('useEffect(() => {\n    const onKey = (event: KeyboardEvent) => keyHandlerRef.current(event);'));
    expect(handler.indexOf('if (done && isAdvanceKey)')).toBeGreaterThan(0);
    expect(handler.indexOf('if (done && isAdvanceKey)')).toBeLessThan(handler.indexOf('if (!reveal.showOptions)'));
    expect(room.match(/data-finish=""/g)?.length).toBe(2);
  });

  it('closes the Brief and Team drawers on Esc', () => {
    expect(read('src/components/brief/brief-sheet.tsx')).toMatch(/if \(key === 'escape'\) setOpen\(false\)/);
    expect(read('src/components/reveal/team-aside.tsx')).toMatch(/event\.key === 'Escape'/);
  });

  it('lets the table grow instead of sliding under the You pill, and stops clipping labels', () => {
    expect(read('src/app/globals.css')).toMatch(/width: 82%;\s*\/\*[^*]*\*\/\s*min-height: 100%;/);
    expect(read('src/components/reveal/team-aside.tsx')).not.toMatch(/truncate t-small font-medium text-ink">Deal ledger/);
    expect(read('src/components/deal-card.tsx')).not.toMatch(/truncate t-body font-medium text-ink">\{account\}/);
  });
});
