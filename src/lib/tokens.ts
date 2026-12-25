/**
 * Design tokens: the single source of truth for colour, type, spacing, radius, layout and motion.
 * tailwind.config.ts builds the theme from this file, so a class can only use a value defined here,
 * and tests/rubric/design-system.test.ts fails CI on anything off-scale. See docs/design-system.md.
 *
 * Pure data, no React: Node (Vitest, Tailwind) and the browser both import it.
 */

/* ---------- Colour: every hex in the product lives here (the brand mark's own source is the one exception). ---------- */

export const COLOR = {
  paper: '#ffffff',
  /** Subtle warm inset surface for callouts and recessed rows. */
  warmPaper: '#efece4',
  coolPaper: '#faf9f5',
  provenPaper: '#f3f8f5',
  canvasPaper: '#f7f6f2',
  stagePaper: '#fcfbf8',
  tableSurface: '#f3efe6',
  tableBorder: '#e2ddd2',
  tableBevel: '#ddd7ca',
  tableEdge: '#cdc6b8',
  tableHairline: '#e5e3dc',
  tableInkBorder: '#141715',
  tableInkHover: '#142d22',
  /** Warm editorial lamplight (replaces legacy purple aura). */
  lamp: '#f4f1e8',
  /** Avatar backplates on the brief and in the cast. */
  avatar: '#efece4',
  /** The boardroom's back wall and its ink-drawn window line. */
  wall: '#efeadf',
  /** The near edge of the tabletop, falling out of the lamp. */
  tableNear: '#ebe4d5',
  /** Wood grain and prop outlines on the table, drawn as faint ink. */
  grain: '#d6cdbb',
  caution: '#b45309',
  'caution-soft': '#fef3c7',
  'caution-ink': '#92400e',
  crestInk: '#141715',
  crestGold: '#d4a853',
  deep: '#f7f6f2',
  'deep-hover': '#efece4',
  muted: '#e5e3dc',
  ink: '#141715',
  charcoal: '#2c302d',
  slate: '#575b57',
  rule: 'rgb(20 23 21 / 0.12)',
  'rule-strong': 'rgb(20 23 21 / 0.22)',
  hairline: 'rgb(20 23 21 / 0.09)',
  /** Deep Forest Green primary CTA and active workspace accent. */
  forest: { DEFAULT: '#1b3a2d', hover: '#142d22', soft: '#e7efea', ink: '#1b3a2d' },
  value: { DEFAULT: '#ff9e6b', soft: '#fff0e8', ink: '#b85a24' },
  work: { DEFAULT: '#4c9dff', soft: '#e8f2ff', ink: '#1f6fd1' },
  people: { DEFAULT: '#c77dff', soft: '#f6ebff', ink: '#8a3cc7' },
  scale: { DEFAULT: '#1b3a2d', soft: '#e7efea', ink: '#1b3a2d' },
  profit: { DEFAULT: '#15803d', soft: '#e7efea', ink: '#15803d' },
  leak: { DEFAULT: '#b91c1c', soft: '#fef2f2', ink: '#b91c1c' },
  /** The Quota brand mark arrow stops, bottom to top. */
  brand: { orange: '#e8590c', pink: '#d6336c', violet: '#7950f2', teal: '#1098ad' },
  /** The deeper gradient for text and hand-drawn marks on white, where the action stops would be too light. */
  'brand-ink': { orange: '#d9480f', pink: '#c2255c', violet: '#7048e8' },
  /** Third-party marks keep their own colour. */
  linkedin: '#0a66c2'
} as const;

/**
 * Category path identity palette (Benney, 2026-12-02): 6 distinct, WCAG AA white-text-safe palettes
 * for the AI technology stack categories (5 active + 6th slot ready). Anchored evenly across Start,
 * Briefing, Path, Concept, Deal Room, Recap, Competition, Skills and AppShell. Never overlaps profit
 * green (completed modules & verified proof) or ambiguous pillar orange.
 */
export const CATEGORY_COLOR = {
  /** 1. Compute & Cloud Infra — Cobalt Blue */
  compute: { band: '#1f6fd1', ink: '#1f6fd1', soft: '#e8f2ff' },
  /** 2. Foundation Models — Royal Violet */
  models: { band: '#7c3aed', ink: '#7c3aed', soft: '#f3edff' },
  /** 3. Data & Context — Deep Ocean Cyan */
  data: { band: '#0e7490', ink: '#0e7490', soft: '#e6f6fa' },
  /** 4. Agentic Harness — Deep Indigo */
  harness: { band: '#4338ca', ink: '#4338ca', soft: '#eef0ff' },
  /** 5. Vertical Agents — Deep Berry */
  agents: { band: '#be185d', ink: '#be185d', soft: '#fcebf3' },
  /** 6. Reserved 6th category slot — Steel Slate */
  platform: { band: '#334155', ink: '#334155', soft: '#eef2f6' }
} as const;

/** Muted mineral washes for the 8 Deal Room editorial role archetypes. */
export const MINERAL_WASH = {
  finance: '#f3f1f7',
  risk: '#dce6f0',
  legal: '#efe0da',
  tech: '#dcece5',
  ops: '#e6ead9',
  innovation: '#f3f1f7',
  executive: '#e8e6e3',
  gtm: '#f2dfd7'
} as const;

/* ---------- Type: one ramp. Each role is fluid between a phone (375px) and a laptop (1440px) and capped beyond. ---------- */

const MIN_VW = 375;
const MAX_VW = 1440;
const rem = (px: number) => `${+(px / 16).toFixed(4)}rem`;

/** A size that grows linearly from `min` at 375px to `max` at 1440px, never below or above. */
export function fluid(min: number, max: number): string {
  if (min === max) return rem(min);
  const slope = (max - min) / (MAX_VW - MIN_VW);
  const intercept = min - slope * MIN_VW;
  return `clamp(${rem(min)}, ${rem(intercept)} + ${+(slope * 100).toFixed(4)}vw, ${rem(max)})`;
}

/**
 * Hero sizes also cap on viewport height, so a short, wide desktop keeps the hero and the three reasons
 * above the fold. `vw` and `vh` are percentages of the viewport; `max` is the absolute ceiling in px.
 */
export function heroFluid(min: number, vw: number, vh: number, max: number): string {
  return `clamp(${rem(min)}, min(${vw}vw, ${vh}vh), ${rem(max)})`;
}

type Role = { min: number; max: number; leading: string; tracking?: string };

/** Body roles first, then display roles. [min px at 375, max px at 1440]. */
export const TYPE = {
  small: { min: 13, max: 14, leading: '1.4' },
  body: { min: 16, max: 16, leading: '1.5' },
  /** The spotlight pull-quote only. 27 on a phone, 36 at 1440 (34.6px at 1280): editorial serif italic, 1.33 <= 1.4 growth rule. */
  stage: { min: 26, max: 36, leading: '1.15', tracking: '-0.015em' },
  wordmark: { min: 28, max: 32, leading: '1.08', tracking: '-0.03em' },
  heading: { min: 20, max: 22, leading: '1.2', tracking: '-0.02em' },
  title: { min: 28, max: 32, leading: '1.08', tracking: '-0.03em' },
  display: { min: 36, max: 44, leading: '1.02', tracking: '-0.035em' },
  stat: { min: 56, max: 64, leading: '1', tracking: '-0.035em' }
} as const satisfies Record<string, Role>;

/** The descending ramp the hierarchy test checks at both ends of the range. */
export const RAMP = ['display', 'title', 'heading', 'body', 'small'] as const;

/** The front door's display sizes: width- and height-aware, so each scene keeps its words and its people on one screen. */
export const HERO = {
  /** One size for the whole headline (Benney, 2026-12-23: no size mismatch), and its phone size. */
  marque: { size: heroFluid(40, 6.6, 11.8, 176), leading: '0.98', tracking: '-0.05em' },
  'marque-phone': { size: heroFluid(30, 10.2, 13.2, 80), leading: '1', tracking: '-0.05em' },
  /** A scene's headline: three quarters of the marque, so the page has one lead. */
  scene: { size: heroFluid(36, 5, 9, 104), leading: '1', tracking: '-0.045em' },
  'scene-phone': { size: heroFluid(28, 8.4, 11, 64), leading: '1.04', tracking: '-0.045em' },
  /** What this is, in the header: the size of the wordmark beside it. */
  category: { size: heroFluid(20, 2.3, 4.6, 36), leading: '1', tracking: '-0.035em' },
  /** The words said in a front-door scene, and the line that sums one up. */
  line: { size: heroFluid(26, 3.3, 5.2, 58), leading: '1.1', tracking: '-0.015em' }
} as const;

export function fontSizes(): Record<string, [string, { lineHeight: string; letterSpacing?: string }]> {
  const out: Record<string, [string, { lineHeight: string; letterSpacing?: string }]> = {};
  for (const [name, role] of Object.entries(TYPE) as [string, Role][]) {
    out[name] = [fluid(role.min, role.max), { lineHeight: role.leading, ...(role.tracking ? { letterSpacing: role.tracking } : {}) }];
  }
  for (const [name, role] of Object.entries(DM_TYPE) as [string, Role][]) {
    out[name] = [fluid(role.min, role.max), { lineHeight: role.leading, ...(role.tracking ? { letterSpacing: role.tracking } : {}) }];
  }
  for (const [name, role] of Object.entries(HERO)) out[name] = [role.size, { lineHeight: role.leading, letterSpacing: role.tracking }];
  return out;
}

/**
 * The six-step hierarchy from the brand PRD. Kept beside TYPE so the existing ramp
 * (display, title, heading, body, small) stays the gate's descending scale.
 * Spoken is the serif quote. The class is t-spoken because "quote" is a retired kit role.
 * Page title is the sans objective. Eyebrow is sentence case:
 * the kit forbids uppercase kickers.
 */
export const DM_TYPE = {
  spoken: { min: 28, max: 34, leading: '1.18', tracking: '-0.01em' },
  'page-title': { min: 26, max: 30, leading: '1.15', tracking: '-0.025em' },
  'section-title': { min: 18, max: 18, leading: '1.3', tracking: '-0.015em' },
  meta: { min: 13, max: 13, leading: '1.4' },
  eyebrow: { min: 12, max: 12, leading: '1.3', tracking: '0.04em' }
} as const satisfies Record<string, Role>;

/* ---------- Spacing: a 4px grid. These Tailwind steps are the only ones a layout may use. ---------- */

/** Allowed Tailwind spacing steps (step x 4px): 2, 4, 6, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96. */
export const SPACE_STEPS = ['0', 'px', '0.5', '1', '1.5', '2', '3', '4', '5', '6', '8', '10', '12', '16', '20', '24'] as const;

/** Named spacing for jobs the grid can't express. Each one is a rule, not a nudge. */
export const SPACE_NAMED = {
  /** A 44px touch target. */
  tap: '2.75rem',
  /** A 36px top-bar control, so stage pills and the track switcher share one height. */
  control: '2.25rem',
  /** Pulls a 44px icon button out by (44 - 24) / 2 so its glyph, not its hit box, sits on the rail. */
  'icon-inset': '0.625rem',
  /** Clearance above the fixed tab bar. */
  nav: '7rem',
  /** The phone tab bar's height, so a docked action can sit right above it. */
  tabbar: 'calc(3.375rem + max(env(safe-area-inset-bottom), 0.75rem))',
  /** A 72px path node. */
  node: '4.5rem',
  /** A desktop presence at the table: 56px, so the ring and initials read across the frame. */
  presence: '3.5rem',
  /** Bottom padding that clears the phone's home indicator. */
  safe: 'max(env(safe-area-inset-bottom), 0.75rem)',
  /** Vertical rhythm of a marketing section: grows with viewport height so the fold holds. */
  section: 'clamp(2.5rem, 8vh, 6rem)',
  /** The gap between the front door's hero blocks. */
  stack: 'clamp(1.5rem, 5vh, 4rem)'
} as const;

/* ---------- Radius, layout and depth. ---------- */

export const RADIUS = {
  none: '0',
  xs: '4px',
  sm: '8px',
  /** Editable fields (text, search). Never a pill: a pill reads as a button or chip (audit 2026-12-05). */
  field: '8px',
  tile: '12px',
  /** Side-nudge backchannel card radius. */
  nudge: '14px',
  panel: '16px',
  bubble: '20px',
  card: '28px',
  full: '9999px'
} as const;

/**
 * The page frame, the reading measure, and the columns composed inside the frame.
 * `column` is the reading measure and the whole screen below `lg`. It is not the desktop page shell.
 */
export const WIDTH = {
  page: '1440px',
  /** Architectural guide-rail frame on the front door (1160px). */
  architect: '72.5rem',
  /** Hero subline measure on the front door (600px). */
  hero: '37.5rem',
  /** Running text, and every screen below the laptop breakpoint. About 65 characters at 16px. */
  column: '560px',
  /** The pull-quote's measure. About 56 characters a line at 26px. */
  stage: '46rem',
  /** The widest an option card grows. About 100 characters a line, so most moves sit on one line at 1440. */
  options: '56rem',
  /** A reading card (the pillar concept): title, body and worked examples share one edge, about 72 characters a line. */
  card: '44rem',
  /** The Minutes rail beside the stage. */
  rail: '18rem',
  /** The Deal Sheet right rail beside the conversation table on xl+ desktops. */
  sheet: '22rem',
  /** The hub sidebar. Wave 3; the token lands with the frame so later shells do not invent a width. */
  nav: '15rem',
  /** Meeting and setup progress, so the track does not stretch across the frame. */
  progress: '20rem',
  measure: '42ch',
  label: '13rem',
  bubble: '85%',
  popover: 'min(300px, calc(100% - 2rem))',
  'popover-lg': 'min(340px, calc(100vw - 40px))',
  /** An onboarding coachmark (2026-12-19): one benefit in at most 18 words, never wider than the phone column. */
  coachmark: 'min(280px, calc(100vw - 32px))',
  none: 'none',
  full: '100%'
} as const;

/**
 * Breakpoints the layout tests can read. Tailwind's defaults already supply sm, lg and xl;
 * `wide` is added in tailwind.config.ts. `wide` is where the type ramp caps.
 */
export const SCREENS = {
  sm: '640px',
  lg: '1024px',
  xl: '1280px',
  wide: '1440px'
} as const;

export const SHADOW = {
  lift: '0 1px 1px rgb(14 20 34 / 0.04), 0 8px 20px -12px rgb(14 20 34 / 0.3)',
  card: '0 1px 2px rgb(14 20 34 / 0.05), 0 8px 24px -14px rgb(14 20 34 / 0.1), 0 32px 64px -32px rgb(14 20 34 / 0.18)',
  float: '0 2px 4px rgb(14 20 34 / 0.04), 0 12px 32px -16px rgb(14 20 34 / 0.16), 0 32px 72px -32px rgb(14 20 34 / 0.34)',
  sm: '0 1px 2px rgb(14 20 34 / 0.06)',
  /** Active deal surfaces: logo purple edge, rose bloom. `lamp` stays in the shadow so the art gate still reads one light token. */
  lit: `0 0 0 1px rgba(112, 72, 232, 0.28), 0 12px 28px -16px rgba(112, 72, 232, 0.28), 0 0 36px -8px rgba(194, 37, 92, 0.14), 0 0 0 0 ${COLOR.lamp}`,
  /** A sticky footer fades the content scrolling under it. */
  fade: `0 -20px 20px -4px ${COLOR.paper}`,
  /** Path nodes sit on a 5px key; pressed, the key drops to 1px. */
  'key-profit': `0 5px 0 ${COLOR.profit.ink}`,
  'key-profit-pressed': `0 1px 0 ${COLOR.profit.ink}`,
  'key-muted': `0 5px 0 ${COLOR.muted}`,
  /** The current node: a key plus a violet halo. */
  'key-action': '0 5px 0 rgb(14 17 22 / 0.22), 0 0 0 8px rgb(121 80 242 / 0.14)',
  'key-muted-pressed': `0 1px 0 ${COLOR.muted}`,
  none: 'none'
} as const;

/**
 * Motion: one easing and one duration scale. Tailwind's transition and animation
 * utilities are built from this, and the deal room's reveal paces itself from `beat`.
 * Durations are milliseconds. See docs/design-system.md.
 */
export const MOTION = {
  ease: {
    /** Rise, morph and unfold. The curve already used on the front door's reasons. */
    settle: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
    /** Critically damped spring (~stiffness 420, damping 34) via Baseline 2026 CSS linear() — 0 KB JS. */
    spring: 'linear(0, 0.18 6%, 0.78 16%, 1.04 26%, 0.99 48%, 1)',
    /** A body starts moving gently and comes to rest gently; `settle` is for screens, which start at once. */
    body: 'cubic-bezier(0.45, 0.05, 0.2, 1)',
    /** Fades. */
    out: 'ease-out'
  },
  dur: {
    /** Press feedback. */
    instant: 100,
    /** Option fade-out, the drop animation. */
    quick: 160,
    /** A tapped option becomes the learner's bubble. */
    morph: 220,
    /** A bubble, a read or an option arriving. */
    rise: 240,
    /** Side-nudge backchannel card slide-up/fade-in. */
    nudge: 260,
    /** Posture and the signal pill ticking. */
    pop: 320,
    /** The quote flying to its pill. */
    dock: 300,
    /** Meeting and course bars. Longer than a pop so the fill reads as the deal moving. */
    bar: 500,
    /** A beat changing hands: the scene dims, the tray rises, a delta travels (UX teardown R1, section E). */
    scene: 440,
    /** A seated person changing pose: a body moves slower than a screen, and it starts gently. */
    gesture: 640,
    /** The cross-fade inside that move: short and in the middle, so two pairs of hands are seen together only briefly. */
    dissolve: 360
  },
  beat: {
    /**
     * Streamlined conversational pacing (Wave 2, P1-1): responsive turn handoffs (~2.5s–3.1s total)
     * with readable buyer dwell, crisp speaker acknowledgment, and instant tabletop/Enter skip.
     */
    thinking: 240,
    /** Reading dwell for a buyer's line: base + per word, never above the per-line cap. */
    readBase: 250,
    readPerWord: 55,
    readCap: 1250,
    /** The buyer's words that prove a signal are what you came for: a full reading pace, never halved by brisk. Tap or Enter skips. */
    proofBase: 400,
    proofPerWord: 180,
    proofCap: 4500,
    /** Your own line is said, not read: brief beat before the buyer responds. */
    speakBase: 100,
    speakPerWord: 8,
    speakMin: 150,
    speakMax: 250,
    /** Between two speakers in one reply, so each line lands on its own. */
    handoff: 180,
    /** A strong move: the posture shift, the listeners and the signal tick hold briefly, then the room moves on. */
    settle: 250,
    /** A miss: the cool reply stays in the room briefly before the lesson sheet. */
    missHold: 420,
    /** A short hold for focus to settle after the code scrolls. */
    reflect: 700,
    /** The header ticks settle before the next beat. */
    hold: 200,
    /** Each option arrives this far after the one before it. */
    stagger: 60,
    /** Options ignore input briefly after they arrive, so a late tap cannot select one. */
    guard: 150,
    /** After a skip, options ignore the tap that skipped. */
    skipGuard: 250,
    /** A safety ceiling on one turn, tap to live options. Reading time sets the pace; this only stops a runaway plan. */
    cap: 20000,
    /**
     * The silence tell (Benney, 2026-12-13, R2): after this long with no pointer or key on the moves, the speaker shows
     * one quiet line. Once per beat, never shown as a clock, no score, off under reduced motion.
     */
    silence: 12000,
    /** The meeting's title card (art direction wave B): the account and who is in the room, then the table. Skipped under reduced motion. */
    titleCard: 1800
  },
  pace: {
    /** Applied after three skips in a row, and to dwells when the learner prefers reduced motion. */
    brisk: 0.5,
    briskAfter: 3
  },
  /**
   * Choreography outside the room (motion pass, 2026-12-08). One vocabulary for every screen:
   * a screen fades in, a list cascades, a press gives, an answer lands. Opacity and transform only, so nothing shifts layout.
   */
  choreo: {
    /** A tapped button or choice gives this much, then springs back. */
    press: 0.985,
    /** A list cascades one item per `beat.stagger`, up to this many; the rest arrive with the last. */
    cascadeMax: 8
  },
  /** The one pulse an act-now (L3) element gets when it lights: two cycles, then it holds still. */
  attn: { pulse: 700, cycles: 2 }
} as const;

/**
 * Attention system (UX teardown R1, section E; docs/ux-teardown-r1-output.md). Every room surface sits at one
 * level per beat: L0 ambient, L1 context, L2 active, L3 act now. At most one L3 and two L2 at once; if two things
 * want attention, the beats sequence them. Depth comes from light, shadow and dimming, never a new colour: the
 * L3 ring is ink, because ink means "act here". `tests/rubric/attention.test.ts` holds the budget.
 */
export const ATTENTION = {
  levels: {
    0: { opacity: 0.45, saturate: 0.35 },
    1: { opacity: 1, saturate: 1 },
    2: { opacity: 1, saturate: 1, shadow: 'lift' },
    3: { opacity: 1, saturate: 1, shadow: 'float', ring: 'ink' }
  },
  budget: { l3: 1, l2: 2 }
} as const;

export type AttentionLevel = 0 | 1 | 2 | 3;
export type AttentionPart = 'scene' | 'speaker' | 'quote' | 'hears' | 'dock' | 'hud' | 'coach';
/** The reveal beats (src/lib/reveal.ts REVEAL_BEATS) that the room shows; sheet, next and a settled reaction read as `state`. */
export type AttentionBeat = 'commit' | 'thinking' | 'reply' | 'read' | 'state' | 'ready';

/** What is lit on each beat. `dock` is the move tray on `ready` and the reaction on every other beat. */
export const BEAT_ATTENTION: Record<AttentionBeat, Record<AttentionPart, AttentionLevel>> = {
  commit: { scene: 0, speaker: 1, quote: 1, hears: 0, dock: 2, hud: 1, coach: 0 },
  thinking: { scene: 1, speaker: 2, quote: 1, hears: 0, dock: 1, hud: 1, coach: 0 },
  reply: { scene: 1, speaker: 2, quote: 2, hears: 0, dock: 1, hud: 1, coach: 0 },
  read: { scene: 0, speaker: 2, quote: 1, hears: 3, dock: 1, hud: 1, coach: 0 },
  state: { scene: 0, speaker: 1, quote: 1, hears: 1, dock: 3, hud: 2, coach: 1 },
  ready: { scene: 0, speaker: 1, quote: 1, hears: 0, dock: 3, hud: 1, coach: 1 }
};

export type AiVerticalSlug =
  | 'compute-cloud'
  | 'foundation-models'
  | 'data-context'
  | 'agentic-harness'
  | 'vertical-agents';

export const awardTokens = {
  surface: {
    vaultParchment: '#FBF7EE',
    vaultParchmentEdge: '#F3E9D2',
    plaqueComplete: '#F6FAF8',
    plaqueActive: '#FFFFFF',
    plaqueLocked: '#F8F9FA'
  },
  border: {
    inkSubtle: '#D6D9DF',
    inkDashed: '#CBD1DA',
    completeEmerald: '#7EB09B',
    vaultGold: '#D8BD86'
  },
  accent: {
    completeEmerald: '#1F6F54',
    vaultGold: '#B8893A',
    vaultGoldSoft: '#E7CFA0',
    inkCharcoal: '#1F2329',
    inkMuted: '#68707C'
  }
} as const;
