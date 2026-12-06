'use client';

import { useEffect, useState } from 'react';
import { FileText, X } from 'lucide-react';
import { PersonRow, briefFaces } from '@/components/brief/brief-people';
import { VendorBadge } from '@/components/ui';
import { dealBrief } from '@/lib/brief';
import { loadCurriculum } from '@/lib/curriculum/load';
import type { Trajectory } from '@/lib/store';

/**
 * The brief inside the room (outside audit 2026-12-06): a rep checks the account, the veto and the counter to the rival
 * in this deal mid-meeting without leaving it. Opens from the top bar or the B key; while it is open the room takes no
 * keys, so a number pressed while reading never plays a move. Nothing here grades or hints at a beat.
 */
/** Opens the room's brief sheet from elsewhere in the room (the phone's deal ledger). */
export const OPEN_BRIEF = 'dm:open-brief';
export const openBrief = () => window.dispatchEvent(new Event(OPEN_BRIEF));

export function BriefSheet({ trajectory }: { trajectory: Trajectory }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const key = event.key.toLowerCase();
      if (key === 'b') {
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

  const curriculum = loadCurriculum();
  const brief = dealBrief(curriculum, trajectory);
  const faces = briefFaces(curriculum, trajectory, brief);
  const veto = brief.people.find((person) => person.veto);
  const rival = brief.company?.rivals[0];

  return (
    <>
      <button
        type="button"
        data-no-skip
        onClick={() => setOpen(true)}
        aria-label="Brief"
        aria-expanded={open}
        aria-keyshortcuts="B"
        title="Brief (B)"
        className="ml-2 hidden min-h-tap shrink-0 items-center gap-1.5 rounded-full border border-hairline bg-paper px-3 t-small font-medium text-ink transition hover:border-rule-strong sm:flex"
      >
        <FileText className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        <span className="hidden sm:inline">Brief</span>
      </button>
      {open && (
        <div className="fixed inset-0 z-50 flex justify-end" data-no-skip>
          <button type="button" aria-label="Close the brief" className="absolute inset-0 bg-ink/20" onClick={() => setOpen(false)} />
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Brief"
            className="relative flex h-full w-full max-w-column animate-rise flex-col gap-5 overflow-y-auto border-l border-hairline bg-paper p-6 shadow-float"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 flex-col gap-1">
                <p className="t-label text-slate">Brief · {brief.account.industry}</p>
                <h2 className="t-heading font-medium text-ink">{brief.account.name}</h2>
              </div>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close the brief" className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-slate hover:bg-deep">
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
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
                <p className="t-label text-profit-ink">Own the narrative</p>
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
                  <p className="t-label text-profit-ink">Your pivot</p>
                  <p className="mt-1 t-small text-charcoal">{rival.counter}</p>
                </div>
                <div>
                  <p className="t-label">Ask</p>
                  <p className="mt-1 t-small italic text-ink">“{rival.ask}”</p>
                </div>
              </section>
            )}
          </aside>
        </div>
      )}
    </>
  );
}
