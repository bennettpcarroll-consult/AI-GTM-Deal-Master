import Link from 'next/link';
import { useState, type HTMLAttributes, type ReactNode } from 'react';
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
  lead,
  caption,
  detail,
  tone = 'profit',
  marks
}: {
  value: number;
  max: number;
  label: string;
  /** Said before the caption from sm up: a phone keeps the caption alone, so nothing clips. */
  lead?: string;
  caption?: string;
  detail?: string;
  /** `leak` paints the filled part red: a meeting that ended on a walk-out (Round 14, A-014). */
  tone?: 'profit' | 'leak';
  /** One result a segment, in order, so a mixed meeting shows which moves worked (progression audit, 2026-12-23). */
  marks?: readonly boolean[];
}) {
  const fill = tone === 'leak' ? 'bg-leak' : 'bg-profit';
  const clamped = max <= 0 ? 0 : Math.max(0, Math.min(max, value));
  const percent = max === 0 ? 0 : Math.min(100, Math.round((clamped / max) * 100));
  const segmented = (max > 0 && max <= 6) || (max > 0 && marks?.length === max);
  const count = caption ?? (max > 0 ? `${clamped} of ${max}` : undefined);

  return (
    <div className="flow-progress">
      <div
        className={
          segmented
            ? 'flex h-2 min-w-12 flex-1 items-center gap-1 sm:min-w-16 sm:gap-1.5'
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
                  filled ? (marks ? (marks[idx] ? 'bg-profit' : 'bg-leak') : fill) : 'bg-muted ring-1 ring-inset ring-rule'
                }`}
              />
            );
          })
        ) : (
          <div className={`h-full rounded-full ${fill} transition-[width] duration-bar ease-out`} style={{ width: `${percent}%` }} />
        )}
      </div>
      {count && (
        <span className="text-small font-medium shrink-0 whitespace-nowrap font-medium tabular-nums text-ink">
          {lead && <span className="hidden sm:inline">{lead} · </span>}
          {count}
          {detail && tone !== 'leak' && <span className="hidden font-normal text-slate lg:inline"> · {detail}</span>}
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
    <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-small font-medium ${style.className}`}>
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
    <span className={`inline-flex items-center gap-1.5 t-small font-medium ${verified ? '' : partial ? 'text-ink' : 'text-slate'}`}>
      <Icon className="h-4 w-4" strokeWidth={2.25} aria-hidden="true" />
      {label}
      <span className="sr-only">{verified ? ', proven' : partial ? ', heard' : ', open'}</span>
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
            data-flow-footer=""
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
      <p className="t-small font-medium">{label}</p>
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
              <span className="text-small font-medium leading-tight text-slate">{person.role}</span>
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
      className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1 text-small font-medium ${STATUS_PILL_STYLES[variant]}`}
    >
      {children}
    </span>
  );
}

export function SurfaceCard({
  children,
  variant = 'default',
  pad = true,
  className = '',
  as: Tag = 'section',
  ...rest
}: {
  children: ReactNode;
  variant?: 'default' | 'lit' | 'stage' | 'interstitial' | 'aura-stage' | 'elevated' | 'interactive';
  pad?: boolean;
  className?: string;
  as?: 'section' | 'div';
} & HTMLAttributes<HTMLElement>) {
  const skin =
    variant === 'lit' || variant === 'interstitial' || variant === 'aura-stage'
      ? 'lit-set'
      : variant === 'stage'
        ? 'bg-stagePaper'
        : variant === 'elevated'
          ? 'bg-paper shadow-card'
          : 'bg-paper';
  return (
    <Tag className={`rounded-card border border-hairline ${pad ? 'px-6' : ''} ${skin} ${className}`} {...rest}>
      {children}
    </Tag>
  );
}

export function PageTitle({
  children,
  className = '',
  as: Tag = 'h1',
  ...rest
}: {
  children: ReactNode;
  className?: string;
  as?: 'h1' | 'h2';
} & HTMLAttributes<HTMLHeadingElement>) {
  return (
    <Tag className={`t-page-title text-ink ${className}`} {...rest}>
      {children}
    </Tag>
  );
}

export function SectionTitle({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <h2 className={`t-section-title text-ink ${className}`}>{children}</h2>;
}

/** Sentence case. The kit forbids uppercase kickers, so the tracking carries the eyebrow. */
export function Eyebrow({ children, className = '' }: { children: ReactNode; className?: string }) {
  const tone = /\btext-/.test(className) ? '' : 'text-slate';
  return <p className={`t-eyebrow ${tone} ${className}`}>{children}</p>;
}

export function BuyerQuote({
  children,
  name,
  role,
  embedded = false
}: {
  children: ReactNode;
  name?: string;
  role?: string;
  /** The quote alone, so a parent can add the portrait beside the attribution. */
  embedded?: boolean;
}) {
  const quote = <blockquote className="t-spoken text-ink">“{children}”</blockquote>;
  if (embedded) return quote;
  return (
    <figure className="flex flex-col gap-2">
      {quote}
      {(name || role) && (
        <figcaption className="t-meta text-slate">
          {name && <span className="font-medium text-ink">{name}</span>}
          {role ? `, ${role}` : ''}
        </figcaption>
      )}
    </figure>
  );
}

export function ProofMeter({
  label,
  className = '',
  dots,
  signals,
  bar = false,
  accent
}: {
  /** The curriculum's proven_of line, filled by the caller. */
  label: string;
  className?: string;
  dots?: { key: string; proven: boolean; fresh?: boolean; risk?: boolean }[];
  /** Named signals for a live rail. Proven is emerald. At risk is the leak red. */
  signals?: { id: string; dimension: string; value: string; state: 'open' | 'at-risk' | 'proven' }[];
  /** Render the 8-segment enterprise Deal Center bar beneath the label instead of inline dots. */
  bar?: boolean;
  /** Optional category accent token (from CATEGORY_COLOR) for proven segments in bar mode. */
  accent?: string;
}) {
  const tone = { proven: 'border-profit bg-profit-soft text-profit-ink', 'at-risk': 'border-leak bg-leak-soft text-leak-ink', open: 'border-hairline bg-paper text-slate' };
  if (bar && dots) {
    return (
      <span data-proof-meter="" className={`flex w-full flex-col gap-1.5 ${className}`}>
        <span className="t-body font-medium tabular-nums text-ink">{label}</span>
        <span className="flex w-full items-center gap-1" aria-hidden="true">
          {dots.map((dot) => (
            <span
              key={dot.key}
              style={dot.proven && accent ? { backgroundColor: accent } : undefined}
              className={`h-1.5 flex-1 rounded-full transition-colors duration-quick ${
                dot.proven ? (accent ? '' : 'bg-profit') : dot.risk ? 'bg-leak' : 'bg-muted'
              } ${dot.fresh ? 'animate-pop' : ''}`}
            />
          ))}
        </span>
      </span>
    );
  }
  return (
    <span data-proof-meter="" className={`inline-flex flex-wrap items-center gap-2 ${className}`}>
      {signals?.map((signal) => (
        <span key={signal.id} data-signal={signal.id} data-signal-state={signal.state} className={`rounded-full border px-3 py-1 t-meta font-medium ${tone[signal.state]}`}>
          {signal.dimension} · {signal.value}
        </span>
      ))}
      {dots && (
        <span className="flex items-center gap-1.5" aria-hidden="true">
          {dots.map((dot) => (
            <span
              key={dot.key}
              className={`h-2 w-2 rounded-full ${dot.proven ? 'bg-profit' : dot.risk ? 'bg-leak' : 'border border-rule-strong bg-paper'} ${dot.fresh ? 'animate-pop' : ''}`}
            />
          ))}
        </span>
      )}
      <span className="t-meta font-medium tabular-nums text-ink">
        {label}
      </span>
    </span>
  );
}

export function TopBarControl({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <span className={`inline-flex h-control shrink-0 items-center whitespace-nowrap ${className}`}>{children}</span>;
}

export function ProgressionRow({ active, className = '', style, children }: { active: boolean; className?: string; style?: HTMLAttributes<HTMLDivElement>['style']; children: ReactNode }) {
  return (
    <div data-progression={active ? 'active' : 'idle'} style={style} className={`flex w-full items-center gap-4 border px-4 ${active ? 'path-node-lit rounded-panel border-tableHairline py-3' : 'border-transparent py-1'} ${className}`}>
      {children}
    </div>
  );
}

export function StakeholderBadge({
  name,
  role,
  variant = 'inline-meta'
}: {
  name: string;
  role?: string;
  variant?: 'huddle' | 'seat-compact' | 'seat-active' | 'inline-meta';
}) {
  if (variant === 'seat-compact') {
    return (
      <span className="min-w-0">
        <span data-seat-name="" className="block whitespace-nowrap t-meta font-medium text-ink">{name}</span>
        {role && <span className="block break-words t-eyebrow text-slate">{role}</span>}
      </span>
    );
  }
  if (variant === 'seat-active' || variant === 'huddle') {
    return (
      <span className="min-w-0">
        <span data-seat-name="" className="block break-words t-section-title text-ink">{name}</span>
        {role && <span className="mt-0.5 block break-words t-meta text-slate">{role}</span>}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-2">
      <span className="t-meta font-medium text-ink">{name}</span>
      {role && <span className="t-eyebrow text-slate">{role}</span>}
    </span>
  );
}

export function DebriefHeader({ status, title, tone = 'ink' }: { status: string; title: string; tone?: 'profit' | 'leak' | 'ink' }) {
  const color = tone === 'profit' ? 'text-profit-ink' : tone === 'leak' ? 'text-leak-ink' : 'text-ink';
  return (
    <div data-debrief-header="" className="flex flex-col gap-2">
      <Eyebrow className={color}>{status}</Eyebrow>
      <h1 className="t-page-title font-medium text-ink">{title}</h1>
    </div>
  );
}

/** The huddle's two columns share one top edge: the objective on the left, the pick on the right. */
export function HuddleSplitLayout({ pick, children }: { pick?: ReactNode; children: ReactNode }) {
  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
      <div className="flex min-w-0 flex-col gap-6 lg:col-span-7">{children}</div>
      {pick && (
        <div data-huddle-pick="" className="flex min-w-0 flex-col justify-start gap-4 border-t border-tableHairline pt-5 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
          {pick}
        </div>
      )}
    </div>
  );
}

/**
 * Shared right-anchored slide-over drawer chrome (Wave 3): one backdrop, border, shadow,
 * header rhythm, and 44px close button across BriefSheet and TeamAsideDrawer.
 */
export function DrawerShell({
  ariaLabel,
  closeLabel = 'Close drawer',
  onClose,
  header,
  headerRight,
  maxWidthClass = 'max-w-column',
  surfaceClass = 'bg-paper',
  bodyClass = 'flex flex-1 flex-col gap-5 overflow-y-auto p-6',
  side = 'right',
  children
}: {
  ariaLabel: string;
  closeLabel?: string;
  onClose: () => void;
  header: ReactNode;
  headerRight?: ReactNode;
  maxWidthClass?: string;
  surfaceClass?: string;
  bodyClass?: string;
  /** The edge it slides from: the edge of the control that opens it (2026-12-20: Brief opens from the left). */
  side?: 'left' | 'right';
  children: ReactNode;
}) {
  // A glance down at your notes, not leaving the room (2026-12-20, playthrough audit): a light scrim, no blur, so the
  // table stays readable behind the drawer.
  return (
    <div className={`fixed inset-0 z-50 flex ${side === 'left' ? 'justify-start' : 'justify-end'}`} data-no-skip>
      <button
        type="button"
        aria-label={closeLabel}
        className="absolute inset-0 z-40 bg-ink/10"
        onClick={onClose}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={ariaLabel}
        className={`relative z-50 flex h-full w-full ${maxWidthClass} flex-col ${side === 'left' ? 'border-r' : 'border-l'} border-hairline ${surfaceClass} shadow-float`}
      >
        <div className="flex items-center justify-between gap-3 border-b border-tableHairline px-5 py-3">
          <div className="flex min-w-0 flex-1 items-center gap-2">{header}</div>
          <div className="flex shrink-0 items-center gap-2">
            {headerRight}
            <button
              type="button"
              onClick={onClose}
              aria-label={closeLabel}
              className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-slate transition hover:bg-deep hover:text-ink"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
        <div className={bodyClass}>{children}</div>
      </aside>
    </div>
  );
}


