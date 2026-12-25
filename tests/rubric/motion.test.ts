import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';
import { MOTION } from '@/lib/tokens';
import config from '../../tailwind.config';

/**
 * The motion gate (docs/design-system.md §7, motion pass 2026-12-08, ledger docs/qa/2026-12-08-motion-spec.md).
 * Benney: bring the platform to life, integrated at the system level so it keeps evolving cleanly.
 *
 * One vocabulary, built from MOTION in tokens.ts: a screen fades in, a list cascades, a press gives,
 * an answer lands. CSS only (no animation library in a static export), opacity and transform only,
 * and reduced motion collapses all of it.
 */
const ROOT = join(__dirname, '../..');
function files(dir: string, ext: RegExp): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? files(path, ext) : ext.test(path) ? [path] : [];
  });
}
const components = files(join(ROOT, 'src'), /\.tsx$/).map((path) => ({ path: relative(ROOT, path), text: readFileSync(path, 'utf8') }));
const css = readFileSync(join(ROOT, 'src/app/globals.css'), 'utf8');
const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')) as { dependencies?: Record<string, string>; devDependencies?: Record<string, string> };
const keyframes = (config.theme?.extend as { keyframes: Record<string, Record<string, Record<string, string>>> }).keyframes;

const ACTIONS = ['.btn-primary', '.btn-ink-cta', '.btn-quiet', '.btn-icon', '.btn-profit', '.btn-leak', '.choice'];

describe('motion system', () => {
  it('stays CSS-only: no animation library weighs on the static export', () => {
    const deps = Object.keys({ ...pkg.dependencies, ...pkg.devDependencies });
    expect(deps.filter((name) => /^(framer-motion|motion|gsap|react-spring|@react-spring\/.*|lottie-.*|animejs|popmotion)$/.test(name))).toEqual([]);
  });

  it('gives every action a press, from the press token', () => {
    expect(MOTION.choreo.press).toBeGreaterThan(0.95);
    expect(MOTION.choreo.press).toBeLessThan(1);
    const pressRule = css.match(/([^{}]+)\{\s*@apply scale-press duration-instant;\s*\}/);
    expect(pressRule, 'one :active rule applies scale-press').toBeTruthy();
    for (const action of ACTIONS) expect(pressRule![1]).toContain(`${action}:active`);
  });

  it('lands an answer: right lifts, wrong says a small no, and the key fills', () => {
    expect(css).toMatch(/\.choice\[data-state='right'\] \{ @apply animate-land; \}/);
    expect(css).toMatch(/\.choice\[data-state='wrong'\] \{ @apply animate-nudge; \}/);
    expect(css).toMatch(/\.choice\[aria-pressed='true'\] \.keycap/);
  });

  it('draws every numbered choice with the one keycap, never hand-built markup', () => {
    const handBuilt = components.filter(({ text }) => /h-7 w-7 shrink-0 place-items-center rounded-sm border-2/.test(text)).map(({ path }) => path);
    expect(handBuilt).toEqual([]);
  });

  it('fades each screen in once, opacity only, so fixed action rails keep their place', () => {
    const shell = components.find(({ path }) => path.endsWith('components/app-shell.tsx'))!.text;
    expect(shell).toMatch(/<main key=\{pathname\} className="[^"]*animate-enter/);
    expect(JSON.stringify(keyframes.enter)).not.toMatch(/transform/);
  });

  it('cascades lists from tokens, never a hand-written delay', () => {
    const handDelays = components.flatMap(({ path, text }) =>
      [...text.matchAll(/animationDelay:\s*[`'"]?(\d+)/g)].map((hit) => `${path}: ${hit[1]}ms`)
    );
    expect(handDelays).toEqual([]);
    expect(components.filter(({ text }) => /className="[^"]*\bcascade\b/.test(text)).length).toBeGreaterThanOrEqual(6);
  });

  it('collapses for reduced motion: no duration, no delay, no give', () => {
    const reduce = css.match(/@media \(prefers-reduced-motion: reduce\) \{([\s\S]*?)\n\}/)![1]!;
    expect(reduce).toMatch(/animation-duration: 1ms !important/);
    expect(reduce).toMatch(/animation-delay: 0ms !important/);
    expect(reduce).toMatch(/transition-duration: 1ms !important/);
    for (const action of ACTIONS) expect(reduce).toContain(action);
  });

  it('does not grow transition-all (it animates layout and paints every property)', () => {
    const count = components.reduce((sum, { text }) => sum + (text.match(/\btransition-all\b/g)?.length ?? 0), 0);
    // Ratchet: 9 on 2026-12-08, 8 on 2026-12-25. Lower it when one goes; never raise it.
    expect(count).toBeLessThanOrEqual(8);
  });

  it('uses Baseline 2026 zero-JS primitives (View Transitions, linear() spring, scroll-driven progress) with reduced-motion kill-switch', () => {
    expect(MOTION.ease.spring).toMatch(/^linear\(/);
    expect(css).toMatch(/@view-transition\s*\{\s*navigation:\s*auto;\s*\}/);
    expect(css).toMatch(/@supports \(animation-timeline: scroll\(\)\)/);
    // Spec requirement: animation-timeline must be declared after animation shorthand.
    const scrollBlock = css.match(/\.scroll-progress-bar\s*\{[^}]*animation-timeline:\s*scroll\(root\);[^}]*\}/);
    expect(scrollBlock, 'scroll-progress-bar declares animation-timeline: scroll(root)').toBeTruthy();
    expect(scrollBlock![0].indexOf('animation:')).toBeLessThan(scrollBlock![0].indexOf('animation-timeline:'));
    const reduce = css.match(/@media \(prefers-reduced-motion: reduce\) \{([\s\S]*?)\n\}/)![1]!;
    expect(reduce).toContain('view-transition-name: none !important');
    expect(reduce).toContain('.scroll-progress-bar { display: none !important; }');
  });
});
