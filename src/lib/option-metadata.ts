import type { Beat, Move } from './deal-room';
import type { CastSeat } from './role-archetypes';

const VALENCE_RE = /\b(best|right|safe|risky|weak|strong|wrong|elite|good|bad)\b/i;

const INTENT_RULES: Array<[RegExp, string]> = [
  [/\b(budget|cost|price|pricing|discount|commercial|spend|roi|dollar|commit|acv|tcv|A\$|\$)\b/i, 'Commercial scope'],
  [/\b(veto|security|risk|compliance|audit|apra|privacy|governance|policy|legal|sign-?off|approval)\b/i, 'Governance probe'],
  [/\b(timeline|schedule|quarter|month|week|deadline|go-?live|launch|date|phase)\b/i, 'Timeline check'],
  [/\b(who|stakeholder|committee|cfo|cio|ciso|sponsor|champion|board|team|owner|approve)\b/i, 'Stakeholder map'],
  [/\b(integrat|architect|model|data|latency|deploy|cloud|vpc|infra|api|eval|benchmark|stack)\b/i, 'Technical fit'],
  [/\b(next step|pilot|poc|trial|contract|paper|procurement|order form|mutual plan|follow)\b/i, 'Decision path'],
  [/\b(metric|kpi|baseline|volume|hours|save|impact|outcome|measure|target|value)\b/i, 'Value framing']
];

const FALLBACK_INTENTS = [
  'Discovery probe',
  'Alignment check',
  'Scope clarifier',
  'Criteria check',
  'Process check'
] as const;

function hashText(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Derive a neutral, <=3-word intent tag for a move option.
 * Contains zero valence words (N5).
 */
export function intentTagForMove(move: Pick<Move, 'text'>, beat?: Pick<Beat, 'id'>): string {
  for (const [pattern, label] of INTENT_RULES) {
    if (pattern.test(move.text)) return label;
  }
  const idx = hashText(`${beat?.id ?? ''}::${move.text}`) % FALLBACK_INTENTS.length;
  return FALLBACK_INTENTS[idx]!;
}

/**
 * Derive 1+ target stakeholder seat keys that exist in the scene for a move option.
 * Uses neutral name/role matching with deterministic fallback so targeting never leaks the elite option.
 */
export function targetStakeholdersForMove(
  move: Pick<Move, 'text'>,
  seats: Pick<CastSeat, 'key' | 'name' | 'role'>[],
  activeSpeakerKey?: string
): string[] {
  if (seats.length === 0) return [];
  const lower = move.text.toLowerCase();
  const matched: string[] = [];

  for (const seat of seats) {
    const firstName = seat.name.split(' ')[0]?.toLowerCase() ?? '';
    const roleWords = (seat.role || seat.name)
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length >= 4 && !['head', 'chief', 'officer', 'vice', 'president', 'director', 'group', 'lead'].includes(w));

    const nameHit = firstName.length >= 3 && new RegExp(`\\b${firstName}\\b`, 'i').test(lower);
    const roleHit = roleWords.some((w) => new RegExp(`\\b${w}\\b`, 'i').test(lower));
    if (nameHit || roleHit) {
      matched.push(seat.key);
    }
  }

  if (matched.length > 0) return matched.slice(0, 2);
  if (activeSpeakerKey && seats.some((s) => s.key === activeSpeakerKey)) {
    return [activeSpeakerKey];
  }
  const idx = hashText(move.text) % seats.length;
  return [seats[idx]!.key];
}

export function isNeutralIntentTag(tag: string): boolean {
  const words = tag.trim().split(/\s+/).filter(Boolean);
  return words.length >= 1 && words.length <= 3 && !VALENCE_RE.test(tag);
}
