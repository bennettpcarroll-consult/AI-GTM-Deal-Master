'use client';

import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';

export interface BoardLane {
  id: string;
  label: string;
  baselineOwner: string;
}

export interface BoardLaneDelta {
  owner: string;
  status: 'aligned' | 'risk' | 'blocked';
}

export const DEFAULT_RESPONSIBILITY_LANES: BoardLane[] = [
  { id: 'data-plane', label: 'Data Plane', baselineOwner: 'Customer VPC' },
  { id: 'patching', label: 'Model Patching', baselineOwner: 'Unassigned' },
  { id: 'p1-ops', label: '2am P1 Escalation', baselineOwner: 'Shared / Unclear' }
];

const STATUS_STYLE: Record<BoardLaneDelta['status'], string> = {
  aligned: 'border-profit bg-profit-soft text-profit-ink',
  risk: 'border-hairline bg-deep text-charcoal',
  blocked: 'border-leak bg-leak-soft text-leak-ink'
};

/**
 * Compact 3-lane Shared Responsibility Strip for high-stakes interrupt beats.
 * Hovering or focusing options 1-3 previews the operational boundary live on the table.
 */
export function DealTableBoard({
  lanes = DEFAULT_RESPONSIBILITY_LANES,
  preview,
  timeoutMs = 4000,
  timeoutNudge = "Silence tells me we haven't solved 2am ops yet.",
  locked = false
}: {
  lanes?: BoardLane[];
  preview?: Record<string, BoardLaneDelta> | null;
  timeoutMs?: number;
  timeoutNudge?: string;
  locked?: boolean;
}) {
  const [timedOut, setTimedOut] = useState(false);

  useEffect(() => {
    if (locked) return;
    setTimedOut(false);
    const id = window.setTimeout(() => setTimedOut(true), timeoutMs);
    return () => window.clearTimeout(id);
  }, [locked, timeoutMs]);

  return (
    <div className="mb-4 rounded-panel border border-hairline bg-deep/50 p-3">
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="t-label text-slate">Shared Responsibility Strip</span>
        {timedOut && !locked && (
          <span className="inline-flex items-center gap-1 t-chip font-medium text-leak-ink">
            <AlertTriangle className="h-3 w-3" aria-hidden="true" />
            {timeoutNudge}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        {lanes.map((lane) => {
          const delta = preview?.[lane.id];
          const owner = delta?.owner ?? lane.baselineOwner;
          const status = delta?.status ?? 'risk';
          return (
            <div
              key={lane.id}
              className={`flex flex-col gap-0.5 rounded-tile border px-3 py-2 transition-colors ${STATUS_STYLE[status]}`}
            >
              <span className="t-chip font-semibold text-slate">{lane.label}</span>
              <span className="flex items-center gap-1 t-small font-semibold">
                {status === 'aligned' && <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
                {status === 'blocked' && <ShieldAlert className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
                <span className="truncate">{owner}</span>
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
