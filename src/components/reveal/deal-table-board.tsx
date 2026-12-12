'use client';

import { CheckCircle2, ShieldAlert } from 'lucide-react';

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
 * It shows the baseline before the pick; outcomes land only after a commit.
 */
export function DealTableBoard({
  lanes = DEFAULT_RESPONSIBILITY_LANES,
  preview
}: {
  lanes?: BoardLane[];
  /** Lane outcomes after the pick. Never set before a commit: a preview keyed to the move's grade is an answer tell. */
  preview?: Record<string, BoardLaneDelta> | null;
}) {
  return (
    <div className="mb-4 rounded-panel border border-hairline bg-deep/50 p-3">
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="t-label text-slate">Shared Responsibility Strip</span>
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
              <span className="t-chip font-medium text-slate">{lane.label}</span>
              <span className="flex items-center gap-1 t-small font-medium">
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
