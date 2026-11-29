'use client';

import Link from 'next/link';
import { Check, Plus } from 'lucide-react';
import { AppShell } from '@/components/app-shell';
import { LIST_ROW, ListGroup, Loading } from '@/components/ui';
import { bossesPassed, emptyAppState, resetTrajectory, setActiveTrajectory } from '@/lib/store';
import { useAppState } from '@/lib/use-app-state';
import { trajectoryLabel } from '@/lib/views';

/** Settings as grouped rows: labels and values only. Explanations live in the confirm dialogs. */
export default function SettingsPage() {
  const { state, update } = useAppState();
  if (!state) return <Loading />;
  const active = state.trajectories.find((trajectory) => trajectory.id === state.activeTrajectoryId);

  return (
    <AppShell state={state} trajectory={active}>
      <h1 className="t-title">Settings</h1>

      <ListGroup label="Paths">
        {state.trajectories.map((trajectory) => {
          const isActive = trajectory.id === state.activeTrajectoryId;
          return (
            <button
              key={trajectory.id}
              type="button"
              aria-pressed={isActive}
              className={`${LIST_ROW} hover:bg-deep`}
              onClick={() => !isActive && update((current) => setActiveTrajectory(current, trajectory.id))}
            >
              <span className="min-w-0 flex-1 truncate">{trajectoryLabel(trajectory)}</span>
              <span className="t-small tabular-nums">{bossesPassed(trajectory)}/4</span>
              <span className="grid w-5 place-items-center" aria-hidden="true">
                {isActive && <Check className="h-4 w-4 text-ink" strokeWidth={3} />}
              </span>
            </button>
          );
        })}
        <Link href="/start" className={`${LIST_ROW} text-slate hover:bg-deep`}>
          <Plus className="h-4 w-4" aria-hidden="true" /> Add a path
        </Link>
      </ListGroup>

      <ListGroup label="Score">
        <div className={LIST_ROW}>
          <span className="flex-1">MEDDPICC</span>
          <span className="font-bold tabular-nums">{state.globalCompetencies.meddpicc}%</span>
        </div>
      </ListGroup>

      <ListGroup label="Data">
        {active && (
          <button
            type="button"
            className={`${LIST_ROW} text-leak-ink hover:bg-deep`}
            onClick={() => {
              if (window.confirm(`Reset progress for ${trajectoryLabel(active)}? Other paths are not affected.`)) {
                update((current) => resetTrajectory(current, active.id));
              }
            }}
          >
            Reset this path
          </button>
        )}
        <button
          type="button"
          className={`${LIST_ROW} text-leak-ink hover:bg-deep`}
          onClick={() => {
            if (window.confirm('Delete all progress on this device, including your streak? This cannot be undone.')) update(() => emptyAppState());
          }}
        >
          Clear all data
        </button>
      </ListGroup>
    </AppShell>
  );
}
