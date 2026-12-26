import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { RAMP, TYPE } from '@/lib/tokens';
import { roomSource } from '../helpers/room';

/**
 * One kit (Round 10, Benney 2026-12-13: "50 different fonts... a streamlined system framework"; docs/flywheel/round-10-synthesis.md).
 * One sans in five roles, the serif only for words a person says, no uppercase kickers, no dead fonts or components.
 */
const ROOT = join(__dirname, '../..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');
const walk = (dir: string): string[] =>
  readdirSync(join(ROOT, dir)).flatMap((name) => {
    const rel = `${dir}/${name}`;
    return statSync(join(ROOT, rel)).isDirectory() ? walk(rel) : /\.(tsx?|css)$/.test(name) ? [rel] : [];
  });
const sources = walk('src').map((path) => ({ path, text: read(path) }));
const RETIRED = ['label', 'micro', 'chip', 'thought', 'nudge', 'item', 'lede', 'quote', 'figure', 'button'];

describe('one kit: type', () => {
  it('keeps five ramp roles plus the stat, the spoken line and the brand sizes', () => {
    expect(Object.keys(TYPE).sort()).toEqual(['body', 'display', 'heading', 'small', 'stage', 'stat', 'title', 'wordmark']);
    expect([...RAMP]).toEqual(['display', 'title', 'heading', 'body', 'small']);
    expect(TYPE.body.min).toBe(TYPE.body.max);
  });

  it('uses no retired role, as a class or a size', () => {
    const pattern = new RegExp(`(^|[^\\w.-])(t|text)-(${RETIRED.join('|')})(?![\\w-])`);
    const bad = sources.filter(({ text }) => pattern.test(text)).map(({ path, text }) => `${path}: ${text.match(pattern)![0].trim()}`);
    expect(bad).toEqual([]);
  });

  it('sets no uppercase anywhere: a section names itself in sentence case or not at all', () => {
    const bad = sources.filter(({ text }) => /\buppercase\b|text-transform:\s*uppercase/.test(text.replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\/|\{\/\*[\s\S]*?\*\/\}/g, ''))).map(({ path }) => path);
    expect(bad).toEqual([]);
  });

  it('keeps the serif for words a buyer says, in roman, on the Deal card and the table', () => {
    const serif = /font-serif|t-stage/;
    const users = sources.filter(({ path, text }) => path.endsWith('.tsx') && serif.test(text.replace(/\/\*[\s\S]*?\*\//g, ''))).map(({ path }) => path).sort();
    // The meeting title card is retired (2026-12-15), so the room session sets no serif of its own.
    expect(users).toEqual(['src/components/deal-card.tsx', 'src/components/reveal/thinking-bubble.tsx']);
    // One dialogue face (2026-12-15, Benney): the line on the table is roman, like the champion's note.
    expect(read('src/components/reveal/thinking-bubble.tsx')).toContain('<blockquote className="t-stage max-w-stage font-serif font-normal text-ink">');
    expect(roomSource()).not.toContain('[&_blockquote]:italic');
  });

  it('loads one self-hosted sans and one self-hosted serif, nothing dead and nothing remote', () => {
    const layout = read('src/app/layout.tsx');
    expect(layout).toContain("@fontsource-variable/geist");
    expect(layout).toContain('@fontsource/instrument-serif');
    expect(layout).not.toMatch(/bricolage|newsreader|fonts\.googleapis|fonts\.gstatic/i);
    expect(read('package.json')).not.toMatch(/bricolage/i);
    expect(read('tailwind.config.ts')).not.toMatch(/Newsreader|Bricolage/);
  });
});

describe('one kit: components', () => {
  it('carries no dead components', () => {
    for (const gone of ['src/components/skills/seller-dossier-hero.tsx', 'src/components/skills/skill-medallion-grid.tsx', 'src/components/trophy/mastery-radar.tsx']) expect(existsSync(join(ROOT, gone)), gone).toBe(false);
    const ui = read('src/components/ui.tsx');
    for (const name of ['DealAwardPlaque', 'PresidentsClubVault', 'PrimaryInkButton', 'ListGroup']) expect(ui, name).not.toContain(`function ${name}`);
  });

  it('keeps the wordmark below the page title in the app header', () => {
    const shell = read('src/components/app-shell.tsx');
    expect(shell).not.toContain('t-brand');
    expect(shell).toContain('<BrandMark compact />');
  });
});

describe('Round 10 wave 2: mission control and nested intel', () => {
  // Superseded by the Deal Pulse (2026-12-15): the 8/4 split left a floating right-hand island, so the card is one
  // column of four beats: the spine, what happened, what's next, the footer.
  it('T3 (Deal Pulse): the card is one column with the spine, its drawers and one action', () => {
    const card = read('src/components/deal-hairline.tsx') + read('src/components/deal-card.tsx');
    expect(card).not.toMatch(/lg:grid-cols-12|lg:col-span-(4|8)/);
    expect(card).not.toContain('data-deal-stakes');
    for (const mark of ['data-deal-spine', 'data-spine-drawer', 'data-anchor-line', 'data-deal-action']) expect(card, mark).toContain(mark);
    expect(card).not.toContain('max-w-stage');
    expect(card).not.toContain('full_brief');
    expect(card.match(/className="btn-primary/g)?.length).toBe(1);
  });

  // Round 13, T5 (Benney 2026-12-14: "the deal page is very much focused on the deal"): the intel chips left the Deal
  // page. Competitive, market and regulation are modules on Skills; the deal card links the rival and the veto to theirs.
  it('T4 (Round 13): the Deal page carries no intel chips; the market lives in Skills modules', () => {
    const path = read('src/app/path/page.tsx');
    expect(path).not.toContain('<DealIntel');
    expect(path).not.toContain('intel-chip');
    expect(existsSync('src/components/deal-intel.tsx')).toBe(false);
    const card = read('src/components/deal-hairline.tsx') + read('src/components/deal-card.tsx');
    // The veto link became the account brief drawer on the spine (Deal Pulse); the prep rail keeps the module and the rival.
    for (const mark of ['data-deal-module', 'data-rival-module', 'data-spine-drawer="brief"']) expect(card, mark).toContain(mark);
  });

  it('T4: every industry and layer carries the data its intel view shows', async () => {
    const { loadCurriculum } = await import('@/lib/curriculum/load');
    const curriculum = loadCurriculum();
    for (const vertical of Object.values(curriculum.verticals)) {
      expect(vertical.regulatory_and_risk_profile.length, vertical.id).toBeGreaterThan(0);
      expect(vertical.paper_process_blockers.length, vertical.id).toBeGreaterThan(0);
    }
    for (const cluster of Object.values(curriculum.clusters)) expect(cluster.core_competitive_threats.length).toBeGreaterThan(0);
  });

  it('T5: one segmented control, and no card inside the pillar card', () => {
    expect(read('src/components/brief/brief-tabs.tsx')).toContain('segmented');
    expect(read('src/components/brief/brief-tabs.tsx')).not.toContain('bg-ink text-white');
    expect(read('src/app/path/page.tsx')).not.toContain('border-l-4 border-l-ink');
  });
});

describe('Round 10 wave 3: one cast per path', () => {
  it('A-010: the Deal page and the Brief name every buyer the way the huddle and the room do, on every path', async () => {
    const { loadCurriculum } = await import('@/lib/curriculum/load');
    const { allPaths } = await import('@/lib/paths');
    const { setUpRoom } = await import('@/lib/deal-room');
    const { dealBrief } = await import('@/lib/brief');
    const { briefFaces } = await import('@/components/brief/brief-people');
    const { castLookup } = await import('@/lib/role-archetypes');
    const { addOrActivateTrajectory, emptyAppState } = await import('@/lib/store');
    const curriculum = loadCurriculum();
    for (const { clusterId, verticalId, seatId, where } of allPaths(curriculum)) {
      const trajectory = { ...addOrActivateTrajectory(emptyAppState(), clusterId, verticalId, []).trajectories[0]!, ...(seatId ? { seatId } : {}) };
      const brief = dealBrief(curriculum, trajectory);
      const faces = briefFaces(curriculum, trajectory, brief);
      const { payload, rc } = setUpRoom(curriculum, { clusterId, verticalId, ...(seatId ? { seatId } : {}), tier: 1, mode: 'drill', drillIndex: 0, attempt: 0 });
      if (rc.arc) continue;
      const room = castLookup(payload.personas.map((persona) => ({ key: persona.role, name: persona.role, role: '' })), `${clusterId}__${verticalId}`);
      for (const persona of payload.personas) if (faces[persona.role]) expect(faces[persona.role]!.firstName, `${where} ${persona.role}`).toBe(room(persona.role)?.firstName);
    }
  });
});

describe('Round 10 wave 3: the huddle on the grid', () => {
  it('B-008, A-015: the huddle fills the frame, the pick beside the team, and a disabled Walk in shows no keycap', () => {
    const huddle = read('src/components/reveal/huddle.tsx');
    const layout = read('src/components/ui.tsx');
    expect(huddle).toContain('<HuddleSplitLayout');
    expect(layout).toContain('lg:grid-cols-12');
    expect(layout).toContain('lg:col-span-7');
    expect(layout).toContain('data-huddle-pick');
    expect(huddle).not.toContain('max-w-stage');
    expect(huddle).toContain('{ready && <span');
  });
});

describe('Deal page, one action and one type system (Benney, 2026-12-14)', () => {
  const card = read('src/components/deal-hairline.tsx') + read('src/components/deal-card.tsx');
  const path = read('src/app/path/page.tsx');
  // Deal card cleanup (Benney, 2026-12-15): Today's reps moved inside the card as one quiet row above the button,
  // never a second action. The floating strip between two cards is gone.
  it('gives the deal card one action: Today\'s reps is a quiet row above it, not a second button', () => {
    expect(card.match(/className="btn-primary/g)?.length).toBe(1);
    expect(card).not.toContain('extra');
    expect(path).not.toMatch(/<DealCard[^>]*extra=/);
    expect(path).not.toContain('{dueRow}');
    expect(card.indexOf('data-path-due')).toBeLessThan(card.indexOf('data-deal-action'));
  });
  it('keeps the latest buyer signal in the spoken serif, and the rail to one risk', () => {
    expect(card).toMatch(/data-deal-signal[\s\S]{0,200}t-stage/);
    expect(card).not.toContain('data-just-now');
    expect(card).not.toContain('grid-cols-3');
    expect(card).toContain('data-deal-targets');
    expect(card).toContain('data-deal-risk');
  });
  // Round 12, T3 (Benney 2026-12-14: "not some artificial four stage plan"): the pillar cards this test once held steady
  // are gone. One deal timeline, meetings numbered across the deal, what is done and ahead folded.
  it('draws one deal: no pillar card, role title or step count; meetings 1 to 12; done and ahead fold', () => {
    expect(path).toContain('data-deal-timeline');
    expect(path).not.toMatch(/data-pillar-head|data-pillar-count|rubric\.role_title|Pillar \{/);
    expect(path).toContain('dealMeeting(');
    expect(path.match(/fold\((done|ahead), '(done|ahead)'/g)?.length).toBe(2);
  });
  it('uses only the hub roles (title, heading, body, small) and tabular counters on the Deal page', () => {
    expect(path).not.toMatch(/t-display|t-stat|t-stage|text-title|text-display|text-\[/);
    // The hero quote is words a person sent. One spoken-line serif, and the hub roles everywhere else.
    expect(card).not.toMatch(/t-display|t-stat|text-title|text-display|text-\[/);
    expect(card.match(/t-stage/g)?.length).toBe(1);
    expect(card).toContain('t-small font-medium tabular-nums');
    expect(path).toMatch(/className="[^"]*tabular-nums[^"]*">\{text\}/);
  });
});

