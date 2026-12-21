import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadCurriculum } from '../../src/lib/curriculum/load';

/**
 * The Living Boardroom (2026-12-21, Benney's homepage audit: Concept A hero, Concept B dossier below, plus the Wave 1
 * defects it caught). The front door opens inside the hero deal's own painted room; the sections below read as an
 * editorial dossier; the room, Settings, Start and the debrief lose the seams the walkthrough found.
 */
const ROOT = join(__dirname, '../..');
const read = (file: string) => readFileSync(join(ROOT, file), 'utf8');
const css = read('src/app/globals.css');

describe('front door, the Living Boardroom', () => {
  it('opens in the room the hero deal resolves to, with the shared table, not a drawn trapezoid', () => {
    const page = read('src/app/page.tsx');
    expect(page).toContain('resolveRoomStage({ dealId: trajectoryId(HERO_CLUSTER, HERO_VERTICAL, HERO_SEAT), verticalId: HERO_VERTICAL })');
    expect(page).toContain('SHARED_LAYERS.tableForeground');
    const hero = read('src/components/home/hero-sandbox.tsx');
    for (const hook of ['data-hero-room=""', 'data-hero-bg=""', 'data-hero-table=""', 'lg:aspect-video']) expect(hero).toContain(hook);
    expect(hero).not.toMatch(/TABLE_TOP|<svg/);
    // The headline keeps its contrast over the ceiling: an ivory veil, not a raw colour.
    expect(hero).toContain('bg-gradient-to-b from-deep via-deep/80 to-transparent');
  });

  it('sets the sections below as a dossier: room plates, stamps, a ruled syllabus, the corridor band', () => {
    expect(read('src/components/home/matrix-model.ts')).toContain('resolveRoomStage({ dealId: `${clusterId}__${verticalId}__${seat.id}`, verticalId }).background.mobile');
    expect(read('src/components/home/stack-matrix.tsx')).toContain('data-dossier-room=""');
    expect(read('src/components/home/deal-tension.tsx')).toMatch(/desk-stamp[\s\S]*Approved' : 'Slipped'/);
    const mastery = read('src/components/home/mastery-arc.tsx');
    expect(mastery).toContain('border-t-2 border-ink pt-4');
    expect(mastery).toContain('data-closing-band=""');
    expect(mastery.match(/desk-stamp/g)?.length).toBe(2);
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
    expect(loadCurriculum().room.deal_desk.stamp).toEqual({ approved: 'Approved', held: 'Held', slipped: 'Slipped' });
    expect(css).toMatch(/\.desk-stamp \{\s*@apply [^;]*border-double[^;]*mix-blend-multiply/);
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
