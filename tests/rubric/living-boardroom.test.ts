import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadCurriculum } from '../../src/lib/curriculum/load';
import { SHARED_LAYERS } from '../../src/lib/room-stages';

/**
 * The Living Boardroom (2026-12-21, Benney's homepage audit: Concept A hero, Concept B dossier below, plus the Wave 1
 * defects it caught). The front door opens inside the hero deal's own painted room; the sections below read as an
 * editorial dossier; the room, Settings, Start and the debrief lose the seams the walkthrough found.
 */
const ROOT = join(__dirname, '../..');
const read = (file: string) => readFileSync(join(ROOT, file), 'utf8');
const css = read('src/app/globals.css');

describe('front door, the Living Boardroom', () => {
  it('opens in a painted boardroom with the shared table, not a drawn trapezoid', () => {
    const page = read('src/app/page.tsx');
    expect(page).toContain('bgSet: srcSet(HERO_BACKDROP)');
    expect(page).toContain('SHARED_LAYERS.tableForeground');
    const hero = read('src/components/home/hero-sandbox.tsx');
    for (const hook of ['data-hero-room=""', 'data-hero-bg=""', 'data-hero-table=""', 'lg:aspect-video']) expect(hero).toContain(hook);
    expect(hero).not.toMatch(/TABLE_TOP|<svg/);
    // The headline keeps its contrast: a lighter ivory veil now the hero art leaves the upper third calm.
    expect(hero).toContain('bg-gradient-to-b from-deep via-deep/60 to-transparent');
  });

  it('sets the sections below as a dossier: room plates, stamps, a ruled syllabus, the corridor band', () => {
    expect(read('src/components/home/matrix-model.ts')).toContain('resolveRoomStage({ dealId: `${clusterId}__${verticalId}__${seat.id}`, verticalId }).background.mobile');
    expect(read('src/components/home/stack-matrix.tsx')).toContain('data-dossier-room=""');
    expect(read('src/components/home/deal-tension.tsx')).toContain("{...stampArt(current.vetoStatus.tone === 'profit' ? 'approved' : 'slipped')}");
    const mastery = read('src/components/home/mastery-arc.tsx');
    expect(mastery).toContain('border-t-2 border-ink pt-4');
    expect(mastery).toContain('data-closing-band=""');
    expect(mastery.match(/className="desk-stamp-art"/g)?.length).toBe(2);
  });
});

describe('Wave 1 seams from the walkthrough', () => {
  it('lets Enter open the debrief unless focus sits on a control that opens something', () => {
    const room = read('src/components/room-session.tsx');
    expect(room).toContain("target?.closest('a[href], button[aria-expanded], button[aria-haspopup]')");
    expect(room).not.toContain("const control = target?.closest('a, button');");
  });

  it('stamps the debrief with the Deal Desk verdict', () => {
    const room = read('src/components/room-session.tsx');
    expect(room).toContain("data-desk-stamp={verdictBad ? 'slipped' : verdictGood ? 'approved' : 'held'}");
    expect(room).toContain("{...stampArt(verdictBad ? 'slipped' : verdictGood ? 'approved' : 'held')}");
    expect(loadCurriculum().room.deal_desk.stamp).toEqual({ approved: 'Approved', held: 'Held', slipped: 'Slipped' });
    // The type stand-in retired once all three inked stamps landed (2026-12-21).
    expect(css).not.toContain('.desk-stamp {');
  });

  it('grows a speaking far seat away from the middle, so it never covers its neighbour', () => {
    expect(css).toMatch(/\.room-art-seat\[data-stage-seat='topLeft'\] \{\s*transform: translate\(calc\(-100% \+ theme\('spacing\.20'\)\), -100%\);/);
    expect(css).toMatch(/\.room-art-seat\[data-stage-seat='topRight'\] \{\s*transform: translate\(calc\(0% - theme\('spacing\.20'\)\), -100%\);/);
  });

  it('keeps the Settings tip in the flow, off the switches it describes', () => {
    const settings = read('src/app/settings/page.tsx');
    expect(settings).toContain('<div className="order-last flex basis-full justify-end">');
    expect(settings).not.toContain('className="absolute inset-x-0 top-full mt-1 sm:left-auto"');
  });

  it('gives setup no half-width orphan and no rewrap when a pick lands', () => {
    const start = read('src/app/start/page.tsx');
    expect(start).toContain('className="seat-grid mt-5 grid');
    expect(css).toMatch(/\.seat-grid > \.choice:last-child:nth-child\(odd\) \{\s*grid-column: span 2 \/ span 2;/);
    expect(start).not.toContain('{pressed && <Tick pressed />}');
  });
});

/**
 * Wave 2 (2026-12-21 audit): the studio breathes, the drawers are paper you hold, and the room stays behind the verdict.
 */
describe('living boardroom, wave 2', () => {
  const css = read('src/app/globals.css');

  it('holds the Brief and the backchannel on vellum, not a white panel', () => {
    expect(css).toMatch(/\.vellum \{\s*background-color: theme\('colors\.deep'\);\s*background-image: radial-gradient\(/);
    expect(read('src/components/brief/brief-sheet.tsx')).toContain('surfaceClass="vellum"');
    expect(read('src/components/reveal/team-aside.tsx')).toContain('surfaceClass="vellum"');
    expect(read('src/components/ui.tsx')).not.toContain('border-b border-hairline bg-paper px-5 py-3');
  });

  it('keeps the room faintly behind the Deal Desk verdict', () => {
    const room = read('src/components/room-session.tsx');
    expect(room).toMatch(/<div aria-hidden="true" data-debrief-room="" className="pointer-events-none fixed inset-0 -z-10 select-none">/);
    expect(room).toContain('className="h-full w-full object-cover opacity-20"');
  });

  it('frames room thumbnails in ink with an ivory placeholder, and loads every path\'s room ahead', () => {
    expect(read('src/app/path/page.tsx')).toContain('border border-tableHairline bg-deep object-cover');
    expect(read('src/app/settings/page.tsx')).toContain('border border-tableHairline bg-deep object-cover');
    expect(read('src/app/path/page.tsx')).toMatch(/for \(const candidate of state\.trajectories\) \{\s*preload\(/);
  });

  it('sets figures in buyer quotes as lining, tabular numerals', () => {
    expect(css).toContain('.t-spoken { @apply font-serif text-spoken font-normal italic lining-nums tabular-nums; }');
    expect(css).toContain('.t-stage { @apply font-serif text-stage font-normal lining-nums tabular-nums; }');
  });

  it('marks first-run tips with a forest rule, not a mint banner', () => {
    const kit = read('src/components/onboarding.tsx');
    expect(kit).toContain('border-l-2 border-forest bg-paper/90');
    expect(kit).not.toContain('bg-forest-soft/50 py-1 pl-3');
  });
});

/**
 * Wave 3 (2026-12-21 audit, phone room): a smaller spoken line on a phone, and the carried sheet within reach.
 * Rejected after checking: per-room object-position (the phone plate is a whole 16:9 frame, nothing is cropped) and
 * avatar-only seat chips (the phone strip already is).
 */
describe('living boardroom, wave 3', () => {
  it('steps the spotlight line down to 26px on a phone, inside the 40% growth rule', () => {
    expect(read('src/lib/tokens.ts')).toContain('stage: { min: 26, max: 36,');
  });

  it('docks the carried sheet by your moves on a phone, its peek inside the screen', () => {
    const room = read('src/components/room-session.tsx');
    expect(room).toContain('aside={carried?.rows?.length ? <CarriedChip carried={carried} /> : undefined}');
    expect(room).toContain('{aside && <div data-carried-phone="" className="lg:hidden">{aside}</div>}');
    expect(read('src/components/reveal/deal-telemetry-ribbon.tsx')).toContain('w-max max-w-coachmark flex-col lg:max-w-column');
  });
});

/**
 * Benney's first Nano Banana batch (2026-12-21): painted props on the table, inked Held and Slipped stamps, and two
 * Skills spots, all cut and sized by scripts/build-room-assets.mjs.
 */
describe('living boardroom, painted art batch 1', () => {
  const kb = (rel: string) => statSync(join(ROOT, 'public', rel)).size / 1024;

  it('ships every cut-out at two widths inside its budget', () => {
    const files: [string, number][] = [
      ...['cost-sheet-v2', 'security-brief', 'redline-msa', 'competitor-battlecard', 'mutual-action-plan'].map((name) => [`rooms/_shared/props/prop-${name}-480.webp`, 40] as [string, number]),
      ...['approved', 'held', 'slipped'].map((name) => [`art/stamps/stamp-${name}-560.webp`, 24] as [string, number]),
      ...['competition', 'regulation', 'market', 'cadence-ledger', 'huddle-clip'].map((name) => [`art/spots/spot-${name}-256.webp`, 24] as [string, number]),
      ...['compute', 'foundation-models', 'data-context', 'agentic-harness', 'vertical-agents'].map((name) => [`art/emblems/emblem-${name}-96.webp`, 8] as [string, number])
    ];
    for (const [file, budget] of files) {
      expect(kb(file), file).toBeLessThanOrEqual(budget);
      expect(existsSync(join(ROOT, 'public', file.replace(/-(480|560|256|96)\.webp$/, (_, w) => `-${Number(w) / 2}.webp`))), file).toBe(true);
    }
    expect(existsSync(join(ROOT, 'public/rooms/_shared/prop-cost-sheet-1920.webp'))).toBe(false);
  });

  it('lays the paper the meeting turns on across the table', () => {
    expect(Object.keys(SHARED_LAYERS.props).sort()).toEqual(['competitor-battlecard', 'cost-sheet', 'mutual-action-plan', 'redline-msa', 'security-brief']);
    const room = read('src/components/room-session.tsx');
    expect(room).toContain('prop: tableProp');
    expect(room).toMatch(/roomSignals\.includes\('paper_process'\)\s*\?\s*'redline-msa'/);
    expect(room).toMatch(/roomSignals\.includes\('decision_process'\)\s*\?\s*'mutual-action-plan'/);
  });

  it('multiplies the inked stamps into the page', () => {
    expect(read('src/app/globals.css')).toMatch(/\.desk-stamp-art \{\s*@apply [^;]*mix-blend-multiply/);
  });
});

describe('living boardroom, painted art batch 2', () => {
  it('opens setup on the threshold and marks each stack layer with its emblem', () => {
    const start = read('src/app/start/page.tsx');
    expect(start).toMatch(/<div className="scene relative isolate bg-deep">\s*<SceneBackdrop scene="start" \/>\s*<FocusScreen/);
    expect(start).toContain('<img {...emblemArt(id)} alt="" data-emblem={id}');
    expect(read('src/components/home/stack-matrix.tsx')).toContain('emblemArt(item.id as ClusterId)');
    expect(statSync(join(ROOT, 'public/rooms/_shared/bg-onboarding-threshold-1920.webp')).size / 1024).toBeLessThanOrEqual(140);
  });

  it('hands the Brief a letterhead, the huddle sheet a clip, and the reps a ledger', () => {
    expect(read('src/components/brief/brief-sheet.tsx')).toContain('<img data-brief-crest="" {...briefCrest}');
    expect(read('src/components/reveal/huddle.tsx')).toContain("<img data-sheet-clip=\"\" {...spotArt('huddle-clip')}");
    expect(read('src/components/home/mastery-arc.tsx')).toContain("{...spotArt('cadence-ledger')}");
    expect(statSync(join(ROOT, 'public/art/spots/spot-brief-crest-1120.webp')).size / 1024).toBeLessThanOrEqual(40);
  });
});

describe('living boardroom, painted art batch 3', () => {
  it('opens the front door in the painted hero boardroom, on the room camera', () => {
    const page = read('src/app/page.tsx');
    expect(page).toContain('bg: publicAsset(HERO_BACKDROP.mobile)');
    expect(page).not.toContain('resolveRoomStage');
    expect(statSync(join(ROOT, 'public/rooms/_shared/bg-hero-boardroom-1920.webp')).size / 1024).toBeLessThanOrEqual(140);
  });

  it('adds the new portrait to the cast pool', () => {
    expect(read('src/data/cast/cast-registry.ts')).toContain("{ id: 'cast-85', src: '/avatars/cast-85.webp'");
    expect(existsSync(join(ROOT, 'public/avatars/cast-85.webp'))).toBe(true);
  });
});

describe('living boardroom, the AI stack section (2026-12-21)', () => {
  it('shows no deal value anywhere on the front door', () => {
    for (const file of ['src/app/page.tsx', 'src/components/home/stack-matrix.tsx', 'src/components/home/matrix-model.ts', 'src/components/home/deal-tension.tsx']) {
      const text = read(file);
      expect(text, file).not.toMatch(/yearOne|threeYear|formatMoneyK|dealEconomics|TCV/);
    }
  });

  it('lays the stack on one grid: equal layer tabs, a ruled deal list beside the dossier, one Launch', () => {
    const stack = read('src/components/home/stack-matrix.tsx');
    expect(stack).toContain('lg:grid lg:grid-cols-5');
    expect(stack).toContain('lg:col-span-7');
    expect(stack).toContain('lg:col-span-5');
    // Rows share the list's height, so no card hangs short beside the dossier.
    expect(stack).toContain('<li key={deal.id} className="flex flex-1 border-b border-hairline">');
    // The plate has a fixed height, so the dossier keeps its shape from layer to layer.
    expect(stack).toContain('h-40 w-full border-b border-tableHairline object-cover');
    expect(stack.match(/btn-primary/g)).toHaveLength(1);
  });
});

describe('living boardroom, deal under pressure (2026-12-21)', () => {
  it('carries no unlock capsule beside the speaker: the New and Re-test tags say what moved', () => {
    const tension = read('src/components/home/deal-tension.tsx');
    expect(tension).not.toMatch(/pinNote|Buyer words unlock/);
    expect(tension).toContain('<div className="flex items-center justify-between gap-4">');
  });
});

describe('living boardroom, the hero pared back (2026-12-21)', () => {
  it('is the room, the headline, one person\'s line and two moves: no committee row, set-up line or deal ticket', () => {
    const hero = read('src/components/home/hero-sandbox.tsx');
    expect(hero).toContain('data-hero-line=""');
    expect(hero).not.toMatch(/ProofMeter|MEDDPICC proof|Buying committee|setUp|ledger|forecast|signalTotal/);
    const page = read('src/app/page.tsx');
    expect(page).not.toMatch(/HERO_LEDGER|SET_UP_LINE/);
  });
});

describe('living boardroom, just the so-what (2026-12-21)', () => {
  it('says each lower block in a short line: tiers name what they win, cards show and do not explain', () => {
    const mastery = read('src/components/home/mastery-arc.tsx');
    // A tier's outcome is three words at most; no sentence under a tier name.
    for (const focus of [...mastery.matchAll(/focus: '([^']+)'/g)].map((m) => m[1]!)) expect(focus.split(/\s+/).length, focus).toBeLessThanOrEqual(3);
    expect(mastery).not.toMatch(/Daily craft gym|reps due|Metrics · Proven|never a quiz score|spaced cadence/);
    // Every visible line on the front door stays short.
    const home = ['src/app/page.tsx', 'src/components/home/mastery-arc.tsx', 'src/components/home/deal-tension.tsx']
      .map(read)
      .join('\n');
    for (const heading of [...home.matchAll(/<h2 className="t-title text-ink">([^<]+)<\/h2>/g)].map((m) => m[1]!)) {
      expect(heading.split(/\s+/).length, heading).toBeLessThanOrEqual(7);
    }
  });
});
