'use client';

import Link from 'next/link';
import { Check, Plus } from 'lucide-react';
import { AppShell } from '@/components/app-shell';
import { LIST_ROW, ListGroup, Loading } from '@/components/ui';
import { loadCurriculum } from '@/lib/curriculum/load';
import { forecastFor } from '@/lib/forecast';
import { emptyAppState, resetTrajectory, setActiveTrajectory } from '@/lib/store';
import { useAppState } from '@/lib/use-app-state';
import { trajectoryLabel } from '@/lib/views';

/** Settings as grouped rows: labels and values only. Explanations live in the confirm dialogs. */
export default function SettingsPage() {
  const { state, update } = useAppState();
  const curriculum = loadCurriculum();
  if (!state) return <Loading />;
  const active = state.trajectories.find((trajectory) => trajectory.id === state.activeTrajectoryId);

  return (
    <AppShell state={state} trajectory={active}>
      <div className="flex flex-col gap-6">
        <h1 className="t-title">Settings</h1>

        <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-2">
          <div className="flex flex-col gap-6">
            <ListGroup label="Paths" className="mt-0">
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
                    <span data-allow-truncate="" className="min-w-0 flex-1 truncate">{trajectoryLabel(trajectory)}</span>
                    {/* Each path is a deal in your book: its forecast category, closed won once the final review is passed. */}
                    <span className={`t-small font-semibold ${forecastFor(curriculum, trajectory).stage === 3 ? 'text-profit-ink' : ''}`}>{forecastFor(curriculum, trajectory).label}</span>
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

            <ListGroup label="Score" className="mt-0">
              <div className={LIST_ROW}>
                <span className="flex-1">MEDDPICC</span>
                <span className="font-bold tabular-nums">{state.globalCompetencies.meddpicc}%</span>
              </div>
            </ListGroup>
          </div>

          <div className="flex flex-col gap-6">
            <ListGroup label="Deal room" className="mt-0">
              <button
                type="button"
                role="switch"
                aria-checked={state.sound !== false}
                className={`${LIST_ROW} hover:bg-deep`}
                onClick={() => update((current) => ({ ...current, sound: current.sound === false }))}
              >
                <span className="flex-1 text-left">Sound</span>
                <span className="t-small font-semibold">{state.sound !== false ? 'On' : 'Off'}</span>
              </button>
            </ListGroup>

            <ListGroup label="Data" className="mt-0">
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
          </div>
        </div>
      </div>
    </AppShell>
  );
}
