import {
  Bot,
  Briefcase,
  Compass,
  Cpu,
  Database,
  Gauge,
  Landmark,
  Scale,
  Stethoscope,
  Code,
  ShoppingBag,
  Sparkles,
  Target,
  Umbrella,
  Workflow,
  ChartLine,
  Wallet,
  ListChecks,
  Route,
  PenLine,
  Flame,
  UserCheck,
  Swords,
  Signature,
  Search,
  MessageCircleQuestion,
  Ear,
  Handshake,
  Shield,
  ShieldCheck,
  CalendarCheck,
  Presentation,
  Users,
  MessageSquareText,
  Calculator,
  Hourglass,
  Coins,
  Milestone,
  TrendingUp,
  Receipt,
  Sprout,
  Newspaper,
  Lightbulb,
  Flag,
  GraduationCap,
  type LucideIcon
} from 'lucide-react';
import type { CSSProperties } from 'react';
import type { GlyphId, SignalId } from '@/lib/curriculum/schema';

const GLYPHS: Record<GlyphId, LucideIcon> = {
  cpu: Cpu,
  sparkles: Sparkles,
  database: Database,
  workflow: Workflow,
  bot: Bot,
  landmark: Landmark,
  'shopping-bag': ShoppingBag,
  umbrella: Umbrella,
  scale: Scale,
  stethoscope: Stethoscope,
  code: Code,
  compass: Compass,
  target: Target,
  gauge: Gauge,
  briefcase: Briefcase,
  'chart-line': ChartLine,
  wallet: Wallet,
  'list-checks': ListChecks,
  route: Route,
  'pen-line': PenLine,
  signature: Signature,
  flame: Flame,
  'user-check': UserCheck,
  swords: Swords,
  search: Search,
  'message-circle-question': MessageCircleQuestion,
  ear: Ear,
  handshake: Handshake,
  shield: Shield,
  'shield-check': ShieldCheck,
  'calendar-check': CalendarCheck,
  presentation: Presentation,
  users: Users,
  'message-square-text': MessageSquareText,
  calculator: Calculator,
  hourglass: Hourglass,
  coins: Coins,
  milestone: Milestone,
  'trending-up': TrendingUp,
  receipt: Receipt,
  sprout: Sprout,
  newspaper: Newspaper,
  lightbulb: Lightbulb,
  flag: Flag,
  'graduation-cap': GraduationCap
};

/** One stroke weight for the whole set; path nodes pass a slightly heavier one to read at a glance. */
export function Glyph({ name, className = 'h-5 w-5', strokeWidth = 1.75 }: { name: GlyphId; className?: string; strokeWidth?: number }) {
  const Icon = GLYPHS[name];
  return <Icon className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
}

/** A soft rounded tile holding a glyph or icon. The standard way to put a symbol next to text. */
export function IconTile({
  children,
  tint,
  color,
  size = 'md',
  decorative = true
}: {
  children: React.ReactNode;
  tint: string;
  color: string;
  size?: 'sm' | 'md' | 'lg';
  /** False when the tile holds an image with its own alt text. Glyphs stay hidden. */
  decorative?: boolean;
}) {
  const box = size === 'lg' ? 'h-16 w-16 rounded-bubble' : size === 'sm' ? 'h-9 w-9 rounded-tile' : 'h-12 w-12 rounded-panel';
  const style: CSSProperties = { background: tint, color };
  return (
    <span className={`grid shrink-0 place-items-center overflow-hidden ${box}`} style={style} {...(decorative ? { 'aria-hidden': true as const } : {})}>
      {children}
    </span>
  );
}

const SIGNAL_ICONS: Record<SignalId, LucideIcon> = {
  metrics: ChartLine,
  economic_buyer: Wallet,
  decision_criteria: ListChecks,
  decision_process: Route,
  paper_process: PenLine,
  identify_pain: Flame,
  champion: UserCheck,
  competition: Swords
};

export function SignalIcon({ signal, className = 'h-5 w-5' }: { signal: SignalId; className?: string }) {
  const Icon = SIGNAL_ICONS[signal];
  return <Icon className={className} strokeWidth={1.75} aria-hidden="true" />;
}
