'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Search } from 'lucide-react';
import { AppShell } from '@/components/app-shell';
import { FieldSignalCard } from '@/components/field-signal';
import { Loading } from '@/components/ui';
import { loadCurriculum } from '@/lib/curriculum/load';
import { CLUSTER_IDS, VERTICAL_IDS, type ClusterId, type VerticalId } from '@/lib/curriculum/schema';
import { seatVendor } from '@/lib/competition';
import { filterSignals, loadFieldSignals } from '@/lib/field-signals';
import { useAppState } from '@/lib/use-app-state';

/** Every field signal, newest first, filterable by layer and vertical and searchable by name. Opens on the learner's path. */
export default function SignalsPage() {
  const { state } = useAppState();
  const curriculum = loadCurriculum();
  const trajectory = state?.trajectories.find((candidate) => candidate.id === state.activeTrajectoryId);
  const [cluster, setCluster] = useState<ClusterId | 'all' | null>(null);
  const [vertical, setVertical] = useState<VerticalId | 'all' | null>(null);
  const [query, setQuery] = useState('');
  if (!state) return <Loading />;

  // Until the learner picks, the filters follow their path.
  const clusterId = cluster ?? trajectory?.clusterId ?? 'all';
  const verticalId = vertical ?? trajectory?.verticalId ?? 'all';
  // On a company path the company's own proof leads, so a rival's wins never open the page (R2/A-226).
  const own = trajectory ? seatVendor(trajectory.clusterId, trajectory.seatId) : undefined;
  const shown = filterSignals(loadFieldSignals().signals, { clusterId, verticalId, query }).sort((a, b) => Number(b.vendor === own) - Number(a.vendor === own));

  return (
    <AppShell state={state} trajectory={trajectory}>
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-3 rounded-card bg-paper lg:border lg:border-hairline lg:p-6 lg:shadow-sm">
          <Link href="/brief/rivals" className="self-start t-small font-medium text-slate hover:text-ink hover:underline">
            ← Rivals
          </Link>
          <div className="flex flex-col gap-2">
            <p className="t-small font-medium">Field signals</p>
            <h1 className="t-title">Proof from the market.</h1>
          </div>

          <label className="mt-2 flex min-h-12 items-center gap-2 rounded-field border border-hairline bg-paper px-3 focus-within:border-ink">
            <Search className="h-4 w-4 text-slate" aria-hidden="true" />
            <span className="sr-only">Search signals</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search a company or vendor"
              className="t-body w-full bg-transparent outline-none placeholder:text-slate"
            />
          </label>

          <Chips
            label="Layer"
            value={clusterId}
            options={CLUSTER_IDS.map((id) => ({ id, label: curriculum.clusters[id].display_name }))}
            onPick={(id) => setCluster(id as ClusterId | 'all')}
          />
          <Chips
            label="Vertical"
            value={verticalId}
            options={VERTICAL_IDS.map((id) => ({ id, label: curriculum.verticals[id].short_name }))}
            onPick={(id) => setVertical(id as VerticalId | 'all')}
          />
        </div>

        <div className="flex flex-col gap-3">
          <p className="t-small">
            {shown.length} {shown.length === 1 ? 'signal' : 'signals'}
          </p>
          <ul className="cascade grid grid-cols-1 gap-3 xl:grid-cols-2">
            {shown.map((signal) => (
              <li key={signal.id}>
                <FieldSignalCard signal={signal} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </AppShell>
  );
}

function Chips({ label, value, options, onPick }: { label: string; value: string; options: { id: string; label: string }[]; onPick: (id: string) => void }) {
  return (
    <div className="mt-4 flex flex-col gap-2" role="group" aria-label={label}>
      <p className="t-small font-medium">{label}</p>
      <div className="-mx-5 flex gap-1.5 overflow-x-auto px-5 pb-1 [scrollbar-width:none]">
        {[{ id: 'all', label: 'All' }, ...options].map((option) => {
          const pressed = option.id === value;
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={pressed}
              onClick={() => onPick(option.id)}
              className={`text-small font-medium min-h-9 shrink-0 whitespace-nowrap rounded-full border px-3 transition ${pressed ? 'border-ink bg-ink text-white' : 'border-hairline bg-paper text-charcoal hover:border-rule-strong'}`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
