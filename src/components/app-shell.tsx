'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { BarChart3, Check, ChevronDown, Flame, Home, FileText, Plus, Settings, TrendingUp } from 'lucide-react';
import { loadCurriculum } from '@/lib/curriculum/load';
import { forecastFor } from '@/lib/forecast';
import { currentEngagement } from '@/lib/engagement';
import { setActiveTrajectory, type AppState, type Trajectory } from '@/lib/store';
import { AddIndustry } from './add-industry';
import { useAppState } from '@/lib/use-app-state';
import { BRAND_NAME, BrandMark, Mark } from '@/components/logo';
import { categoryStyle } from '@/lib/brand';
import { trajectoryLabel } from '@/lib/views';
import { COLOR } from '@/lib/tokens';

export const WORKSPACE_FRAME = 'mx-auto w-full max-w-column lg:max-w-page lg:px-10 xl:px-16';

const NAV = [
  { href: '/path', label: 'Path', icon: Home, also: [] },
  // The Brief hub (Benney, 2026-12-06): Account, Pitch and Rivals in one place, with field signals and case files
  // under it, so every prep page lights one tab. Daily reps sit under Skills.
  { href: '/brief', label: 'Brief', icon: FileText, also: ['/competition', '/signals', '/cases'] },
  { href: '/skills', label: 'Skills', icon: BarChart3, also: ['/reps'] },
  { href: '/settings', label: 'Settings', icon: Settings, also: [] }
] as const;

type Panel = 'trajectory' | 'streak' | 'forecast' | null;

/**
 * Hub workspace shell (U2).
 * Phone/tablet (< lg): compact top stats bar + single column + fixed bottom tab bar.
 * Desktop (lg+): 1440px framed workspace on bg-deep with a sticky 240px left nav rail
 * (brand mark, path switcher, primary nav, and non-empty streak/forecast status).
 */
export function AppShell({
  state,
  trajectory,
  railExtra,
  children
}: {
  state: AppState;
  trajectory?: Trajectory;
  railExtra?: ReactNode;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const { update } = useAppState();
  const engagement = currentEngagement(state);
  const curriculum = loadCurriculum();
  const catStyle = trajectory ? categoryStyle(curriculum.clusters[trajectory.clusterId]?.stack_order) : null;
  const forecast = trajectory ? forecastFor(curriculum, trajectory) : null;
  const [open, setOpen] = useState<Panel>(null);
  const mobileHeaderRef = useRef<HTMLElement>(null);
  const desktopHeaderRef = useRef<HTMLElement>(null);
  const desktopRailRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (event: MouseEvent | KeyboardEvent) => {
      if (event instanceof KeyboardEvent) {
        if (event.key === 'Escape') setOpen(null);
        return;
      }
      const target = event.target as Node;
      if (
        !mobileHeaderRef.current?.contains(target) &&
        !desktopHeaderRef.current?.contains(target) &&
        !desktopRailRef.current?.contains(target)
      ) {
        setOpen(null);
      }
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', close);
    };
  }, [open]);

  const showStreak = engagement.streak > 0 || engagement.lastActiveDay !== null;
  const toggle = (panel: Panel) => setOpen((current) => (current === panel ? null : panel));

  const trajectoryMenu = (
    <div className="animate-drop rounded-panel border border-rule-strong bg-paper p-2 opacity-100 shadow-float" role="menu">
      <p className="t-label px-3 pb-1 pt-2">Switch path</p>
      {state.trajectories.map((candidate) => {
        const active = candidate.id === state.activeTrajectoryId;
        return (
          <button
            key={candidate.id}
            type="button"
            role="menuitemradio"
            aria-checked={active}
            onClick={() => {
              if (!active) update((current) => setActiveTrajectory(current, candidate.id));
              setOpen(null);
            }}
            className={`flex w-full items-center justify-between gap-2 rounded-tile px-3 py-2 text-left transition hover:bg-deep ${
              active ? 'bg-deep/70' : ''
            }`}
          >
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="t-small font-medium leading-snug text-ink">
                {trajectoryLabel(candidate)}
              </span>
              <span className="t-chip text-slate">{forecastFor(curriculum, candidate).label}</span>
            </span>
            {active && <Check className="h-4 w-4 shrink-0 text-profit-ink" strokeWidth={3} aria-hidden="true" />}
          </button>
        );
      })}
      {trajectory && (
        <div className="mt-1 border-t border-rule px-3 py-3 empty:hidden">
          <AddIndustry state={state} trajectory={trajectory} update={update} onDone={() => setOpen(null)} />
        </div>
      )}
      <Link href="/start" role="menuitem" className="mt-1 flex min-h-12 items-center gap-3 rounded-tile border-t border-rule px-3 t-body font-medium text-ink hover:bg-deep">
        <Plus className="h-4 w-4" aria-hidden="true" /> Add a path
      </Link>
    </div>
  );

  const statusPopover = (open === 'streak' || (open === 'forecast' && forecast)) && (
    <div className="w-popover animate-drop rounded-panel border border-rule-strong bg-paper p-4 opacity-100 shadow-float" role="status">
      {open === 'streak' ? (
        <>
          <p className="t-item flex items-center gap-2 text-ink">
            <Flame className="h-4 w-4" aria-hidden="true" /> {engagement.streak}-day streak
          </p>
          <p className="t-small mt-1">Practice daily to keep it.</p>
        </>
      ) : (
        forecast && (
          <>
            <p className="t-item flex items-center gap-2 text-profit-ink">
              <TrendingUp className="h-4 w-4" aria-hidden="true" /> {forecast.label}
            </p>
            <ol className="mt-3 flex gap-1" aria-label="Forecast stages">
              {curriculum.room.forecast.stages.map((stage, index) => (
                <li key={stage} className="flex flex-1 flex-col gap-1.5">
                  <span className={`h-1.5 rounded-full ${index <= forecast.stage ? 'bg-profit' : 'bg-deep'}`} aria-hidden="true" />
                  <span className={`t-chip ${index === forecast.stage ? 'font-medium text-ink' : 'text-slate'}`}>{stage}</span>
                </li>
              ))}
            </ol>
            <p className="t-small mt-3 tabular-nums">
              {forecast.verified}/{forecast.slots} signals verified
            </p>
          </>
        )
      )}
    </div>
  );

  const activeNavIndex = Math.max(
    0,
    NAV.findIndex(({ href, also }) => [href, ...also].some((prefix) => pathname?.startsWith(prefix)))
  );

  return (
    <div className="flex min-h-dvh w-full flex-col bg-paper lg:bg-deep">
      {/* Mathematically centered 56px sticky white top banner (1fr auto 1fr):
          Col 1 = BrandMark flush-left (justify-self-start);
          Col 2 = Fixed 480px Emerald-Halogen capsule dead-center (justify-self-center);
          Col 3 = Track switcher pill flush-right (justify-self-end). */}
      <header
        ref={desktopHeaderRef}
        aria-label="Workspace header"
        className="sticky top-0 z-30 hidden h-14 w-full border-b border-hairline bg-paper/95 backdrop-blur lg:block"
      >
        <div className={`hub-header-grid h-full ${WORKSPACE_FRAME}`}>
          {/* Header Col 1: Deal Master logo mark + wordmark, flush-left */}
          <div className="flex items-center justify-self-start">
            <Link
              href="/"
              aria-label="Deal Master home"
              className="inline-flex items-center whitespace-nowrap py-1 transition hover:opacity-80"
            >
              <BrandMark />
            </Link>
          </div>

          {/* Header Col 2: Fixed 480px Emerald-Halogen Segmented Capsule, dead-center */}
          <nav aria-label="Primary" className="nav-capsule justify-self-center">
            <span
              aria-hidden="true"
              data-halogen-capsule=""
              className="nav-halogen-pill"
              style={{ transform: `translateX(${activeNavIndex * 100}%)` }}
            />
            {NAV.map(({ href, label, also }, index) => {
              const active = [href, ...also].some((prefix) => pathname?.startsWith(prefix));
              const showLeftDivider = index > 0 && index !== activeNavIndex && index - 1 !== activeNavIndex;
              return (
                <Link
                  key={href}
                  href={href}
                  prefetch={true}
                  aria-current={active ? 'page' : undefined}
                  className={`relative z-10 flex h-full w-full items-center justify-center rounded-full t-small font-medium transition-colors duration-quick ${
                    active ? 'text-ink' : 'text-slate hover:text-ink'
                  }`}
                >
                  {showLeftDivider && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute left-0 top-1/2 h-4 w-px -translate-y-1/2 bg-hairline"
                    />
                  )}
                  {label}
                </Link>
              );
            })}
          </nav>

          {/* Header Col 3: Active track switcher pill, flush-right */}
          <div className="relative flex h-full items-center justify-self-end">
            {trajectory && (
              <button
                type="button"
                onClick={() => toggle('trajectory')}
                aria-expanded={open === 'trajectory'}
                aria-haspopup="true"
                className="inline-flex h-9 max-w-full items-center gap-2 rounded-full border border-hairline bg-paper px-3 text-left shadow-sm transition hover:border-rule-strong"
              >
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-scale-ink" aria-hidden="true" />
                <span data-allow-truncate="" className="truncate t-small font-medium text-ink">
                  {trajectoryLabel(trajectory)}
                </span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-slate transition ${open === 'trajectory' ? 'rotate-180' : ''}`}
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </button>
            )}

            {open === 'trajectory' && (
              <div className="absolute right-0 top-full z-50 mt-2 w-popover">{trajectoryMenu}</div>
            )}
          </div>
        </div>
      </header>

      <div
        data-frame=""
        data-layout="split"
        className={`flex flex-1 flex-col ${WORKSPACE_FRAME}`}
      >
        {/* Mobile & tablet sticky top bar */}
        <header ref={mobileHeaderRef} className="sticky top-0 z-40 border-b border-hairline bg-paper lg:hidden">
          <div className="flex h-14 items-center justify-between gap-2 px-5">
            <div className="flex min-w-0 items-center gap-1">
              <Link href="/" aria-label="Deal Master home" className="-ml-1.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-full hover:bg-deep">
                <Mark className="h-8 w-8" />
              </Link>
              {trajectory ? (
                <button
                  type="button"
                  onClick={() => toggle('trajectory')}
                  aria-expanded={open === 'trajectory'}
                  aria-haspopup="true"
                  className="group flex h-11 min-w-0 items-center"
                >
                  <span className="flex h-9 min-w-0 items-center gap-1 rounded-full bg-deep pl-4 pr-3 t-small font-medium text-ink group-hover:bg-deep-hover">
                    <span data-allow-truncate="" className="truncate">{trajectoryLabel(trajectory)}</span>
                    <ChevronDown className={`h-4 w-4 shrink-0 text-slate transition ${open === 'trajectory' ? 'rotate-180' : ''}`} aria-hidden="true" />
                  </span>
                </button>
              ) : (
                <span className="t-brand">{BRAND_NAME}</span>
              )}
            </div>
            <div className="flex shrink-0 items-center gap-1">
              {showStreak && (
                <button
                  type="button"
                  onClick={() => toggle('streak')}
                  aria-expanded={open === 'streak'}
                  aria-label={`${engagement.streak} day streak`}
                  title="Day streak"
                  className="flex min-h-tap items-center gap-1.5 rounded-full px-3 t-body font-medium tabular-nums hover:bg-deep"
                  style={{ color: engagement.streak > 0 ? COLOR.ink : COLOR.slate }}
                >
                  <Flame className="h-5 w-5" aria-hidden="true" fill={engagement.lastActiveDay === engagement.today ? 'currentColor' : 'none'} />
                  {engagement.streak}
                </button>
              )}
              {forecast && forecast.verified > 0 && (
                <button
                  type="button"
                  onClick={() => toggle('forecast')}
                  aria-expanded={open === 'forecast'}
                  aria-label={`Deal forecast: ${forecast.label}`}
                  title="Deal forecast"
                  className="flex min-h-tap items-center gap-1.5 rounded-full px-3 t-body font-medium text-profit-ink hover:bg-deep"
                >
                  <TrendingUp className="h-5 w-5" aria-hidden="true" />
                  {forecast.label}
                </button>
              )}
            </div>
          </div>

          {open === 'trajectory' && (
            <div className="absolute inset-x-4 top-full z-50 mt-2">{trajectoryMenu}</div>
          )}
          {statusPopover && (
            <div className="absolute right-4 top-full z-50 mt-2">{statusPopover}</div>
          )}
        </header>

        {/* Desktop 2-column hub workspace (240px RUN TELEMETRY rail + main canvas aligned at exact 0px top) */}
        <div className="hub-grid flex-1 items-start">
          <aside
            ref={desktopRailRef}
            aria-label="Run telemetry"
            className="hidden lg:sticky lg:top-20 lg:my-6 lg:flex lg:flex-col lg:gap-4 lg:self-start"
          >
            <section
              aria-label="Run telemetry summary"
              className="flex flex-col gap-4 rounded-panel border border-hairline bg-paper p-4 shadow-sm"
            >
              <p className="t-label">Run telemetry</p>

              {forecast && (
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 t-small font-medium text-ink">
                      <TrendingUp
                        className={`h-4 w-4 shrink-0 ${forecast.verified > 0 ? 'text-profit-ink' : 'text-slate'}`}
                        aria-hidden="true"
                      />
                      {forecast.label}
                    </span>
                    <span className="t-chip tabular-nums text-slate">
                      {forecast.verified}/{forecast.slots}
                    </span>
                  </div>
                  <ol className="flex gap-1" aria-label="Forecast stages">
                    {curriculum.room.forecast.stages.map((stage, index) => (
                      <li key={stage} className="flex flex-1 flex-col gap-1">
                        <span
                          className={`h-1.5 rounded-full ${
                            forecast.verified > 0 && index <= forecast.stage ? 'bg-scale-ink' : 'bg-deep'
                          }`}
                          aria-hidden="true"
                        />
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              {showStreak && (
                <div className="flex items-center justify-between gap-2 border-t border-hairline pt-3">
                  <span className="t-chip text-slate">Streak</span>
                  <span
                    className="inline-flex items-center gap-1.5 t-small font-medium tabular-nums"
                    style={{ color: engagement.streak > 0 ? COLOR.ink : COLOR.slate }}
                  >
                    <Flame
                      className="h-4 w-4 shrink-0"
                      aria-hidden="true"
                      fill={engagement.lastActiveDay === engagement.today ? 'currentColor' : 'none'}
                    />
                    {engagement.streak}d
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between gap-2 border-t border-hairline pt-3">
                <span className="t-chip text-slate">Pressure</span>
                <Link
                  href="/settings"
                  className={`rounded-full px-2 py-0.5 t-chip font-medium transition hover:opacity-80 ${
                    state.difficulty === 'hostile_board'
                      ? 'bg-leak-soft text-leak-ink'
                      : 'bg-deep text-ink'
                  }`}
                >
                  {state.difficulty === 'hostile_board' ? 'Hostile board' : 'Standard'}
                </Link>
              </div>
            </section>

            {railExtra}
          </aside>

          {/* Keyed by route so each screen fades in once on arrival (motion pass, 2026-12-08); opacity only, never a transform. */}
          <main key={pathname} className="min-w-0 flex-1 animate-enter px-5 pb-nav pt-5 lg:px-0 lg:py-6">{children}</main>
        </div>

        {/* Mobile & tablet fixed bottom tab bar (hidden on desktop) */}
        <nav
          aria-label="Main"
          className="fixed inset-x-0 bottom-0 z-20 mx-auto w-full max-w-column border-t border-hairline bg-paper/95 backdrop-blur sm:rounded-t-panel sm:border-x lg:hidden"
        >
          <div className="grid grid-cols-4 px-2 pb-safe pt-1.5">
            {NAV.map(({ href, label, icon: Icon, also }) => {
              const active = [href, ...also].some((prefix) => pathname?.startsWith(prefix));
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? 'page' : undefined}
                  className={`flex min-h-12 flex-col items-center justify-center gap-1 rounded-panel t-chip ${
                    active ? 'font-medium text-ink' : 'font-medium text-slate hover:text-ink'
                  }`}
                >
                  <Icon className="h-6 w-6" aria-hidden="true" />
                  {label}
                </Link>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
}
