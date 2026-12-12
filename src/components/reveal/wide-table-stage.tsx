'use client';

import { useState, type ReactNode } from 'react';
import { assignRoomArchetypes, assignmentForRole, seatMatchesSpeaker, type CastSeat } from '@/lib/role-archetypes';
import { postureFor, type Posture, type RoomState } from '@/lib/deal-room';
import { COLOR } from '@/lib/tokens';
import { RolePortrait } from './role-portrait';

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

function postureMeta(posture: Posture): {
  label: 'Engaged' | 'Neutral' | 'Skeptical';
  dotClass: string;
  thought: string;
  portrait: 'open' | 'leaning_in' | 'guarded';
} {
  if (posture === 'guarded' || posture === 'checking_out' || posture === 'gone') {
    return {
      label: 'Skeptical',
      dotClass: 'bg-leak',
      thought: 'Waiting for hard proof before committing political capital.',
      portrait: 'guarded'
    };
  }
  if (posture === 'leaning_in') {
    return {
      label: 'Engaged',
      dotClass: 'bg-profit',
      thought: 'Listening closely—testing whether your proof holds up internally.',
      portrait: 'leaning_in'
    };
  }
  return {
    label: 'Neutral',
    dotClass: 'bg-slate',
    thought: 'Measuring how this fits budget, risk gates, and timeline.',
    portrait: 'open'
  };
}

function abbreviateRole(role: string): string {
  const map: Array<[RegExp, string]> = [
    [/^Chief Technology Officer$/i, 'CTO'],
    [/^Chief Risk Officer$/i, 'CRO'],
    [/^Chief Financial Officer$/i, 'CFO'],
    [/^Chief Information Security Officer$/i, 'CISO'],
    [/^Chief Information Officer$/i, 'CIO'],
    [/^Chief Executive Officer$/i, 'CEO'],
    [/^Chief Operating Officer$/i, 'COO'],
    [/^Chief Data Officer$/i, 'CDO'],
    [/^Chief AI Officer$/i, 'CAIO'],
    [/^General Counsel$/i, 'Gen. Counsel'],
    [/^Head of Procurement$/i, 'Procurement'],
    [/^Head of AI Platform$/i, 'AI Platform'],
    [/^Head of /i, ''],
    [/^VP of /i, 'VP '],
    [/^Vice President of /i, 'VP '],
    [/^SVP of /i, 'SVP '],
    [/^Director of /i, 'Dir. ']
  ];
  for (const [pattern, replacement] of map) {
    if (pattern.test(role)) return role.replace(pattern, replacement).trim();
  }
  return role;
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
  reactionPill,
  reactionTone = 'neutral',
  youLit = false,
  children,
  asideOverlay
}: {
  seats: CastSeat[];
  activeSpeaker?: string;
  state: RoomState;
  accountSeed: string;
  activeSpeakerEyebrow?: string | null;
  cutInBadge?: ReactNode;
  reactionPill?: string | null;
  reactionTone?: 'neutral' | 'profit' | 'leak';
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
  const tensionColor =
    activePosture === 'guarded' || activePosture === 'checking_out' || activePosture === 'gone'
      ? COLOR.leak.DEFAULT
      : activePosture === 'leaning_in'
        ? COLOR.profit.DEFAULT
        : COLOR.tableInkBorder;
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
    const shortRole = abbreviateRole(displayRole);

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
        data-seat=""
        data-table-seat={seat.key}
        data-speaker-id={seat.key}
        data-speaking={isSpeaker ? 'true' : 'false'}
        data-seat-focused={isSpeaker ? 'true' : undefined}
      >
        {/* Active speaker thought bubble anchored 8px above card, clamped inside stage bounds */}
        {isSpeaker && (
          <div
            className={`table-thought-bubble ${bubbleAlignClass} animate-pop-bubble`}
            data-thought-bubble={seat.key}
          >
            <p className="t-thought text-paper">{meta.thought}</p>
          </div>
        )}

        {/* Hover/focus reveal tooltip on contracted non-speaking seats (zero geometry shift) */}
        {!isSpeaker && (
          <div
            role="tooltip"
            className={`seat-hover-tooltip ${bubbleAlignClass} ${
              isInspected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 group-focus-within:opacity-100'
            }`}
          >
            <p className="t-chip font-medium text-paper">{displayName}</p>
            <p className="mt-0.5 t-chip text-paper/80">{displayRole}</p>
            <p className="mt-1 inline-flex items-center gap-1.5 t-chip text-paper/90">
              <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} aria-hidden="true" />
              {meta.label}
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
            aria-label={`${displayName}, ${displayRole}, ${meta.label}, speaking`}
            className="seat-card-active flex w-full items-center gap-3 rounded-panel bg-paper px-3 py-2 text-left shadow-float"
          >
            <div className="shrink-0">
              <RolePortrait assignment={assignment} size="lg" posture={meta.portrait} />
            </div>
            <div className="min-w-0 flex-1">
              <p data-seat-name="" className="truncate t-small font-medium leading-tight text-tableInkBorder">
                {displayName}
              </p>
              <p className="mt-0.5 line-clamp-2 t-chip leading-tight text-slate">{displayRole}</p>
              <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-tableInkBorder px-2 py-0.5 t-chip font-medium text-paper">
                <span className="live-dot h-1.5 w-1.5 rounded-full bg-profit" aria-hidden="true" />
                Speaking
              </span>
            </div>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setInspectedKey((prev) => (prev === seat.key ? null : seat.key))}
            aria-pressed={isInspected}
            aria-label={`${displayName}, ${displayRole}, ${meta.label}`}
            className="seat-card-compact flex w-full items-center gap-2 rounded-panel border border-tableHairline bg-canvasPaper px-2 py-1.5 text-left transition-colors duration-rise hover:border-rule-strong hover:bg-paper"
          >
            <div className="shrink-0">
              <RolePortrait assignment={assignment} size="sm" posture={meta.portrait} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1">
                <p data-seat-name="" className="truncate t-chip font-medium leading-tight text-charcoal">
                  {displayName}
                </p>
                <span
                  className={`h-1.5 w-1.5 shrink-0 rounded-full ${meta.dotClass}`}
                  title={meta.label}
                  aria-hidden="true"
                />
              </div>
              <p className="truncate t-micro leading-tight text-slate">{shortRole}</p>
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
              <defs>
                {rim && (
                  <radialGradient id="table-temp-wash" cx={rim.gx} cy={rim.gy} r="58%">
                    <stop offset="0%" stopColor={tensionColor} stopOpacity={washOpacity} />
                    <stop offset="100%" stopColor={tensionColor} stopOpacity="0" />
                  </radialGradient>
                )}
              </defs>

              {/* Soft ambient floor shadow */}
              <polygon
                points="108,10 892,10 998,306 2,306"
                fill={COLOR.tableInkBorder}
                opacity="0.035"
              />

              {/* Expanded trapezoid tabletop surface (warm linen, crisp 1.5px COLOR.tableInkBorder border) */}
              <polygon
                data-table-trapezoid=""
                points="105,4 895,4 996,294 4,294"
                fill={COLOR.tableSurface}
                stroke={COLOR.tableInkBorder}
                strokeWidth="1.5"
                strokeLinejoin="round"
              />

              {/* Subtle inner hairline inlay */}
              <polygon
                points="116,14 884,14 980,282 20,282"
                fill="none"
                stroke={COLOR.tableEdge}
                strokeWidth="1"
                strokeLinejoin="round"
                opacity="0.7"
              />

              {/* Subtle directional emotional temperature wash from active speaker */}
              {rim && (
                <polygon
                  points="105,4 895,4 996,294 4,294"
                  fill="url(#table-temp-wash)"
                />
              )}

              {/* Grounded 12px near-edge architectural bevel */}
              <polygon
                points="4,294 996,294 996,306 4,306"
                fill={COLOR.tableBevel}
                stroke={COLOR.tableInkBorder}
                strokeWidth="1.2"
                strokeLinejoin="round"
              />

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
                  <span className="whitespace-nowrap t-micro font-medium uppercase text-slate">
                    {activeSpeakerEyebrow}
                  </span>
                )}
              </div>

              <div className="tabletop-quote-wrap flex w-full items-center justify-center">{children}</div>

              <div
                data-anchor="read"
                className={`tabletop-hears-slot flex items-center justify-center transition-opacity duration-quick ${
                  reactionPill ? 'opacity-100' : 'pointer-events-none opacity-0'
                }`}
                aria-hidden={!reactionPill}
              >
                {reactionPill && (
                  <p
                    className={`inline-flex max-w-full items-center gap-1.5 rounded-full border px-3 py-1 t-chip ${
                      reactionTone === 'profit'
                        ? 'border-profit/25 bg-profit-soft text-profit-ink'
                        : reactionTone === 'leak'
                          ? 'border-leak/25 bg-leak-soft text-leak-ink'
                          : 'border-tableHairline bg-paper text-charcoal'
                    }`}
                  >
                    <span className="truncate">{reactionPill}</span>
                  </p>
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
        <div className="table-player-anchor mt-3 flex justify-center lg:mt-0">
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
        <div className="table-aside-slot mt-4 flex justify-end lg:mt-0">
          {asideOverlay}
        </div>
      )}
    </section>
  );
}
