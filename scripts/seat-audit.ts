/**
 * Seat audit: how company-specific each company path really is (Benney, 2026-11-30: "diverse competitors
 * cannot run the same generic pitch"). Plays every drill of every company path with three move strategies,
 * then reports, per path, the share of elite moves, distractors, buyer lines and objection beats that are the
 * company's own, and the share it still shares with a sibling company selling the same account.
 * The seat-specificity gate fails on a fallback where the company forks the deal; this script measures the rest,
 * so each new layer can be judged by numbers. CI writes the table to the job summary.
 *
 * Run: pnpm seats:audit [--json out.json]
 */
import { appendFileSync, writeFileSync } from 'node:fs';
import '../src/lib/curriculum/full';
import { loadCurriculum } from '../src/lib/curriculum/load';
import { TIERS } from '../src/lib/curriculum/schema';
import { chooseMove, currentBeat, roomDone, setUpRoom, type MoveKind } from '../src/lib/deal-room';
import { seatPaths, type PathKey } from '../src/lib/paths';

const curriculum = loadCurriculum();
const STRATS: ((attempts: number) => MoveKind)[] = [() => 'elite', (a) => (a === 0 ? 'weak' : 'elite'), (a) => (a === 0 ? 'trap' : 'elite')];
type Role = 'elite' | 'distractor' | 'buyer' | 'objection';
const ROLES: Role[] = ['elite', 'distractor', 'buyer', 'objection'];

function strings(value: unknown, out = new Set<string>()): Set<string> {
  if (typeof value === 'string') out.add(value);
  else if (Array.isArray(value)) value.forEach((item) => strings(item, out));
  else if (value && typeof value === 'object') Object.values(value).forEach((item) => strings(item, out));
  return out;
}

/** Every line a learner meets on a path, by role. */
function play(path: PathKey): Record<Role, Set<string>> {
  const seen: Record<Role, Set<string>> = { elite: new Set(), distractor: new Set(), buyer: new Set(), objection: new Set() };
  for (const tier of TIERS) {
    for (const drillIndex of [0, 1, 2]) {
      for (const strat of STRATS) {
        const { rc, state } = setUpRoom(curriculum, { ...path, tier, mode: 'drill', drillIndex });
        let rs = state;
        for (let step = 0; step < 120 && !roomDone(rs); step += 1) {
          const beat = currentBeat(rc, rs);
          if (!beat) throw new Error(`${path.where} t${tier} d${drillIndex + 1}: no beat before the room ended`);
          for (const move of beat.moves) {
            seen[move.kind === 'elite' ? 'elite' : 'distractor'].add(move.text);
            if (beat.kind === 'objection') seen.objection.add(move.text);
          }
          const index = beat.moves.findIndex((move) => move.kind === strat(rs.attempts));
          const result = chooseMove(rc, rs, index >= 0 ? index : 0);
          rs = result.state;
        }
        if (!roomDone(rs)) console.warn(`${path.where} t${tier} d${drillIndex + 1}: room did not finish in 120 steps`);
        for (const turn of rs.sim.turns) if (turn.speaker === 'buyer') seen.buyer.add(turn.content);
      }
    }
  }
  return seen;
}

const paths = seatPaths(curriculum);
const played = new Map(paths.map((path) => [path.where, play(path)]));
const rows = paths.map((path) => {
  const seat = curriculum.seatDeals[`${path.clusterId}__${path.verticalId}__${path.seatId}`]!;
  const own = strings(seat);
  const siblings = paths.filter((other) => other.clusterId === path.clusterId && other.verticalId === path.verticalId && other.seatId !== path.seatId);
  const seen = played.get(path.where)!;
  const share = (role: Role) => {
    const lines = [...seen[role]];
    const mine = lines.filter((line) => own.has(line)).length;
    const shared = lines.filter((line) => siblings.some((other) => played.get(other.where)![role].has(line))).length;
    return { lines: lines.length, own: Math.round((100 * mine) / Math.max(1, lines.length)), shared: Math.round((100 * shared) / Math.max(1, lines.length)) };
  };
  return { where: path.where, ...Object.fromEntries(ROLES.map((role) => [role, share(role)])) } as { where: string } & Record<Role, ReturnType<typeof share>>;
});

const table = [
  '| Company path | Elite own / shared | Distractors own / shared | Buyer lines own / shared | Objection moves own / shared |',
  '| --- | --- | --- | --- | --- |',
  ...rows.map((row) => `| ${row.where} | ${ROLES.map((role) => `${row[role].own}% / ${row[role].shared}%`).join(' | ')} |`)
].join('\n');
console.log(`Seat audit: ${rows.length} company paths\n\n${table}\n\n"own" is the company's own lines; "shared" is lines a sibling company on the same account also plays.`);

const json = process.argv.indexOf('--json');
if (json > 0 && process.argv[json + 1]) writeFileSync(process.argv[json + 1]!, JSON.stringify(rows, null, 2));
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `\n### Seat audit\n\n${table}\n`);
