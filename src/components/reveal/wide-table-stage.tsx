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

const RIM_ANCHORS: Record<SeatSlot, { cx: number; cy: number; gx: string; gy: string }> = {
  'left-flank': { cx: 66, cy: 220, gx: '12%', gy: '50%' },
  'far-left': { cx: 290, cy: 14, gx: '32%', gy: '12%' },
  'far-center': { cx: 480, cy: 14, gx: '50%', gy: '12%' },
  'far-right': { cx: 670, cy: 14, gx: '68%', gy: '12%' },
  'right-flank': { cx: 894, cy: 220, gx: '88%', gy: '50%' }
};

function postureMeta(posture: Posture): { label: string; thought: string; portrait: 'open' | 'leaning_in' | 'guarded' } {
  if (posture === 'guarded' || posture === 'checking_out' || posture === 'gone') {
    return {
      label: 'Guarded',
      thought: 'Waiting for hard proof before committing political capital.',
      portrait: 'guarded'
    };
  }
  if (posture === 'leaning_in') {
    return {
      label: 'Engaged',
      thought: 'Listening closely—testing whether your proof holds up internally.',
      portrait: 'leaning_in'
    };
  }
  return {
    label: 'Listening',
    thought: 'Measuring how this fits budget, risk gates, and timeline.',
    portrait: 'open'
  };
}

/**
 * Principal Spatial UI Architecture — Boardroom Gravity Well Stage.
 * - Tight 24–28px orbital proximity between all seats and the warm linen trapezoid table.
 * - Supports both symmetric 4-seat horseshoe AND 5-seat arc (never drops a 5th buyer).
 * - Strict speaker parity (P0-1): unseated/cut-in speakers NEVER highlight a bystander seat;
 *   they render a clean Table-Top Guest Speaker Pill above the dialogue with no false rim pin.
 * - Legible hierarchy without opacity washout (opacity: 1 on all seats; ink elevation marks focus).
 * - Thought bubbles anchor strictly above their owning seat with centered 6px caret (zero overhang).
 * - Subtle emotional temperature wash (Lens 1) radiates from the active speaker's rim anchor.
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

  // Strict speaker parity (P0-1): never fall back to seats[0] when activeSpeaker is not in the seat ring.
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
        : COLOR.ink;
  const washOpacity =
    activePosture === 'leaning_in' || activePosture === 'guarded' || activePosture === 'checking_out'
      ? 0.06
      : 0.025;

  const renderSeat = (seat: CastSeat, idx: number) => {
    const slot = slotForIndex(idx);
    const assignment = archetypes[seat.key];
    if (!assignment) return null;

    const isSpeaker = isSeatedSpeaker && idx === activeSeatIdx;
    const isInspected = inspectedKey === seat.key;
    const isFocused = inspectedKey ? isInspected : isSpeaker;
    const posture = postureFor(state, seat.key);
    const meta = postureMeta(posture);
    const displayName = seat.role ? seat.name : assignment.firstName;
    const displayRole = seat.role || seat.name;
    // Hide idle "Listening" pill on inactive seats; show elevated states (`Speaking`, `Inspecting`, `Engaged`, `Guarded`).
    const showStatusPill = isSpeaker || isInspected || posture !== 'open';
    const vectorClass =
      slot === 'left-flank'
        ? 'seat-vector-left'
        : slot === 'right-flank'
          ? 'seat-vector-right'
          : 'seat-vector-top';

    return (
      <div
        key={seat.key}
        className={`${SLOT_CLASS[slot]} ${isFocused ? 'table-seat-active' : 'table-seat-receded'}`}
        data-seat=""
        data-table-seat={seat.key}
        data-speaker-id={seat.key}
        data-speaking={isSpeaker ? 'true' : 'false'}
        data-seat-focused={isFocused ? 'true' : undefined}
      >
        {/* Thought bubble anchored strictly above owning seat with centered 6px downward caret */}
        {isFocused && (
          <div className="table-thought-bubble animate-pop-bubble" data-thought-bubble={seat.key}>
            <p className="t-chip leading-snug text-paper">{meta.thought}</p>
          </div>
        )}

        {/* Direct 1.5px speech vector bridge connecting active seat midpoint straight to the table rim */}
        {isSpeaker && (
          <span
            aria-hidden="true"
            className={vectorClass}
            style={{ backgroundColor: tensionColor, opacity: 0.7 }}
          />
        )}

        <button
          type="button"
          onClick={() => setInspectedKey((prev) => (prev === seat.key ? null : seat.key))}
          aria-pressed={isInspected}
          aria-label={`${displayName}, ${displayRole}, ${meta.label}${isSpeaker ? ', speaking' : ''}`}
          className={`flex w-full items-center gap-3 rounded-panel border px-3 py-2 text-left transition-colors duration-quick ${
            isFocused
              ? 'border-ink bg-paper shadow-float ring-1 ring-ink/10'
              : 'border-tableHairline bg-canvasPaper hover:border-rule-strong hover:bg-paper'
          }`}
        >
          <div className="shrink-0">
            <RolePortrait assignment={assignment} size="md" posture={meta.portrait} />
          </div>
          <div className="min-w-0 flex-1">
            <p
              data-seat-name=""
              className={`t-small font-medium leading-tight ${isFocused ? 'text-ink' : 'text-charcoal'}`}
            >
              {displayName}
            </p>
            <p className="mt-0.5 line-clamp-2 t-chip leading-tight text-slate">{displayRole}</p>
            {showStatusPill && (
              <span
                className={`mt-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 t-chip font-medium ${
                  isSpeaker
                    ? 'bg-ink text-paper'
                    : isInspected
                      ? 'bg-scale-soft text-scale-ink'
                      : posture === 'leaning_in'
                        ? 'bg-profit-soft text-profit-ink'
                        : 'bg-leak-soft text-leak-ink'
                }`}
              >
                {isSpeaker && <span className="live-dot h-1.5 w-1.5 rounded-full bg-profit" aria-hidden="true" />}
                {isSpeaker ? 'Speaking' : isInspected ? 'Inspecting' : meta.label}
              </span>
            )}
          </div>
        </button>
      </div>
    );
  };

  const leftFlank = visibleSeats[0];
  const topSeats = isFiveSeatArc ? visibleSeats.slice(1, 4) : visibleSeats.slice(1, 3);
  const rightFlank = isFiveSeatArc ? visibleSeats[4] : visibleSeats[3];

  return (
    <section
      aria-label="Wide table deal room stage"
      className="wide-table-stage px-4 py-5"
    >
      {/* Centered Boardroom Gravity Well: exact 24–28px orbital proximity at 1280px & 1440px */}
      <div className="boardroom-cluster w-full lg:w-auto">
        {/* Top Row: 2 seats (symmetric horseshoe) or 3 seats (5-seat arc) */}
        <div
          className={`${isFiveSeatArc ? 'table-top-row-arc' : 'table-top-row'} hidden lg:flex`}
          aria-label="Far side of the table"
        >
          {topSeats.map((seat, idx) => renderSeat(seat, idx + 1))}
        </div>

        {/* Mid-Left Flank Seat (vertically centered to tableMidY) */}
        {leftFlank && (
          <div className="hidden lg:contents" aria-label="Left flank seat">
            {renderSeat(leftFlank, 0)}
          </div>
        )}

        {/* Mid-Right Flank Seat (vertically centered to tableMidY — mirrored with Left Flank) */}
        {rightFlank && (
          <div className="hidden lg:contents" aria-label="Right flank seat">
            {renderSeat(rightFlank, isFiveSeatArc ? 4 : 3)}
          </div>
        )}

        {/* Central Warm Linen Executive Conference Table + Fixed 3-Slot Focal Dialogue */}
        <div className="table-center-stage" data-table-surface="">
          <svg
            viewBox="0 0 960 440"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 hidden h-full w-full lg:block"
            role="presentation"
            aria-hidden="true"
          >
            <defs>
              {rim && (
                <radialGradient id="table-temp-wash" cx={rim.gx} cy={rim.gy} r="62%">
                  <stop offset="0%" stopColor={tensionColor} stopOpacity={washOpacity} />
                  <stop offset="100%" stopColor={tensionColor} stopOpacity="0" />
                </radialGradient>
              )}
            </defs>

            {/* Soft ambient floor shadow */}
            <polygon
              points="76,22 884,22 946,422 14,422"
              fill={COLOR.ink}
              opacity="0.035"
            />

            {/* Trapezoid executive tabletop surface (warm linen tableSurface, crisp 1px tableBorder) */}
            <polygon
              points="72,14 888,14 942,408 18,408"
              fill={COLOR.tableSurface}
              stroke={COLOR.tableBorder}
              strokeWidth="1.5"
              strokeLinejoin="round"
            />

            {/* Lens 1: Subtle directional emotional temperature wash from active speaker */}
            {rim && (
              <polygon
                points="72,14 888,14 942,408 18,408"
                fill="url(#table-temp-wash)"
              />
            )}

            {/* Grounded 3px architectural bottom lip (tableBevel + tableEdge) */}
            <polygon
              points="18,408 942,408 942,418 18,418"
              fill={COLOR.tableBevel}
              stroke={COLOR.tableEdge}
              strokeWidth="1"
              strokeLinejoin="round"
            />

            {/* Subtle 6px table rim anchor dot (ONLY when a seated stakeholder is speaking, P0-1) */}
            {rim && (
              <>
                <circle cx={rim.cx} cy={rim.cy} r="10" fill={tensionColor} opacity="0.14" />
                <circle cx={rim.cx} cy={rim.cy} r="4.5" fill={tensionColor} />
              </>
            )}
          </svg>

          {/* Fixed 3-Slot Tabletop Stack: Slot A (Eyebrow / Guest Cut-In), Slot B (Italic Quote), Slot C (Reaction Pill) */}
          <div className="tabletop-dialogue flex flex-col items-center justify-center gap-2 lg:grid">
            {/* Slot A: Clean speaker eyebrow OR Table-Top Guest Speaker Pill (zero strikethrough, zero 2-line wrap collision) */}
            <div
              data-table-header=""
              data-speaker-id={activeSpeakerId}
              className="flex flex-col items-center justify-center gap-1"
            >
              {isUnseatedGuest && activeSpeakerEyebrow ? (
                <span className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-ink/20 bg-paper py-0.5 pl-1 pr-3 t-chip font-medium text-ink shadow-sm">
                  <RolePortrait assignment={assignmentForRole(activeSpeaker ?? activeSpeakerEyebrow)} size="sm" />
                  <span className="live-dot h-1.5 w-1.5 rounded-full bg-profit" aria-hidden="true" />
                  <span className="t-label text-ink">{activeSpeakerEyebrow} · Cut-in</span>
                </span>
              ) : (
                <>
                  {cutInBadge}
                  {activeSpeakerEyebrow && (
                    <span className="whitespace-nowrap t-label text-slate">{activeSpeakerEyebrow}</span>
                  )}
                </>
              )}
            </div>

            {/* Slot B: Hero spoken buyer quote (sole StageLine per turn) */}
            <div className="flex w-full items-center justify-center">{children}</div>

            {/* Slot C: Single-line buyer reaction pill (strictly inside lower trapezoid edge, never on seats, P0-4) */}
            <div
              data-anchor="read"
              className={`flex min-h-8 items-center justify-center transition-opacity duration-quick ${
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

        {/* Foreground AE Anchor Pill (18px below table bottom lip, subtle upward caret when YOUR MOVE is active) */}
        <div className="table-player-anchor mt-4 flex justify-center lg:mt-0">
          <span
            className={`relative inline-flex items-center gap-2 rounded-full bg-ink px-4 py-1.5 t-chip font-medium text-paper shadow-sm ${
              youLit ? 'you-pill-caret' : ''
            }`}
          >
            <span className="live-dot h-2 w-2 rounded-full bg-profit" aria-hidden="true" />
            You · Account Executive
          </span>
        </div>
      </div>

      {/* Floating #call-backchannel Mini-Card anchored bottom-right at z-30 with >= 24px gutter */}
      {asideOverlay && (
        <div className="table-aside-slot mt-4 flex justify-end lg:mt-0">
          {asideOverlay}
        </div>
      )}
    </section>
  );
}
