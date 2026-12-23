import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import type { z } from 'zod';
import { accountId, arcInterrupts, pickScenario, registerCurriculum, seatArcPlays, type Curriculum } from './load';
import {
  CLUSTER_IDS,
  FAMILY_IDS,
  SIGNAL_IDS,
  TIERS,
  VERTICAL_IDS,
  accountsFileSchema,
  arcSchema,
  clusterSchema,
  diagnosticSchema,
  failureModesSchema,
  frameworkSchema,
  playsFileSchema,
  roomSchema,
  rubricSchema,
  scenarioSchema,
  seatDealSchema,
  skillFamilySchema,
  verticalSchema,
  type Account,
  type Arc,
  type Cluster,
  type ClusterId,
  type Diagnostic,
  type FailureMode,
  type FamilyId,
  type Framework,
  type PlaysFile,
  type RoomRules,
  type Rubric,
  type Scenario,
  type SeatDeal,
  type Skill,
  type SkillFamily,
  type Tier,
  type Vertical,
  type VerticalId
} from './schema';

/**
 * The whole curriculum, read from disk and validated: for tests and scripts, never the browser.
 * Importing this file puts every deal in `loadCurriculum()`. A new deal file needs no import line: it is read by folder.
 */
export interface CurriculumSource {
  file: string;
  data: unknown;
}

const ROOT = join(process.cwd(), 'curriculum');
const FOLDERS = ['clusters', 'verticals', 'frameworks', 'rubrics', 'skills', 'arcs', 'scenarios', 'seat_deals'] as const;
const FILES = ['diagnostic.json', 'room.json', 'room_lines.json', 'failure_modes.json', 'plays.json', 'accounts.json'] as const;
const source = (file: string): CurriculumSource => ({ file, data: JSON.parse(readFileSync(join(ROOT, file), 'utf8')) });

export const CURRICULUM_SOURCES: CurriculumSource[] = [
  ...FOLDERS.flatMap((folder) => readdirSync(join(ROOT, folder)).filter((name) => name.endsWith('.json')).sort().map((name) => source(`${folder}/${name}`))),
  ...FILES.map(source)
];

/** A line that is only a speaker label, such as "Daniel:". Spoken lines must be the words, not the name. */
export const NAME_ONLY_LINE = /(^|\s)[A-Z][a-z]+:\s*$/;

function lintNameOnlyLines(value: unknown, path: string, issues: string[]): void {
  if (typeof value === 'string') {
    if (NAME_ONLY_LINE.test(value.trim())) issues.push(`${path} is only a speaker label`);
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((item, index) => lintNameOnlyLines(item, `${path}[${index}]`, issues));
    return;
  }
  if (value && typeof value === 'object') {
    for (const [key, item] of Object.entries(value)) lintNameOnlyLines(item, `${path}.${key}`, issues);
  }
}

export class CurriculumError extends Error {
  readonly issues: string[];

  constructor(issues: string[]) {
    super(`Curriculum validation failed with ${issues.length} issue(s):\n- ${issues.join('\n- ')}`);
    this.name = 'CurriculumError';
    this.issues = issues;
  }
}

function fileStem(file: string): string {
  return (file.split('/').pop() ?? file).replace(/\.json$/, '');
}

function parseSource<S extends z.ZodTypeAny>(source: CurriculumSource, schema: S, issues: string[]): z.output<S> | null {
  const result = schema.safeParse(source.data);
  if (result.success) return result.data;
  for (const issue of result.error.issues) {
    const where = issue.path.length > 0 ? issue.path.join('.') : '(root)';
    issues.push(`${source.file}: ${where}: ${issue.message}`);
  }
  return null;
}

export function buildCurriculum(sources: CurriculumSource[] = CURRICULUM_SOURCES): Curriculum {
  const issues: string[] = [];
  const clusters: Partial<Record<ClusterId, Cluster>> = {};
  const verticals: Partial<Record<VerticalId, Vertical>> = {};
  const frameworks: Record<string, Framework> = {};
  const rubrics: Partial<Record<Tier, Rubric>> = {};
  const families: Partial<Record<FamilyId, SkillFamily>> = {};
  const scenarios: Record<string, Scenario> = {};
  let diagnosticPack: Diagnostic | null = null;
  let roomPack: RoomRules | null = null;
  let failurePack: FailureMode[] | null = null;
  const arcs: Record<string, Arc> = {};
  const interruptPack: Curriculum['interrupts'] = {};
  const seatDeals: Record<string, SeatDeal> = {};
  const accounts: Record<string, Account> = {};
  const accountNames: Curriculum['accountNames'] = {};
  let playsPack: PlaysFile | null = null;

  for (const source of sources) {
    const folder = source.file.split('/')[0];
    const stem = fileStem(source.file);

    if (folder === 'clusters') {
      const cluster = parseSource(source, clusterSchema, issues);
      if (!cluster) continue;
      if (cluster.id !== stem) issues.push(`${source.file}: id "${cluster.id}" must match the file name`);
      if (clusters[cluster.id]) issues.push(`${source.file}: duplicate cluster "${cluster.id}"`);
      clusters[cluster.id] = cluster;
    } else if (folder === 'verticals') {
      const vertical = parseSource(source, verticalSchema, issues);
      if (!vertical) continue;
      if (vertical.id !== stem) issues.push(`${source.file}: id "${vertical.id}" must match the file name`);
      if (verticals[vertical.id]) issues.push(`${source.file}: duplicate vertical "${vertical.id}"`);
      verticals[vertical.id] = vertical;
    } else if (folder === 'frameworks') {
      const framework = parseSource(source, frameworkSchema, issues);
      if (!framework) continue;
      if (framework.id !== stem) issues.push(`${source.file}: id "${framework.id}" must match the file name`);
      if (frameworks[framework.id]) issues.push(`${source.file}: duplicate framework "${framework.id}"`);
      frameworks[framework.id] = framework;
    } else if (folder === 'rubrics') {
      const rubric = parseSource(source, rubricSchema, issues);
      if (!rubric) continue;
      if (rubric.id !== stem) issues.push(`${source.file}: id "${rubric.id}" must match the file name`);
      if (rubrics[rubric.tier]) issues.push(`${source.file}: duplicate rubric for tier ${rubric.tier}`);
      rubrics[rubric.tier] = rubric;
    } else if (folder === 'skills') {
      const family = parseSource(source, skillFamilySchema, issues);
      if (!family) continue;
      if (family.id !== stem) issues.push(`${source.file}: id "${family.id}" must match the file name`);
      if (families[family.id]) issues.push(`${source.file}: duplicate skill family "${family.id}"`);
      families[family.id] = family;
    } else if (folder === 'scenarios') {
      const scenario = parseSource(source, scenarioSchema, issues);
      if (!scenario) continue;
      if (scenario.id !== stem) issues.push(`${source.file}: id "${scenario.id}" must match the file name`);
      const base = `${scenario.cluster_id}__${scenario.vertical_id}`;
      const play = scenario.id.startsWith(`${base}__`) ? scenario.id.slice(base.length + 2) : undefined;
      if (scenario.id !== base && !play) issues.push(`${source.file}: id must be <cluster_id>__<vertical_id>, or that plus __<play>`);
      if (play && scenario.fit.plays.join() !== play) issues.push(`${source.file}: a play scenario sells exactly its own play ("${play}")`);
      scenarios[scenario.id] = scenario;
      if (scenario.interrupts) interruptPack[scenario.id] = scenario.interrupts;
    } else if (source.file === 'diagnostic.json') {
      diagnosticPack = parseSource(source, diagnosticSchema, issues);
    } else if (source.file === 'room.json') {
      // The browser fetches the room's spoken lines with the deal (room_lines.json); here they are one file again.
      const { id: _id, ...lines } = (sources.find((other) => other.file === 'room_lines.json')?.data ?? {}) as Record<string, unknown>;
      roomPack = parseSource({ file: source.file, data: { ...(source.data as object), ...lines } }, roomSchema, issues);
    } else if (source.file === 'room_lines.json') {
      continue;
    } else if (source.file === 'failure_modes.json') {
      failurePack = parseSource(source, failureModesSchema, issues)?.modes ?? null;
    } else if (source.file === 'plays.json') {
      playsPack = parseSource(source, playsFileSchema, issues);
    } else if (folder === 'seat_deals') {
      const seat = parseSource(source, seatDealSchema, issues);
      if (!seat) continue;
      if (seat.id !== stem || seat.id !== `${seat.cluster_id}__${seat.vertical_id}__${seat.seat_id}`) issues.push(`${source.file}: id must be <cluster>__<vertical>__<seat> and match the file name`);
      seatDeals[seat.id] = seat;
    } else if (source.file === 'accounts.json') {
      for (const account of parseSource(source, accountsFileSchema, issues)?.accounts ?? []) {
        if (account.id !== accountId(account.name)) issues.push(`${source.file}: ${account.id} must be the account's name (${accountId(account.name)})`);
        if (accounts[account.id]) issues.push(`${source.file}: ${account.id} is listed twice`);
        accounts[account.id] = account;
        for (const deal of account.deals) {
          for (const seat of deal.seats ?? ['any']) {
            const names = (accountNames[deal.scenario] ??= {});
            if (names[seat]) issues.push(`${source.file}: ${deal.scenario} already plays ${names[seat]} for ${seat}`);
            names[seat] = account.name;
          }
        }
      }
    } else if (folder === 'arcs') {
      const arc = parseSource(source, arcSchema, issues);
      if (!arc) continue;
      if (arc.id !== stem || arc.id !== `${arc.cluster}__${arc.vertical}${arc.seat ? `__${arc.seat}` : ''}`) issues.push(`${source.file}: id must be <cluster>__<vertical>[__<seat>] and match the file name`);
      arcs[arc.id] = arc;
      if (arc.interrupts) interruptPack[arcInterrupts(arc)] = arc.interrupts;
    } else {
      issues.push(`${source.file}: unknown curriculum folder "${folder}"`);
    }
  }

  for (const id of CLUSTER_IDS) if (!clusters[id]) issues.push(`missing cluster file for "${id}"`);
  for (const id of VERTICAL_IDS) if (!verticals[id]) issues.push(`missing vertical file for "${id}"`);
  for (const tier of TIERS) if (!rubrics[tier]) issues.push(`missing rubric for tier ${tier}`);

  for (const tier of TIERS) {
    const rubric = rubrics[tier];
    if (!rubric) continue;
    for (const frameworkId of rubric.frameworks) {
      if (!frameworks[frameworkId]) issues.push(`${rubric.id} references unknown framework "${frameworkId}"`);
    }
  }

  const signals = frameworks.meddpicc?.signals;
  if (!signals) {
    issues.push('framework "meddpicc" must define signals');
  } else {
    const ids = signals.map((signal) => signal.id);
    for (const id of SIGNAL_IDS) {
      const count = ids.filter((candidate) => candidate === id).length;
      if (count !== 1) issues.push(`meddpicc must define signal "${id}" exactly once (found ${count})`);
    }
  }

  const skills: Skill[] = [];
  for (const familyId of FAMILY_IDS) {
    const family = families[familyId];
    if (!family) {
      issues.push(`missing skill family file for "${familyId}"`);
      continue;
    }
    skills.push(...family.skills);
  }
  const skillIds = new Set<string>();
  for (const skill of skills) {
    if (skillIds.has(skill.id)) issues.push(`skill "${skill.id}" is defined more than once`);
    skillIds.add(skill.id);
    if (skill.scenario_reveal && !skill.probes) issues.push(`skill "${skill.id}" has a scenario reveal but no probes`);
    if ((skill.signal || skill.probes) && !(skill.talk_track.pin && skill.talk_track.settle && skill.talk_track.assume)) {
      issues.push(`skill "${skill.id}" can be proven by the buyer, so its talk track needs pin, settle and assume lines`);
    }
  }
  for (const signal of SIGNAL_IDS) {
    const count = skills.filter((skill) => skill.signal === signal).length;
    if (count !== 1) issues.push(`signal "${signal}" must map to exactly one skill (found ${count})`);
  }
  const requireSkill = (id: string, where: string) => {
    if (!skillIds.has(id)) issues.push(`${where} references unknown skill "${id}"`);
  };
  for (const id of CLUSTER_IDS) clusters[id]?.priority_skills.forEach((skill) => requireSkill(skill, `cluster ${id}`));
  const taught = new Set<string>();
  for (const tier of TIERS) {
    const rubric = rubrics[tier];
    if (!rubric) continue;
    for (const drill of rubric.drills) {
      drill.practices_skills.forEach((skill) => {
        requireSkill(skill, `${rubric.id} drill ${drill.id}`);
        taught.add(skill);
      });
      for (const signal of drill.target_signals) {
        const skill = skills.find((candidate) => candidate.signal === signal);
        if (skill) taught.add(skill.id);
      }
    }
    rubric.auto_fail_flags.forEach((flag) => requireSkill(flag.skill, `${rubric.id} flag ${flag.id}`));
  }
  for (const skill of skills) {
    if (!taught.has(skill.id)) issues.push(`skill "${skill.id}" is not practiced in any drill`);
  }
  for (const clusterId of CLUSTER_IDS) {
    for (const verticalId of VERTICAL_IDS) {
      if (!scenarios[`${clusterId}__${verticalId}`]) issues.push(`missing scenario for "${clusterId}__${verticalId}"`);
    }
  }
  if (!diagnosticPack) issues.push('missing diagnostic.json');
  else diagnosticPack.items.forEach((item, index) => requireSkill(item.skill_id, `diagnostic item ${index + 1}`));

  if (!roomPack) issues.push('missing room.json');
  for (const scenario of Object.values(scenarios)) {
    for (const skillId of Object.keys(scenario.deal.rep_overrides ?? {})) requireSkill(skillId, `scenario ${scenario.id} rep_overrides`);
  }

  for (const seat of Object.values(seatDeals)) {
    const scenario = scenarios[`${seat.cluster_id}__${seat.vertical_id}`] ? pickScenario(scenarios, playsPack, seat.cluster_id, seat.vertical_id, seat.seat_id) : undefined;
    if (!scenario) issues.push(`seat deal ${seat.id}: no scenario for its path`);
    if (arcs[`${seat.cluster_id}__${seat.vertical_id}`] || arcs[seat.id]) issues.push(`seat deal ${seat.id}: its path plays an authored arc, which never reads a seat deal`);
    // A path override wins over the seat's line one level up, so a forked signal must be forked again at every override the path plays it in.
    for (const part of ['buyer_reveals', 'talk_tracks'] as const) {
      const forked = new Set([...Object.keys(seat[part]), ...Object.values(seat.tier_overrides ?? {}).flatMap((override) => Object.keys(override[part] ?? {}))]);
      for (const [key, override] of Object.entries(scenario?.deal.tier_overrides ?? {})) {
        for (const signal of Object.keys(override[part] ?? {})) {
          const own = seat.tier_overrides?.[key]?.[part] as Record<string, unknown> | undefined;
          if (forked.has(signal) && !own?.[signal]) issues.push(`seat deal ${seat.id}: forks ${part} ${signal} but not at ${key}, where the path plays it, so it would fall back`);
        }
      }
    }
    for (const skillId of [...Object.keys(seat.traps), ...Object.keys(seat.rep_overrides ?? {})]) requireSkill(skillId, `seat deal ${seat.id}`);
  }

  for (const [id, names] of Object.entries(accountNames)) {
    if (!scenarios[id]) issues.push(`accounts: unknown scenario "${id}"`);
    if (!names.any) issues.push(`accounts: ${id} needs an account without seats, for every other company`);
    for (const seat of Object.keys(names)) if (seat !== 'any' && !playsPack?.seats[seat]) issues.push(`accounts: ${id} names unknown seat "${seat}"`);
  }

  const failureIds = new Set((failurePack ?? []).map((mode) => mode.id));
  if (!failurePack) issues.push('missing failure_modes.json');
  for (const arc of Object.values(arcs)) arcIssues(arc, { skillIds, failureIds, rubrics }).forEach((issue) => issues.push(`arc ${arc.id}: ${issue}`));
  for (const arc of Object.values(arcs)) {
    if (!arc.seat) continue;
    if (!playsPack?.seats[arc.seat]) issues.push(`arc ${arc.id}: seat "${arc.seat}" is not a company in plays.json`);
    else if (!seatArcPlays(playsPack, pickScenario(scenarios, playsPack, arc.cluster, arc.vertical, arc.seat).id, `${arc.cluster}__${arc.vertical}`, arc.seat)) issues.push(`arc ${arc.id}: ${arc.seat} does not sell this path's account, so its arc would never play`);
  }

  if (!playsPack) issues.push('missing plays.json');
  for (const scenario of Object.values(scenarios)) {
    for (const playId of scenario.fit.plays) {
      const play = playsPack?.plays[playId];
      if (!play) issues.push(`scenario ${scenario.id}: unknown play "${playId}"`);
      else if (play.cluster !== scenario.cluster_id) issues.push(`scenario ${scenario.id}: play "${playId}" belongs to ${play.cluster}`);
    }
  }
  for (const [seatId, seat] of Object.entries(playsPack?.seats ?? {})) {
    for (const playId of seat.plays) if (!playsPack?.plays[playId]) issues.push(`plays.json: seat ${seatId} sells unknown play "${playId}"`);
  }
  for (const [id, pillars] of Object.entries(interruptPack)) {
    for (const [tier, interrupt] of Object.entries(pillars)) {
      for (const mode of Object.values(interrupt.failures)) if (!failureIds.has(mode)) issues.push(`interrupts: ${id} tier ${tier} names unknown failure mode "${mode}"`);
      const sentences = interrupt.line.split(/(?<=[.?])\s+/);
      if (sentences.length < 2 || sentences.filter((sentence) => sentence === interrupt.catch).length !== 1) issues.push(`interrupts: ${id} tier ${tier} catch must be exactly one sentence of a line with two or more`);
    }
  }

  lintNameOnlyLines(
    { clusters, verticals, frameworks, rubrics, skills, scenarios, diagnostic: diagnosticPack, room: roomPack, failures: failurePack, arcs, interrupts: interruptPack, seats: seatDeals, accounts, plays: playsPack },
    'curriculum',
    issues
  );

  if (issues.length > 0 || !diagnosticPack || !roomPack || !failurePack || !playsPack) throw new CurriculumError(issues);

  return {
    clusters: clusters as Record<ClusterId, Cluster>,
    verticals: verticals as Record<VerticalId, Vertical>,
    frameworks,
    rubrics: rubrics as Record<Tier, Rubric>,
    families: FAMILY_IDS.map((id) => families[id] as SkillFamily),
    skills,
    scenarios,
    diagnostic: diagnosticPack,
    room: roomPack,
    failureModes: Object.fromEntries(failurePack.map((mode) => [mode.id, mode])),
    arcs,
    interrupts: interruptPack,
    seatDeals,
    accountNames,
    accounts,
    plays: playsPack
  };
}

/**
 * Structural rules for an authored arc. Content quality (no repeated lines, plausible
 * distractors, length parity) is enforced by tests/rubric/arc-quality.test.ts.
 */
function arcIssues(arc: Arc, refs: { skillIds: Set<string>; failureIds: Set<string>; rubrics: Partial<Record<Tier, Rubric>> }): string[] {
  const issues: string[] = [];
  const signalIds = new Set<string>(SIGNAL_IDS);
  const beatIds = new Set<string>();
  TIERS.forEach((tier, index) => {
    if (arc.pillars[index]?.tier !== tier) issues.push(`pillar ${index + 1} must be tier ${tier}`);
  });
  for (const pillar of arc.pillars) {
    const cast = new Set(pillar.cast.map((member) => member.id));
    const flags = new Set(refs.rubrics[pillar.tier]?.auto_fail_flags.map((flag) => flag.id) ?? []);
    const scenes = [...pillar.drills, pillar.capstone];
    if (pillar.capstone.beats.filter((beat) => beat.core).length < 3) issues.push(`tier ${pillar.tier} capstone needs at least 3 core beats for the fast track`);
    for (const beat of scenes.flatMap((scene) => scene.beats)) {
      const where = `beat ${beat.id}`;
      if (beatIds.has(beat.id)) issues.push(`${where} is not unique`);
      beatIds.add(beat.id);
      if (!cast.has(beat.speaker)) issues.push(`${where} speaker "${beat.speaker}" is not in the tier ${pillar.tier} cast`);
      if (!refs.skillIds.has(beat.skill)) issues.push(`${where} references unknown skill "${beat.skill}"`);
      const need = pillar.tier >= 3 ? 4 : 3;
      if (beat.options.length !== need) issues.push(`${where} needs ${need} options at tier ${pillar.tier}`);
      const elites = beat.options.filter((option) => option.kind === 'elite');
      if (elites.length !== 1) issues.push(`${where} needs exactly one elite option`);
      if (!beat.options.some((option) => option.kind === 'trap')) issues.push(`${where} needs a trap option`);
      for (const option of beat.options) {
        if (option.reply_by && !cast.has(option.reply_by)) issues.push(`${where} reply_by "${option.reply_by}" is not in the cast`);
        if (option.kind === 'elite') {
          if (option.failure || option.flag) issues.push(`${where} elite option cannot carry a failure or flag`);
          const key = option.evidence?.key;
          if (key && !signalIds.has(key) && !refs.skillIds.has(key)) issues.push(`${where} evidence key "${key}" is not a signal or skill`);
        } else {
          if (!option.failure || !refs.failureIds.has(option.failure)) issues.push(`${where} ${option.kind} option needs a known failure mode (got "${option.failure}")`);
          if (option.evidence) issues.push(`${where} wrong options never earn evidence`);
          if (option.flag && !flags.has(option.flag)) issues.push(`${where} flag "${option.flag}" is not a tier ${pillar.tier} red flag`);
        }
      }
    }
  }
  return issues;
}


/** What a picker needs of every deal before one is opened: `curriculum/deal_index.json`, written by `pnpm deals:index`. */
export function buildDealIndex(curriculum: Curriculum) {
  return {
    scenarios: Object.values(curriculum.scenarios).map((scenario) => ({
      // Its layer and industry are the first two parts of its id (load.ts reads them back).
      id: scenario.id,
      fit: { plays: scenario.fit.plays },
      consumption_profile: { year_one_share_pct: scenario.consumption_profile.year_one_share_pct },
      deal: { veto_holder: { role: scenario.deal.veto_holder.role } },
      accounts: curriculum.accountNames[scenario.id]
    })),
    arcs: Object.values(curriculum.arcs).map((arc) => ({
      id: arc.id,
      cluster: arc.cluster,
      vertical: arc.vertical,
      ...(arc.seat ? { seat: arc.seat } : {}),
      account: { name: arc.account.name, ...(arc.account.veto ? { veto: arc.account.veto } : {}), ...(arc.account.value ? { value: { amount: arc.account.value.amount } } : {}), signing: { year_one_share_pct: arc.account.signing.year_one_share_pct } },
      pillars: [{ cast: arc.pillars.flatMap((pillar) => pillar.cast).filter((member, index, all) => member.id === arc.account.veto && all.findIndex((other) => other.id === member.id) === index).map(({ id, name, role }) => ({ id, name, role })) }]
    })),
    seat_deals: Object.values(curriculum.seatDeals).map((seat) => ({ id: seat.id, cluster_id: seat.cluster_id, vertical_id: seat.vertical_id, seat_id: seat.seat_id, rival: seat.rival }))
  };
}

registerCurriculum(buildCurriculum());
