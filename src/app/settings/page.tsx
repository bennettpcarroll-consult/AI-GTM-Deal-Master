'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Download, Plus, Upload } from 'lucide-react';
import { AppShell } from '@/components/app-shell';
import { PageShellHeader, WorkspacePage } from '@/components/layout/workspace-page';
import { play } from '@/components/sound';
import { Loading, ProofMeter, StatusPill, VendorBadge } from '@/components/ui';
import { Coachmark, completeOnboarding, resetOnboarding, useOnboardingCue } from '@/components/onboarding';
import { loadCurriculum } from '@/lib/curriculum/load';
import { COLOR } from '@/lib/tokens';
import type { DifficultyMode } from '@/lib/deal-debt';
import { forecastFor } from '@/lib/forecast';
import { snapshotPersonalBest } from '@/lib/forensics';
import { clearAllData, exportSaveBundle, importSaveBundle } from '@/lib/persistence';
import {
  recordPersonalBest,
  resetTrajectory,
  setActiveTrajectory,
  setDifficulty
} from '@/lib/store';
import { loadSellerProfile, saveSellerProfile } from '@/lib/trophy';
import { useAppState } from '@/lib/use-app-state';
import { trajectoryLabel } from '@/lib/views';
import { publicAsset } from '@/lib/logos';
import { resolveRoomStage } from '@/lib/room-stages';

export default function SettingsPage() {
  const router = useRouter();
  const { state, update } = useAppState();
  const [confirmAction, setConfirmAction] = useState<'reset' | 'clear' | null>(null);
  const [seller, setSeller] = useState(() => loadSellerProfile());
  const [importNote, setImportNote] = useState<{ ok: boolean; text: string } | null>(null);
  const [pressureNote, setPressureNote] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const curriculum = loadCurriculum();
  const onboardingWords = curriculum.room.onboarding;
  // Tune realism (onboarding, 2026-12-19): one coachmark on the pressure row; using any of the three controls retires it.
  const powerCue = useOnboardingCue(state ? 'onb_settings_power' : null);
  const [tipsReset, setTipsReset] = useState(false);
  useEffect(() => {
    if (!tipsReset) return;
    const timer = window.setTimeout(() => setTipsReset(false), 2000);
    return () => window.clearTimeout(timer);
  }, [tipsReset]);
  if (!state) return <Loading />;

  const active = state.trajectories.find((trajectory) => trajectory.id === state.activeTrajectoryId);
  const soundOn = state.sound !== false;
  const coachOn = state.coach !== false;
  const difficulty: DifficultyMode = state.difficulty ?? 'standard';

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
    <AppShell state={state} trajectory={active} backdrop="settings">
      <WorkspacePage>
        <div className="mx-auto flex w-full max-w-stage flex-col gap-5">
          <PageShellHeader title="Settings" />

          {/* 1. Active Simulation Paths — compact single-row list */}
          <section aria-label="Simulation paths" className="flex flex-col gap-3 rounded-card border border-hairline bg-paper p-5 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <h2 className="t-heading text-ink">Simulation paths</h2>
              <Link
                href="/start"
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-rule-strong bg-paper px-4 t-small font-medium text-ink transition duration-quick ease-settle hover:bg-deep active:scale-press"
              >
                <Plus className="h-4 w-4 text-forest-ink" aria-hidden="true" />
                <span>Add path</span>
              </Link>
            </div>

            <div className="flex flex-col divide-y divide-hairline" role="group" aria-label="Deal paths">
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
                    className={`flex flex-col gap-3 py-3 text-left transition duration-quick ease-settle sm:flex-row sm:items-center sm:justify-between ${
                      isActive ? 'text-ink' : 'text-charcoal hover:text-ink'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <VendorBadge id={trajectory.seatId} alt={label} />
                      {/* The room this deal plays in (2026-12-20): switching paths previews the exact boardroom. */}
                      <img
                        data-path-room=""
                        src={publicAsset(resolveRoomStage({ dealId: trajectory.id, verticalId: trajectory.verticalId }).background.mobile)}
                        alt=""
                        aria-hidden="true"
                        width={44}
                        height={24}
                        decoding="async"
                        className="h-6 w-tap shrink-0 rounded-sm border border-tableHairline bg-deep object-cover"
                      />
                      <div className="flex min-w-0 flex-wrap items-center gap-2">
                        <span className="truncate t-body font-medium text-ink" data-allow-truncate>
                          {label}
                        </span>
                        <StatusPill variant={forecast.stage >= 3 ? 'won' : 'neutral'}>
                          {forecast.label}
                        </StatusPill>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-4">
                      <div className="w-28">
                        <ProofMeter
                          bar
                          label={`${forecast.verified} of ${forecast.slots}`}
                          dots={Array.from({ length: forecast.slots }, (_, idx) => ({
                            key: String(idx),
                            proven: idx < forecast.verified
                          }))}
                          accent={COLOR.forest.DEFAULT}
                        />
                      </div>
                      <span
                        className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border ${
                          isActive ? 'border-forest bg-forest text-white' : 'border-rule-strong bg-paper'
                        }`}
                        aria-hidden="true"
                      >
                        {isActive && <Check className="h-3 w-3" strokeWidth={2.5} />}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 2. Simulation Controls — pressure, sound, and coaching hints */}
          <section aria-label="Simulation controls" className="flex flex-col divide-y divide-hairline rounded-card border border-hairline bg-paper p-5 shadow-sm">
            <div data-pressure-row="" className="relative flex flex-wrap items-center justify-between gap-3 pb-4">
              {powerCue && (
                // In the flow under the pressure toggle (2026-12-21): it pushes the rows down instead of covering
                // the Sound and Hints switches it talks about.
                <div className="order-last flex basis-full justify-end">
                  <Coachmark
                    id={powerCue}
                    title={onboardingWords.settings_power.title}
                    body={onboardingWords.settings_power.body}
                    onDismiss={() => completeOnboarding('onb_settings_power')}
                    className="relative mt-1"
                    width="w-full sm:w-coachmark"
                  />
                </div>
              )}
              <div className="flex flex-col gap-0.5">
                <p className="t-body font-medium text-ink">
                  Simulation pressure
                  {pressureNote && <span className="ml-2 t-small font-normal text-profit-ink" role="status">· {pressureNote}</span>}
                </p>
                <span className="t-small text-slate">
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
                        completeOnboarding('onb_settings_power');
                        update((current) => setDifficulty(current, mode));
                        setPressureNote(mode === 'hostile_board' ? 'Hostile Board active for new meetings' : 'Standard pressure active');
                        play('tick', soundOn);
                      }}
                      data-veto={mode === 'hostile_board' ? '' : undefined}
                      className="segmented-item"
                    >
                      {mode === 'standard' ? 'Standard' : 'Hostile Board'}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 py-4">
              <div className="flex flex-col gap-0.5">
                <span className="t-body font-medium text-ink">Sound &amp; haptics</span>
                <span className="t-small text-slate">Subtle chimes on verified signals and meeting transitions</span>
              </div>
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
                  soundOn ? 'bg-forest' : 'bg-muted'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-paper shadow-sm transition-transform ${
                    soundOn ? 'translate-x-5' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between gap-4 pt-4">
              <div className="flex flex-col gap-0.5">
                <span className="t-body font-medium text-ink">Coach hints</span>
                <span className="t-small text-slate">Proactive Account Pod coaching notes during meetings</span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={coachOn}
                aria-label="Coach hints"
                onClick={() => {
                  completeOnboarding('onb_settings_power');
                  update((current) => ({ ...current, coach: current.coach === false }));
                }}
                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                  coachOn ? 'bg-forest' : 'bg-muted'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-paper shadow-sm transition-transform ${
                    coachOn ? 'translate-x-5' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>
          </section>

          {/* 3. Seller Profile — collapsed disclosure */}
          <details aria-label="Seller profile" className="group rounded-card border border-hairline bg-paper p-5 shadow-sm">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 [&::-webkit-details-marker]:hidden">
              <span className="flex flex-wrap items-baseline gap-2">
                <span className="t-body font-medium text-ink">Seller profile</span>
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
                  className="min-h-10 rounded-field border border-hairline bg-paper px-3 py-2 t-small text-ink focus:border-forest focus:outline-none"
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
                  className="min-h-10 rounded-field border border-hairline bg-paper px-3 py-2 t-small text-ink focus:border-forest focus:outline-none"
                />
              </label>
            </div>
          </details>

          {/* 4. Data & Reset — progressive disclosure accordion isolating backup & destructive actions */}
          <details
            data-settings-reset=""
            aria-label="Data and reset"
            onToggle={(event) => {
              if ((event.currentTarget as HTMLDetailsElement).open) completeOnboarding('onb_settings_power');
            }}
            className="group rounded-card border border-hairline bg-paper p-5 shadow-sm">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 [&::-webkit-details-marker]:hidden">
              <span className="flex flex-wrap items-baseline gap-2">
                <span className="t-body font-medium text-ink">Data &amp; Reset</span>
                <span className="t-small text-slate">Export, import, or clear saved progress</span>
              </span>
              <ChevronDown className="h-4 w-4 shrink-0 text-slate transition duration-quick ease-settle group-open:rotate-180" aria-hidden="true" />
            </summary>

            <div className="mt-4 flex flex-col gap-4 border-t border-hairline pt-4">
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
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-rule-strong bg-paper px-4 t-small font-medium text-ink transition duration-quick ease-settle hover:bg-deep active:scale-press"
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
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-rule-strong bg-paper px-4 t-small font-medium text-ink transition duration-quick ease-settle hover:bg-deep active:scale-press"
                >
                  <Upload className="h-3.5 w-3.5 text-slate" aria-hidden="true" />
                  Import JSON
                </button>
                {importNote && (
                  <span className={`t-small font-medium ${importNote.ok ? 'text-profit-ink' : 'text-leak-ink'}`}>
                    {importNote.text}
                  </span>
                )}
              </div>

              {/* Non-destructive: replays the first-run tips, never touches a saved deal (onboarding, 2026-12-19). */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  data-reset-tips=""
                  onClick={() => {
                    resetOnboarding();
                    setTipsReset(true);
                    play('tick', soundOn);
                  }}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-rule-strong bg-paper px-4 t-small font-medium text-ink transition duration-quick ease-settle hover:bg-deep active:scale-press"
                >
                  {onboardingWords.reset}
                </button>
                {tipsReset && (
                  <span role="status" className="t-small font-medium text-profit-ink">
                    {onboardingWords.reset_done}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-panel border border-leak/25 bg-leak-soft/50 px-4 py-3">
                <span className="t-small font-medium text-leak-ink">Reset or wipe local browser data</span>
                <div className="flex flex-wrap items-center gap-2">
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
                        className="rounded-full border border-leak/30 bg-paper px-4 py-1.5 text-small font-medium text-leak-ink transition hover:bg-leak-soft"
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
                      className="rounded-full border border-leak/40 bg-paper px-4 py-1.5 text-small font-medium text-leak-ink transition hover:bg-leak-soft"
                    >
                      Clear all data
                    </button>
                  )}
                </div>
              </div>
            </div>
          </details>
        </div>
      </WorkspacePage>
    </AppShell>
  );
}
