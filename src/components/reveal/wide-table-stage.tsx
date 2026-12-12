'use client';

import { useState, type ReactNode } from 'react';
import { assignRoomArchetypes, seatMatchesSpeaker, type CastSeat } from '@/lib/role-archetypes';
import { postureFor, type Posture, type RoomState } from '@/lib/deal-room';
import { COLOR } from '@/lib/tokens';
import { RolePortrait } from './role-portrait';

type Corner = 'left-flank' | 'far-left' | 'far-right' | 'right-flank';

const CORNERS: readonly Corner[] = ['left-flank', 'far-left', 'far-right', 'right-flank'];

const RIM_CONNECTORS: Record<Corner, { cx: number; cy: number; x1: number; y1: number; x2: number; y2: number }> = {
  'left-flank': { cx: 120, cy: 230, x1: 96, y1: 230, x2: 120, y2: 230 },
  'far-left': { cx: 340, cy: 62, x1: 340, y1: 42, x2: 340, y2: 62 },
  'far-right': { cx: 620, cy: 62, x1: 620, y1: 42, x2: 620, y2: 62 },
  'right-flank': { cx: 840, cy: 230, x1: 864, y1: 230, x2: 840, y2: 230 }
};

const CORNER_CLASS: Record<Corner, string> = {
  'left-flank': 'table-corner-left-flank',
  'far-left': 'table-corner-far-left',
  'far-right': 'table-corner-far-right',
  'right-flank': 'table-corner-right-flank'
};

const BUBBLE_CLASS: Record<Corner, string> = {
  'left-flank': 'table-bubble-left-flank',
  'far-left': 'table-bubble-far-left',
  'far-right': 'table-bubble-far-right',
  'right-flank': 'table-bubble-right-flank'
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
 * Spatial Spec v4.1 — Deterministic 3×3 Wide Table POV Stage (Row 3 of DrillShell).
 * - Row 1 / Col 2: Top seats (`far-left`, `far-right`) in dedicated 72px/64px track (zero ceiling clipping, D-01).
 * - Row 2 / Col 1 & Col 3: Flank seats (`248px`/`232px`), untruncated names, 2-line role wrap, no idle Listening pills (D-05, D-12).
 * - Row 2 / Col 2: Softened archival executive conference table SVG (no notepad lines, D-11) + fixed 3-slot tabletop stack (zero jump, D-02/D-06/D-09).
 * - Row 2–3 / Col 3: Partitioned TeamAside Whisper Ping slot (`>= 10–12px` guaranteed clearance from table, D-03).
 * - Row 3 / Col 2: Foreground `You · Account Executive` anchor pill.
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
  children: ReactNode;
  asideOverlay?: ReactNode;
}) {
  const [inspectedKey, setInspectedKey] = useState<string | null>(null);

  const visibleSeats = seats.slice(0, 4);
  const archetypes = assignRoomArchetypes(visibleSeats, accountSeed);

  const activeSeatIdx = visibleSeats.findIndex((seat) => seatMatchesSpeaker(seat, activeSpeaker));
  const resolvedSpeakerIdx = activeSeatIdx >= 0 ? activeSeatIdx : 0;
  const activeCorner = CORNERS[resolvedSpeakerIdx] ?? 'left-flank';
  const rim = RIM_CONNECTORS[activeCorner];

  const activePosture = postureFor(state, activeSpeaker);
  const tensionColor =
    activePosture === 'guarded' || activePosture === 'checking_out' || activePosture === 'gone'
      ? COLOR.leak.DEFAULT
      : activePosture === 'leaning_in'
        ? COLOR.profit.DEFAULT
        : COLOR.ink;

  const renderSeat = (seat: CastSeat, idx: number) => {
    const corner = CORNERS[idx] ?? 'far-left';
    const assignment = archetypes[seat.key];
    if (!assignment) return null;

    const isSpeaker = idx === resolvedSpeakerIdx;
    const isInspected = inspectedKey === seat.key;
    const isFocused = inspectedKey ? isInspected : isSpeaker;
    const posture = postureFor(state, seat.key);
    const meta = postureMeta(posture);
    const displayName = seat.role ? seat.name : assignment.firstName;
    const displayRole = seat.role || seat.name;
    // Hide idle "Listening" pill on receded seats; show status pill only for elevated states (D-12).
    const showStatusPill = isSpeaker || isInspected || posture !== 'open';
    const leanClass =
      isFocused && corner === 'left-flank'
        ? 'table-seat-active table-seat-active-left'
        : isFocused && corner === 'right-flank'
          ? 'table-seat-active table-seat-active-right'
          : isFocused
            ? 'table-seat-active'
            : 'table-seat-receded';

    return (
      <div
        key={seat.key}
        className={`${CORNER_CLASS[corner]} ${leanClass}`}
        data-table-seat={seat.key}
        data-seat-focused={isFocused ? 'true' : undefined}
      >
        {/* Clean internal subtext thought bubble — zero redundant Name · Listening header (D-08) */}
        {isFocused && (
          <div className={`table-thought-bubble animate-pop-bubble ${BUBBLE_CLASS[corner]}`}>
            <p className="t-chip leading-snug text-paper">{meta.thought}</p>
          </div>
        )}

        <button
          type="button"
          onClick={() => setInspectedKey((prev) => (prev === seat.key ? null : seat.key))}
          aria-pressed={isInspected}
          aria-label={`${displayName}, ${displayRole}, ${meta.label}${isSpeaker ? ', speaking' : ''}`}
          className={`flex w-full items-center gap-3 rounded-panel border bg-paper px-3 py-2 text-left transition-colors duration-quick ${
            isFocused
              ? 'border-ink shadow-float'
              : 'border-tableHairline shadow-sm hover:border-rule-strong'
          }`}
        >
          <div className={`shrink-0 ${isFocused ? 'seat-breathe-active' : 'seat-breathe-receded'}`}>
            <RolePortrait assignment={assignment} size="md" posture={meta.portrait} />
          </div>
          <div className="min-w-0 flex-1">
            <p data-seat-name="" className="t-small font-medium leading-tight text-ink">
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
  const topSeats = visibleSeats.slice(1, 3);
  const rightFlank = visibleSeats[3];

  return (
    <section
      aria-label="Wide table deal room stage"
      className="wide-table-stage px-4 py-5"
    >
      {/* Row 1 / Col 2: Dedicated 72px/64px top track for far-left & far-right seats (zero ceiling clipping, D-01) */}
      <div className="table-top-row hidden lg:flex" aria-label="Far side of the table">
        {topSeats.map((seat, idx) => renderSeat(seat, idx + 1))}
      </div>

      {/* Row 2 / Col 1: Left Flank Seat (248px/232px) */}
      {leftFlank && (
        <div className="hidden lg:contents" aria-label="Left flank seat">
          {renderSeat(leftFlank, 0)}
        </div>
      )}

      {/* Row 2 / Col 3: Right Flank Seat (top-aligned, leaving bottom of Col 3 free for Whisper Ping) */}
      {rightFlank && (
        <div className="hidden lg:contents" aria-label="Right flank seat">
          {renderSeat(rightFlank, 3)}
        </div>
      )}

      {/* Row 2 / Col 2: Softened Executive Conference Table + Fixed 3-Slot Focal Dialogue Stack */}
      <div className="table-center-stage" data-table-surface="">
        {/* Archival Executive Conference Table SVG (viewBox 960x440, softened strokes, zero notepad lines, D-11) */}
        <svg
          viewBox="0 0 960 440"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 hidden h-full w-full lg:block"
          role="presentation"
          aria-hidden="true"
        >
          {/* Soft ambient shadow */}
          <polygon
            points="178,74 782,74 900,398 60,398"
            fill={COLOR.ink}
            opacity="0.035"
          />

          {/* Trapezoid executive tabletop surface (tableSurface fill, 1px tableBorder hairline) */}
          <polygon
            points="182,62 778,62 894,380 66,380"
            fill={COLOR.tableSurface}
            stroke={COLOR.tableBorder}
            strokeWidth="1.25"
            strokeLinejoin="round"
          />

          {/* Subtle 4px architectural front bevel (tableBevel + tableEdge bottom edge) */}
          <polygon
            points="66,380 894,380 894,390 66,390"
            fill={COLOR.tableBevel}
            stroke={COLOR.tableEdge}
            strokeWidth="1"
            strokeLinejoin="round"
          />

          {/* Subtle active-speaker hairline connector tick + 8px rim node */}
          <line
            x1={rim.x1}
            y1={rim.y1}
            x2={rim.x2}
            y2={rim.y2}
            stroke={tensionColor}
            strokeWidth="1.25"
            strokeOpacity="0.65"
          />
          <circle cx={rim.cx} cy={rim.cy} r="9" fill={tensionColor} opacity="0.14" />
          <circle cx={rim.cx} cy={rim.cy} r="4" fill={tensionColor} />
        </svg>

        {/* Fixed 3-Slot Tabletop Stack: Slot A (24px eyebrow), Slot B (centered spoken quote), Slot C (36px reserved reaction pill) */}
        <div className="tabletop-dialogue flex flex-col items-center justify-center gap-2 lg:grid">
          {/* Slot A (24px fixed): Active speaker eyebrow only — zero stale You: echo (D-06), zero coaching goal pill (D-09) */}
          <div className="flex min-h-6 items-center justify-center gap-2">
            {activeSpeakerEyebrow && (
              <span className="t-label text-slate">{activeSpeakerEyebrow}</span>
            )}
            {cutInBadge}
          </div>

          {/* Slot B: Hero spoken buyer quote (the ONLY StageLine rendered per turn, D-02) */}
          <div className="flex w-full items-center justify-center">{children}</div>

          {/* Slot C (36px fixed, always reserved): Single-line inner-thought reaction pill fades in without shifting Slot B */}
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

      {/* Row 3 / Col 2: Foreground AE Anchor Pill */}
      <div className="table-player-anchor mt-4 flex justify-center lg:mt-0">
        <span className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-1.5 t-chip font-medium text-paper shadow-sm">
          <span className="live-dot h-2 w-2 rounded-full bg-profit" aria-hidden="true" />
          You · Account Executive
        </span>
      </div>

      {/* Row 2–3 / Col 3: Strictly Partitioned Team Aside Whisper Ping Slot (>= 10–12px guaranteed clearance from table, D-03) */}
      {asideOverlay && (
        <div className="table-aside-slot mt-4 flex justify-end lg:mt-0">
          {asideOverlay}
        </div>
      )}
    </section>
  );
}
