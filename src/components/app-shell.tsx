'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { BarChart3, Check, ChevronDown, Flame, Home, Plus, Settings, Swords, TrendingUp } from 'lucide-react';
import { loadCurriculum } from '@/lib/curriculum/load';
import { forecastFor } from '@/lib/forecast';
import { currentEngagement } from '@/lib/engagement';
import { setActiveTrajectory, type AppState, type Trajectory } from '@/lib/store';
import { useAppState } from '@/lib/use-app-state';
import { Mark } from '@/components/logo';
import { trajectoryLabel } from '@/lib/views';
import { COLOR } from '@/lib/tokens';

const NAV = [
  { href: '/path', label: 'Path', icon: Home, also: [] },
  // Daily reps sit under Skills, field signals under Competition, so their tab stays lit.
  { href: '/skills', label: 'Skills', icon: BarChart3, also: ['/reps'] },
  { href: '/competition', label: 'Competition', icon: Swords, also: ['/signals'] },
  { href: '/settings', label: 'Settings', icon: Settings, also: [] }
] as const;

type Panel = 'trajectory' | 'streak' | 'forecast' | null;

/** Home layout: stats header, a single content column, and the bottom tab bar, all in one column. */
export function AppShell({ state, trajectory, children }: { state: AppState; trajectory?: Trajectory; children: ReactNode }) {
  const pathname = usePathname();
  const { update } = useAppState();
  const engagement = currentEngagement(state);
  const curriculum = loadCurriculum();
  const forecast = trajectory ? forecastFor(curriculum, trajectory) : null;
  const [open, setOpen] = useState<Panel>(null);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (event: MouseEvent | KeyboardEvent) => {
      if (event instanceof KeyboardEvent ? event.key === 'Escape' : !headerRef.current?.contains(event.target as Node)) setOpen(null);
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

  return (
    <div data-frame="" data-layout="column" className="mx-auto flex min-h-dvh w-full max-w-column flex-col lg:max-w-page">
      <div data-measure="" className="mx-auto flex min-h-dvh w-full max-w-column flex-col">
      <header ref={headerRef} className="sticky top-0 z-40 border-b border-hairline bg-paper">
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
                {/* A compact chip: the path you are on, quiet until tapped. The button keeps a 44px touch target. */}
                <span className="flex h-9 min-w-0 items-center gap-1 rounded-full bg-deep pl-4 pr-3 t-small font-bold text-ink group-hover:bg-deep-hover">
                  <span className="truncate">{trajectoryLabel(trajectory)}</span>
                  <ChevronDown className={`h-4 w-4 shrink-0 text-slate transition ${open === 'trajectory' ? 'rotate-180' : ''}`} aria-hidden="true" />
                </span>
              </button>
            ) : (
              <span className="t-brand">Deal Master</span>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-1">
            {/* Empty status reads as failure, so the streak shows once the learner has practised and the forecast from the first verified signal. */}
            {showStreak && (
            <button
              type="button"
              onClick={() => toggle('streak')}
              aria-expanded={open === 'streak'}
              aria-label={`${engagement.streak} day streak`}
              title="Day streak"
              className="flex min-h-tap items-center gap-1.5 rounded-full px-3 t-body font-bold tabular-nums hover:bg-deep"
              style={{ color: engagement.streak > 0 ? COLOR.value.ink : COLOR.slate }}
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
                className="flex min-h-tap items-center gap-1.5 rounded-full px-3 t-body font-bold text-profit-ink hover:bg-deep"
              >
                <TrendingUp className="h-5 w-5" aria-hidden="true" />
                {forecast.label}
              </button>
            )}
          </div>
        </div>

        {open === 'trajectory' && (
          <div className="absolute inset-x-4 top-full z-50 mt-2 animate-drop rounded-panel border border-rule-strong bg-paper p-2 opacity-100 shadow-float" role="menu">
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
                  className={`flex min-h-12 w-full items-center gap-3 rounded-tile px-3 text-left t-body hover:bg-deep ${active ? 'font-bold' : 'font-semibold'}`}
                >
                  <span className="flex-1">{trajectoryLabel(candidate)}</span>
                  <span className="t-small font-semibold text-slate">{forecastFor(curriculum, candidate).label}</span>
                  {active && <Check className="h-4 w-4 text-profit-ink" strokeWidth={3} aria-hidden="true" />}
                </button>
              );
            })}
            <Link href="/start" role="menuitem" className="mt-1 flex min-h-12 items-center gap-3 rounded-tile border-t border-rule px-3 t-body font-semibold text-ink hover:bg-deep">
              <Plus className="h-4 w-4" aria-hidden="true" /> Add a path
            </Link>
          </div>
        )}
        {(open === 'streak' || (open === 'forecast' && forecast)) && (
          <div className="absolute right-4 top-full z-50 mt-2 w-popover animate-drop rounded-panel border border-rule-strong bg-paper p-4 opacity-100 shadow-float" role="status">
            {open === 'streak' ? (
              <>
                <p className="t-item flex items-center gap-2 text-value-ink">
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
                        <span className={`t-chip ${index === forecast.stage ? 'font-bold text-ink' : 'text-slate'}`}>{stage}</span>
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
        )}
      </header>

      <main className="flex-1 px-5 pb-nav pt-5">{children}</main>

      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-20 mx-auto w-full max-w-column border-t border-hairline bg-paper/95 backdrop-blur sm:rounded-t-panel sm:border-x"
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
                  active ? 'font-bold text-ink' : 'font-semibold text-slate hover:text-ink'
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
