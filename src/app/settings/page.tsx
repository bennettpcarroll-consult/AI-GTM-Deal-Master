'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { Check, ChevronDown, Download, Upload } from 'lucide-react';
import { AppShell } from '@/components/app-shell';
import { PageShellHeader, WorkspacePage } from '@/components/layout/workspace-page';
import { play } from '@/components/sound';
import { Loading, ProgressBar, StatusPill, VendorBadge } from '@/components/ui';
import { loadCurriculum } from '@/lib/curriculum/load';
import { CLUSTER_IDS, VERTICAL_IDS, type ClusterId, type VerticalId } from '@/lib/curriculum/schema';
import type { DifficultyMode } from '@/lib/deal-debt';
import { forecastFor } from '@/lib/forecast';
import { snapshotPersonalBest } from '@/lib/forensics';
import { clearAllData, exportSaveBundle, importSaveBundle } from '@/lib/persistence';
import {
  recordPersonalBest,
  resetTrajectory,
  setActiveTrajectory,
  setDifficulty,
  setTargetFocus
} from '@/lib/store';
import { loadSellerProfile, saveSellerProfile } from '@/lib/trophy';
import { useAppState } from '@/lib/use-app-state';
import { trajectoryLabel } from '@/lib/views';

export default function SettingsPage() {
  const router = useRouter();
  const { state, update } = useAppState();
  const [confirmAction, setConfirmAction] = useState<'reset' | 'clear' | null>(null);
  const [seller, setSeller] = useState(() => loadSellerProfile());
  const [importNote, setImportNote] = useState<{ ok: boolean; text: string } | null>(null);
  const [pressureNote, setPressureNote] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const curriculum = loadCurriculum();
  if (!state) return <Loading />;

  const active = state.trajectories.find((trajectory) => trajectory.id === state.activeTrajectoryId);
  const soundOn = state.sound !== false;
  const coachOn = state.coach !== false;
  const difficulty: DifficultyMode = state.difficulty ?? 'standard';
  const focusClusters = state.targetFocus?.clusters ?? [];
  const focusVerticals = state.targetFocus?.verticals ?? [];

  const toggleCluster = (clusterId: ClusterId) => {
    const next = focusClusters.includes(clusterId)
      ? focusClusters.filter((id) => id !== clusterId)
      : [...focusClusters, clusterId];
    update((current) => setTargetFocus(current, next, focusVerticals));
  };

  const toggleVertical = (verticalId: VerticalId) => {
    const next = focusVerticals.includes(verticalId)
      ? focusVerticals.filter((id) => id !== verticalId)
      : [...focusVerticals, verticalId];
    update((current) => setTargetFocus(current, focusClusters, next));
  };

  const handleImportFile = async (file: File | undefined) => {
    if (!file) return;
    const raw = await file.text();
    const res = importSaveBundle(raw);
    if (res.ok) {
      setSeller(loadSellerProfile());
      setImportNote({ ok: true, text: 'Save restored' });
      play('bell', soundOn);
    } else {
      setImportNote({ ok: false, text: res.error });
      play('miss', soundOn);
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <AppShell state={state} trajectory={active}>
      <WorkspacePage>
        <PageShellHeader title="Settings" />

        {/* Full-Width Deal Paths Grid */}
        <section aria-label="Simulation paths" className="flex flex-col gap-3">
          <h2 className="t-heading text-ink">Simulation paths</h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2" role="group" aria-label="Deal paths">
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
                  className={`flex flex-col justify-between gap-4 rounded-card border p-5 text-left transition duration-quick ease-settle active:scale-press ${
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
                          <StatusPill variant={forecast.stage >= 3 ? 'won' : 'neutral'}>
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

                  <ProgressBar
                    value={forecast.verified}
                    max={forecast.slots}
                    label={`${label} signals verified`}
                    caption={`${forecast.verified} of ${forecast.slots} signals`}
                  />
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
        </section>

        {/* Simulation Pressure & Career Target Focus */}
        <section aria-label="Simulation calibration" className="flex flex-col gap-4 rounded-card border border-hairline bg-paper p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-col gap-0.5">
              <p className="t-small font-medium text-ink">
                Simulation pressure
                {pressureNote && <span className="ml-2 font-normal text-profit-ink" role="status">· {pressureNote}</span>}
              </p>
              <span className="text-small font-medium text-slate">
                {difficulty === 'hostile_board'
                  ? 'Hostile Board · lower opening trust and tighter concession margin'
                  : 'Standard · baseline buyer trust and concession margin'}
              </span>
            </div>
            <div className="segmented inline-flex items-center gap-1" role="group" aria-label="Simulation pressure mode">
              {(['standard', 'hostile_board'] as const).map((mode) => {
                const selected = difficulty === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    aria-pressed={selected}
                    aria-current={selected ? 'page' : undefined}
                    onClick={() => {
                      update((current) => setDifficulty(current, mode));
                      setPressureNote(mode === 'hostile_board' ? 'Hostile Board active for new meetings' : 'Standard pressure active');
                      play('tick', soundOn);
                    }}
                    className="segmented-item"
                  >
                    {mode === 'standard' ? 'Standard' : 'Hostile Board'}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-2 border-t border-hairline pt-4">
            <p className="t-small font-medium text-slate">Career target focus</p>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Target AI stack layers">
              {CLUSTER_IDS.map((clusterId) => {
                const selected = focusClusters.includes(clusterId);
                return (
                  <button
                    key={clusterId}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleCluster(clusterId)}
                    className={`rounded-full border px-3 py-1 text-small font-medium transition duration-quick ease-settle active:scale-press ${
                      selected
                        ? 'border-ink bg-paper text-ink shadow-sm'
                        : 'border-hairline bg-paper text-slate hover:border-rule-strong hover:text-ink'
                    }`}
                  >
                    {curriculum.clusters[clusterId].display_name}
                  </button>
                );
              })}
            </div>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Target verticals">
              {VERTICAL_IDS.map((verticalId) => {
                const selected = focusVerticals.includes(verticalId);
                return (
                  <button
                    key={verticalId}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleVertical(verticalId)}
                    className={`rounded-full border px-3 py-1 text-small font-medium transition duration-quick ease-settle active:scale-press ${
                      selected
                        ? 'border-ink bg-paper text-ink shadow-sm'
                        : 'border-hairline bg-paper text-slate hover:border-rule-strong hover:text-ink'
                    }`}
                  >
                    {curriculum.verticals[verticalId].short_name}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Seller Profile — tucked behind a quiet disclosure (Wave 3) */}
        <details aria-label="Seller profile" className="group rounded-card border border-hairline bg-paper p-5 shadow-sm">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 [&::-webkit-details-marker]:hidden">
            <span className="flex flex-wrap items-baseline gap-2">
              <span className="t-small font-medium text-ink">Seller profile</span>
              <span className="t-small text-slate">
                {seller.displayName} · {seller.roleTitle}
              </span>
            </span>
            <ChevronDown className="h-4 w-4 shrink-0 text-slate transition duration-quick ease-settle group-open:rotate-180" aria-hidden="true" />
          </summary>
          <div className="mt-4 grid grid-cols-1 gap-3 border-t border-hairline pt-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1">
              <span className="text-small font-medium text-slate">Display Name</span>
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
              <span className="text-small font-medium text-slate">Role / Title</span>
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
        </details>

        {/* Single Unified Control & Reset Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-card border border-hairline bg-paper px-6 py-4 shadow-sm">
          <div className="flex flex-wrap items-center gap-6">
            <div className="flex items-center gap-3">
              <span className="t-small font-medium text-ink">Sound &amp; haptics</span>
              <button
                type="button"
                role="switch"
                aria-checked={soundOn}
                aria-label="Sound and haptics"
                onClick={() => {
                  const turningOn = !soundOn;
                  update((current) => ({ ...current, sound: current.sound === false }));
                  if (turningOn) play('tick', true);
                }}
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
                const blob = new Blob([exportSaveBundle()], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `dealmaster-backup-${new Date().toISOString().slice(0, 10)}.json`;
                a.click();
                URL.revokeObjectURL(url);
                play('tick', soundOn);
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-paper px-3 py-1.5 text-small font-medium text-ink transition duration-quick ease-settle hover:bg-deep active:scale-press"
            >
              <Download className="h-3.5 w-3.5 text-slate" aria-hidden="true" />
              Export JSON
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              className="sr-only"
              aria-label="Import JSON save file"
              onChange={(e) => void handleImportFile(e.target.files?.[0])}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-paper px-3 py-1.5 text-small font-medium text-ink transition duration-quick ease-settle hover:bg-deep active:scale-press"
            >
              <Upload className="h-3.5 w-3.5 text-slate" aria-hidden="true" />
              Import JSON
            </button>
            {importNote && (
              <span className={`text-small font-medium ${importNote.ok ? '' : ''}`}>
                {importNote.text}
              </span>
            )}
            {active && (
              confirmAction === 'reset' ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmAction(null)}
                    className="rounded-full border border-hairline bg-paper px-3 py-1.5 text-small font-medium text-charcoal hover:bg-deep"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      update((current) => {
                        const withGhost =
                          active.sessions.length > 0
                            ? recordPersonalBest(
                                current,
                                snapshotPersonalBest(curriculum, active, current.difficulty ?? 'standard')
                              )
                            : current;
                        return resetTrajectory(withGhost, active.id);
                      });
                      setConfirmAction(null);
                    }}
                    className="rounded-full bg-leak px-4 py-1.5 text-small font-medium text-white hover:opacity-90"
                  >
                    Confirm reset
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmAction('reset')}
                  className="rounded-full border border-hairline bg-paper px-4 py-1.5 text-small font-medium text-leak-ink transition hover:border-leak/30 hover:bg-leak-soft"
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
                  className="rounded-full border border-hairline bg-paper px-3 py-1.5 text-small font-medium text-charcoal hover:bg-deep"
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
                  className="rounded-full bg-leak px-4 py-1.5 text-small font-medium text-white hover:opacity-90"
                >
                  Confirm clear
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmAction('clear')}
                className="rounded-full border border-leak/30 bg-leak-soft/60 px-4 py-1.5 text-small font-medium text-leak-ink transition hover:bg-leak-soft"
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
