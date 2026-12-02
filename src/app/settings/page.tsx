'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Check, Plus } from 'lucide-react';
import { AppShell } from '@/components/app-shell';
import { CompanyLogo } from '@/components/company-logo';
import { PageHeader, WorkspacePage } from '@/components/layout/workspace-page';
import { Loading } from '@/components/ui';
import { loadCurriculum } from '@/lib/curriculum/load';
import { forecastFor } from '@/lib/forecast';
import { emptyAppState, resetTrajectory, setActiveTrajectory } from '@/lib/store';
import { useAppState } from '@/lib/use-app-state';
import { trajectoryLabel } from '@/lib/views';

export default function SettingsPage() {
  const { state, update } = useAppState();
  const [confirmAction, setConfirmAction] = useState<'reset' | 'clear' | null>(null);
  const curriculum = loadCurriculum();
  if (!state) return <Loading />;

  const active = state.trajectories.find((trajectory) => trajectory.id === state.activeTrajectoryId);
  const soundOn = state.sound !== false;

  return (
    <AppShell state={state} trajectory={active}>
      <WorkspacePage>
        <PageHeader
          title="Settings"
          badge={
            active && (
              <span className="rounded-full border border-hairline bg-paper px-3 py-1 t-chip font-semibold text-slate">
                {trajectoryLabel(active)}
              </span>
            )
          }
          right={
            <Link
              href="/start"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-hairline bg-paper px-4 py-2 t-small font-semibold text-charcoal transition hover:border-rule-strong hover:bg-deep"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add path
            </Link>
          }
        />

        <div className="flex flex-col divide-y divide-hairline">
          {/* Section 1: Deal Paths */}
          <section
            aria-label="Deal paths"
            className="grid grid-cols-1 gap-6 pb-6 lg:grid-cols-3 lg:gap-8"
          >
            <div className="lg:col-span-1">
              <h2 className="t-small font-semibold text-ink">Deal paths</h2>
              <p className="mt-1 t-small leading-relaxed text-slate">
                Switch active accounts or add a new vertical to practice.
              </p>
            </div>
            <div className="overflow-hidden rounded-card border border-hairline bg-paper divide-y divide-hairline shadow-sm lg:col-span-2">
              {state.trajectories.map((trajectory) => {
                const isActive = trajectory.id === state.activeTrajectoryId;
                const forecast = forecastFor(curriculum, trajectory);
                const label = trajectoryLabel(trajectory);
                return (
                  <button
                    key={trajectory.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => !isActive && update((current) => setActiveTrajectory(current, trajectory.id))}
                    className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left transition hover:bg-deep/60"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      {trajectory.seatId && (
                        <CompanyLogo id={trajectory.seatId} name={label} />
                      )}
                      <div className="min-w-0">
                        <p className="truncate t-small font-semibold text-ink" data-allow-truncate>
                          {label}
                        </p>
                        <p className="t-chip tabular-nums text-slate">
                          {forecast.verified}/{forecast.slots} signals verified
                        </p>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-3">
                      <span
                        className={`rounded-full px-3 py-0.5 t-chip font-semibold ${
                          forecast.stage >= 2
                            ? 'bg-profit-soft text-profit-ink'
                            : 'bg-deep text-slate'
                        }`}
                      >
                        {forecast.label}
                      </span>
                      <span
                        className={`grid h-5 w-5 place-items-center rounded-full border ${
                          isActive ? 'border-ink bg-ink text-white' : 'border-rule-strong bg-paper'
                        }`}
                        aria-hidden="true"
                      >
                        {isActive && <Check className="h-3 w-3" strokeWidth={3} />}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Section 2: Deal Room Preferences */}
          <section
            aria-label="Deal room preferences"
            className="grid grid-cols-1 gap-6 py-6 lg:grid-cols-3 lg:gap-8"
          >
            <div className="lg:col-span-1">
              <h2 className="t-small font-semibold text-ink">Deal room</h2>
              <p className="mt-1 t-small leading-relaxed text-slate">
                Audio feedback and keyboard controls during live drills.
              </p>
            </div>
            <div className="overflow-hidden rounded-card border border-hairline bg-paper divide-y divide-hairline shadow-sm lg:col-span-2">
              <div className="flex items-center justify-between gap-4 px-6 py-4">
                <div>
                  <p className="t-small font-semibold text-ink">Sound effects</p>
                  <p className="mt-0.5 t-chip text-slate">
                    Subtle audio cues for turns, signal wins, and drill completion.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={soundOn}
                  aria-label="Sound effects"
                  onClick={() => update((current) => ({ ...current, sound: current.sound === false }))}
                  className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                    soundOn ? 'bg-ink' : 'bg-muted'
                  }`}
                >
                  <span
                    className={`inline-block h-5 w-5 transform rounded-full bg-paper shadow-sm transition-transform ${
                      soundOn ? 'translate-x-5' : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between gap-4 px-6 py-4">
                <div>
                  <p className="t-small font-semibold text-ink">Keyboard shortcuts</p>
                  <p className="mt-0.5 t-chip text-slate">
                    Use 1–3 to choose moves and Enter to advance.
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5" aria-hidden="true">
                  {['1', '2', '3', 'Enter'].map((key) => (
                    <kbd
                      key={key}
                      className="rounded-sm border border-hairline bg-deep px-2 py-0.5 t-chip font-semibold text-charcoal"
                    >
                      {key}
                    </kbd>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Section 3: Data & Reset */}
          <section
            aria-label="Data and reset"
            className="grid grid-cols-1 gap-6 pt-6 lg:grid-cols-3 lg:gap-8"
          >
            <div className="lg:col-span-1">
              <h2 className="t-small font-semibold text-ink">Data &amp; reset</h2>
              <p className="mt-1 t-small leading-relaxed text-slate">
                Manage local browser progress. Reset actions cannot be undone.
              </p>
            </div>
            <div className="overflow-hidden rounded-card border border-leak/25 bg-paper divide-y divide-leak/15 shadow-sm lg:col-span-2">
              {active && (
                <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-4">
                  <div>
                    <p className="t-small font-semibold text-ink">Reset current path</p>
                    <p className="mt-0.5 t-chip text-slate">
                      Clears drills and signals for {trajectoryLabel(active)} only.
                    </p>
                  </div>
                  {confirmAction === 'reset' ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setConfirmAction(null)}
                        className="rounded-full border border-hairline bg-paper px-3 py-1.5 t-chip font-semibold text-charcoal hover:bg-deep"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          update((current) => resetTrajectory(current, active.id));
                          setConfirmAction(null);
                        }}
                        className="rounded-full bg-leak px-4 py-1.5 t-chip font-semibold text-white hover:opacity-90"
                      >
                        Confirm reset
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmAction('reset')}
                      className="rounded-full border border-hairline bg-paper px-4 py-1.5 t-chip font-semibold text-leak-ink transition hover:border-leak/30 hover:bg-leak-soft"
                    >
                      Reset path
                    </button>
                  )}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-4">
                <div>
                  <p className="t-small font-semibold text-ink">Clear all local data</p>
                  <p className="mt-0.5 t-chip text-slate">
                    Permanently removes all paths, streaks, and saved progress from this browser.
                  </p>
                </div>
                {confirmAction === 'clear' ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmAction(null)}
                      className="rounded-full border border-hairline bg-paper px-3 py-1.5 t-chip font-semibold text-charcoal hover:bg-deep"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        update(() => emptyAppState());
                        setConfirmAction(null);
                      }}
                      className="rounded-full bg-leak px-4 py-1.5 t-chip font-semibold text-white hover:opacity-90"
                    >
                      Confirm clear
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmAction('clear')}
                    className="rounded-full border border-leak/30 bg-leak-soft/60 px-4 py-1.5 t-chip font-semibold text-leak-ink transition hover:bg-leak-soft"
                  >
                    Clear all data
                  </button>
                )}
              </div>
            </div>
          </section>
        </div>
      </WorkspacePage>
    </AppShell>
  );
}
