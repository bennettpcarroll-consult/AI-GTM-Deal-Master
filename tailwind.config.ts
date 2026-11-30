import type { Config } from 'tailwindcss';
import { COLOR, RADIUS, SHADOW, SPACE_NAMED, WIDTH, fontSizes } from './src/lib/tokens';

/**
 * The theme is built from src/lib/tokens.ts. Colours, font sizes, radii, shadows and max widths replace
 * Tailwind's defaults (not extend them), so an off-system class such as text-sm or rounded-lg simply does
 * not exist. See docs/design-system.md.
 */
const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    colors: { transparent: 'transparent', current: 'currentColor', inherit: 'inherit', white: COLOR.paper, ...COLOR },
    fontSize: fontSizes(),
    borderRadius: { ...RADIUS, DEFAULT: RADIUS.sm },
    boxShadow: { ...SHADOW, DEFAULT: SHADOW.sm },
    maxWidth: WIDTH,
    extend: {
      spacing: SPACE_NAMED,
      width: { popover: WIDTH.popover, 'popover-lg': WIDTH['popover-lg'] },
      maxHeight: { sheet: '70dvh' },
      borderWidth: { 3: '3px' },
      fontFamily: {
        display: ['"Bricolage Grotesque Variable"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['"Geist Variable"', 'ui-sans-serif', 'system-ui', 'sans-serif']
      },
      keyframes: {
        rise: { from: { opacity: '0', transform: 'translateY(12px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        drop: { from: { transform: 'translateY(-6px)' }, to: { transform: 'translateY(0)' } },
        pop: { '0%': { transform: 'scale(0.9)' }, '60%': { transform: 'scale(1.04)' }, '100%': { transform: 'scale(1)' } }
      },
      animation: { rise: 'rise 240ms ease-out both', drop: 'drop 160ms ease-out both', pop: 'pop 320ms ease-out both' }
    }
  },
  plugins: []
};

export default config;
