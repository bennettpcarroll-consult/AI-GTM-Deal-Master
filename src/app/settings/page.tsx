'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Check } from 'lucide-react';
import { AppShell } from '@/components/app-shell';
import { PageShellHeader, WorkspacePage } from '@/components/layout/workspace-page';
import { Loading, StatusPill, VendorBadge } from '@/components/ui';
import { loadCurriculum } from '@/lib/curriculum/load';
import { forecastFor } from '@/lib/forecast';
import { clearAllData } from '@/lib/persistence';
import { resetTrajectory, setActiveTrajectory } from '@/lib/store';
import { loadSellerProfile, saveSellerProfile } from '@/lib/trophy';
import { useAppState } from '@/lib/use-app-state';
import { trajectoryLabel } from '@/lib/views';

export default function SettingsPage() {
  const router = useRouter();
  const { state, update } = useAppState();
  const [confirmAction, setConfirmAction] = useState<'reset' | 'clear' | null>(null);
  const [seller, setSeller] = useState(() => loadSellerProfile());
  const curriculum = loadCurriculum();
  if (!state) return <Loading />;

  const active = state.trajectories.find((trajectory) => trajectory.id === state.activeTrajectoryId);
  const soundOn = state.sound !== false;
  const coachOn = state.coach !== false;

  return (
    <AppShell state={state} trajectory={active}>
      <WorkspacePage>
        <PageShellHeader
          title="Settings"
        />

        {/* Full-Width Deal Paths Grid */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2" role="group" aria-label="Deal paths">
          {state.trajectories.map((trajectory) => {
            const isActive = trajectory.id === state.activeTrajectoryId;
            const forecast = forecastFor(curriculum, trajectory);
            const label = trajectoryLabel(trajectory);
            const pct = forecast.slots > 0 ? Math.round((forecast.verified / forecast.slots) * 100) : 0;

            return (
              <button
                key={trajectory.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => !isActive && update((current) => setActiveTrajectory(current, trajectory.id))}
                className={`flex flex-col justify-between gap-4 rounded-card border p-5 text-left transition ${
                  isActive
                    ? 'border-ink bg-paper shadow-sm'
                    : 'border-hairline bg-paper/70 hover:border-rule-strong hover:bg-paper'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <VendorBadge id={trajectory.seatId} alt={label} />
                    <div className="min-w-0">
                      <p className="truncate t-body font-medium text-ink" data-allow-truncate>
                        {label}
                      </p>
                      <div className="mt-1">
                        <StatusPill variant={forecast.stage >= 2 ? 'won' : 'neutral'}>
                          {forecast.label}
                        </StatusPill>
                      </div>
                    </div>
                  </div>
                  <span
                    className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border ${
                      isActive ? 'border-ink bg-ink text-white' : 'border-rule-strong bg-paper'
                    }`}
                    aria-hidden="true"
                  >
                    {isActive && <Check className="h-3 w-3" strokeWidth={2.5} />}
                  </span>
                </div>

                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between t-chip tabular-nums text-slate">
                    <span>{forecast.verified}/{forecast.slots} signals verified</span>
                    <span>{pct}%</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-deep">
                    <div
                      className="h-full rounded-full bg-scale-ink transition-all duration-rise"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
          {/* The one way to add a path on this screen (a second, black header button said it twice). */}
          <Link
            href="/start"
            className="flex min-h-24 flex-col items-center justify-center gap-2 rounded-card border border-dashed border-rule-strong bg-paper/50 p-5 text-center transition hover:border-ink hover:bg-paper"
          >
            <span className="t-body font-medium text-ink">+ Add path</span>
            <span className="t-small text-slate">Start a new AI stack or vertical</span>
          </Link>
        </div>

        {/* Seller Identity (Trophy Engraving) */}
        <section aria-label="Seller identity" className="mb-6 rounded-card border border-hairline bg-paper p-5 shadow-sm">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <p className="t-label text-slate">Seller Identity (Trophy Engraving)</p>
            <span className="t-chip text-slate">
              Engraved as: <strong className="text-ink">{seller.displayName}</strong> · {seller.roleTitle}
            </span>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1">
              <span className="t-chip font-medium text-slate">Display Name</span>
              <input
                type="text"
                value={seller.displayName}
                onChange={(e) => {
                  const next = { ...seller, displayName: e.target.value };
                  setSeller(next);
                  saveSellerProfile(next);
                }}
                className="min-h-10 rounded-field border border-hairline bg-paper px-3 py-2 t-small text-ink focus:border-ink focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="t-chip font-medium text-slate">Role / Title</span>
              <input
                type="text"
                value={seller.roleTitle}
                onChange={(e) => {
                  const next = { ...seller, roleTitle: e.target.value };
                  setSeller(next);
                  saveSellerProfile(next);
                }}
                className="min-h-10 rounded-field border border-hairline bg-paper px-3 py-2 t-small text-ink focus:border-ink focus:outline-none"
              />
            </label>
          </div>
        </section>

        {/* Single Unified Control & Reset Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-card border border-hairline bg-paper px-6 py-4 shadow-sm">
          <div className="flex flex-wrap items-center gap-6">
            <div className="flex items-center gap-3">
              <span className="t-small font-medium text-ink">Sound effects</span>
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

            <div className="flex items-center gap-3">
              <span className="t-small font-medium text-ink">Coach hints</span>
              <button
                type="button"
                role="switch"
                aria-checked={coachOn}
                aria-label="Coach hints"
                onClick={() => update((current) => ({ ...current, coach: current.coach === false }))}
                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                  coachOn ? 'bg-ink' : 'bg-muted'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-paper shadow-sm transition-transform ${
                    coachOn ? 'translate-x-5' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>

          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `dealmaster-backup-${new Date().toISOString().slice(0, 10)}.json`;
                a.click();
                URL.revokeObjectURL(url);
              }}
              className="rounded-full border border-hairline bg-paper px-3 py-1.5 t-chip font-medium text-ink transition hover:bg-deep"
            >
              Export JSON
            </button>
            {active && (
              confirmAction === 'reset' ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmAction(null)}
                    className="rounded-full border border-hairline bg-paper px-3 py-1.5 t-chip font-medium text-charcoal hover:bg-deep"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      update((current) => resetTrajectory(current, active.id));
                      setConfirmAction(null);
                    }}
                    className="rounded-full bg-leak px-4 py-1.5 t-chip font-medium text-white hover:opacity-90"
                  >
                    Confirm reset
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmAction('reset')}
                  className="rounded-full border border-hairline bg-paper px-4 py-1.5 t-chip font-medium text-leak-ink transition hover:border-leak/30 hover:bg-leak-soft"
                >
                  Reset current path
                </button>
              )
            )}

            {confirmAction === 'clear' ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmAction(null)}
                  className="rounded-full border border-hairline bg-paper px-3 py-1.5 t-chip font-medium text-charcoal hover:bg-deep"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    // A clean slate: wipe every key, then go home so the next tap starts setup.
                    clearAllData();
                    setConfirmAction(null);
                    router.replace('/');
                  }}
                  className="rounded-full bg-leak px-4 py-1.5 t-chip font-medium text-white hover:opacity-90"
                >
                  Confirm clear
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmAction('clear')}
                className="rounded-full border border-leak/30 bg-leak-soft/60 px-4 py-1.5 t-chip font-medium text-leak-ink transition hover:bg-leak-soft"
              >
                Clear all data
              </button>
            )}
          </div>
        </div>
      </WorkspacePage>
    </AppShell>
  );
}
