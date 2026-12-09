'use client';

import type { ReactNode } from 'react';

/**
 * One page header for every sidebar workspace tab (Path, Brief, Skills, Settings): the title in one type style, and
 * an optional action on the right. No path suffix: the path switcher names the path on every width (Benney,
 * 2026-12-09: a second, smaller "/ Seat × Industry" beside the title read as two mismatched fonts).
 */
export function PageShellHeader({ title, actions }: { title: string; actions?: ReactNode }) {
  return (
    <header className="flex h-16 items-center justify-between gap-4 border-b border-hairline">
      <h1 className="t-title">{title}</h1>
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
