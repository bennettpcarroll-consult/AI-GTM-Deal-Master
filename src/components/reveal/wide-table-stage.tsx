'use client';

import { useState, type ReactNode } from 'react';
import { assignRoomArchetypes, seatMatchesSpeaker, type CastSeat } from '@/lib/role-archetypes';
import { postureFor, type Posture, type RoomState } from '@/lib/deal-room';
import { COLOR } from '@/lib/tokens';
import { RolePortrait } from './role-portrait';

type Corner = 'left-flank' | 'far-left' | 'far-right' | 'right-flank';

const CORNERS: readonly Corner[] = ['left-flank', 'far-left', 'far-right', 'right-flank'];

const RIM_POINTS: Record<Corner, { cx: number; cy: number }> = {
  'left-flank': { cx: 124, cy: 244 },
  'far-left': { cx: 318, cy: 124 },
  'far-right': { cx: 642, cy: 124 },
  'right-flank': { cx: 836, cy: 244 }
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
 * Spatial Spec v4 — Wide Table POV Stage (Tier 1 Primary Focus).
 * Renders the AE's first-person wide perspective conference table SVG, 4 collision-safe
 * perimeter stakeholder seats (spotlight active speaker vs receded grayscale seats with
 * click-to-inspect), tabletop focal dialogue surface, AE foreground anchor pill, and
 * optional bottom-right Diegetic Team Aside overlay.
 */
export function WideTableStage({
  seats,
  activeSpeaker,
  state,
  accountSeed,
  priorEcho,
  activeSpeakerName,
  cutInBadge,
  goalBadge,
  perspectiveNote,
  perspectiveTone = 'neutral',
  children,
  asideOverlay
}: {
  seats: CastSeat[];
  activeSpeaker?: string;
  state: RoomState;
  accountSeed: string;
  priorEcho?: string | null;
  activeSpeakerName?: string | null;
  cutInBadge?: ReactNode;
  goalBadge?: ReactNode;
  perspectiveNote?: string | null;
  perspectiveTone?: 'neutral' | 'profit' | 'leak';
  children: ReactNode;
  asideOverlay?: ReactNode;
}) {
  const [inspectedKey, setInspectedKey] = useState<string | null>(null);

  const visibleSeats = seats.slice(0, 4);
  const archetypes = assignRoomArchetypes(visibleSeats, accountSeed);

  const activeSeatIdx = visibleSeats.findIndex((seat) => seatMatchesSpeaker(seat, activeSpeaker));
  const resolvedSpeakerIdx = activeSeatIdx >= 0 ? activeSeatIdx : 0;
  const activeCorner = CORNERS[resolvedSpeakerIdx] ?? 'far-left';
  const rimPoint = RIM_POINTS[activeCorner];

  const activePosture = postureFor(state, activeSpeaker);
  const tensionColor =
    activePosture === 'guarded' || activePosture === 'checking_out' || activePosture === 'gone'
      ? COLOR.leak.DEFAULT
      : activePosture === 'leaning_in'
        ? COLOR.profit.DEFAULT
        : COLOR.ink;

  const focusedSeat =
    (inspectedKey ? visibleSeats.find((s) => s.key === inspectedKey) : null) ??
    visibleSeats[resolvedSpeakerIdx] ??
    null;

  return (
    <section
      aria-label="Wide table deal room stage"
      className="wide-table-stage overflow-visible px-4 py-5 lg:px-6 lg:py-6"
    >
      {/* Desktop Wide Perspective Conference Table SVG (viewBox 960x440, zero room clutter) */}
      <div className="pointer-events-none hidden lg:block" aria-hidden="true">
        <svg
          viewBox="0 0 960 440"
          className="wide-table-svg mx-auto h-auto w-full"
          role="presentation"
        >
          <defs>
            <linearGradient id="wide-table-surface" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={COLOR.paper} />
              <stop offset="100%" stopColor={COLOR.deep} />
            </linearGradient>
            <pattern id="wide-table-grain" width="960" height="12" patternUnits="userSpaceOnUse">
              <line x1="0" y1="6" x2="960" y2="6" stroke={COLOR.ink} strokeOpacity="0.04" strokeWidth="1" />
            </pattern>
          </defs>

          {/* Ambient floor shadow */}
          <polygon
            points="172,140 788,140 902,386 58,386"
            fill={COLOR.ink}
            opacity="0.055"
          />

          {/* Trapezoid tabletop surface */}
          <polygon
            points="180,124 780,124 892,366 68,366"
            fill="url(#wide-table-surface)"
            stroke={COLOR.ink}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <polygon points="180,124 780,124 892,366 68,366" fill="url(#wide-table-grain)" />

          {/* Inner architectural inlay */}
          <polygon
            points="196,136 764,136 866,352 94,352"
            fill="none"
            stroke={COLOR.ink}
            strokeOpacity="0.12"
            strokeWidth="1"
          />

          {/* Near-edge thickness bevel */}
          <polygon
            points="68,366 892,366 892,384 68,384"
            fill={COLOR.muted}
            stroke={COLOR.ink}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />

          {/* Minimal AE open-notebook vector at foreground-left */}
          <g transform="translate(116, 326)" opacity="0.55">
            <rect x="0" y="0" width="38" height="24" rx="2" fill={COLOR.paper} stroke={COLOR.ink} strokeWidth="1" />
            <line x1="19" y1="0" x2="19" y2="24" stroke={COLOR.ink} strokeWidth="0.9" />
            <line x1="5" y1="7" x2="14" y2="7" stroke={COLOR.slate} strokeWidth="0.8" />
            <line x1="5" y1="12" x2="15" y2="12" stroke={COLOR.slate} strokeWidth="0.8" />
            <line x1="24" y1="7" x2="33" y2="7" stroke={COLOR.slate} strokeWidth="0.8" />
            <line x1="24" y1="12" x2="31" y2="12" stroke={COLOR.slate} strokeWidth="0.8" />
          </g>

          {/* Active speaker rim pulse dot */}
          <circle cx={rimPoint.cx} cy={rimPoint.cy} r="11" fill={tensionColor} opacity="0.16" />
          <circle cx={rimPoint.cx} cy={rimPoint.cy} r="5" fill={tensionColor} />
        </svg>
      </div>

      {/* Desktop 4-Corner Perimeter Stakeholder Seats (outside trapezoid borders, zero overlap) */}
      <div className="hidden lg:block" aria-label="Buying committee around the table">
        {visibleSeats.map((seat, idx) => {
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

          return (
            <div
              key={seat.key}
              className={`${CORNER_CLASS[corner]} ${isFocused ? 'table-seat-active' : 'table-seat-receded'}`}
              data-table-seat={seat.key}
              data-seat-focused={isFocused ? 'true' : undefined}
            >
              {/* Collision-safe thought bubble (far-left/far-right pop outward horizontally!) */}
              {isFocused && (
                <div className={`table-thought-bubble animate-pop-bubble ${BUBBLE_CLASS[corner]}`}>
                  <p className="t-chip font-medium text-paper/75">
                    {isSpeaker ? `${displayName} · ${meta.label}` : `Inspecting · ${meta.label}`}
                  </p>
                  <p className="mt-1 t-chip leading-snug text-paper">{meta.thought}</p>
                </div>
              )}

              <button
                type="button"
                onClick={() => setInspectedKey((prev) => (prev === seat.key ? null : seat.key))}
                aria-pressed={isInspected}
                aria-label={`${displayName}, ${displayRole}, ${meta.label}${isSpeaker ? ', speaking' : ''}`}
                className={`flex w-44 items-center gap-3 rounded-panel border bg-paper px-3 py-2 text-left transition-colors duration-quick ${
                  isFocused
                    ? 'border-ink shadow-float ring-4 ring-rule'
                    : 'border-hairline shadow-sm hover:border-rule-strong'
                }`}
              >
                <div className={isFocused ? 'seat-breathe-active' : 'seat-breathe-receded'}>
                  <RolePortrait assignment={assignment} size="md" posture={meta.portrait} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate t-small font-medium text-ink">{displayName}</p>
                  <p className="truncate t-chip text-slate">{displayRole}</p>
                  <span
                    className={`mt-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 t-chip font-medium ${
                      isSpeaker
                        ? 'bg-ink text-paper'
                        : isInspected
                          ? 'bg-scale-soft text-scale-ink'
                          : 'bg-deep text-slate'
                    }`}
                  >
                    {isSpeaker && <span className="live-dot h-1.5 w-1.5 rounded-full bg-profit" aria-hidden="true" />}
                    {isSpeaker ? 'Speaking' : isInspected ? 'Inspecting' : meta.label}
                  </span>
                </div>
              </button>
            </div>
          );
        })}
      </div>

      {/* Tabletop Focal Dialogue Surface (centered cleanly inside trapezoid on lg+, full width on mobile) */}
      <div className="tabletop-dialogue flex flex-col items-center gap-3 text-center">
        {(priorEcho || activeSpeakerName || cutInBadge || goalBadge) && (
          <div className="flex flex-wrap items-center justify-center gap-2">
            {priorEcho && (
              <span className="max-w-nav truncate t-chip text-slate">
                You: “{priorEcho}”
              </span>
            )}
            {priorEcho && activeSpeakerName && (
              <span className="t-chip text-slate" aria-hidden="true">·</span>
            )}
            {activeSpeakerName && (
              <span className="t-label text-ink">{activeSpeakerName}</span>
            )}
            {cutInBadge}
            {goalBadge}
          </div>
        )}

        {/* Active StageLine / ReactionCard focal content */}
        <div className="w-full">{children}</div>

        {/* Customer Perspective Strip resting on the tabletop */}
        {perspectiveNote && (
          <div className="inline-flex max-w-column items-center gap-2 rounded-panel border border-hairline bg-paper/90 px-4 py-2 text-left shadow-sm">
            <span
              className={`h-2 w-2 shrink-0 rounded-full ${
                perspectiveTone === 'leak'
                  ? 'bg-leak'
                  : perspectiveTone === 'profit'
                    ? 'bg-profit'
                    : 'bg-scale-ink'
              }`}
              aria-hidden="true"
            />
            <p className="t-chip leading-snug text-charcoal">{perspectiveNote}</p>
          </div>
        )}
      </div>

      {/* AE Foreground Seat Anchor (centered bottom edge of wide table on lg+) */}
      <div className="pointer-events-none mt-4 hidden justify-center lg:absolute lg:bottom-2 lg:left-1/2 lg:mt-0 lg:flex lg:-translate-x-1/2">
        <span className="inline-flex items-center gap-2 rounded-full bg-ink px-3 py-1 t-chip font-medium text-paper shadow-sm">
          <span className="live-dot h-2 w-2 rounded-full bg-profit" aria-hidden="true" />
          You · Account Executive
          {focusedSeat && inspectedKey && (
            <span className="text-paper/70">· Viewing {focusedSeat.name.split(' ')[0]}</span>
          )}
        </span>
      </div>

      {/* Bottom-Right Diegetic Team Aside Overlay (State A Ping / State B Pill) */}
      {asideOverlay && (
        <div className="mt-4 lg:absolute lg:bottom-3 lg:right-4 lg:z-30 lg:mt-0">
          {asideOverlay}
        </div>
      )}
    </section>
  );
}
