/**
 * Duplication audit across the 30 paths (5 layers x 6 verticals).
 * Plays every drill on every path with four move strategies and collects every line the learner
 * sees: buyer lines and the moves on offer. Then it measures how much of each path is shared
 * with other layers, how many near-duplicates cross layers, how often generic risk themes recur,
 * and how often a line comes back in a later pillar of the same path.
 *
 * Run: pnpm tsx scripts/duplication-audit.ts [--json out.json]
 */
import { writeFileSync } from 'node:fs';
import '../src/lib/curriculum/full';
import { loadCurriculum } from '../src/lib/curriculum/load';
import { CLUSTER_IDS, TIERS, VERTICAL_IDS, type ClusterId, type VerticalId } from '../src/lib/curriculum/schema';
import { NEAR_DUPLICATE, overlap } from '../src/lib/curriculum/similarity';
import { chooseMove, currentBeat, roomDone, setUpRoom, type MoveKind } from '../src/lib/deal-room';

const curriculum = loadCurriculum();
const STRATS: ((attempts: number) => MoveKind)[] = [() => 'elite', (a) => (a === 0 ? 'weak' : 'elite'), (a) => (a === 0 ? 'trap' : 'elite')];

type Line = { text: string; role: 'buyer' | 'elite' | 'distractor'; tier: number };

/** Lines from the shared skill playbook and room rules. They are layer-neutral by design, so they are counted apart. */
const PLAYBOOK = new Set<string>();
const collect = (value: unknown): void => {
  if (typeof value === 'string') PLAYBOOK.add(value);
  else if (Array.isArray(value)) value.forEach(collect);
  else if (value && typeof value === 'object') Object.values(value).forEach(collect);
};
curriculum.skills.forEach((skill) => collect([skill.talk_track, skill.rep]));
collect(curriculum.room);

function pathLines(clusterId: ClusterId, verticalId: VerticalId): Line[] {
  const out: Line[] = [];
  for (const tier of TIERS) {
    for (const drillIndex of [0, 1, 2]) {
      for (const strat of STRATS) {
        const { rc, state } = setUpRoom(curriculum, { clusterId, verticalId, tier, mode: 'drill', drillIndex });
        let rs = state;
        for (let step = 0; step < 120 && !roomDone(rs); step += 1) {
          const beat = currentBeat(rc, rs)!;
          for (const move of beat.moves) out.push({ text: move.text, role: move.kind === 'elite' ? 'elite' : 'distractor', tier });
          const want = strat(rs.attempts);
          const index = beat.moves.findIndex((move) => move.kind === want);
          rs = chooseMove(rc, rs, index >= 0 ? index : 0).state;
        }
        for (const turn of rs.sim.turns) if (turn.speaker === 'buyer') out.push({ text: turn.content, role: 'buyer', tier });
        out.forEach((line) => {
          if (PLAYBOOK.has(line.text)) line.role = 'distractor';
        });
      }
    }
  }
  return out;
}

const tokens = (text: string) => new Set(text.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter((word) => word.length > 2));
export function jaccard(a: string, b: string): number {
  const x = tokens(a);
  const y = tokens(b);
  let both = 0;
  for (const word of x) if (y.has(word)) both += 1;
  return both / (x.size + y.size - both || 1);
}

const THEMES: Record<string, RegExp> = {
  'zero retention / ZDR': /zero (data )?retention|\bzdr\b/i,
  'encryption keys / BYOK': /\bkeys\b|bring-your-own|byok/i,
  'audit logs': /audit logs?/i,
  'sub-processors': /sub-processor/i,
  'no training on our data': /train(s|ing)? on (our|it)|no-training|never trains/i
};

const paths = CLUSTER_IDS.flatMap((c) => VERTICAL_IDS.map((v) => ({ c, v, lines: pathLines(c, v) })));
const pct = (n: number, d: number) => Math.round((1000 * n) / (d || 1)) / 10;

// 1. Account lines (buyer lines and elite moves) shared word for word with another layer in the same vertical.
const accountSets = new Map(paths.map((p) => [`${p.c}__${p.v}`, new Set(p.lines.filter((l) => l.role !== 'distractor').map((l) => l.text))]));
let sharedTotal = 0;
let accountTotal = 0;
const perLayer: Record<string, { shared: number; total: number }> = {};
for (const p of paths) {
  const mine = accountSets.get(`${p.c}__${p.v}`)!;
  const others = new Set(CLUSTER_IDS.filter((c) => c !== p.c).flatMap((c) => [...accountSets.get(`${c}__${p.v}`)!]));
  const shared = [...mine].filter((text) => others.has(text)).length;
  sharedTotal += shared;
  accountTotal += mine.size;
  perLayer[p.c] ??= { shared: 0, total: 0 };
  perLayer[p.c]!.shared += shared;
  perLayer[p.c]!.total += mine.size;
}

// 2. Near-duplicate pairs of account lines across layers (any vertical), Jaccard >= 0.6, not identical.
const unique = [...new Map(paths.flatMap((p) => [...accountSets.get(`${p.c}__${p.v}`)!].map((text) => [`${p.c}|${text}`, { c: p.c, text }]))).values()];
let near = 0;
// Same pairs on content words only (similarity.ts), which ignores the probe scaffolding every MEDDPICC question shares.
let nearContent = 0;
for (let i = 0; i < unique.length; i += 1) {
  for (let j = i + 1; j < unique.length; j += 1) {
    const a = unique[i]!;
    const b = unique[j]!;
    if (a.c === b.c || a.text === b.text) continue;
    if (jaccard(a.text, b.text) >= 0.6) near += 1;
    if (overlap(a.text, b.text) >= NEAR_DUPLICATE) nearContent += 1;
  }
}

// 3. Generic risk themes: on how many of the 30 paths does each one surface in the room?
const themes = Object.fromEntries(
  Object.entries(THEMES).map(([name, re]) => {
    const hit = paths.filter((p) => p.lines.some((l) => l.role !== 'distractor' && re.test(l.text)));
    return [name, { paths: hit.length, layers: new Set(hit.map((p) => p.c)).size }];
  })
);

// 4. Within a path: account lines that come back in a later pillar.
let pillarRepeats = 0;
let pillarTotal = 0;
for (const p of paths) {
  const firstTier = new Map<string, number>();
  for (const l of p.lines.filter((x) => x.role !== 'distractor')) if (!firstTier.has(l.text)) firstTier.set(l.text, l.tier);
  pillarTotal += firstTier.size;
  const repeated = new Set(p.lines.filter((l) => l.role !== 'distractor' && firstTier.get(l.text)! < l.tier).map((l) => l.text));
  pillarRepeats += repeated.size;
}

const report = {
  account_lines: accountTotal,
  shared_with_another_layer: { lines: sharedTotal, pct: pct(sharedTotal, accountTotal) },
  by_layer: Object.fromEntries(Object.entries(perLayer).map(([c, v]) => [c, pct(v.shared, v.total)])),
  near_duplicate_pairs_across_layers: near,
  near_duplicate_pairs_on_content_words: nearContent,
  themes,
  repeated_in_a_later_pillar: { lines: pillarRepeats, pct: pct(pillarRepeats, pillarTotal) }
};
console.log(JSON.stringify(report, null, 2));
const out = process.argv.indexOf('--json');
if (out > 0 && process.argv[out + 1]) writeFileSync(process.argv[out + 1]!, JSON.stringify(report, null, 2));
