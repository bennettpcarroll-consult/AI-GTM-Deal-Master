'use client';

import { useState, type ReactNode } from 'react';
import { assignRoomArchetypes, assignmentForRole, castLookup, seatMatchesSpeaker, type CastSeat } from '@/lib/role-archetypes';
import { seatPostureFor, type Posture, type RoomState } from '@/lib/deal-room';
import { MOTION } from '@/lib/tokens';
import { loadCurriculum } from '@/lib/curriculum/load';
import type { ListenerCue } from '@/lib/listeners';
import { StakeholderBadge } from '@/components/ui';
import { SeatTag, type SeatTagInfo } from './seat-tag';
import { RolePortrait } from './role-portrait';
import { BoardroomStage } from './boardroom-stage';
import type { RoomStageManifest, StageSeatSlot } from '@/lib/room-stages';
import { figureFits, figurePose, tableOfFigures, type FigureSeat } from '@/lib/figures';
import { SeatFigure } from './seat-figure';

type SeatSlot = 'left-flank' | 'far-left' | 'far-center' | 'far-right' | 'right-flank';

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
 * - Strict speaker-seat binding: an off-table speaker is named as dialled in, above their line; no seated person lights up.
 * - The room, the tabletop and the seats' anchors are painted art (BoardroomStage).
 */
export function WideTableStage({
  seats,
  activeSpeaker,
  state,
  accountSeed,
  activeSpeakerEyebrow,
  cutInBadge,
  listening = [],
  thinkingSpeaker = null,
  silenceCue = null,
  carriedIn,
  carriedCold = [],
  ended = false,
  youLit = false,
  tags = {},
  absentNames = [],
  targetedSeatKeys = [],
  children,
  asideOverlay,
  sceneAttn,
  speakerAttn,
  onTableTap,
  candid = false,
  art
}: {
  /** The deal's painted room (src/lib/room-stages.ts) and the prop the huddle carried in. */
  art: { stage: RoomStageManifest; prop?: string | null };
  /** You have left: whoever talks, talks freely, whatever they thought of you. */
  candid?: boolean;
  /** Attention levels for this beat (tokens.ts BEAT_ATTENTION): the table and silent seats, the speaker. */
  sceneAttn?: number;
  speakerAttn?: number;
  /** Optional click-to-skip handler when a reveal beat is playing (Wave 2, P1-1). */
  onTableTap?: () => void;
  seats: CastSeat[];
  activeSpeaker?: string;
  state: RoomState;
  accountSeed: string;
  activeSpeakerEyebrow?: string | null;
  cutInBadge?: ReactNode;
  /** Silent seats that react to the move, once it settles (R2, T9): a quiet line on the seat, no badge. */
  listening?: ListenerCue[];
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
  /** Carried seat tags by seat key (2026-12-15): Veto and New follow a person from the huddle to the table. */
  tags?: Record<string, SeatTagInfo>;
  /** First names of additional account stakeholders not seated at this meeting's 5-seat table. */
  absentNames?: string[];
  /** Seat keys targeted by the currently hovered/focused move option (Wave 2 spatial focus). */
  targetedSeatKeys?: string[];
  children: ReactNode;
  asideOverlay?: ReactNode;
}) {
  const [inspectedKey, setInspectedKey] = useState<string | null>(null);
  const newLabel = loadCurriculum().room.huddle.seat_new;

  const visibleSeats = seats.slice(0, 5);
  const isFiveSeatArc = visibleSeats.length === 5;
  const archetypes = assignRoomArchetypes(visibleSeats, accountSeed);

  // Strict speaker-seat binding assertion: never fall back to seats[0] when activeSpeaker is off-table.
  const activeSeatIdx = activeSpeaker
    ? visibleSeats.findIndex((seat) => seatMatchesSpeaker(seat, activeSpeaker))
    : -1;
  const isSeatedSpeaker = activeSeatIdx >= 0;
  const isUnseatedGuest = Boolean(activeSpeaker && !isSeatedSpeaker);

  const guest = isUnseatedGuest ? castLookup(seats, accountSeed)(activeSpeaker) : undefined;
  const guestName = activeSpeaker?.includes(', ') ? activeSpeaker : guest ? `${guest.firstName}, ${activeSpeaker}` : activeSpeaker;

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
  const activeSpeakerId = isSeatedSpeaker ? visibleSeats[activeSeatIdx]!.key : (activeSpeaker ?? '');

  const isTopSpeakerActive =
    activeSlot === 'far-left' || activeSlot === 'far-center' || activeSlot === 'far-right';

  const stageSlot = (idx: number): StageSeatSlot =>
    (({ 'left-flank': 'left', 'far-left': 'topLeft', 'far-center': 'topCenter', 'far-right': 'topRight', 'right-flank': 'right' }) as const)[slotForIndex(idx)];
  // The speaker first, so if two people would make the same gesture it is a listener who holds still.
  const order = visibleSeats.map((_, idx) => idx).sort((a, b) => Number(b === activeSeatIdx) - Number(a === activeSeatIdx));
  const figureTable = tableOfFigures(
    order.flatMap((idx): FigureSeat[] => {
      const seat = visibleSeats[idx]!;
      const person = archetypes[seat.key]?.avatarIndex;
      const slot = stageSlot(idx);
      if (person === undefined || !figureFits(person, slot)) return [];
      const speaking = idx === activeSeatIdx && !thinkingSpeaker;
      return [{ person, slot, pose: candid && speaking ? 'speaking' : figurePose(seatPostureFor(state, seat.key), speaking) }];
    })
  );
  const figureFor = (idx: number) => {
    const turn = figureTable.findIndex((item) => item.slot === stageSlot(idx));
    return turn < 0 ? null : <SeatFigure {...figureTable[turn]!} delay={turn * 2 * MOTION.beat.stagger} />;
  };
  // On a phone the last person who spoke stays in view while you answer them; a new speaker fades in over them.
  const [phoneSeat, setPhoneSeat] = useState(Math.max(activeSeatIdx, 0));
  if (isSeatedSpeaker && phoneSeat !== activeSeatIdx) setPhoneSeat(activeSeatIdx);

  const renderSeat = (seat: CastSeat, idx: number) => {
    const slot = slotForIndex(idx);
    const assignment = archetypes[seat.key];
    if (!assignment) return null;

    const isSpeaker = isSeatedSpeaker && idx === activeSeatIdx;
    const isInspected = inspectedKey === seat.key;
    const posture = seatPostureFor(state, seat.key);
    const meta = postureMeta(posture);
    const displayName = assignment.firstName;
    const displayRole = seat.role || seat.name;
    // First name only, so a seat never clips; always matches the canonical portrait assigned across Huddle, Room, and Debrief.
    const seatName = displayName.split(' ')[0];
    const carried = carriedIn && seatMatchesSpeaker(seat, carriedIn.speakerRole) ? carriedIn : null;
    // The real role stays on the seat (Round 7, B-002); the carried quote shows beneath it.
    const seatRole = shortRole(displayRole);
    const stillCold = posture === 'guarded' && carriedCold.some((role) => seatMatchesSpeaker(seat, role));
    const postureLabel = stillCold ? loadCurriculum().room.memory.seat : meta.label;
    const cue = listening.find((item) => item.key === seat.key) ?? null;
    const thinking = Boolean(thinkingSpeaker && seatMatchesSpeaker(seat, thinkingSpeaker));

    const bubbleAlignClass =
      slot === 'left-flank'
        ? 'table-thought-bubble-left'
        : slot === 'right-flank'
          ? 'table-thought-bubble-right'
          : 'table-thought-bubble-center';

    const isTargeted = targetedSeatKeys.includes(seat.key);
    const seated = figureFor(idx) !== null;

    return (
      <div
        key={seat.key}
        className={`${isSpeaker ? 'table-seat-active' : 'table-seat-receded group'}${isTargeted ? ' table-seat-targeted' : ''}`}
        data-attn={isSpeaker ? speakerAttn : sceneAttn}
        data-seat=""
        data-table-seat={seat.key}
        data-speaker-id={seat.key}
        data-speaking={isSpeaker ? 'true' : 'false'}
        data-seat-focused={isSpeaker ? 'true' : undefined}
        data-targeted={isTargeted ? 'true' : undefined}
      >
        {/* No stock thought bubble: three posture strings read as fake hidden information (UX teardown R1, T1).
            The seat's posture word carries what the buyer made of the move (Round 8: no paraphrase card). */}

        {/* Hover/focus reveal tooltip on contracted non-speaking seats (zero geometry shift) */}
        {!isSpeaker && (
          <div
            role="tooltip"
            className={`seat-hover-tooltip ${bubbleAlignClass} ${
              isInspected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 group-focus-within:opacity-100'
            }`}
          >
            <p className="text-small font-medium text-ink">{displayName}</p>
            <p className="mt-0.5 text-small font-medium text-slate">{displayRole}</p>
            {carried && <p className="mt-1 text-small font-medium italic text-charcoal">Last meeting: “{carried.content}”</p>}
            <p className="mt-1 inline-flex items-center gap-1.5 text-small font-medium text-charcoal">
              <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} aria-hidden="true" />
              {postureLabel}
            </p>
          </div>
        )}

        {isSpeaker ? (
          <button
            type="button"
            onClick={() => setInspectedKey((prev) => (prev === seat.key ? null : seat.key))}
            aria-pressed={isInspected}
            aria-label={`${displayName}, ${displayRole}, ${postureLabel}${carried ? ', carried in from last meeting' : ''}, speaking`}
            className="seat-card-active flex w-full items-center gap-3 rounded-panel px-3 py-2 text-left"
          >
            {!seated && (
              <div className="shrink-0">
                <RolePortrait assignment={assignment} size="xl" posture={meta.portrait} />
              </div>
            )}
            <div className="min-w-0 flex-1">
              <div className="flex items-start gap-2">
                <StakeholderBadge variant="seat-active" name={seatName} role={carried ? `${displayRole} · carried in` : displayRole} />
                <SeatTag tag={tags[seat.key]} newLabel={newLabel} />
              </div>
              {thinking ? (
                <ThinkingDots />
              ) : silenceCue ? (
                <span data-silence-tell="" role="status" className="mt-1 inline-flex animate-rise text-small font-medium italic text-charcoal">
                  {silenceCue}
                </span>
              ) : (
                <span className="mt-1 inline-flex items-center gap-1 text-small font-medium text-charcoal">
                  <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} aria-hidden="true" />
                  {postureLabel}
                </span>
              )}
            </div>
          </button>
        ) : (
          <div className="relative w-full">
            {cue && (
              <div
                key={cue.cue}
                data-listener-cue={cue.tone}
                data-micro-thought=""
                aria-hidden="true"
                className={`pointer-events-none absolute bottom-full z-30 mb-2 w-max max-w-popover animate-rise whitespace-normal rounded-panel border border-tableHairline bg-paper px-3 py-1.5 text-center text-small font-medium leading-snug text-charcoal shadow-sm ${bubbleAlignClass}`}
              >
                {cue.cue}
              </div>
            )}
            <button
              type="button"
              onClick={() => setInspectedKey((prev) => (prev === seat.key ? null : seat.key))}
              aria-pressed={isInspected}
              aria-label={`${displayName}, ${displayRole}, ${postureLabel}${carried ? ', carried in from last meeting' : ''}`}
              className="seat-card-compact flex w-full items-center gap-2 rounded-panel border border-tableHairline bg-paper/80 px-2 py-1.5 text-left transition-colors duration-rise hover:border-rule-strong hover:bg-paper"
            >
              {!seated && (
                <div className="shrink-0">
                  <RolePortrait assignment={assignment} size="md" posture={meta.portrait} />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                  <StakeholderBadge variant="seat-compact" name={seatName} />
                  <span
                    className={`h-2 w-2 shrink-0 rounded-full ${meta.dotClass}`}
                    title={postureLabel}
                    aria-hidden="true"
                  />
                  <SeatTag tag={tags[seat.key]} newLabel={newLabel} />
                </div>
                {thinking ? (
                  <ThinkingDots />
                ) : (
                  <p className="mt-0.5 break-words text-small font-normal leading-snug text-slate">{seatRole}</p>
                )}
              </div>
            </button>
          </div>
        )}
      </div>
    );
  };

  // The line on the table: the speaker label over the serif quote card.
  const dialogue = (
    <div
      className="tabletop-dialogue flex flex-col items-center justify-center lg:grid"
      onClick={
        onTableTap
          ? (event) => {
              const target = event.target as HTMLElement | null;
              if (target?.closest('button, a, [role="button"], [role="dialog"]')) return;
              onTableTap();
            }
          : undefined
      }
    >
      <div
        data-table-header=""
        data-speaker-id={activeSpeakerId}
        className="tabletop-speaker-label flex flex-col items-center justify-center gap-1"
      >
        {cutInBadge}
        {activeSpeakerEyebrow && isUnseatedGuest ? (
          <span
            data-remote-speaker=""
            className="inline-flex items-center gap-2 rounded-full border border-tableInkBorder bg-paper py-0.5 pl-1 pr-3 t-small font-medium text-ink shadow-sm"
          >
            <RolePortrait assignment={guest ?? assignmentForRole(activeSpeaker ?? activeSpeakerEyebrow)} size="xs" />
            <span>
              {loadCurriculum().room.dialled_in} · {guestName}
            </span>
          </span>
        ) : activeSpeakerEyebrow ? (
          <span className="hidden whitespace-nowrap t-small font-medium text-slate sm:inline lg:hidden">{activeSpeakerEyebrow}</span>
        ) : null}
      </div>

      <div
        data-dialogue-card=""
        className={`tabletop-quote-wrap flex w-full items-center justify-center rounded-card border border-tableHairline bg-paper px-4 py-3 shadow-card sm:px-6 lg:py-4 ${onTableTap ? 'cursor-pointer' : ''}`}
      >
        {children}
      </div>

      {/* The slips under the table are gone (Tactical Boardroom wave 2): the proof is underlined in the buyer's line
          as it lands, and the win chip keeps their words on hover. */}
    </div>
  );

  const leftFlank = visibleSeats[0];
  const topSeats = isFiveSeatArc ? visibleSeats.slice(1, 4) : visibleSeats.slice(1, 3);
  const rightFlank = isFiveSeatArc ? visibleSeats[4] : visibleSeats[3];

  // The boardroom stage: the same seats and line, stood in the deal's room (`resolveRoomStage`).
  return (
    <BoardroomStage
      stage={art.stage}
      prop={art.prop ?? null}
      ended={ended}
      topSpeaker={isTopSpeakerActive}
      seats={{
        left: leftFlank ? renderSeat(leftFlank, 0) : null,
        topLeft: topSeats[0] ? renderSeat(topSeats[0], 1) : null,
        ...(isFiveSeatArc
          ? { topCenter: renderSeat(topSeats[1], 2), topRight: renderSeat(topSeats[2], 3) }
          : { topRight: topSeats[1] ? renderSeat(topSeats[1], 2) : null }),
        right: rightFlank ? renderSeat(rightFlank, isFiveSeatArc ? 4 : 3) : null
      }}
      figures={figureTable.length > 0 ? Object.fromEntries(visibleSeats.map((_, idx) => [stageSlot(idx), figureFor(idx)])) : undefined}
      phoneFigure={figureTable.map((item) => (
        <SeatFigure key={item.slot} {...item} delay={0} hidden={item.slot !== stageSlot(phoneSeat)} />
      ))}
      aside={asideOverlay}
      absent={absentNames.length > 0 ? `Not in this room: ${absentNames.join(', ')}` : null}
    >
      {dialogue}
    </BoardroomStage>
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
