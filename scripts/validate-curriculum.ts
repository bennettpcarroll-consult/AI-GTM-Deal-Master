import { buildCurriculum, CurriculumError } from '../src/lib/curriculum/full';
import { pathVertical, type Curriculum } from '../src/lib/curriculum/load';
import { composeScenario, trajectoryId } from '../src/lib/composer';
import { CLUSTER_IDS, TIERS, VERTICAL_IDS } from '../src/lib/curriculum/schema';
import { loadCases, staleCaseFacts } from '../src/lib/cases';
import { staleCitedFacts } from '../src/lib/curriculum/cited-fact';
import { loadCompetition, staleFacts } from '../src/lib/competition';
import { loadFieldSignals, staleSignals } from '../src/lib/field-signals';

function loadOrReport(): Curriculum | null {
  try {
    return buildCurriculum();
  } catch (error) {
    if (error instanceof CurriculumError) {
      console.error(error.message);
      return null;
    }
    throw error;
  }
}

function main(): number {
  const curriculum = loadOrReport();
  if (!curriculum) return 1;

  const problems: string[] = [];
  const trajectories = new Set<string>();
  let scenarios = 0;

  for (const clusterId of CLUSTER_IDS) {
    for (const verticalId of VERTICAL_IDS) {
      trajectories.add(trajectoryId(clusterId, verticalId));
      for (const tier of TIERS) {
        const rubric = curriculum.rubrics[tier];
        const label = `${clusterId} x ${verticalId} tier ${tier}`;
        try {
          const boss = composeScenario({
            cluster: curriculum.clusters[clusterId],
            vertical: pathVertical(curriculum, clusterId, verticalId, tier),
            rubric,
            mode: 'boss'
          });
          scenarios += 1;
          if (boss.objection_queue.length === 0) problems.push(`${label}: boss scenario has no objections`);
          if (boss.personas.length !== rubric.boss_fight.persona_count) {
            problems.push(`${label}: expected ${rubric.boss_fight.persona_count} boss personas`);
          }
          rubric.drills.forEach((_, drillIndex) => {
            composeScenario({
              cluster: curriculum.clusters[clusterId],
              vertical: pathVertical(curriculum, clusterId, verticalId, tier),
              rubric,
              mode: 'drill',
              drillIndex
            });
            scenarios += 1;
          });
        } catch (error) {
          problems.push(`${label}: ${(error as Error).message}`);
        }
      }
    }
  }

  if (trajectories.size !== CLUSTER_IDS.length * VERTICAL_IDS.length) {
    problems.push(`expected ${CLUSTER_IDS.length * VERTICAL_IDS.length} trajectories, found ${trajectories.size}`);
  }

  // Field signals: every card must be recent and re-checked against its source within the window.
  const fieldSignals = loadFieldSignals();
  for (const report of staleSignals(fieldSignals, new Date())) problems.push(`field signal ${report.id}: ${report.reason}`);
  // The proof phrase (room redesign spec 4.5): an authored proof_span is the exact words in its reply, on a reply that
  // verifies. Checked here rather than in the loader, so the check never ships to the browser.
  for (const [arcId, arc] of Object.entries(curriculum.arcs)) {
    for (const pillar of arc.pillars) {
      for (const beat of [...pillar.drills, pillar.capstone].flatMap((scene) => scene.beats)) {
        for (const option of beat.options) {
          if (option.proof_span === undefined) continue;
          if (!option.reply.includes(option.proof_span)) problems.push(`${arcId} beat ${beat.id}: proof_span is not in its reply: "${option.proof_span}"`);
          if (option.evidence?.level !== 'verbatim') problems.push(`${arcId} beat ${beat.id}: proof_span only on a reply that verifies`);
        }
      }
    }
  }

  // Competition: every cited fact follows the same freshness gate.
  const competition = loadCompetition();
  for (const report of staleFacts(competition, new Date())) problems.push(`competition fact ${report.id}: ${report.reason}`);

  // Case files: the same re-check window as competition facts.
  const cases = loadCases();
  for (const report of staleCaseFacts(cases, new Date(), competition.recheck_days)) problems.push(`case fact ${report.id}: ${report.reason}`);

  // The companies the deals are played on: the same window again.
  const accounts = Object.values(curriculum.accounts);
  for (const account of accounts) for (const report of staleCitedFacts(account.id, account.facts, new Date(), competition.recheck_days)) problems.push(`account fact ${report.id}: ${report.reason}`);

  if (problems.length > 0) {
    console.error(`Curriculum check failed with ${problems.length} problem(s):`);
    for (const problem of problems) console.error(`- ${problem}`);
    return 1;
  }

  console.log(
    `Curriculum OK: ${CLUSTER_IDS.length} clusters, ${VERTICAL_IDS.length} verticals, ${Object.keys(curriculum.frameworks).length} frameworks, ${TIERS.length} rubrics.`
  );
  console.log(`Field signals OK: ${fieldSignals.signals.length} cited cards, none stale.`);
  console.log(`Competition OK: ${Object.values(competition.layers).flat().length} players, none stale.`);
  console.log(`Case files OK: ${cases.length} cases, none stale.`);
  console.log(`Accounts OK: ${accounts.length} companies, ${accounts.flatMap((account) => account.facts).length} cited facts, none stale.`);
  console.log(`Composed ${scenarios} scenarios across ${trajectories.size} cluster x vertical trajectories.`);
  return 0;
}

process.exitCode = main();
