'use client';

import { useMemo, useState, useSyncExternalStore, type ComponentProps, type ReactNode, type RefObject } from 'react';
import { WideTableStage } from '@/components/reveal/wide-table-stage';
import { type Beat } from '@/lib/deal-room';
import { MOTION } from '@/lib/tokens';
import { targetStakeholdersForMove } from '@/lib/option-metadata';
import { assignRoomArchetypes, type CastSeat } from '@/lib/role-archetypes';
import { TrayLabel } from './dock';

/**
 * What you do on your turn: catch the risky sentence, or pick a move. The room session owns the meeting and hears one
 * index back.
 */

/**
 * Which move the pointer or the keyboard rests on. Kept beside React, not in the room session's state: only the table
 * listens, and only when the people it lights change, so pointing at a move never redraws the room (audit 2026-12-25).
 */
export interface MoveHover {
  index: number | null;
  set: (index: number | null) => void;
  /** Leaves a move, unless another has already taken its place. */
  leave: (index: number) => void;
  listen: (heard: () => void) => () => void;
}

export function createMoveHover(): MoveHover {
  const listeners = new Set<() => void>();
  const hover: MoveHover = {
    index: null,
    set: (index) => {
      if (hover.index === index) return;
      hover.index = index;
      listeners.forEach((heard) => heard());
    },
    leave: (index) => {
      if (hover.index === index) hover.set(null);
    },
    listen: (heard) => {
      listeners.add(heard);
      return () => void listeners.delete(heard);
    }
  };
  return hover;
}

/** The table, lighting the people the move under the pointer is for. `beat` is null when it is not your move. */
export function TargetedTable({ hover, beat, ...table }: { hover: MoveHover; beat: Beat | null } & Omit<ComponentProps<typeof WideTableStage>, 'targetedSeatKeys'>) {
  const atTable = table.seats.filter((seat) => !seat.away);
  const lit = useSyncExternalStore(
    hover.listen,
    () => {
      const move = hover.index === null ? undefined : beat?.moves[hover.index];
      return move ? targetStakeholdersForMove(move, atTable).join('|') : '';
    },
    () => ''
  );
  return <WideTableStage {...table} targetedSeatKeys={lit ? lit.split('|') : []} />;
}

/** Catch the line: the sentences are tapped in the buyer's own line on the table; the dock only says so. */
export function CatchTheLine({ count, reduced }: { count: number; reduced: boolean }) {
  return (
    <div data-moves="" tabIndex={-1} className={`flex min-h-tap flex-col justify-center outline-none ${reduced ? '' : 'animate-rise'}`} role="group" aria-label="Catch the line">
      <TrayLabel label="Catch the line" detail="Tap the risky sentence above" count={count} catching />
    </div>
  );
}

export function YourMoves({
  beat,
  table,
  accountSeed,
  hints,
  reduced,
  live,
  hover,
  parkedPointer,
  aside,
  onCommit,
  children
}: {
  beat: Beat;
  table: CastSeat[];
  accountSeed: string;
  /** The intent and target chips on each card. */
  hints: boolean;
  reduced: boolean;
  live: boolean;
  hover: MoveHover;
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
  const targets = useMemo(() => {
    const cast = assignRoomArchetypes(table, accountSeed);
    const atTable = table.filter((seat) => !seat.away);
    return beat.moves.map((move) =>
      targetStakeholdersForMove(move, atTable)
        .map((id) => cast[id]?.firstName ?? table.find((seat) => seat.key === id)?.name.split(' ')[0])
        .filter((name): name is string => Boolean(name))
    );
  }, [beat, table, accountSeed]);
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
        {beat.moves.map((move, index) => {
          const targetNames = targets[index]!;
          return (
            <button
              key={move.text}
              type="button"
              data-choice-card=""
              className="group choice room-choice-card flex-col items-stretch justify-between gap-2 text-left transition-transform duration-quick hover:-translate-y-0.5 focus-visible:-translate-y-0.5"
              style={reduced ? undefined : { animationDelay: `${index * MOTION.beat.stagger}ms` }}
              onMouseEnter={() => {
                if (movesArmed) hover.set(index);
              }}
              onMouseMove={() => {
                if (movesArmed) hover.set(index);
              }}
              onMouseLeave={() => hover.leave(index)}
              onFocus={() => hover.set(index)}
              onBlur={() => hover.leave(index)}
              onClick={(event) => {
                hover.set(null);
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
              {hints && targetNames.length > 0 && (
                <span data-hint-chips="" className="flex flex-wrap items-center gap-1.5 pl-8">
                  <span className="rounded-sm bg-deep px-2 py-0.5 text-small font-medium text-slate">
                    Target: {targetNames.join(' & ')}
                  </span>
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
