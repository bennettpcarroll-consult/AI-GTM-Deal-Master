import type { Config } from 'tailwindcss';
import { ATTENTION, COLOR, MOTION, RADIUS, SCREENS, SHADOW, SPACE_NAMED, WIDTH, awardTokens, fontSizes } from './src/lib/tokens';

/**
 * The theme is built from src/lib/tokens.ts. Colours, font sizes, radii, shadows and max widths replace
 * Tailwind's defaults (not extend them), so an off-system class such as text-sm or rounded-lg simply does
 * not exist. See docs/design-system.md.
 */
const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    colors: {
      transparent: 'transparent',
      current: 'currentColor',
      inherit: 'inherit',
      white: COLOR.paper,
      ...COLOR,
      award: {
        'vault-bg': awardTokens.surface.vaultParchment,
        'vault-edge': awardTokens.surface.vaultParchmentEdge,
        'vault-gold': awardTokens.accent.vaultGold,
        'vault-gold-soft': awardTokens.accent.vaultGoldSoft,
        'complete-bg': awardTokens.surface.plaqueComplete,
        'complete-border': awardTokens.border.completeEmerald,
        'complete-ink': awardTokens.accent.completeEmerald,
        'locked-bg': awardTokens.surface.plaqueLocked,
        'locked-border': awardTokens.border.inkDashed
      }
    },
    fontSize: fontSizes(),
    borderRadius: { ...RADIUS, DEFAULT: RADIUS.sm },
    boxShadow: { ...SHADOW, DEFAULT: SHADOW.sm },
    maxWidth: WIDTH,
    extend: {
      screens: { wide: SCREENS.wide },
      spacing: SPACE_NAMED,
      width: { popover: WIDTH.popover, 'popover-lg': WIDTH['popover-lg'], coachmark: WIDTH.coachmark },
      maxHeight: { sheet: '70dvh' },
      borderWidth: { 3: '3px' },
      fontFamily: {
        display: ['"Geist Variable"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['"Geist Variable"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        serif: ['"Instrument Serif"', 'Georgia', 'ui-serif', 'serif']
      },
      transitionDuration: {
        instant: `${MOTION.dur.instant}ms`,
        quick: `${MOTION.dur.quick}ms`,
        morph: `${MOTION.dur.morph}ms`,
        rise: `${MOTION.dur.rise}ms`,
        nudge: `${MOTION.dur.nudge}ms`,
        pop: `${MOTION.dur.pop}ms`,
        gesture: `${MOTION.dur.gesture}ms`,
        dissolve: `${MOTION.dur.dissolve}ms`,
        dock: `${MOTION.dur.dock}ms`,
        bar: `${MOTION.dur.bar}ms`,
        scene: `${MOTION.dur.scene}ms`
      },
      scale: { press: String(MOTION.choreo.press) },
      transitionTimingFunction: {
        settle: MOTION.ease.settle,
        body: MOTION.ease.body,
        spring: MOTION.ease.spring
      },
      keyframes: {
        rise: { from: { opacity: '0', transform: 'translateY(12px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        drop: { from: { transform: 'translateY(-6px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        pop: { '0%': { transform: 'scale(0.92)' }, '100%': { transform: 'scale(1)' } },
        /** The desk's stamp coming down on the paper. Won meetings only. */
        stamp: { '0%': { opacity: '0', transform: 'scale(1.35)' }, '55%': { opacity: '1', transform: 'scale(0.97)' }, '100%': { transform: 'scale(1)' } },
        'settle-out': { from: { opacity: '1' }, to: { opacity: '0' } },
        /** A verified quote settling into its record row. Same 320ms as a posture change. */
        'dock-settle': { from: { opacity: '0', transform: 'translateY(8px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        /**
         * A screen arriving: the one page transition (AppShell). Opacity only: a transform on <main> would become the
         * containing block for every fixed action rail and sheet inside it.
         */
        enter: { from: { opacity: '0' }, to: { opacity: '1' } },
        /** A right answer lands: a slight lift for a full-width row (pop is for small pills). */
        land: { '0%, 100%': { transform: 'scale(1)' }, '50%': { transform: 'scale(1.015)' } },
        /** A wrong answer: a small no. Same shape as the guarded buyer. */
        nudge: { '0%, 100%': { transform: 'translateX(0)' }, '25%': { transform: 'translateX(-3px)' }, '75%': { transform: 'translateX(3px)' } },
        /** An act-now (L3) element lights: its ink ring breathes out twice, then holds (attention system). */
        'attn-pulse': {
          '0%, 100%': { boxShadow: `0 0 0 2px ${COLOR.ink}, ${SHADOW.float}` },
          '50%': { boxShadow: `0 0 0 6px ${COLOR.rule}, ${SHADOW.float}` }
        }
      },
      animation: {
        rise: `rise ${MOTION.dur.rise}ms ${MOTION.ease.settle} both`,
        drop: `drop ${MOTION.dur.quick}ms ${MOTION.ease.out} both`,
        pop: `pop ${MOTION.dur.pop}ms ${MOTION.ease.spring} both`,
        stamp: `stamp ${MOTION.dur.scene}ms ${MOTION.ease.out} both`,
        'settle-out': `settle-out ${MOTION.dur.quick}ms ${MOTION.ease.out} both`,
        'dock-settle': `dock-settle ${MOTION.dur.pop}ms ${MOTION.ease.spring} both`,
        enter: `enter ${MOTION.dur.rise}ms ${MOTION.ease.out} backwards`,
        land: `land ${MOTION.dur.pop}ms ${MOTION.ease.spring}`,
        nudge: `nudge ${MOTION.dur.quick}ms ${MOTION.ease.out}`,
        'attn-pulse': `attn-pulse ${MOTION.attn.pulse}ms ${MOTION.ease.settle} ${MOTION.attn.cycles}`
      }
    }
  },
  plugins: [
    /**
     * `.cascade`: the children of a list arrive one after another, `beat.stagger` apart, capped at `choreo.cascadeMax`.
     * Built from tokens so the timing has one source. Fill is `backwards`, so no transform stays on an item once it lands (a fixed sheet inside keeps its anchor). Reduced motion drops the delay (globals.css).
     */
    ({ addComponents }: { addComponents: (components: Record<string, Record<string, string>>) => void }) => {
      const steps: Record<string, Record<string, string>> = {
        '.cascade > *': { animation: `rise ${MOTION.dur.rise}ms ${MOTION.ease.settle} backwards` }
      };
      for (let i = 2; i <= MOTION.choreo.cascadeMax; i += 1) {
        steps[`.cascade > *:nth-child(${i})`] = { animationDelay: `${(i - 1) * MOTION.beat.stagger}ms` };
      }
      steps[`.cascade > *:nth-child(n + ${MOTION.choreo.cascadeMax + 1})`] = { animationDelay: `${MOTION.choreo.cascadeMax * MOTION.beat.stagger}ms` };
      addComponents(steps);
    },
    /**
     * Attention levels (UX teardown R1, section E): `data-attn="0..3"` on a room surface. Built from ATTENTION, SHADOW
     * and MOTION so no component carries its own dim, shadow or ring. Opacity, filter and box-shadow only.
     */
    ({ addComponents }: { addComponents: (components: Record<string, Record<string, string>>) => void }) => {
      const level = ATTENTION.levels;
      addComponents({
        '[data-attn]': {
          transitionProperty: 'opacity, filter, box-shadow',
          transitionDuration: `${MOTION.dur.scene}ms`,
          transitionTimingFunction: MOTION.ease.settle
        },
        "[data-attn='0']": { opacity: String(level[0].opacity), filter: `saturate(${level[0].saturate})` },
        "[data-attn='2']": { boxShadow: SHADOW[level[2].shadow] },
        "[data-attn='3']": {
          boxShadow: `0 0 0 2px ${COLOR.ink}, ${SHADOW[level[3].shadow]}`,
          animation: `attn-pulse ${MOTION.attn.pulse}ms ${MOTION.ease.settle} ${MOTION.attn.cycles}`
        }
      });
    }
  ]
};

export default config;
