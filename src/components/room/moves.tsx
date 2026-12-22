'use client';

import { useState, type Dispatch, type ReactNode, type RefObject, type SetStateAction } from 'react';
import { type Beat } from '@/lib/deal-room';
import { MOTION } from '@/lib/tokens';
import { intentTagForMove, targetStakeholdersForMove } from '@/lib/option-metadata';
import { assignRoomArchetypes, seatMatchesSpeaker, type CastSeat } from '@/lib/role-archetypes';
import { TrayLabel } from './dock';

/**
 * What you do on your turn: catch the risky sentence, or pick a move. Both are three or four held cards; the room session
 * owns the meeting and hears one index back.
 */
export function CatchTheLine({
  line,
  reduced,
  live,
  onCommit
}: {
  line: NonNullable<Beat['catchLine']>;
  reduced: boolean;
  live: boolean;
  onCommit: (index: number, source?: HTMLElement) => void;
}) {
  return (
    <div
        data-moves=""
      tabIndex={-1}
      className={`flex flex-col gap-2 outline-none ${reduced ? '' : 'animate-rise'} ${!live ? 'pointer-events-none' : ''}`}
      role="group"
      aria-label="Catch the line"
    >
      <TrayLabel label="Catch the line" detail="Tap the risky sentence" count={line.sentences.length} catching />
      <div className={`grid grid-cols-1 gap-2 lg:gap-3 ${line.sentences.length === 4 ? 'lg:grid-cols-2' : 'lg:grid-cols-3'}`}>
        {line.sentences.map((sentence, index) => (
          <button
            key={sentence}
            type="button"
            data-choice-card=""
            className="choice room-choice-card items-start gap-3"
            onClick={(event) => onCommit(index, event.currentTarget)}
          >
            <span className="keycap" aria-hidden="true">
              {index + 1}
            </span>
            <span className="pt-1 t-small italic leading-snug text-ink">“{sentence}”</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function YourMoves({
  beat,
  table,
  activeSpeaker,
  accountSeed,
  hints,
  reduced,
  live,
  hovered,
  onHover,
  parkedPointer,
  aside,
  onCommit,
  children
}: {
  beat: Beat;
  table: CastSeat[];
  activeSpeaker?: string;
  accountSeed: string;
  /** The intent and target chips on each card. */
  hints: boolean;
  reduced: boolean;
  live: boolean;
  hovered: number | null;
  onHover: Dispatch<SetStateAction<number | null>>;
  /** Where the pointer last clicked. It outlives this turn, so a new turn can tell a parked pointer from a moving one. */
  parkedPointer: RefObject<{ x: number; y: number } | null>;
  aside?: ReactNode;
  onCommit: (index: number, source?: HTMLElement) => void;
  /** First-run cues and proof chips, above the label. */
  children?: ReactNode;
}) {
  // A new turn never opens pre-hovered (2026-12-20, playthrough audit): the pointer parked where you clicked last turn
  // lights nothing until it moves. Mounted fresh each turn, so it starts unarmed.
  const [movesArmed, setMovesArmed] = useState(false);
  return (
    <div
      data-anchor="options"
      data-moves=""
      tabIndex={-1}
      data-unarmed={movesArmed ? undefined : ''}
      onPointerMove={(event) => {
        if (movesArmed) return;
        const parked = parkedPointer.current;
        if (!parked || Math.abs(event.clientX - parked.x) + Math.abs(event.clientY - parked.y) > 4) setMovesArmed(true);
      }}
      className={`flex w-full flex-col gap-2 outline-none ${reduced ? '' : 'animate-rise'} ${!live ? 'pointer-events-none' : ''}`}
      role="group"
      aria-label="Your move"
    >
      {children}
      <TrayLabel
        label="Your move"
        count={beat.moves.length}
        // On a phone the carried sheet sits by your moves (2026-12-21 audit): the tabletop prop is desktop art,
        // and the header has no room for it beside the meeting counter.
        aside={aside}
      />
      <div className={`grid grid-cols-1 gap-2 lg:gap-3 ${beat.moves.length === 4 ? 'lg:grid-cols-2' : 'lg:grid-cols-3'}`}>
        {(() => {
          const tableArchetypes = assignRoomArchetypes(table, accountSeed);
          const activeSeatKey = activeSpeaker
            ? table.find((s) => seatMatchesSpeaker(s, activeSpeaker))?.key
            : undefined;
          return beat.moves.map((move, index) => {
            const intentTag = intentTagForMove(move, beat);
            const targetIds = targetStakeholdersForMove(move, table, activeSeatKey);
            const targetNames = targetIds
              .map((id) => tableArchetypes[id]?.firstName ?? table.find((s) => s.key === id)?.name.split(' ')[0])
              .filter((name): name is string => Boolean(name));
            return (
              <button
                key={move.text}
                type="button"
                data-choice-card=""
                className="group choice room-choice-card flex-col items-stretch justify-between gap-2 text-left transition-transform duration-quick hover:-translate-y-0.5 focus-visible:-translate-y-0.5"
                style={reduced ? undefined : { animationDelay: `${index * MOTION.beat.stagger}ms` }}
                onMouseEnter={() => {
                  if (movesArmed) onHover(index);
                }}
                onMouseMove={() => {
                  if (movesArmed && hovered !== index) onHover(index);
                }}
                onMouseLeave={() => {
                  onHover((prev) => (prev === index ? null : prev));
                }}
                onFocus={() => onHover(index)}
                onBlur={() => {
                  onHover((prev) => (prev === index ? null : prev));
                }}
                onClick={(event) => {
                  onHover(null);
                  parkedPointer.current = event.detail > 0 ? { x: event.clientX, y: event.clientY } : null;
                  onCommit(index, event.currentTarget);
                }}
              >
                <span className="flex items-start gap-3">
                  <span className="keycap shrink-0" aria-hidden="true">
                    {index + 1}
                  </span>
                  <span className="pt-1 t-small leading-snug text-ink">{move.text}</span>
                </span>
                {hints && (
                  <span data-hint-chips="" className="flex flex-wrap items-center gap-1.5 pl-8 opacity-0 transition-opacity duration-quick group-hover:opacity-100 group-focus-visible:opacity-100">
                    <span className="rounded-sm bg-deep px-2 py-0.5 text-small font-medium text-charcoal">
                      {intentTag}
                    </span>
                    {targetNames.length > 0 && (
                      <span className="rounded-sm bg-deep px-2 py-0.5 text-small font-medium text-slate">
                        Target: {targetNames.join(' & ')}
                      </span>
                    )}
                  </span>
                )}
              </button>
            );
          });
        })()}
      </div>
    </div>
  );
}
