'use client';

import { useState, type ReactNode } from 'react';
import { assignRoomArchetypes, assignmentForRole, seatMatchesSpeaker, type CastSeat } from '@/lib/role-archetypes';
import { postureFor, type Posture, type RoomState } from '@/lib/deal-room';
import { COLOR, MOTION } from '@/lib/tokens';
import { loadCurriculum } from '@/lib/curriculum/load';
import type { ListenerCue } from '@/lib/listeners';
import { RolePortrait } from './role-portrait';
import { RoomBackdrop } from './room-backdrop';

type SeatSlot = 'left-flank' | 'far-left' | 'far-center' | 'far-right' | 'right-flank';

const SLOT_CLASS: Record<SeatSlot, string> = {
  'left-flank': 'table-corner-left-flank',
  'far-left': 'table-corner-far-left',
  'far-center': 'table-corner-far-center',
  'far-right': 'table-corner-far-right',
  'right-flank': 'table-corner-right-flank'
};

// SVG viewBox is 0 0 1000 308; trapezoid is points="105,4 895,4 996,294 4,294"
// Left edge midpoint: ((105+4)/2, (4+294)/2) = (54.5, 149)
// Right edge midpoint: ((895+996)/2, (4+294)/2) = (945.5, 149)
const RIM_ANCHORS: Record<SeatSlot, { cx: number; cy: number; gx: string; gy: string }> = {
  'left-flank': { cx: 54.5, cy: 150, gx: '8%', gy: '50%' },
  'far-left': { cx: 310, cy: 4, gx: '31%', gy: '8%' },
  'far-center': { cx: 500, cy: 4, gx: '50%', gy: '8%' },
  'far-right': { cx: 690, cy: 4, gx: '69%', gy: '8%' },
  'right-flank': { cx: 945.5, cy: 150, gx: '92%', gy: '50%' }
};

/* The table, drawn once: a soft boat-shaped top in perspective, its near edge, an inlay and four grain lines. */
const TABLE_TOP = 'M 136,4 L 864,4 Q 893,4 902,30 L 990,268 Q 999,294 970,294 L 30,294 Q 1,294 10,268 L 98,30 Q 107,4 136,4 Z';
const TABLE_EDGE = 'M 30,290 L 970,290 Q 998,290 997,300 Q 996,307 968,307 L 32,307 Q 4,307 3,300 Q 2,290 30,290 Z';
const TABLE_INLAY = 'M 146,15 L 854,15 Q 880,15 888,38 L 970,262 Q 976,280 954,280 L 46,280 Q 24,280 30,262 L 112,38 Q 120,15 146,15 Z';
const TABLE_GRAIN = [
  'M 150,58 C 360,44 620,70 860,54',
  'M 118,120 C 330,104 650,136 890,116',
  'M 80,190 C 320,176 660,206 930,186',
  'M 48,248 C 300,236 700,262 960,244'
];

/** Where each place's paper and glass sit on the tabletop (viewBox units). */
const PLACE: Record<SeatSlot, { x: number; y: number; tilt: number }> = {
  'left-flank': { x: 92, y: 132, tilt: -8 },
  'far-left': { x: 286, y: 16, tilt: 4 },
  'far-center': { x: 560, y: 16, tilt: -3 },
  'far-right': { x: 676, y: 16, tilt: 5 },
  'right-flank': { x: 862, y: 132, tilt: 7 }
};

/** A sheet of paper and a water glass, in ink line over the wood. */
function TableProps({ x, y, tilt }: { x: number; y: number; tilt: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt})`} aria-hidden="true">
      <rect x="0" y="0" width="38" height="24" rx="1.5" fill={COLOR.paper} stroke={COLOR.grain} strokeWidth="1" />
      <path d="M 6,7 H 30 M 6,12 H 26 M 6,17 H 22" stroke={COLOR.tableHairline} strokeWidth="1.4" />
      <ellipse cx="50" cy="8" rx="7" ry="4.5" fill={COLOR.paper} fillOpacity="0.6" stroke={COLOR.grain} strokeWidth="1" />
      <ellipse cx="48" cy="7" rx="2.4" ry="1.3" fill={COLOR.paper} />
    </g>
  );
}

/** One posture vocabulary everywhere (R2, T16): the seat, the strip and the debrief all read `room.json` words. */
function postureMeta(posture: Posture): {
  label: string;
  dotClass: string;
  portrait: 'open' | 'leaning_in' | 'guarded';
} {
  const label = loadCurriculum().room.posture[posture];
  if (posture === 'guarded' || posture === 'checking_out' || posture === 'gone') {
    return { label, dotClass: 'bg-leak', portrait: 'guarded' };
  }
  if (posture === 'leaning_in') {
    return { label, dotClass: 'bg-profit', portrait: 'leaning_in' };
  }
  return { label, dotClass: 'bg-slate', portrait: 'open' };
}

/**
 * A seat's short role, in words a seller reads at a glance (UX teardown R1, UX-12): "Risk", "Finance", "Procurement".
 * Never an acronym that can mean two jobs ("CRO" is risk or revenue), never a parenthetical.
 */
export function shortRole(role: string): string {
  const plain = role.replace(/\s*\([^)]*\)/g, '').trim();
  const named: Array<[RegExp, string]> = [
    [/^Chief Executive Officer$/i, 'CEO'],
    [/^Chief Financial Officer$/i, 'Finance'],
    [/^Chief Risk Officer$/i, 'Risk'],
    [/^Chief Revenue Officer$/i, 'Revenue'],
    [/^Chief Technology Officer$/i, 'Technology'],
    [/^Chief Information Security Officer$/i, 'Security'],
    [/^Chief Information Officer$/i, 'IT'],
    [/^Chief Operating Officer$/i, 'Operations'],
    [/^Chief Data Officer$/i, 'Data'],
    [/^Chief Medical Information Officer$/i, 'Clinical IT'],
    [/^Chief AI Officer$/i, 'AI'],
    [/^General Counsel$/i, 'Legal']
  ];
  for (const [pattern, label] of named) if (pattern.test(plain)) return label;
  const chief = plain.match(/^Chief (.+) Officer$/i);
  if (chief) return sentenceCase(chief[1]!);
  const lead = plain.match(/^(?:Head|VP|Vice President|SVP|Director|Group Head) of (.+)$/i);
  if (lead) return sentenceCase(lead[1]!);
  return plain;
}

function sentenceCase(words: string): string {
  // Lower plain capitalised words after the first; acronyms, mixed case (FinOps) and names (Dan's) stay as written.
  return words
    .split(' ')
    .map((word, index) => (index === 0 || !/^[A-Z][a-z]+$/.test(word) ? word : word.toLowerCase()))
    .join(' ');
}

/**
 * Principal Spatial UI Architecture — Deal Room Focus-Scale, Proximity & Backchannel Stage.
 * - Dynamic Focus-Scale: active speaker zooms to 240–254px with 48px avatar & 1.5px COLOR.tableInkBorder border;
 *   non-speaking stakeholders contract to sleek 150–160px × 44px pills (opacity 0.78, 28px avatar,
 *   abbreviated role + status dot, hover/focus tooltip with zero layout shift).
 * - Zero Floating Gap & Exact Symmetry: top seats 14px behind far edge, flank seats 14px off angled
 *   trapezoid edges at identical y-coordinate, hairline pointer directly connecting seat to rim dot.
 * - Strict Speaker-Seat Binding: off-table speakers render an explicit `Remote / Dialed-In` badge
 *   on the far edge rather than highlighting any seated person.
 * - Expanded Trapezoid: far edge 58–64% of stage, near edge 72–78% of stage, 270–310px height,
 *   1.5px COLOR.tableInkBorder border, subtle inner hairline inlay, 12px near-edge bevel.
 */
export function WideTableStage({
  seats,
  activeSpeaker,
  state,
  accountSeed,
  activeSpeakerEyebrow,
  cutInBadge,
  heard,
  listening = [],
  evidence = [],
  thinkingSpeaker = null,
  silenceCue = null,
  carriedIn,
  carriedCold = [],
  ended = false,
  youLit = false,
  children,
  asideOverlay,
  sceneAttn,
  speakerAttn,
  hearsAttn
}: {
  /** Attention levels for this beat (tokens.ts BEAT_ATTENTION): the table and silent seats, the speaker, the hears line. */
  sceneAttn?: number;
  speakerAttn?: number;
  hearsAttn?: number;
  seats: CastSeat[];
  activeSpeaker?: string;
  state: RoomState;
  accountSeed: string;
  activeSpeakerEyebrow?: string | null;
  cutInBadge?: ReactNode;
  /** What the buyer really heard, on the `read` beat: the authored line, by first name. Null leaves the layer empty. */
  heard?: { by: string; thought: string } | null;
  /** Silent seats that react to the move, once it settles (R2, T9): a quiet line on the seat, no badge. */
  listening?: ListenerCue[];
  /** What the buyer has put on the table (R2, T13): signal and their words, shown when no hears line holds the slot. */
  evidence?: TableEvidence[];
  /** The person you addressed, thinking while your line sits on the table (R2, AG-UX-15). */
  thinkingSpeaker?: string | null;
  /** The silence tell: one quiet line on the speaker's seat after a long pause on your move. */
  silenceCue?: string | null;
  /** The quote this person gave last meeting (UX-11): shown on their seat, not in a tooltip on the HUD. */
  carriedIn?: { content: string; speakerRole: string } | null;
  /** People the last meeting left guarded (Round 7, T1): their seat says so until a strong move wins them back. */
  carriedCold?: string[];
  /** The meeting is over: the lamp lowers (Round 7, C-002). */
  ended?: boolean;
  youLit?: boolean;
  children: ReactNode;
  asideOverlay?: ReactNode;
}) {
  const [inspectedKey, setInspectedKey] = useState<string | null>(null);

  const visibleSeats = seats.slice(0, 5);
  const isFiveSeatArc = visibleSeats.length === 5;
  const archetypes = assignRoomArchetypes(visibleSeats, accountSeed);

  // Strict speaker-seat binding assertion: never fall back to seats[0] when activeSpeaker is off-table.
  const activeSeatIdx = activeSpeaker
    ? visibleSeats.findIndex((seat) => seatMatchesSpeaker(seat, activeSpeaker))
    : -1;
  const isSeatedSpeaker = activeSeatIdx >= 0;
  const isUnseatedGuest = Boolean(activeSpeaker && !isSeatedSpeaker);

  // Seat layout mapping:
  // 4-seat horseshoe: [0: left-flank, 1: far-left, 2: far-right, 3: right-flank]
  // 5-seat arc:       [0: left-flank, 1: far-left, 2: far-center, 3: far-right, 4: right-flank]
  const slotForIndex = (idx: number): SeatSlot => {
    if (idx === 0) return 'left-flank';
    if (isFiveSeatArc) {
      if (idx === 1) return 'far-left';
      if (idx === 2) return 'far-center';
      if (idx === 3) return 'far-right';
      return 'right-flank';
    }
    if (idx === 1) return 'far-left';
    if (idx === 2) return 'far-right';
    return 'right-flank';
  };

  const activeSlot: SeatSlot | null = isSeatedSpeaker ? slotForIndex(activeSeatIdx) : null;
  const rim = activeSlot ? RIM_ANCHORS[activeSlot] : null;
  const activeSpeakerId = isSeatedSpeaker ? visibleSeats[activeSeatIdx]!.key : (activeSpeaker ?? '');

  const activePosture = postureFor(state, activeSpeaker);
  // One miss, one red (Round 7, T3: A-011, B-008, C-001). Red is the verdict and the cooled seat's own posture word;
  // the rim dot and the pointer stay ink, so a miss no longer lights the table red as well.
  const tensionColor = activePosture === 'leaning_in' ? COLOR.profit.DEFAULT : COLOR.tableInkBorder;
  const washOpacity =
    activePosture === 'leaning_in' || activePosture === 'guarded' || activePosture === 'checking_out'
      ? 0.055
      : 0.025;

  const isTopSpeakerActive =
    activeSlot === 'far-left' || activeSlot === 'far-center' || activeSlot === 'far-right';

  const renderSeat = (seat: CastSeat, idx: number) => {
    const slot = slotForIndex(idx);
    const assignment = archetypes[seat.key];
    if (!assignment) return null;

    const isSpeaker = isSeatedSpeaker && idx === activeSeatIdx;
    const isInspected = inspectedKey === seat.key;
    const posture = postureFor(state, seat.key);
    const meta = postureMeta(posture);
    const displayName = seat.role ? seat.name : assignment.firstName;
    const displayRole = seat.role || seat.name;
    const carried = carriedIn && seatMatchesSpeaker(seat, carriedIn.speakerRole) ? carriedIn : null;
    // The real role stays on the seat (Round 7, B-002); the carried quote shows beneath it.
    const seatRole = shortRole(displayRole);
    const stillCold = posture === 'guarded' && carriedCold.some((role) => seatMatchesSpeaker(seat, role));
    const postureLabel = stillCold ? loadCurriculum().room.memory.seat : meta.label;
    const cue = listening.find((item) => item.key === seat.key) ?? null;
    const thinking = Boolean(thinkingSpeaker && seatMatchesSpeaker(seat, thinkingSpeaker));

    const vectorClass =
      slot === 'left-flank'
        ? 'seat-vector-left'
        : slot === 'right-flank'
          ? 'seat-vector-right'
          : 'seat-vector-top';

    const bubbleAlignClass =
      slot === 'left-flank'
        ? 'table-thought-bubble-left'
        : slot === 'right-flank'
          ? 'table-thought-bubble-right'
          : 'table-thought-bubble-center';

    return (
      <div
        key={seat.key}
        className={`${SLOT_CLASS[slot]} ${isSpeaker ? 'table-seat-active' : 'table-seat-receded group'}`}
        data-attn={isSpeaker ? speakerAttn : sceneAttn}
        data-seat=""
        data-table-seat={seat.key}
        data-speaker-id={seat.key}
        data-speaking={isSpeaker ? 'true' : 'false'}
        data-seat-focused={isSpeaker ? 'true' : undefined}
      >
        {/* No stock thought bubble: three posture strings read as fake hidden information (UX teardown R1, T1).
            What the buyer really heard is the authored "hears" line, revealed on its own beat on the table. */}

        {/* Hover/focus reveal tooltip on contracted non-speaking seats (zero geometry shift) */}
        {!isSpeaker && (
          <div
            role="tooltip"
            className={`seat-hover-tooltip ${bubbleAlignClass} ${
              isInspected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 group-focus-within:opacity-100'
            }`}
          >
            <p className="t-chip font-medium text-ink">{displayName}</p>
            <p className="mt-0.5 t-chip text-slate">{displayRole}</p>
            {carried && <p className="mt-1 t-chip italic text-charcoal">Last meeting: “{carried.content}”</p>}
            <p className="mt-1 inline-flex items-center gap-1.5 t-chip text-charcoal">
              <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} aria-hidden="true" />
              {postureLabel}
            </p>
          </div>
        )}

        {/* Hairline pointer connecting active seat edge directly to table rim dot */}
        {isSpeaker && (
          <span
            aria-hidden="true"
            className={vectorClass}
            style={{ backgroundColor: tensionColor, opacity: 0.8 }}
          />
        )}

        {isSpeaker ? (
          <button
            type="button"
            onClick={() => setInspectedKey((prev) => (prev === seat.key ? null : seat.key))}
            aria-pressed={isInspected}
            aria-label={`${displayName}, ${displayRole}, ${postureLabel}${carried ? ', carried in from last meeting' : ''}, speaking`}
            className="seat-card-active flex w-full items-center gap-3 rounded-panel px-3 py-2 text-left"
          >
            <div className="shrink-0">
              <RolePortrait assignment={assignment} size="xl" posture={meta.portrait} />
            </div>
            <div className="min-w-0 flex-1">
              <p data-seat-name="" className="truncate font-serif t-heading leading-tight text-tableInkBorder">
                {displayName}
              </p>
              <p className="mt-0.5 line-clamp-2 t-chip leading-tight text-slate">
                {displayRole}
                {carried && <span className="text-charcoal"> · carried in</span>}
              </p>
              {thinking ? (
                <ThinkingDots />
              ) : silenceCue ? (
                <span data-silence-tell="" role="status" className="mt-1 inline-flex animate-rise t-chip italic text-charcoal">
                  {silenceCue}
                </span>
              ) : (
                <span className="mt-1 inline-flex items-center gap-1 t-chip font-medium text-charcoal">
                  <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} aria-hidden="true" />
                  {postureLabel}
                </span>
              )}
            </div>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setInspectedKey((prev) => (prev === seat.key ? null : seat.key))}
            aria-pressed={isInspected}
            aria-label={`${displayName}, ${displayRole}, ${postureLabel}${carried ? ', carried in from last meeting' : ''}`}
            className="seat-card-compact flex w-full items-center gap-2 rounded-panel border border-tableHairline bg-paper/80 py-1 pl-1 pr-2 text-left transition-colors duration-rise hover:border-rule-strong hover:bg-paper"
          >
            <div className="shrink-0">
              <RolePortrait assignment={assignment} size="md" posture={meta.portrait} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1">
                <p data-seat-name="" className="truncate t-chip font-medium leading-tight text-charcoal">
                  {displayName}
                </p>
                <span
                  className={`h-1.5 w-1.5 shrink-0 rounded-full ${meta.dotClass}`}
                  title={postureLabel}
                  aria-hidden="true"
                />
              </div>
              {thinking ? (
                <ThinkingDots />
              ) : cue ? (
                <p key={cue.cue} data-listener-cue={cue.tone} className="animate-rise truncate t-chip italic leading-tight text-charcoal">
                  {cue.cue}
                </p>
              ) : (
                <p className="truncate t-chip font-normal leading-tight text-slate">{seatRole}</p>
              )}
            </div>
          </button>
        )}
      </div>
    );
  };

  const leftFlank = visibleSeats[0];
  const topSeats = isFiveSeatArc ? visibleSeats.slice(1, 4) : visibleSeats.slice(1, 3);
  const rightFlank = isFiveSeatArc ? visibleSeats[4] : visibleSeats[3];

  return (
    <section
      aria-label="Wide table deal room stage"
      data-top-speaker={isTopSpeakerActive ? 'true' : 'false'}
      className="wide-table-stage"
    >
      {/* The lamp lowers when the meeting is over (Round 7, C-002): the backdrop fades back, the table keeps its light. */}
      <div
        data-meeting-ended={ended ? '' : undefined}
        className={`pointer-events-none absolute inset-0 transition-opacity duration-scene ease-settle ${ended ? 'opacity-60' : 'opacity-100'}`}
      >
        <RoomBackdrop />
      </div>
      <div className="boardroom-cluster w-full">
        {/* Top Row: anchored 14px behind the far table edge */}
        <div
          className={`${isFiveSeatArc ? 'table-top-row-arc' : 'table-top-row'} hidden lg:flex`}
          aria-label="Far side of the table"
        >
          {topSeats.map((seat, idx) => renderSeat(seat, idx + 1))}
        </div>

        {/* Middle Row: Left-flank + Expanded Trapezoid Table + Right-flank (exact y-symmetry) */}
        <div className="table-mid-row">
          {leftFlank && (
            <div className="hidden lg:block" aria-label="Left flank seat">
              {renderSeat(leftFlank, 0)}
            </div>
          )}

          {/* Central Warm Linen Executive Conference Table + Fixed 3-Slot Focal Dialogue */}
          <div className="table-center-stage" data-table-surface="">
            {/* Off-table Remote / Dialed-In badge on the far edge when an unseated stakeholder speaks */}
            {isUnseatedGuest && activeSpeakerEyebrow && (
              <div
                data-remote-speaker=""
                className="table-remote-badge inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-tableInkBorder bg-paper py-0.5 pl-1 pr-3 t-chip font-medium text-tableInkBorder shadow-sm"
              >
                <RolePortrait assignment={assignmentForRole(activeSpeaker ?? activeSpeakerEyebrow)} size="xs" />
                <span className="live-dot h-1.5 w-1.5 rounded-full bg-profit" aria-hidden="true" />
                <span>Remote / Dialed-In · {activeSpeakerEyebrow}</span>
              </div>
            )}

            <svg
              viewBox="0 0 1000 308"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 hidden h-full w-full lg:block"
              role="presentation"
              aria-hidden="true"
            >
              {/* Art direction "Ink and lamplight": a drawn table under one warm key light, props at each place. */}
              <defs>
                <linearGradient id="table-wood" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={COLOR.tableSurface} />
                  <stop offset="100%" stopColor={COLOR.tableNear} />
                </linearGradient>
                <radialGradient id="table-lamp" cx="50%" cy="34%" r="52%">
                  <stop offset="0%" stopColor={COLOR.lamp} stopOpacity="0.95" />
                  <stop offset="100%" stopColor={COLOR.lamp} stopOpacity="0" />
                </radialGradient>
                <radialGradient id="table-cast" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor={COLOR.tableInkBorder} stopOpacity="0.16" />
                  <stop offset="100%" stopColor={COLOR.tableInkBorder} stopOpacity="0" />
                </radialGradient>
                <clipPath id="table-top-clip">
                  <path d={TABLE_TOP} />
                </clipPath>
                {rim && (
                  <radialGradient id="table-temp-wash" cx={rim.gx} cy={rim.gy} r="58%">
                    <stop offset="0%" stopColor={tensionColor} stopOpacity={washOpacity} />
                    <stop offset="100%" stopColor={tensionColor} stopOpacity="0" />
                  </radialGradient>
                )}
                {rim && (
                  <radialGradient id="table-speaker-light" cx={rim.gx} cy={rim.gy} r="40%">
                    <stop offset="0%" stopColor={COLOR.lamp} stopOpacity="0.9" />
                    <stop offset="100%" stopColor={COLOR.lamp} stopOpacity="0" />
                  </radialGradient>
                )}
              </defs>

              {/* Cast shadow on the floor, then the near-edge thickness of the table. */}
              <ellipse cx="500" cy="300" rx="520" ry="10" fill="url(#table-cast)" />
              <path d={TABLE_EDGE} fill={COLOR.tableBevel} stroke={COLOR.tableInkBorder} strokeWidth="1.2" strokeLinejoin="round" />

              {/* The tabletop: warm wood under the lamp, the speaker's side in the light. */}
              <path data-table-top="" d={TABLE_TOP} fill="url(#table-wood)" stroke={COLOR.tableInkBorder} strokeWidth="1.4" strokeLinejoin="round" />
              <g clipPath="url(#table-top-clip)">
                <rect x="0" y="0" width="1000" height="308" fill="url(#table-lamp)" />
                {rim && <rect x="0" y="0" width="1000" height="308" fill="url(#table-speaker-light)" />}
                {rim && <rect x="0" y="0" width="1000" height="308" fill="url(#table-temp-wash)" />}
              </g>

              {/* The scene dims its detail on a beat, never the wood or the light: house lights down, not a grey table. */}
              <g data-attn={sceneAttn}>
                <g clipPath="url(#table-top-clip)">
                  {TABLE_GRAIN.map((d) => (
                    <path key={d} d={d} fill="none" stroke={COLOR.grain} strokeWidth="0.9" opacity="0.55" />
                  ))}
                </g>
                <path d={TABLE_INLAY} fill="none" stroke={COLOR.tableEdge} strokeWidth="1" strokeLinejoin="round" opacity="0.7" />
                {/* Each place at the table: a paper and a glass. Yours sits at the near edge. */}
                {visibleSeats.map((seat, idx) => {
                  const place = PLACE[slotForIndex(idx)];
                  return <TableProps key={seat.key} x={place.x} y={place.y} tilt={place.tilt} />;
                })}
                <TableProps x={470} y={262} tilt={-3} />
              </g>

              {/* Rim indicator dot directly opposite the active seated speaker */}
              {rim && (
                <>
                  <circle cx={rim.cx} cy={rim.cy} r="9" fill={tensionColor} opacity="0.14" />
                  <circle cx={rim.cx} cy={rim.cy} r="4" fill={tensionColor} />
                </>
              )}
            </svg>

            {/* Fixed 3-Slot Tabletop Stack: 10px uppercase label -> serif italic quote -> hears pill */}
            <div className="tabletop-dialogue flex flex-col items-center justify-center lg:grid">
              <div
                data-table-header=""
                data-speaker-id={activeSpeakerId}
                className="tabletop-speaker-label flex flex-col items-center justify-center gap-1"
              >
                {cutInBadge}
                {activeSpeakerEyebrow && (
                  <span className="hidden whitespace-nowrap t-label text-slate sm:inline">
                    {activeSpeakerEyebrow}
                  </span>
                )}
              </div>

              <div className="tabletop-quote-wrap flex w-full items-center justify-center">{children}</div>

              <div
                data-anchor="read"
                className={`tabletop-hears-slot flex items-center justify-center transition-opacity duration-quick ${
                  heard || evidence.length > 0 ? 'opacity-100' : 'pointer-events-none opacity-0'
                }`}
                aria-hidden={!heard && evidence.length === 0}
              >
                {!heard && evidence.length > 0 && <EvidenceSlips items={evidence} />}
                {heard && (
                  <figure
                    data-attn={hearsAttn}
                    data-hears=""
                    className="flex max-w-stage animate-rise flex-col items-center gap-0.5 rounded-panel border border-tableHairline px-4 py-2 text-center"
                    style={{ background: COLOR.warmPaper }}
                  >
                    <figcaption className="t-label text-slate">{heard.by} hears</figcaption>
                    <blockquote className="t-heading font-serif font-normal italic leading-snug text-charcoal">“{heard.thought}”</blockquote>
                  </figure>
                )}
              </div>
            </div>
          </div>

          {rightFlank && (
            <div className="hidden lg:block" aria-label="Right flank seat">
              {renderSeat(rightFlank, isFiveSeatArc ? 4 : 3)}
            </div>
          )}
        </div>

        {/* Foreground AE Anchor Pill (12px below near table edge, 24px above stage bottom border) */}
        <div className="table-player-anchor mt-3 hidden justify-center sm:flex lg:mt-0">
          <span
            data-you-pill=""
            className={`relative inline-flex items-center gap-2 rounded-full bg-tableInkBorder px-4 py-1.5 t-chip font-medium text-paper shadow-sm ${
              youLit ? 'you-pill-caret' : ''
            }`}
          >
            <span className="live-dot h-2 w-2 rounded-full bg-profit" aria-hidden="true" />
            You · Account Executive
          </span>
        </div>
      </div>

      {/* Floating #call-backchannel Side Nudge anchored bottom-right (bottom: 16px, right: 16px) */}
      {asideOverlay && (
        <div className="table-aside-slot mt-2 flex justify-end sm:mt-4 lg:mt-0">
          {asideOverlay}
        </div>
      )}
    </section>
  );
}

/** Three dots that breathe on the seat of the person thinking (R2, AG-UX-15). Static under reduced motion. */
function ThinkingDots() {
  return (
    <span data-thinking="" role="status" aria-label="Thinking" className="mt-1 inline-flex h-4 items-center gap-1">
      {[0, 1, 2].map((dot) => (
        <span
          key={dot}
          aria-hidden="true"
          className="live-dot h-1.5 w-1.5 rounded-full bg-slate"
          style={{ animationDelay: `${dot * MOTION.beat.stagger * 3}ms` }}
        />
      ))}
    </span>
  );
}

export interface TableEvidence {
  signal: string;
  label: string;
  quote: string;
  status: string;
}

/**
 * Evidence on the table (R2, T13 / AG-UX-20): each signal the buyer opened or verified lies on the linen as a slip with
 * their own words. Dashed while opened, solid once verified, leak dot when a later trap put it at risk. Tap for the quote.
 */
function EvidenceSlips({ items }: { items: TableEvidence[] }) {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <ul data-evidence="" aria-label="On the table" className="flex flex-wrap items-center justify-center gap-2">
      {items.map((item) => {
        const expanded = open === item.signal;
        return (
          <li key={item.signal} className="animate-rise">
            <button
              type="button"
              data-slip={item.status}
              aria-expanded={expanded}
              onClick={() => setOpen(expanded ? null : item.signal)}
              title={item.quote}
              className={`inline-flex items-center gap-1.5 rounded-sm border bg-paper px-3 py-1 text-left t-chip text-charcoal transition-colors hover:border-rule-strong ${
                item.status === 'opened' ? 'border-dashed border-rule-strong' : 'border-tableHairline'
              }`}
            >
              <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 shrink-0 rounded-full ${item.status === 'verified' ? 'bg-profit' : item.status === 'at_risk' ? 'bg-leak' : 'bg-slate'}`}
              />
              <span className="font-medium text-ink">{item.label}</span>
              <span className={`italic ${expanded ? 'max-w-stage' : 'max-w-label truncate'}`}>“{item.quote}”</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
