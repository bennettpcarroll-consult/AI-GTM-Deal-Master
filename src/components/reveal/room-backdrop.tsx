import { COLOR } from '@/lib/tokens';

/**
 * The boardroom behind the seats (art direction "Ink and lamplight", 2026-12-13): a window wall drawn in
 * faint ink, a city line beyond it and one key light falling on the table. Desktop only, static,
 * never animated, and never in front of a seat or a line of dialogue.
 */
const PANES = [0, 1, 2, 3, 4, 5, 6, 7];
const SKYLINE =
  'M 0,250 L 0,200 L 40,200 L 40,168 L 78,168 L 78,190 L 120,190 L 120,140 L 150,140 L 150,128 L 176,128 L 176,182 L 230,182 L 230,156 L 270,156 L 270,196 L 318,196 L 318,118 L 352,118 L 352,104 L 380,104 L 380,176 L 430,176 L 430,150 L 476,150 L 476,192 L 520,192 L 520,132 L 556,132 L 556,170 L 604,170 L 604,100 L 640,100 L 640,160 L 690,160 L 690,186 L 736,186 L 736,138 L 772,138 L 772,122 L 800,122 L 800,178 L 852,178 L 852,150 L 894,150 L 894,194 L 940,194 L 940,146 L 984,146 L 984,182 L 1030,182 L 1030,126 L 1064,126 L 1064,170 L 1112,170 L 1112,190 L 1160,190 L 1160,158 L 1200,158 L 1200,250 Z';

export function RoomBackdrop() {
  return (
    <svg
      data-room-backdrop=""
      viewBox="0 0 1200 420"
      preserveAspectRatio="xMidYMin slice"
      className="room-backdrop pointer-events-none absolute inset-0 hidden h-full w-full lg:block"
      role="presentation"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="room-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={COLOR.paper} />
          <stop offset="100%" stopColor={COLOR.wall} />
        </linearGradient>
        <radialGradient id="room-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={COLOR.lamp} stopOpacity="1" />
          <stop offset="100%" stopColor={COLOR.lamp} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="room-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={COLOR.wall} stopOpacity="0" />
          <stop offset="100%" stopColor={COLOR.wall} stopOpacity="0.9" />
        </linearGradient>
      </defs>

      {/* Window wall: sky, the city beyond, mullions and a sill, all in faint ink. */}
      <rect x="0" y="0" width="1200" height="250" fill="url(#room-sky)" />
      <path d={SKYLINE} fill={COLOR.tableHairline} opacity="0.75" />
      {PANES.map((pane) => (
        <line key={pane} x1={pane * 150} y1="0" x2={pane * 150} y2="250" stroke={COLOR.grain} strokeWidth="2" opacity="0.7" />
      ))}
      <line x1="0" y1="84" x2="1200" y2="84" stroke={COLOR.grain} strokeWidth="1" opacity="0.45" />
      <rect x="0" y="250" width="1200" height="6" fill={COLOR.wall} />
      <line x1="0" y1="250" x2="1200" y2="250" stroke={COLOR.grain} strokeWidth="1.2" />
      <rect x="0" y="256" width="1200" height="164" fill="url(#room-floor)" />

      {/* The key light falling on the table from above. */}
      <ellipse cx="600" cy="210" rx="460" ry="250" fill="url(#room-glow)" opacity="0.85" />
    </svg>
  );
}
