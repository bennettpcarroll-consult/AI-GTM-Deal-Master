'use client';

import type { ReactNode } from 'react';

/**
 * Shared single-row page header for all sidebar workspace tabs (Path, Skills, Competition, Settings).
 * Locks the <h1>, left edge, right edge, and bottom spacing to the exact same coordinates.
 */
export function PageHeader({
  title,
  context,
  badge,
  right
}: {
  title: string;
  context?: string;
  badge?: ReactNode;
  right?: ReactNode;
}) {
  return (
    <header className="flex h-16 flex-wrap items-center justify-between gap-4 border-b border-hairline">
      <div className="flex flex-wrap items-baseline gap-3">
        <h1 className="t-title">{title}</h1>
        {context ? (
          <span className="t-small font-normal text-slate">/ {context}</span>
        ) : (
          badge
        )}
      </div>
      {right && <div className="flex items-center gap-3">{right}</div>}
    </header>
  );
}

export function PageShellHeader({
  title,
  context,
  actions
}: {
  title: string;
  context?: string;
  actions?: ReactNode;
}) {
  return <PageHeader title={title} context={context} right={actions} />;
}

/**
 * Shared workspace container for sidebar tabs so switching tabs produces zero layout shift.
 */
export function WorkspacePage({ children }: { children: ReactNode }) {
  return <div className="flex w-full flex-col gap-6">{children}</div>;
}
