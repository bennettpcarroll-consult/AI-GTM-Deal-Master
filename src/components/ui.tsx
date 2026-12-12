import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import { Award, Blocks, ChevronLeft, Circle, CircleCheck, CircleDot, X } from 'lucide-react';
import type { Mastery } from '@/lib/skills';
import { logoFor, publicAsset, tileMark } from '@/lib/logos';

/**
 * A clearly defined progress track (U5). Progress is profit green everywhere, matching completed steps on the path.
 * Discrete flows of up to 6 steps render distinct bordered segments so every step's boundary is legible; longer
 * flows render a continuous bordered track. The step or move count stays tethered right beside the track.
 */
export function ProgressBar({
  value,
  max,
  label,
  caption,
  detail
}: {
  value: number;
  max: number;
  label: string;
  caption?: string;
  detail?: string;
}) {
  const clamped = max <= 0 ? 0 : Math.max(0, Math.min(max, value));
  const percent = max === 0 ? 0 : Math.min(100, Math.round((clamped / max) * 100));
  const segmented = max > 0 && max <= 6;
  const count = caption ?? (max > 0 ? `${clamped} of ${max}` : undefined);

  return (
    <div className="flow-progress">
      <div
        className={
          segmented
            ? 'flex h-2 min-w-16 flex-1 items-center gap-1.5'
            : 'h-2 min-w-16 flex-1 overflow-hidden rounded-full bg-muted ring-1 ring-inset ring-rule'
        }
        role="progressbar"
        aria-label={label}
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={max}
      >
        {segmented ? (
          Array.from({ length: max }, (_, idx) => {
            const filled = idx < clamped;
            return (
              <span
                key={idx}
                className={`h-full flex-1 rounded-full transition-colors duration-bar ease-out ${
                  filled ? 'bg-profit' : 'bg-muted ring-1 ring-inset ring-rule'
                }`}
              />
            );
          })
        ) : (
          <div className="h-full rounded-full bg-profit transition-[width] duration-bar ease-out" style={{ width: `${percent}%` }} />
        )}
      </div>
      {count && (
        <span className="t-chip shrink-0 whitespace-nowrap font-medium tabular-nums text-ink">
          {count}
          {detail && <span className="hidden font-normal text-slate lg:inline"> · {detail}</span>}
        </span>
      )}
    </div>
  );
}

const MASTERY_STYLE = {
  1: { label: 'Not started', icon: Circle, className: 'bg-deep text-slate' },
  2: { label: 'Practiced', icon: CircleDot, className: 'bg-deep text-charcoal' },
  3: { label: 'Proven', icon: CircleCheck, className: 'bg-profit-soft text-profit-ink' },
  4: { label: 'Certified', icon: Award, className: 'bg-ink text-white' }
} as const;

/** Skill mastery as a word plus a symbol. Replaces bar meters, which read as an unexplained gauge. */
export function MasteryBadge({ level }: { level: Mastery }) {
  const style = MASTERY_STYLE[level];
  const Icon = style.icon;
  return (
    <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 t-chip font-medium ${style.className}`}>
      <Icon className="h-3.5 w-3.5" strokeWidth={2.25} aria-hidden="true" />
      {style.label}
    </span>
  );
}

/** A signal's live state in the room: open, partial (buyer hinted) or verified (buyer said it). */
export function SignalState({ bars, label }: { bars: number; label: string }) {
  const verified = bars === 4;
  const partial = bars === 3;
  const Icon = verified ? CircleCheck : partial ? CircleDot : Circle;
  return (
    <span className={`inline-flex items-center gap-1.5 t-small font-medium ${verified ? 'text-profit-ink' : partial ? 'text-ink' : 'text-slate'}`}>
      <Icon className="h-4 w-4" strokeWidth={2.25} aria-hidden="true" />
      {label}
      <span className="sr-only">{verified ? ', verified' : partial ? ', partial' : ', open'}</span>
    </span>
  );
}

export function StepBar({
  exitHref,
  onBack,
  value = 0,
  max = 0,
  label = 'Progress',
  caption,
  detail,
  center,
  right
}: {
  exitHref?: string;
  onBack?: () => void;
  value?: number;
  max?: number;
  label?: string;
  caption?: string;
  detail?: string;
  center?: ReactNode;
  right?: ReactNode;
}) {
  return (
    <div className="flow-bar border-b border-hairline">
      <div className="flow-bar-left">
        {onBack ? (
          <button type="button" onClick={onBack} aria-label="Back" className="-ml-icon-inset grid h-11 w-11 shrink-0 place-items-center rounded-full text-slate hover:bg-deep lg:hover:bg-paper">
            <ChevronLeft className="h-6 w-6" aria-hidden="true" />
          </button>
        ) : exitHref ? (
          <Link href={exitHref} aria-label="Close" className="-ml-icon-inset grid h-11 w-11 shrink-0 place-items-center rounded-full text-slate hover:bg-deep lg:hover:bg-paper">
            <X className="h-6 w-6" aria-hidden="true" />
          </Link>
        ) : (
          <span className="w-2 shrink-0" aria-hidden="true" />
        )}
      </div>
      <div className="flow-bar-center">
        {center ?? <ProgressBar value={value} max={max} label={label} caption={caption} detail={detail} />}
      </div>
      <div className="flow-bar-right">
        {right ?? <span className="w-11 shrink-0 lg:hidden" aria-hidden="true" />}
      </div>
    </div>
  );
}

/** How a flow uses the frame. `column` keeps the 560 measure at every width until that screen's own story. */
export type FrameLayout = 'column' | 'board' | 'stage' | 'split';

/**
 * A focused flow. Below `lg`, and for any screen that has not adopted a layout, this is the 560 column.
 * From `lg`, an adopted layout (`board`, `stage`, `split`) uses the 1440 frame. The page can grow and
 * scroll: nothing is locked to the viewport height, so 200% zoom and long lines still reflow.
 */
export function FocusScreen({
  top,
  children,
  footer,
  layout = 'column',
  pinFooter = false,
  drillShell = false
}: {
  top: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  layout?: FrameLayout;
  /** Keep the action rail at the foot of the frame on desktop too, so it never moves between steps of uneven height. */
  pinFooter?: boolean;
  /** Live Deal Room 100dvh 4-row desktop grid (zero vertical scroll, CLS = 0.000). */
  drillShell?: boolean;
}) {
  const adopted = layout !== 'column';
  return (
    <div className={drillShell ? 'min-h-dvh w-full bg-paper lg:bg-canvasPaper' : adopted ? 'min-h-dvh w-full bg-paper lg:bg-deep' : 'min-h-dvh w-full bg-paper'}>
      <div
        data-frame=""
        data-layout={layout}
        className={
          drillShell
            ? 'drill-shell mx-auto flex min-h-dvh w-full max-w-page flex-col px-5 pb-6 pt-4 sm:px-8'
            : adopted
              ? 'mx-auto flex min-h-dvh w-full max-w-page flex-col px-5 pb-6 pt-4 sm:px-8 lg:px-10 xl:px-16'
              : 'mx-auto flex min-h-dvh w-full max-w-column flex-col px-5 pb-6 pt-4'
        }
      >
        {top}
        <div
          className={
            drillShell
              ? 'drill-shell-body flex flex-1 flex-col'
              : `flex flex-1 flex-col ${footer ? (adopted ? (pinFooter ? 'pb-6 lg:pb-2' : 'pb-6 lg:flex-none lg:pb-2') : 'pb-6') : ''}`
          }
          {...(adopted ? {} : { 'data-measure': '' })}
        >
          {children}
        </div>
        {footer && (
          <div
            data-room-footer={layout === 'stage' ? '' : undefined}
            className={`sticky bottom-0 pb-1 pt-3 ${adopted ? 'bg-paper shadow-fade lg:bg-deep lg:pb-6 lg:pt-2 lg:shadow-none' : '-mx-5 bg-paper px-5 shadow-fade'}`}
          >
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Who is in the room: initials, name and role, two to a row. Replaces a sentence that listed the
 * same names the setting already used. A returning buyer is marked, so "meet" only means new faces.
 */
export function PeopleGrid({ people, color, tint, label }: { people: { name: string; role: string; back?: boolean }[]; color: string; tint: string; label: string }) {
  if (people.length === 0) return null;
  return (
    <section className="flex flex-col gap-3" aria-label={label}>
      <p className="t-label">{label}</p>
      <ul className="grid grid-cols-1 gap-x-3 gap-y-3 sm:grid-cols-2 lg:grid-cols-1">
        {people.map((person) => (
          <li key={person.name} className="flex min-w-0 items-center gap-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full t-small font-medium" style={{ background: tint, color }} aria-hidden="true">
              {person.name
                .split(' ')
                .map((part) => part[0])
                .join('')
                .slice(0, 2)}
            </span>
            <span className="flex min-w-0 flex-col">
              <span className="t-body font-medium leading-tight text-ink">
                {person.name}
                {person.back && <span className="font-normal text-slate"> · back</span>}
              </span>
              <span className="t-chip leading-tight text-slate">{person.role}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Loading({ text = 'Loading…' }: { text?: string }) {
  return (
    <div data-frame="" data-layout="column" className="mx-auto grid min-h-dvh w-full max-w-column place-items-center px-5 lg:max-w-page">
      <p className="t-small" data-measure="">
        {text}
      </p>
    </div>
  );
}

/**
 * A grouped list: a short caps label, then rows in one bordered panel split by hairlines.
 * The one pattern for hub screens (Skills, Settings), so lists read as a set, not a stack of cards.
 */
export function ListGroup({ label, right, className = 'mt-8', children }: { label: ReactNode; right?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <section className={`flex flex-col gap-3 ${className}`}>
      <div className="flex items-center justify-between gap-3 px-1">
        <h2 className="t-label flex items-center gap-2">{label}</h2>
        {right && <span className="t-small font-medium tabular-nums">{right}</span>}
      </div>
      <div className="divide-y divide-hairline overflow-hidden rounded-panel border border-hairline bg-paper shadow-sm">{children}</div>
    </section>
  );
}

/** One row of a ListGroup: a title on the left, a short value or symbol on the right. */
export const LIST_ROW = 'flex min-h-14 w-full items-center gap-3 px-4 py-3 text-left t-body font-medium text-ink';

export function DealAwardPlaque({
  title,
  subtitle,
  assetSrc,
  status,
  progressText,
}: {
  title: string;
  subtitle: string;
  assetSrc: string;
  status: 'complete' | 'active' | 'locked';
  progressText?: string;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const frameClass =
    status === 'complete'
      ? 'border-award-complete-border bg-award-complete-bg'
      : status === 'locked'
        ? 'border-dashed border-award-locked-border bg-award-locked-bg'
        : 'border-hairline bg-paper';

  return (
    <div className={`flex items-center gap-4 rounded-panel border p-4 transition ${frameClass}`}>
      <div className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-tile border border-hairline bg-paper">
        {!imgFailed ? (
          <img
            src={assetSrc}
            alt={title}
            className="award-illustration h-12 w-12 object-contain"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <span className="t-label text-slate">{status === 'locked' ? 'Locked' : status === 'complete' ? 'Won' : 'Active'}</span>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="t-small font-medium text-ink">{title}</p>
        <p className="t-chip text-slate">{subtitle}</p>
      </div>
      {progressText && (
        <span className="t-chip shrink-0 font-medium tabular-nums text-award-complete-ink">
          {progressText}
        </span>
      )}
    </div>
  );
}

export function PresidentsClubVault({
  closedWonCount,
  assetSrc,
  stage,
  remaining,
}: {
  closedWonCount: number;
  assetSrc: string;
  stage: 'blueprint' | 'progress' | 'qualified';
  remaining: number;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const headline =
    stage === 'qualified'
      ? "President's Club Qualified"
      : stage === 'progress'
        ? `${remaining} more Closed Won to qualify`
        : 'Close 3 deals to unlock President’s Club';

  return (
    <div className="vault-parchment-wash flex items-center justify-between gap-4 rounded-card border border-award-vault-gold-soft p-5 shadow-sm">
      <div className="min-w-0">
        <p className="t-label text-award-vault-gold">President’s Club Vault</p>
        <p className="mt-1 t-heading text-ink">{headline}</p>
        <p className="mt-1 t-small text-slate tabular-nums">
          {closedWonCount} Closed Won
        </p>
      </div>
      <div className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-tile border border-award-vault-gold-soft bg-paper">
        {!imgFailed ? (
          <img
            src={assetSrc}
            alt="President's Club Vault"
            className="award-illustration h-14 w-14 object-contain"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <span className="t-label text-award-vault-gold">{closedWonCount}/3</span>
        )}
      </div>
    </div>
  );
}

export function VendorBadge({
  id,
  src,
  alt,
  size = 'md'
}: {
  id?: string;
  src?: string;
  alt: string;
  size?: 'sm' | 'md';
}) {
  const [failed, setFailed] = useState(false);
  const resolvedSrc = src ?? (() => {
    if (!id) return undefined;
    const logo = logoFor(id, alt);
    const mark = logo ? tileMark(logo, false) : undefined;
    return mark ? publicAsset(mark.src) : undefined;
  })();
  const boxClass = size === 'sm' ? 'h-7 w-7' : 'h-8 w-8';
  const imgClass = size === 'sm' ? 'h-4 w-4' : 'h-5 w-5';

  return (
    <span className={`inline-flex shrink-0 items-center justify-center rounded-tile border border-hairline bg-deep/40 ${boxClass}`}>
      {resolvedSrc && !failed ? (
        <img
          src={resolvedSrc}
          alt={alt}
          className={`${imgClass} object-contain`}
          onError={() => setFailed(true)}
        />
      ) : (
        // A rival with no mark is the status quo the team already runs (built-in search, home-built, open weights):
        // one neutral glyph, never a letter monogram (audit 2026-12-05).
        <Blocks className={`${imgClass} text-slate`} strokeWidth={1.5} aria-hidden="true" />
      )}
    </span>
  );
}

type StatusPillVariant = 'neutral' | 'won' | 'prestige' | 'risk';

const STATUS_PILL_STYLES: Record<StatusPillVariant, string> = {
  neutral: 'border-hairline bg-deep/50 text-slate',
  won: 'border-award-complete-border bg-profit-soft text-profit-ink',
  prestige: 'border-award-vault-gold-soft bg-award-vault-bg text-award-vault-gold',
  risk: 'border-leak/30 bg-leak-soft text-leak-ink',
};

export function StatusPill({
  children,
  variant = 'neutral',
}: {
  children: ReactNode;
  variant?: StatusPillVariant;
}) {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1 t-chip font-medium ${STATUS_PILL_STYLES[variant]}`}
    >
      {children}
    </span>
  );
}

/**
 * Unified Editorial Ink & Atelier primary CTA button or link (solid tableInkBorder fill, canvasPaper text).
 * Pass `enterHint` when keyboard Enter advance is active on the screen.
 */
export function PrimaryInkButton({
  href,
  onClick,
  disabled,
  autoFocus,
  enterHint = false,
  size = 'md',
  className = '',
  children,
}: {
  href?: string;
  onClick?: () => void;
  disabled?: boolean;
  autoFocus?: boolean;
  enterHint?: boolean;
  size?: 'md' | 'sm';
  className?: string;
  children: ReactNode;
}) {
  const classes = `btn-primary ${size === 'sm' ? 'btn-small' : ''} ${className}`.trim();
  const content = (
    <>
      {children}
      {enterHint && (
        <span className="hidden rounded-xs bg-canvasPaper/15 px-1.5 py-0.5 t-chip text-canvasPaper sm:inline">
          Enter
        </span>
      )}
    </>
  );
  if (href) {
    return (
      <Link href={href} className={classes}>
        {content}
      </Link>
    );
  }
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      autoFocus={autoFocus}
      className={classes}
    >
      {content}
    </button>
  );
}
