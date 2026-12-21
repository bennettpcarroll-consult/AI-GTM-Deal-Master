import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CATEGORY_COLOR, COLOR, HERO, MOTION, RADIUS, RAMP, SPACE_NAMED, SPACE_STEPS, TYPE, WIDTH, fluid } from '@/lib/tokens';

/**
 * The design system gate (docs/design-system.md). Benney, 2026-11-29: one clear descending hierarchy.
 * Benney, 2026-11-30: no shifting sizes; text scales in proportion from phone to large desktop.
 *
 * Every size, space, radius and colour comes from src/lib/tokens.ts. Components never invent a value:
 * if a screen needs one the scale lacks, add a named token with a one-line reason, never an arbitrary class.
 */
const ROOT = join(__dirname, '../..');
function files(dir: string, ext: RegExp): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? files(path, ext) : ext.test(path) ? [path] : [];
  });
}
const read = (path: string) => ({ path: relative(ROOT, path), text: readFileSync(path, 'utf8') });

/** The brand mark's source is the one file allowed its own hexes: scripts/brand-assets.cjs parses them from it. */
const MARK_SOURCE = 'src/components/logo.tsx';
const components = files(join(ROOT, 'src'), /\.tsx$/).map(read);
const css = read(join(ROOT, 'src/app/globals.css'));
const styled = [...components, css];

/** Pull Tailwind-looking class tokens out of className strings and @apply lines. */
function classTokens(text: string): string[] {
  const chunks = [
    ...text.matchAll(/className=\{?[`'"]([^`'"]*)[`'"]/g),
    ...text.matchAll(/@apply ([^;]+);/g),
    ...text.matchAll(/(?:const|let) [A-Z_]+ = [`'"]([^`'"]*)[`'"]/g),
    ...text.matchAll(/\? '([^']*)'\s*:\s*'([^']*)'/g),
    ...text.matchAll(/\? `([^`]*)`\s*:\s*`([^`]*)`/g)
  ].flatMap((match) => match.slice(1).filter(Boolean));
  return chunks.flatMap((chunk) => chunk.replace(/\$\{[^}]*\}/g, ' ').split(/\s+/)).filter(Boolean);
}
const bare = (token: string) => token.split(':').pop()!.replace(/^!/, '');
const componentOffenders = (test: (token: string) => boolean) =>
  components.flatMap(({ path, text }) => classTokens(text).filter((token) => test(bare(token))).map((token) => `${path}: ${token}`));
const offenders = (test: (token: string) => boolean) =>
  styled.flatMap(({ path, text }) => classTokens(text).filter((token) => test(bare(token))).map((token) => `${path}: ${token}`));

describe('design system: type', () => {
  it('sets every font size through a type role or token, never text-[...] or a Tailwind default size', () => {
    const named = new Set([...Object.keys(TYPE), ...Object.keys(HERO)]);
    const bad = offenders((token) => {
      if (/^text-\[/.test(token) && !/^text-\[length:var/.test(token)) return true;
      const size = token.match(/^text-(xs|sm|base|lg|[2-9]?xl)$/);
      return Boolean(size) && !named.has(size![1]);
    });
    expect(bad).toEqual([]);
  });

  it('keeps one strictly descending ramp at phone and at laptop width', () => {
    for (const end of ['min', 'max'] as const) {
      const sizes = RAMP.map((role) => TYPE[role][end]);
      for (let i = 1; i < sizes.length; i += 1) expect(sizes[i], `${RAMP[i]} < ${RAMP[i - 1]} at ${end}`).toBeLessThan(sizes[i - 1]);
    }
  });

  it('scales in proportion: no role grows more than 40% from phone to desktop, and none shrinks', () => {
    for (const [name, role] of Object.entries(TYPE)) {
      expect(role.max, name).toBeGreaterThanOrEqual(role.min);
      expect(role.max / role.min, name).toBeLessThanOrEqual(1.4);
    }
  });

  it('caps every fluid size, so a large desktop never inflates text past the laptop size', () => {
    expect(fluid(28, 32)).toMatch(/^clamp\(1\.75rem, .+vw, 2rem\)$/);
    for (const role of Object.values(HERO)) expect(role.size).toMatch(/^clamp\(.+min\(.+vw, .+vh\), .+rem\)$/);
  });

  it('never sets a font size or raw line height inside globals.css outside the tokens', () => {
    expect(css.text).not.toMatch(/font-size\s*:/);
    expect(css.text).not.toMatch(/\btext-\[\d/);
  });
});

describe('design system: spacing, size and radius', () => {
  const steps = new Set<string>([...SPACE_STEPS, ...Object.keys(SPACE_NAMED)]);
  const SPACING = /^-?(gap-x|gap-y|gap|space-x|space-y|scroll-m[tblrxy]?|scroll-p[tblrxy]?|inset-x|inset-y|inset|top|bottom|left|right|p[xytblrse]?|m[xytblrse]?)-(.+)$/;

  it('spaces on the 4px grid: only the allowed steps or a named token', () => {
    // globals.css may hold named geometry (the front door's hand-drawn marks); components may not.
    const bad = componentOffenders((token) => {
      const match = token.match(SPACING);
      if (!match) return false;
      const value = match[2];
      if (/^(auto|full|1\/2|0)$/.test(value)) return false;
      return !steps.has(value);
    });
    expect(bad).toEqual([]);
  });

  it('uses no arbitrary values in components: every one-off becomes a named token', () => {
    // An arbitrary value (w-[72px], shadow-[...]) is a one-off. Arbitrary properties and variants that carry no
    // size or colour ([text-wrap:balance], [&::-webkit-details-marker]:hidden) are fine.
    const allowed = new Set(['transition-[width]']);
    const bad = components
      .filter(({ path }) => path !== MARK_SOURCE)
      .flatMap(({ path, text }) => classTokens(text).filter((token) => /-\[/.test(bare(token)) && !allowed.has(bare(token))).map((token) => `${path}: ${token}`));
    expect(bad).toEqual([]);
  });

  it('rounds corners only with the radius scale', () => {
    const names = new Set(Object.keys(RADIUS));
    const bad = offenders((token) => {
      const match = token.match(/^rounded(?:-(?:t|b|l|r|tl|tr|bl|br|s|e|ss|se|es|ee))?(?:-(.+))?$/);
      if (!match) return false;
      return match[1] !== undefined && !names.has(match[1]);
    });
    expect(bad).toEqual([]);
  });

  it('puts every screen on one of two rails: the page or the app column', () => {
    expect(WIDTH.page).toBe('1440px');
    expect(WIDTH.column).toBe('560px');
    const rails = components.flatMap(({ path, text }) => (text.match(/\bmax-w-(\w[\w-]*)/g) ?? []).map((hit) => `${path}: ${hit}`));
    for (const hit of rails) expect(Object.keys(WIDTH), hit).toContain(hit.split('max-w-')[1]);
  });
});

describe('design system: colour', () => {
  it('keeps every hex in src/lib/tokens.ts (the brand mark source excepted)', () => {
    const bad = styled
      .filter(({ path }) => path !== MARK_SOURCE)
      .flatMap(({ path, text }) => (text.match(/#[0-9a-f]{3,8}\b(?![\w-])/gi) ?? []).map((hit) => `${path}: ${hit}`));
    const ts = files(join(ROOT, 'src'), /\.ts$/)
      .map(read)
      .filter(({ path }) => path !== 'src/lib/tokens.ts')
      .flatMap(({ path, text }) => (text.match(/['"`]#[0-9a-f]{3,8}['"`]/gi) ?? []).map((hit) => `${path}: ${hit}`));
    expect([...bad, ...ts]).toEqual([]);
  });

  it('uses no Tailwind palette colour outside the tokens', () => {
    const tokenNames = new Set(['white', 'transparent', 'current', 'inherit', ...Object.keys(COLOR)]);
    const bad = offenders((token) => {
      const match = token.match(/^(?:bg|text|border(?:-[tblrxy])?|ring|ring-offset|from|via|to|fill|stroke|divide|outline|decoration|accent|caret|placeholder|shadow)-([a-z]+(?:-[a-z]+)?)-(\d{2,3})(?:\/\d+)?$/);
      return Boolean(match) && !tokenNames.has(match![1]);
    });
    expect(bad).toEqual([]);
  });

  it('uses motion tokens for durations, never an arbitrary or default duration', () => {
    const names = new Set(Object.keys(MOTION.dur));
    const bad = componentOffenders((token) => {
      if (/^duration-\[/.test(token)) return true;
      const named = token.match(/^duration-(.+)$/);
      return Boolean(named) && !names.has(named![1]);
    });
    expect(bad).toEqual([]);
    const allowed = new Set(Object.values(MOTION.dur).map(String));
    const inline = components.flatMap(({ path, text }) =>
      [...text.matchAll(/transition(?:Duration)?\s*[:=]\s*['"`](\d+)ms/g)].filter((hit) => !allowed.has(hit[1]!)).map((hit) => `${path}: ${hit[1]}ms`)
    );
    expect(inline).toEqual([]);
  });

  it('keeps people violet out of navigation, selection and progress', () => {
    const shell = components.find(({ path }) => path.endsWith('app-shell.tsx'))!.text;
    expect(shell).not.toMatch(/text-people-ink/);
    const ui = components.find(({ path }) => path.endsWith('components/ui.tsx'))!.text;
    expect(ui).not.toMatch(/#c77dff|people-soft|people-ink/i);
  });

  it('anchors one distinct non-profit category colour across the entire platform and bans ambiguous journey orange (U10)', () => {
    const start = components.find(({ path }) => path.endsWith('app/start/page.tsx'))!.text;
    const logo = components.find(({ path }) => path.endsWith('components/company-logo.tsx'))!.text;
    const pathPage = components.find(({ path }) => path.endsWith('app/path/page.tsx'))!.text;
    const room = components.find(({ path }) => path.endsWith('components/room-session.tsx'))!.text;
    const concept = components.find(({ path }) => path.endsWith('app/concept/[tier]/concept-page.tsx'))!.text;
    const recap = components.find(({ path }) => path.endsWith('app/recap/[tier]/recap-page.tsx'))!.text;
    const skills = components.find(({ path }) => path.endsWith('app/skills/page.tsx'))!.text;
    const shell = components.find(({ path }) => path.endsWith('components/app-shell.tsx'))!.text;
    const brandTs = read(join(ROOT, 'src/lib/brand.ts')).text;

    // Third-party company logos stay on neutral bg-deep (never category-tinted).
    expect(logo).not.toMatch(/LAYER_STYLE|categoryStyle|IconTile|background:/);
    expect(logo).toContain('bg-deep');

    // Six distinct category slots, none overlapping profit green or pillar orange.
    expect(Object.keys(CATEGORY_COLOR)).toHaveLength(6);
    const bands = Object.values(CATEGORY_COLOR).map((entry) => entry.band);
    expect(new Set(bands).size).toBe(6);
    for (const entry of Object.values(CATEGORY_COLOR)) {
      expect(entry.band).not.toBe(COLOR.profit.DEFAULT);
      expect(entry.band).not.toBe(COLOR.profit.ink);
      expect(entry.band).not.toBe(COLOR.value.DEFAULT);
      expect(entry.band).not.toBe(COLOR.value.ink);
      expect(entry.band).not.toBe(COLOR['brand-ink'].orange);
    }

    // Category palette anchored where needed; zero ambiguous orange (PILLAR_BAND / value-ink / value-soft).
    for (const source of [start, pathPage, room, concept, recap, skills, shell]) {
      expect(source).not.toMatch(/PILLAR_BAND|PILLAR_TINT|value-soft|value-ink/);
    }
    expect(brandTs).not.toContain('PILLAR_BAND');
    expect(components.find(({ path }) => path.endsWith('components/market-lesson.tsx'))!.text).toMatch(/categoryStyle/);
  });

  it('enforces Spec v3 gates: 400/500 weight ceiling, no fantasy raster trophies on Skills, silent inline Skills accordion, header/logo normalization, and copy guardrails', () => {
    // 1. Typography Weight Ceiling: ban font-semibold, font-bold, font-extrabold, font-black across src/app and src/components
    const heavyWeights = offenders((token) => /^font-(semibold|bold|extrabold|black)$/.test(token));
    expect(heavyWeights).toEqual([]);

    // 2. No fantasy raster trophies on Skills: its art comes only from the editorial ink-and-wash set in
    //    src/lib/awards.ts (2026-12-09, tests/rubric/awards.test.ts), never a hard-coded path or the old badges.
    const skillsText = components.find(({ path }) => path === 'src/app/skills/page.tsx')!.text;
    expect(skillsText).not.toMatch(/\/awards\//);
    // Its only rasters are painted spots through src/lib/art.ts (2026-12-21), never a hard-coded trophy path.
    expect(skillsText).not.toMatch(/\.webp/);
    expect(skillsText).toContain("from '@/lib/art'");
    expect(skillsText).not.toContain('resolveVerticalAwardAsset');
    // Round 13 (T1): Skills carries no award art at all now.
    expect(skillsText).not.toContain("from '@/lib/awards'");

    // 3. Silent Skills Rows & No Drawer
    expect(skillsText).not.toContain('role="dialog"');
    expect(skillsText).not.toMatch(/left\s*·/i);
    expect(skillsText).not.toMatch(/Unlocks in later pillars/i);

    // 4. Focus & Border Uniformity (no ring-blue-*, border-blue-*, or ad-hoc pastel pills)
    const rogueChrome = offenders((token) => /^(ring-blue-|border-blue-|bg-(blue|pink|orange|rose)-50|bg-fuchsia-)/.test(token));
    expect(rogueChrome).toEqual([]);

    // 5. Header & Logo Normalization across every hub (Path, the Brief's two tabs, Skills, Settings) + single Hero CTA.
    // Round 13 (T6): Rivals folded into Skills competition modules; /brief/rivals only forwards.
    const hubPaths = [
      'src/app/path/page.tsx',
      'src/app/brief/page.tsx',
      'src/app/brief/pitch/page.tsx',
      'src/app/skills/page.tsx',
      'src/app/settings/page.tsx'
    ];
    for (const hub of hubPaths) {
      const text = components.find(({ path }) => path === hub)!.text;
      expect(text, `${hub} should render PageShellHeader`).toContain('PageShellHeader');
      expect(text, `${hub} should not render raw CompanyLogo`).not.toContain('<CompanyLogo');
      // One type style in the header: the path switcher already names the path, so no "/ Seat × Industry" suffix (2026-12-09).
      expect(text, `${hub} header should be the title alone`).not.toMatch(/<PageShellHeader[^>]*context=/);
    }
    expect(components.find(({ path }) => path === 'src/components/layout/workspace-page.tsx')!.text).not.toMatch(/context\?:/);
    // Hubs that show a company draw it with VendorBadge.
    for (const hub of ['src/app/brief/pitch/page.tsx', 'src/components/deal-card.tsx']) {
      expect(components.find(({ path }) => path === hub)!.text, `${hub} should normalize logos with VendorBadge`).toContain('VendorBadge');
    }

    const homePage = components.find(({ path }) => path === 'src/app/page.tsx')!.text;
    expect(homePage).not.toContain('Step In Free →');
    expect(homePage).not.toContain('Choose Your AI Stack');

    // 6. Copy Guardrail
    for (const { path, text } of components) {
      expect(text, `${path} must not use tombstone metaphor`).not.toMatch(/tombstone/i);
    }

    // 7. Workstream 1 (Editorial Ink & Atelier): zero consumer rainbow gradients on buttons or path nodes
    expect(css.text).not.toContain('.btn-lit');
    expect(css.text).not.toContain('.action-lit');
    expect(css.text).not.toMatch(/background-image:\s*linear-gradient\(/);
    expect(css.text).toContain('.btn-primary');
    const rainbowUsage = components
      .filter(({ path, text }) => /\b(btn-lit|action-lit)\b/.test(text) && path !== MARK_SOURCE)
      .map(({ path }) => path);
    expect(rainbowUsage).toEqual([]);
  });
});

describe('brand identity hierarchy (system PRD section 6.2)', () => {
  const srcFiles = files(join(ROOT, 'src'), /\.(tsx?|css)$/).map(read);

  it('purges the yellow and brown transition system', () => {
    const bad = srcFiles.flatMap(({ path, text }) => {
      const hits = text.match(/#fff3d9|255,\s*243,\s*217|96 72 28|60 44 16|243,\s*231,\s*211/gi);
      return hits ? hits.map((hit) => `${path}: ${hit}`) : [];
    });
    expect(bad).toEqual([]);
  });

  it('keeps route hex, arbitrary font sizes and raw serif out of the app routes', () => {
    const routes = srcFiles.filter(({ path }) => path.startsWith('src/app/') && path !== 'src/app/globals.css');
    const bad = routes.flatMap(({ path, text }) => {
      const hex = [...text.matchAll(/#[0-9a-fA-F]{3,8}\b/g)]
        .filter((match) => !/href=["']$/.test(text.slice(Math.max(0, (match.index ?? 0) - 6), match.index)))
        .map((match) => match[0]);
      const size = text.match(/text-\[\d+(?:\.\d+)?px\]/g) ?? [];
      const serif = text.match(/\bfont-serif\b/g) ?? [];
      return [...hex, ...size, ...serif].map((hit) => `${path}: ${hit}`);
    });
    expect(bad).toEqual([]);
  });

  it('keeps the 44px tap token beside the 36px control (min-h-tap is used across the app)', () => {
    const tokens = read(join(ROOT, 'src/lib/tokens.ts')).text;
    expect(tokens).toMatch(/tap: '2\.75rem'/);
    expect(tokens).toMatch(/control: '2\.25rem'/);
  });

  it('shares one proof meter between the deal page and the debrief', () => {
    expect(read(join(ROOT, 'src/components/deal-card.tsx')).text).toContain('<ProofMeter');
    expect(read(join(ROOT, 'src/components/room-session.tsx')).text).toContain('<ProofMeter');
    expect(read(join(ROOT, 'src/components/ui.tsx')).text).toContain('function ProofMeter');
  });

  it('paints progression, the room and the nav from the logo aura, not emerald', () => {
    const cssText = css.text;
    // .meeting-title-card left with the timed title card (2026-12-15); .seat-card-active is ink now, not aura.
    for (const selector of ['.lit-set', '.path-node-lit', '.seat-card-active', '.wide-table-stage', '.debrief-plate[data-light=\'warm\']', '.room-choice-card[data-tailored=\'true\']', '.nav-halogen-pill']) {
      expect(cssText, selector).toContain(selector.replace(/\\/g, ''));
    }
    expect(cssText).toContain('--dm-aura-stage');
    expect(cssText).toContain('--dm-surface-lit');
    expect(cssText).toContain("theme('colors.forest.soft')");
    expect(cssText).not.toContain('rgba(112, 72, 232');
    expect(cssText).not.toMatch(/nav-halogen-pill[\s\S]{0,400}16 185 129/);
  });

  // Live box geometry (deltaX, 36px controls, seat clip, debrief axis) needs a browser.
  // Vitest runs in Node, so this file locks the source rules. scripts/brand-geometry.mjs
  // measures the same boxes in Chrome at 1440 and 390.
  it('locks the layout rules the live DOM used to break', () => {
    const path = read(join(ROOT, 'src/app/path/page.tsx')).text;
    expect(path).toContain('<ProgressionRow');
    expect(path).not.toContain('path-node-lit -mx-2');
    // Deal Pulse (2026-12-15): the bare account brief link under the card became a drawer on its spine.
    expect(path).not.toContain('data-brief-link');
    const seats = read(join(ROOT, 'src/components/reveal/wide-table-stage.tsx')).text;
    expect(seats).not.toMatch(/data-seat-name=""[^>]*truncate/);
    expect(seats).toContain("displayName.split(' ')[0]");
    const header = read(join(ROOT, 'src/components/app-shell.tsx')).text;
    expect(header).toContain('<TopBarControl');
    expect(read(join(ROOT, 'src/components/ui.tsx')).text).toContain('h-control');
    expect(read(join(ROOT, 'src/components/ui.tsx')).text).toContain('whitespace-nowrap');
    const debrief = read(join(ROOT, 'src/components/room-session.tsx')).text;
    expect(debrief).toContain('<DebriefHeader');
    expect(debrief).toContain('data-debrief-anchor');
  });
});

describe('homepage wave 1', () => {
  const scanned = files(join(ROOT, 'src'), /\.(tsx?|css)$/).map(read);
  const homeFiles = scanned.filter(({ path }) => path === 'src/app/page.tsx' || path.startsWith('src/components/home/'));

  it('DS-WAVE1-01 purges the remaining yellow and cream hexes', () => {
    const banned = /#fff3d9|#faf8f4|#fffdf9|#f3e7d3|#f6e9c8|rgb\(96 72 28|rgb\(60 44 16/i;
    const bad = scanned.filter(({ text }) => banned.test(text)).map(({ path }) => path);
    expect(bad).toEqual([]);
  });

  it('DS-WAVE1-02 keeps emerald off the nav pill', () => {
    expect(css.text).not.toMatch(/nav-halogen-pill[\s\S]{0,500}16 185 129/);
    expect(read(join(ROOT, 'src/components/ui.tsx')).text).not.toMatch(/16 185 129/);
  });

  it('DS-WAVE1-03 keeps hex, arbitrary type and contradictory weights off the homepage', () => {
    const bad = homeFiles.flatMap(({ path, text }) => {
      const hex = text.match(/#[0-9a-fA-F]{3,8}\b/g) ?? [];
      const size = text.match(/text-\[\d+(?:\.\d+)?px\]/g) ?? [];
      const weights = text.match(/font-medium font-normal|font-normal font-medium/g) ?? [];
      return [...hex, ...size, ...weights].map((hit) => `${path}: ${hit}`);
    });
    expect(bad).toEqual([]);
  });

  it('DS-WAVE1-04 keeps the spoken serif inside BuyerQuote on the homepage', () => {
    // The kit still requires font-serif or t-stage on the title card, the deal signal and the room line.
    // Those files are outside this homepage gate.
    const bad = homeFiles.filter(({ text }) => /font-serif|t-stage|t-quote/.test(text)).map(({ path }) => path);
    expect(bad).toEqual([]);
    expect(read(join(ROOT, 'src/components/ui.tsx')).text).toContain('function BuyerQuote');
    expect(css.text).toMatch(/\.t-spoken \{[^}]*italic/);
  });

  it('DS-WAVE1-05 drops the quiz frame and deep-links every room', () => {
    const home = homeFiles.map(({ text }) => text).join('\n');
    expect(home).not.toMatch(/You’re graded|You're graded|Try another move|data-state="right"|data-state="wrong"|Harborline/);
    expect(read(join(ROOT, 'src/components/home/resume-link.tsx')).text).toContain("'/start'");
    expect(read(join(ROOT, 'src/components/home/hero-sandbox.tsx')).text).toContain('HERO_PATH');
    expect(read(join(ROOT, 'src/components/home/matrix-model.ts')).text).toContain('cluster=');
    expect(read(join(ROOT, 'src/components/home/matrix-model.ts')).text).toContain('vertical=');
    expect(read(join(ROOT, 'src/app/path/page.tsx')).text).toContain('addOrActivateTrajectory');
    // A deep link carries the company, so the path's names match the card and the hero (no seatless path).
    expect(read(join(ROOT, 'src/components/home/hero-script.ts')).text).toContain('&seat=${HERO_SEAT}');
    expect(read(join(ROOT, 'src/components/home/matrix-model.ts')).text).toContain('&seat=');
    expect(read(join(ROOT, 'src/app/path/page.tsx')).text).toMatch(/addOrActivateTrajectory\([^)]*seat\?\.id\)/);
    expect(read(join(ROOT, 'src/components/home/stack-matrix.tsx')).text).toContain('min-h-tap');
    expect(read(join(ROOT, 'src/components/home/stack-matrix.tsx')).text).toContain('href="/start"');
  });
});

describe('2026 SOTA Frontier Quality Ratchet (Wave 4)', () => {
  it('enforces asset hygiene, zero audio preload, transfer ceilings, and pre-JS / semantic floor in perf-probe.cjs', () => {
    const probe = read(join(ROOT, 'scripts/perf-probe.cjs')).text;
    expect(probe).toContain('PNG_MAX_KB = 100');
    expect(probe).toContain('HOME_TOTAL_MAX_KB = 250');
    expect(probe).toContain('ROUTE_TOTAL_MAX_KB = 1024');
    expect(probe).toContain('HOME_MIN_STATIC_WORDS = 200');
    expect(probe).toContain('frontierHygieneErrors');
    expect(probe).toContain('Eager audio preload detected');
  });

  it('guards viewport-scoped view-transition identity, non-wrapping nav tabs, h1 >= 28px floor, and reduced-motion collapse', () => {
    const shell = read(join(ROOT, 'src/components/app-shell.tsx')).text;
    expect(shell).toContain('vt-nav-desktop');
    expect(shell).toContain('vt-nav-mobile');
    expect(shell).toContain('whitespace-nowrap');

    // Display scale never shrinks below 28px
    expect(TYPE.display.min).toBeGreaterThanOrEqual(28);

    // Reduced motion block collapses named transitions, scroll progress bar, and targeted seat lifts
    const rmBlock = css.text.slice(css.text.indexOf('@media (prefers-reduced-motion: reduce)'), css.text.indexOf('@view-transition'));
    expect(rmBlock).toContain('view-transition-name: none !important');
    expect(rmBlock).toContain('.scroll-progress-bar { display: none !important; }');
    expect(rmBlock).toContain('.table-seat-targeted .seat-card-compact');
  });
});
