/**
 * Fast authoring check for path deals (curriculum/scenarios/*.json "deal"). Run before the full dialogue gate:
 * pnpm tsx scripts/check-deals.ts [cluster__vertical ...]
 * Checks that each elite open question earns a partial and its pin a verified answer, that every account word in
 * a question was raised first by the buyer, lengths, speakers, and repeats inside the path.
 */
import '../src/lib/curriculum/full';
import { loadCurriculum, pathVertical, signalDefinitions, scenarioFor } from '../src/lib/curriculum/load';
import { CLUSTER_IDS, SIGNAL_IDS, TIERS, VERTICAL_IDS } from '../src/lib/curriculum/schema';

const curriculum = loadCurriculum();
const signals = signalDefinitions(curriculum);
const only = process.argv.slice(2);
const STOP = new Set(
  'the a an and or but if so to of in on at for with by from as is are was were be been it its this that these those you your we our us i my me they them their what who whom which when where why how do does did can could would should will may might must not no than then there here about into over under after before up down out off all any each every some more most less much many few just only also very too again once now today next year years month months week weeks day days time quarter way thing things one two three four five six ten let get got have has had make made take go going see show tell walk give put need want know think help work worth like well back'.split(' ')
);
const words = (text: string) =>
  text.toLowerCase().replace(/[^a-z0-9' -]/g, ' ').split(/[\s-]+/).map((w) => w.replace(/'s$/, '').replace(/^'|'$/g, '')).filter((w) => w.length > 3 && !STOP.has(w) && !/^\d+$/.test(w));
const sellerWords = new Set(
  [...curriculum.skills.map((s) => [s.talk_track.strong, s.talk_track.weak, s.talk_track.pin, s.talk_track.settle, s.talk_track.assume, s.rep.off_move].join(' '))].flatMap(words)
);
const COMMON = new Set(['without', 'raising', 'keeps', 'keep', 'while', 'beyond', 'hold', 'staffed', 'handled', 'question', 'start', 'finish', 'improve']);
const known = (ctx: Set<string>, w: string) => [...ctx].some((seen) => seen.startsWith(w.slice(0, Math.min(5, w.length))));
const hits = (patterns: string[], text: string) => patterns.map((p, i) => (new RegExp(p, 'i').test(text) ? i : -1)).filter((i) => i >= 0);
const BANNED = [/nobody has asked/i, /great question/i, /love (that|this|it)/i, /\babsolutely\b/i, /!/, /—/];

let problems = 0;
const flag = (where: string, msg: string) => {
  problems += 1;
  console.log(`${where}: ${msg}`);
};
// Every account: layer x industry deals, and play scenarios played as the first company that sells the play.
const accounts = Object.values(curriculum.scenarios).map((scenario) => {
  const seatId = Object.keys(curriculum.plays.seats).find((seat) => scenarioFor(curriculum, scenario.cluster_id, scenario.vertical_id, seat).id === scenario.id && scenario.id.split('__').length === 3);
  return { clusterId: scenario.cluster_id, verticalId: scenario.vertical_id, id: scenario.id, seatId };
});
for (const { clusterId, verticalId, id, seatId } of accounts) {
  {
    if (only.length && !only.includes(id)) continue;
    const scenario = scenarioFor(curriculum, clusterId, verticalId, seatId);
    const roles = new Set(scenario.deal.buying_committee.map((m) => m.role));
    const brief = words([scenario.situation, ...roles].join(' '));
    const seen = new Map<string, string>();
    const lines: string[] = [];
    const arc = Boolean(curriculum.arcs[id]);
    for (const tier of TIERS) {
     const drills = curriculum.rubrics[tier].drills;
     for (const [drillIndex, drillDef] of drills.entries()) {
      const v = pathVertical(curriculum, clusterId, verticalId, tier, drillIndex, seatId);
      for (const signal of SIGNAL_IDS) {
        if (!drillDef.target_signals.includes(signal)) continue;
        const where = `${id} t${tier}.${drillIndex + 1} ${signal}`;
        const r = v.buyer_reveals[signal];
        const l = v.talk_tracks[signal];
        const def = signals.find((s) => s.id === signal)!;
        const a = hits(def.probes.verbatim, l.open);
        const b = hits(def.probes.verbatim, l.pin);
        if (a.length === 0) flag(where, `open earns nothing: "${l.open}"`);
        if (!b.some((i) => !a.includes(i))) flag(where, `pin needs a different verbatim probe: "${l.pin}"`);
        if (!roles.has(r.speaker)) flag(where, `speaker ${r.speaker} not on committee`);
        const title = `${drillDef.title} ${drillDef.prompt}`;
        const ctxOpen = new Set([...brief, ...words(title), ...words(r.setup)]);
        const ctxPin = new Set([...ctxOpen, ...words(r.partial)]);
        for (const [line, ctx, label] of [[l.open, ctxOpen, 'open'], [l.pin, ctxPin, 'pin']] as const) {
          const early = words(line).filter((w) => !sellerWords.has(w) && !COMMON.has(w) && !known(ctx, w));
          if (early.length) flag(where, `${label} names ${early.join(', ')} first: "${line}"`);
        }
        for (const line of [r.setup, r.partial, r.verbatim, l.open, l.pin]) lines.push(line);
      }
     }
    }
    lines.push(...scenario.deal.signature_objections, ...scenario.deal.objection_answers.flatMap((answer) => Object.values(answer.replies)));
    for (const [k, o] of Object.entries(scenario.deal.rep_overrides ?? {})) [o.buyer_line, o.strong].forEach((x) => x && lines.push(x));
    for (const line of new Set(lines)) {
      const n = line.split(/\s+/).length;
      if (n > 35) flag(id, `${n} words: "${line}"`);
      for (const p of BANNED) if (p.test(line)) flag(id, `banned ${p}: "${line}"`);
    }
    for (const line of lines) {
      if (seen.has(line)) continue;
      seen.set(line, id);
    }
    const counts = new Map<string, number>();
    lines.forEach((x) => counts.set(x, (counts.get(x) ?? 0) + 1));
    if (!arc) for (const [x, c] of counts) if (c > 1) flag(id, `played ${c}x on this path: "${x}"`);
  }
}
console.log(problems ? `${problems} problems` : 'clean');


// Cross-layer near duplicates: a line in one layer that reads like a line in another layer, any industry.
import { overlap, NEAR_DUPLICATE } from '../src/lib/curriculum/similarity';
function dealLines(id: string): string[] {
  const s = curriculum.scenarios[id]!;
  const d = s.deal;
  const ladders = [d.talk_tracks, ...Object.values(d.tier_overrides ?? {}).map((o) => o.talk_tracks)].flatMap((t) => Object.values(t)).flatMap((l) => (l ? [l.open, l.pin] : []));
  const reveals = [d.buyer_reveals, ...Object.values(d.tier_overrides ?? {}).map((o) => o.buyer_reveals)].flatMap((t) => Object.values(t)).flatMap((r) => (r ? [r.setup, r.partial, r.verbatim] : []));
  const reps = Object.values(d.rep_overrides ?? {}).flatMap((o) => [o.buyer_line, o.strong]).filter((x): x is string => Boolean(x));
  return [s.situation, ...ladders, ...reveals, ...reps, ...d.signature_objections, d.veto_holder.reason, ...d.buying_committee.map((m) => m.primary_fear)];
}
let cross = 0;
const ids = Object.keys(curriculum.scenarios);
for (const id of ids) {
  if (only.length && !only.includes(id)) continue;
  const layer = id.split('__')[0];
  for (const other of ids) {
    // Play scenarios are checked against every other account, their own layer included.
    if (other === id || (other.split('__')[0] === layer && id.split('__').length === 2 && other.split('__').length === 2)) continue;
    for (const a of new Set(dealLines(id))) for (const b of new Set(dealLines(other))) {
      if (overlap(a, b) >= NEAR_DUPLICATE) {
        cross += 1;
        console.log(`${id} ~ ${other}: "${a}" ~ "${b}"`);
      }
    }
  }
}
console.log(cross ? `${cross} cross-layer near duplicates` : 'no cross-layer near duplicates');
process.exit(problems || cross ? 1 : 0);
