'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { FileText, MessageSquareWarning, X } from 'lucide-react';
import { PersonRow, briefFaces } from '@/components/brief/brief-people';
import { VendorBadge } from '@/components/ui';
import { dealBrief } from '@/lib/brief';
import { loadCurriculum } from '@/lib/curriculum/load';
import { TIERS, type Tier } from '@/lib/curriculum/schema';
import { buildWarRoomFeed, deriveDealDebts } from '@/lib/deal-debt';
import { tierUnlocked, type Trajectory } from '@/lib/store';

/**
 * The brief inside the room (outside audit 2026-12-06): a rep checks the account, the veto, rival counter,
 * and internal committee Comms pings mid-meeting without leaving it. Opens from the top bar or the B key;
 * while it is open the room takes no keys, so a number pressed while reading never plays a move.
 */
/** Opens the room's brief sheet from elsewhere in the room (the phone's deal ledger). */
export const OPEN_BRIEF = 'dm:open-brief';
export const openBrief = () => window.dispatchEvent(new Event(OPEN_BRIEF));

export function BriefSheet({ trajectory }: { trajectory: Trajectory }) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<'brief' | 'comms'>('brief');
  const [seenCount, setSeenCount] = useState(0);

  const curriculum = loadCurriculum();
  const activeTier: Tier =
    [...TIERS].reverse().find((tier) => tierUnlocked(trajectory, tier)) ?? 1;
  const pings = buildWarRoomFeed(deriveDealDebts(curriculum, trajectory.sessions, activeTier), activeTier);
  const unread = pings.length > seenCount;

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable)) {
        return;
      }
      const key = event.key.toLowerCase();
      if (key === 'b') {
        if (!open && document.querySelector('[role="dialog"], [role="alertdialog"]')) return;
        event.preventDefault();
        event.stopImmediatePropagation();
        setOpen((current) => !current);
      } else if (open) {
        // The room listens on window too: hold its keys while the brief is open.
        event.stopImmediatePropagation();
        if (key === 'escape') setOpen(false);
      }
    };
    // On a phone the bar has no room for the button: the deal ledger opens the brief with this event.
    const onOpen = () => setOpen(true);
    window.addEventListener('keydown', onKey, true);
    window.addEventListener(OPEN_BRIEF, onOpen);
    return () => {
      window.removeEventListener('keydown', onKey, true);
      window.removeEventListener(OPEN_BRIEF, onOpen);
    };
  }, [open]);

  const brief = dealBrief(curriculum, trajectory);
  const faces = briefFaces(curriculum, trajectory, brief);
  const veto = brief.people.find((person) => person.veto);
  const rival = brief.company?.rivals[0];

  const openDrawer = () => {
    setOpen(true);
    if (unread) {
      setTab('comms');
      setSeenCount(pings.length);
    }
  };

  const drawerContent = open ? (
    <div className="fixed inset-0 z-50 flex justify-end" data-no-skip>
      <button type="button" aria-label="Close the brief" className="absolute inset-0 z-40 bg-ink/25 backdrop-blur-sm" onClick={() => setOpen(false)} />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Brief"
        className="relative z-50 flex h-full w-full max-w-column flex-col gap-5 overflow-y-auto border-l border-hairline bg-paper p-6 shadow-float"
      >
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 flex-col gap-1">
                <p className="t-small font-medium text-slate">Brief · {brief.account.industry}</p>
                <h2 className="t-heading font-medium text-ink">{brief.account.name}</h2>
              </div>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close the brief" className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-slate hover:bg-deep">
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {pings.length > 0 && (
              <div className="border-b border-hairline pb-3">
                <div className="segmented inline-flex items-center gap-1" role="tablist" aria-label="Brief views">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={tab === 'brief'}
                    aria-current={tab === 'brief' ? 'page' : undefined}
                    onClick={() => setTab('brief')}
                    className="segmented-item"
                  >
                    Brief
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={tab === 'comms'}
                    aria-current={tab === 'comms' ? 'page' : undefined}
                    onClick={() => {
                      setTab('comms');
                      setSeenCount(pings.length);
                    }}
                    className="segmented-item gap-1.5"
                  >
                    <MessageSquareWarning className="h-3.5 w-3.5" aria-hidden="true" />
                    Comms ({pings.length})
                  </button>
                </div>
              </div>
            )}

            {tab === 'comms' && pings.length > 0 ? (
              <section aria-label="Internal committee comms" className="flex flex-col gap-3">
                <p className="t-small font-medium text-slate">Internal committee signals</p>
                <ul className="cascade flex flex-col gap-3">
                  {pings.map((ping) => (
                    <li
                      key={ping.id}
                      className={`rounded-panel border-l-2 px-4 py-3 ${
                        ping.severity === 'critical'
                          ? 'border-l-leak bg-leak-soft/40'
                          : 'border-l-rule-strong bg-deep/50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-small font-medium text-ink">{ping.fromRole}</span>
                        <span className="text-small font-medium text-slate">{ping.channel}</span>
                      </div>
                      <p className="mt-1 t-small text-charcoal">{ping.body}</p>
                    </li>
                  ))}
                </ul>
              </section>
            ) : (
              <>
                <p className="t-small text-charcoal">{brief.account.situation}</p>
                {veto && (
                  <section aria-label="Veto" className="flex flex-col gap-2 border-t border-hairline pt-4">
                    <ul>
                      <PersonRow person={veto} face={faces[veto.name]} />
                    </ul>
                    {brief.veto.reason && <p className="t-small text-charcoal">{brief.veto.reason}</p>}
                  </section>
                )}
                {brief.company && (
                  <section aria-label="Your narrative" className="flex flex-col gap-1 border-t border-hairline pt-4">
                    <p className="t-small font-medium">Own the narrative</p>
                    <p className="t-small font-medium text-ink">{brief.company.narrative}</p>
                  </section>
                )}
                {rival && (
                  <section aria-label={`vs ${rival.rival.name}`} className="flex flex-col gap-3 border-t border-hairline pt-4">
                    <p className="flex items-center gap-2 t-small font-medium text-ink">
                      <VendorBadge id={rival.rival.id} alt={rival.rival.name} size="sm" />
                      vs {rival.rival.name}
                    </p>
                    <div>
                      <p className="t-small font-medium">Your pivot</p>
                      <p className="mt-1 t-small text-charcoal">{rival.counter}</p>
                    </div>
                    <div>
                      <p className="t-small font-medium">Ask</p>
                      <p className="mt-1 t-small italic text-ink">“{rival.ask}”</p>
                    </div>
                  </section>
                )}
              </>
            )}
      </aside>
    </div>
  ) : null;

  return (
    <>
      <button
        type="button"
        data-no-skip
        onClick={openDrawer}
        aria-label={unread ? `Brief, ${pings.length} committee alerts` : 'Brief'}
        aria-expanded={open}
        aria-keyshortcuts="B"
        title="Brief & War Room Comms (B)"
        className="relative ml-2 hidden min-h-tap shrink-0 items-center gap-1.5 rounded-full border border-hairline bg-paper px-3 t-small font-medium text-ink transition duration-quick ease-settle hover:border-rule-strong active:scale-press sm:flex"
      >
        <FileText className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        <span className="hidden sm:inline">Brief</span>
        {unread && (
          <span className="h-2 w-2 rounded-full bg-ink" aria-hidden="true" />
        )}
      </button>
      {drawerContent && (typeof document !== 'undefined' ? createPortal(drawerContent, document.body) : drawerContent)}
    </>
  );
}
