import {
  ChartLine,
  Flame,
  ListChecks,
  PenLine,
  Route,
  Swords,
  UserCheck,
  Wallet,
  type LucideIcon
} from 'lucide-react';
import type { SignalId } from '@/lib/curriculum/schema';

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
