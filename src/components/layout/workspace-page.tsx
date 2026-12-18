'use client';

import type { ReactNode } from 'react';

/**
 * One page header for every sidebar workspace tab (Path, Brief, Skills, Settings): the title in one type style, and
 * an optional action on the right. No path suffix: the path switcher names the path on every width (Benney,
 * 2026-12-09: a second, smaller "/ Seat × Industry" beside the title read as two mismatched fonts).
 */
export function PageShellHeader({ title, actions, hidden = false }: { title: string; actions?: ReactNode; hidden?: boolean }) {
  if (hidden) return null;
  return (
    <header
      className={`flex min-h-11 items-center justify-between gap-4 border-b border-hairline pb-4 lg:min-h-0 lg:border-b-0 lg:pb-0 ${
        actions ? 'lg:justify-end' : 'lg:hidden'
      }`}
    >
      <h1 className="t-title lg:hidden">{title}</h1>
      {actions && <div className="flex items-center gap-3">{actions}</div>}
    </header>
  );
}

/**
 * Shared workspace container for sidebar tabs so switching tabs produces zero layout shift.
 */
export function WorkspacePage({ children }: { children: ReactNode }) {
  return <div className="flex w-full flex-col gap-6">{children}</div>;
}
