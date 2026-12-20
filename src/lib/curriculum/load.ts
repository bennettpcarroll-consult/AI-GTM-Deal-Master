import computeInfra from '../../../curriculum/clusters/compute_infra.json';
import foundationModels from '../../../curriculum/clusters/foundation_models.json';
import dataContext from '../../../curriculum/clusters/data_context.json';
import agenticHarness from '../../../curriculum/clusters/agentic_harness.json';
import verticalAgents from '../../../curriculum/clusters/vertical_agents.json';
import bankingFsi from '../../../curriculum/verticals/banking_fsi.json';
import insurance from '../../../curriculum/verticals/insurance.json';
import lawFirms from '../../../curriculum/verticals/law_firms.json';
import consumerBrands from '../../../curriculum/verticals/consumer_brands.json';
import healthcare from '../../../curriculum/verticals/healthcare.json';
import softwareTech from '../../../curriculum/verticals/software_tech.json';
import government from '../../../curriculum/verticals/government.json';
import retail from '../../../curriculum/verticals/retail.json';
import grocery from '../../../curriculum/verticals/grocery.json';
import liquor from '../../../curriculum/verticals/liquor.json';
import telco from '../../../curriculum/verticals/telco.json';
import defence from '../../../curriculum/verticals/defence.json';
import casesRegistry from '../../../curriculum/cases.json';
import meddpicc from '../../../curriculum/frameworks/meddpicc.json';
import commandOfTheMessage from '../../../curriculum/frameworks/command_of_the_message.json';
import challenger from '../../../curriculum/frameworks/challenger.json';
import spicedBowtie from '../../../curriculum/frameworks/spiced_bowtie.json';
import mintoPyramid from '../../../curriculum/frameworks/minto_pyramid.json';
import tier1 from '../../../curriculum/rubrics/tier_1_inspector.json';
import tier2 from '../../../curriculum/rubrics/tier_2_challenger.json';
import tier3 from '../../../curriculum/rubrics/tier_3_consumption.json';
import tier4 from '../../../curriculum/rubrics/tier_4_closer.json';
import skillsFundamentals from '../../../curriculum/skills/fundamentals.json';
import skillsMeddpicc from '../../../curriculum/skills/meddpicc.json';
import skillsConsumption from '../../../curriculum/skills/consumption.json';
import skillsExecutive from '../../../curriculum/skills/executive.json';
import diagnostic from '../../../curriculum/diagnostic.json';
import room from '../../../curriculum/room.json';
import failureModes from '../../../curriculum/failure_modes.json';
import interrupts from '../../../curriculum/interrupts.json';
import plays from '../../../curriculum/plays.json';
import competitionRegistry from '../../../curriculum/competition.json';
import arcAgenticharnessBankingfsi from '../../../curriculum/arcs/agentic_harness__banking_fsi.json';
import arcFoundationmodelsBankingfsiMistral from '../../../curriculum/arcs/foundation_models__banking_fsi__mistral.json';
import arcFoundationmodelsGovernmentMistral from '../../../curriculum/arcs/foundation_models__government__mistral.json';
import arcFoundationmodelsDefenceMistral from '../../../curriculum/arcs/foundation_models__defence__mistral.json';
import arcVerticalagentsRetailHilbert from '../../../curriculum/arcs/vertical_agents__retail__hilbert.json';
import arcVerticalagentsGroceryHilbert from '../../../curriculum/arcs/vertical_agents__grocery__hilbert.json';
import arcVerticalagentsLiquorHilbert from '../../../curriculum/arcs/vertical_agents__liquor__hilbert.json';
import arcVerticalagentsTelcoWonderful from '../../../curriculum/arcs/vertical_agents__telco__wonderful.json';
import arcVerticalagentsBankingfsiWonderful from '../../../curriculum/arcs/vertical_agents__banking_fsi__wonderful.json';
import arcVerticalagentsInsuranceWonderful from '../../../curriculum/arcs/vertical_agents__insurance__wonderful.json';
import arcVerticalagentsBankingfsiGrokbuild from '../../../curriculum/arcs/vertical_agents__banking_fsi__grok_build.json';
import scnComputeinfraBankingfsi from '../../../curriculum/scenarios/compute_infra__banking_fsi.json';
import scnComputeinfraInsurance from '../../../curriculum/scenarios/compute_infra__insurance.json';
import scnComputeinfraLawfirms from '../../../curriculum/scenarios/compute_infra__law_firms.json';
import scnComputeinfraConsumerbrands from '../../../curriculum/scenarios/compute_infra__consumer_brands.json';
import scnFoundationmodelsBankingfsi from '../../../curriculum/scenarios/foundation_models__banking_fsi.json';
import scnFoundationmodelsGovernment from '../../../curriculum/scenarios/foundation_models__government.json';
import scnFoundationmodelsDefence from '../../../curriculum/scenarios/foundation_models__defence.json';
import scnVerticalagentsRetail from '../../../curriculum/scenarios/vertical_agents__retail.json';
import scnVerticalagentsGrocery from '../../../curriculum/scenarios/vertical_agents__grocery.json';
import scnVerticalagentsLiquor from '../../../curriculum/scenarios/vertical_agents__liquor.json';
import scnVerticalagentsTelco from '../../../curriculum/scenarios/vertical_agents__telco.json';
import scnFoundationmodelsInsurance from '../../../curriculum/scenarios/foundation_models__insurance.json';
import scnFoundationmodelsLawfirms from '../../../curriculum/scenarios/foundation_models__law_firms.json';
import scnFoundationmodelsConsumerbrands from '../../../curriculum/scenarios/foundation_models__consumer_brands.json';
import scnDatacontextBankingfsi from '../../../curriculum/scenarios/data_context__banking_fsi.json';
import scnDatacontextInsurance from '../../../curriculum/scenarios/data_context__insurance.json';
import scnDatacontextLawfirms from '../../../curriculum/scenarios/data_context__law_firms.json';
import scnDatacontextConsumerbrands from '../../../curriculum/scenarios/data_context__consumer_brands.json';
import scnAgenticharnessBankingfsi from '../../../curriculum/scenarios/agentic_harness__banking_fsi.json';
import scnAgenticharnessInsurance from '../../../curriculum/scenarios/agentic_harness__insurance.json';
import scnAgenticharnessLawfirms from '../../../curriculum/scenarios/agentic_harness__law_firms.json';
import scnAgenticharnessConsumerbrands from '../../../curriculum/scenarios/agentic_harness__consumer_brands.json';
import scnVerticalagentsBankingfsi from '../../../curriculum/scenarios/vertical_agents__banking_fsi.json';
import scnVerticalagentsInsurance from '../../../curriculum/scenarios/vertical_agents__insurance.json';
import scnVerticalagentsLawfirms from '../../../curriculum/scenarios/vertical_agents__law_firms.json';
import scnVerticalagentsConsumerbrands from '../../../curriculum/scenarios/vertical_agents__consumer_brands.json';
import scnComputeinfraHealthcare from '../../../curriculum/scenarios/compute_infra__healthcare.json';
import scnComputeinfraSoftwaretech from '../../../curriculum/scenarios/compute_infra__software_tech.json';
import scnFoundationmodelsHealthcare from '../../../curriculum/scenarios/foundation_models__healthcare.json';
import scnFoundationmodelsSoftwaretech from '../../../curriculum/scenarios/foundation_models__software_tech.json';
import scnDatacontextHealthcare from '../../../curriculum/scenarios/data_context__healthcare.json';
import scnDatacontextSoftwaretech from '../../../curriculum/scenarios/data_context__software_tech.json';
import scnAgenticharnessHealthcare from '../../../curriculum/scenarios/agentic_harness__healthcare.json';
import scnAgenticharnessSoftwaretech from '../../../curriculum/scenarios/agentic_harness__software_tech.json';
import scnVerticalagentsHealthcare from '../../../curriculum/scenarios/vertical_agents__healthcare.json';
import scnVerticalagentsSoftwaretech from '../../../curriculum/scenarios/vertical_agents__software_tech.json';
// Play scenarios: the account a company that sells the play really works in the industry (product fit, 2026-11-30).
import playVaBankingCoding from '../../../curriculum/scenarios/vertical_agents__banking_fsi__coding_agents.json';
import playVaConsumerCoding from '../../../curriculum/scenarios/vertical_agents__consumer_brands__coding_agents.json';
import playVaHealthcareCoding from '../../../curriculum/scenarios/vertical_agents__healthcare__coding_agents.json';
import playVaInsuranceCoding from '../../../curriculum/scenarios/vertical_agents__insurance__coding_agents.json';
import playVaLawCoding from '../../../curriculum/scenarios/vertical_agents__law_firms__coding_agents.json';
import playVaBankingCustomer from '../../../curriculum/scenarios/vertical_agents__banking_fsi__customer_agents.json';
import playVaHealthcareCustomer from '../../../curriculum/scenarios/vertical_agents__healthcare__customer_agents.json';
import playVaInsuranceCustomer from '../../../curriculum/scenarios/vertical_agents__insurance__customer_agents.json';
import playDataSoftwareGoverned from '../../../curriculum/scenarios/data_context__software_tech__governed_data_ai.json';
import playDataConsumerRetrieval from '../../../curriculum/scenarios/data_context__consumer_brands__vector_retrieval.json';
import playHarnessBankingIntegration from '../../../curriculum/scenarios/agentic_harness__banking_fsi__agent_integration.json';
import playHarnessInsuranceIntegration from '../../../curriculum/scenarios/agentic_harness__insurance__agent_integration.json';
import playHarnessConsumerIntegration from '../../../curriculum/scenarios/agentic_harness__consumer_brands__agent_integration.json';
import playHarnessHealthcareIntegration from '../../../curriculum/scenarios/agentic_harness__healthcare__agent_integration.json';
import playHarnessSoftwareIntegration from '../../../curriculum/scenarios/agentic_harness__software_tech__agent_integration.json';
import playDataBankingOntology from '../../../curriculum/scenarios/data_context__banking_fsi__operational_ontology.json';
import playDataInsuranceOntology from '../../../curriculum/scenarios/data_context__insurance__operational_ontology.json';
import playDataConsumerOntology from '../../../curriculum/scenarios/data_context__consumer_brands__operational_ontology.json';
import playDataHealthcareOntology from '../../../curriculum/scenarios/data_context__healthcare__operational_ontology.json';
import playComputeBankingManaged from '../../../curriculum/scenarios/compute_infra__banking_fsi__managed_ai.json';
import playComputeInsuranceManaged from '../../../curriculum/scenarios/compute_infra__insurance__managed_ai.json';
import playComputeLawManaged from '../../../curriculum/scenarios/compute_infra__law_firms__managed_ai.json';
import playComputeConsumerManaged from '../../../curriculum/scenarios/compute_infra__consumer_brands__managed_ai.json';
import playComputeHealthcareManaged from '../../../curriculum/scenarios/compute_infra__healthcare__managed_ai.json';
import playComputeSoftwareManaged from '../../../curriculum/scenarios/compute_infra__software_tech__managed_ai.json';
import playVaBankingLegal from '../../../curriculum/scenarios/vertical_agents__banking_fsi__legal_ai.json';
import playVaInsuranceLegal from '../../../curriculum/scenarios/vertical_agents__insurance__legal_ai.json';
import playVaConsumerLegal from '../../../curriculum/scenarios/vertical_agents__consumer_brands__legal_ai.json';
import playVaHealthcareLegal from '../../../curriculum/scenarios/vertical_agents__healthcare__legal_ai.json';
import playVaSoftwareLegal from '../../../curriculum/scenarios/vertical_agents__software_tech__legal_ai.json';
import seatFoundationmodelsInsuranceOpenai from '../../../curriculum/seat_deals/foundation_models__insurance__openai.json';
import seatFoundationmodelsInsuranceAnthropic from '../../../curriculum/seat_deals/foundation_models__insurance__anthropic.json';
import seatFoundationmodelsInsuranceGoogle from '../../../curriculum/seat_deals/foundation_models__insurance__google.json';
import seatFoundationmodelsInsuranceMistral from '../../../curriculum/seat_deals/foundation_models__insurance__mistral.json';
import { z } from 'zod';
import {
  CLUSTER_IDS,
  SIGNAL_IDS,
  TIERS,
  VERTICAL_IDS,
  FAMILY_IDS,
  arcSchema,
  interruptsSchema,
  failureModesSchema,
  clusterSchema,
  diagnosticSchema,
  roomSchema,
  frameworkSchema,
  scenarioSchema,
  seatDealSchema,
  playsFileSchema,
  type PlaysFile,
  type SeatDeal,
  skillFamilySchema,
  rubricSchema,
  verticalSchema,
  dealVertical,
  type DealVertical,
  type Arc,
  type Interrupt,
  type Cluster,
  type FailureMode,
  type ClusterId,
  type Diagnostic,
  type RoomRules,
  type FamilyId,
  type Scenario,
  type Skill,
  type SkillFamily,
  type Framework,
  type Rubric,
  type SignalDefinition,
  type Tier,
  type Vertical,
  type VerticalId
} from './schema';

export interface Curriculum {
  clusters: Record<ClusterId, Cluster>;
  verticals: Record<VerticalId, Vertical>;
  frameworks: Record<string, Framework>;
  rubrics: Record<Tier, Rubric>;
  families: SkillFamily[];
  skills: Skill[];
  scenarios: Record<string, Scenario>;
  diagnostic: Diagnostic;
  room: RoomRules;
  failureModes: Record<string, FailureMode>;
  /** Authored deal arcs by trajectory id (<cluster>__<vertical>). Other trajectories use the generated room. */
  arcs: Record<string, Arc>;
  /** Mid-room interrupts by trajectory id, then pillar. */
  interrupts: Record<string, Record<'1' | '2' | '3' | '4', Interrupt>>;
  /** The seller's side of a path as one company plays it, by <cluster>__<vertical>__<seat>. */
  seatDeals: Record<string, SeatDeal>;
  /** What each company really sells (plays), how it charges and where it runs (curriculum/plays.json). */
  plays: PlaysFile;
}

export interface CurriculumSource {
  file: string;
  data: unknown;
}

export const CURRICULUM_SOURCES: CurriculumSource[] = [
  { file: 'clusters/compute_infra.json', data: computeInfra },
  { file: 'clusters/foundation_models.json', data: foundationModels },
  { file: 'clusters/data_context.json', data: dataContext },
  { file: 'clusters/agentic_harness.json', data: agenticHarness },
  { file: 'clusters/vertical_agents.json', data: verticalAgents },
  { file: 'verticals/banking_fsi.json', data: bankingFsi },
  { file: 'verticals/insurance.json', data: insurance },
  { file: 'verticals/law_firms.json', data: lawFirms },
  { file: 'verticals/consumer_brands.json', data: consumerBrands },
  { file: 'verticals/healthcare.json', data: healthcare },
  { file: 'verticals/software_tech.json', data: softwareTech },
  { file: 'verticals/government.json', data: government },
  { file: 'verticals/retail.json', data: retail },
  { file: 'verticals/grocery.json', data: grocery },
  { file: 'verticals/liquor.json', data: liquor },
  { file: 'verticals/telco.json', data: telco },
  { file: 'verticals/defence.json', data: defence },
  { file: 'frameworks/meddpicc.json', data: meddpicc },
  { file: 'frameworks/command_of_the_message.json', data: commandOfTheMessage },
  { file: 'frameworks/challenger.json', data: challenger },
  { file: 'frameworks/spiced_bowtie.json', data: spicedBowtie },
  { file: 'frameworks/minto_pyramid.json', data: mintoPyramid },
  { file: 'rubrics/tier_1_inspector.json', data: tier1 },
  { file: 'rubrics/tier_2_challenger.json', data: tier2 },
  { file: 'rubrics/tier_3_consumption.json', data: tier3 },
  { file: 'rubrics/tier_4_closer.json', data: tier4 },
  { file: 'skills/fundamentals.json', data: skillsFundamentals },
  { file: 'skills/meddpicc.json', data: skillsMeddpicc },
  { file: 'skills/consumption.json', data: skillsConsumption },
  { file: 'skills/executive.json', data: skillsExecutive },
  { file: 'diagnostic.json', data: diagnostic },
  { file: 'room.json', data: room },
  { file: 'failure_modes.json', data: failureModes },
  { file: 'interrupts.json', data: interrupts },
  { file: 'plays.json', data: plays },
  { file: 'arcs/agentic_harness__banking_fsi.json', data: arcAgenticharnessBankingfsi },
  { file: 'arcs/foundation_models__banking_fsi__mistral.json', data: arcFoundationmodelsBankingfsiMistral },
  { file: 'arcs/foundation_models__government__mistral.json', data: arcFoundationmodelsGovernmentMistral },
  { file: 'arcs/foundation_models__defence__mistral.json', data: arcFoundationmodelsDefenceMistral },
  { file: 'arcs/vertical_agents__retail__hilbert.json', data: arcVerticalagentsRetailHilbert },
  { file: 'arcs/vertical_agents__grocery__hilbert.json', data: arcVerticalagentsGroceryHilbert },
  { file: 'arcs/vertical_agents__liquor__hilbert.json', data: arcVerticalagentsLiquorHilbert },
  { file: 'arcs/vertical_agents__telco__wonderful.json', data: arcVerticalagentsTelcoWonderful },
  { file: 'arcs/vertical_agents__banking_fsi__wonderful.json', data: arcVerticalagentsBankingfsiWonderful },
  { file: 'arcs/vertical_agents__insurance__wonderful.json', data: arcVerticalagentsInsuranceWonderful },
  { file: 'arcs/vertical_agents__banking_fsi__grok_build.json', data: arcVerticalagentsBankingfsiGrokbuild },
  { file: 'scenarios/compute_infra__banking_fsi.json', data: scnComputeinfraBankingfsi },
  { file: 'scenarios/compute_infra__insurance.json', data: scnComputeinfraInsurance },
  { file: 'scenarios/compute_infra__law_firms.json', data: scnComputeinfraLawfirms },
  { file: 'scenarios/compute_infra__consumer_brands.json', data: scnComputeinfraConsumerbrands },
  { file: 'scenarios/foundation_models__banking_fsi.json', data: scnFoundationmodelsBankingfsi },
  { file: 'scenarios/foundation_models__government.json', data: scnFoundationmodelsGovernment },
  { file: 'scenarios/foundation_models__defence.json', data: scnFoundationmodelsDefence },
  { file: 'scenarios/vertical_agents__retail.json', data: scnVerticalagentsRetail },
  { file: 'scenarios/vertical_agents__grocery.json', data: scnVerticalagentsGrocery },
  { file: 'scenarios/vertical_agents__liquor.json', data: scnVerticalagentsLiquor },
  { file: 'scenarios/vertical_agents__telco.json', data: scnVerticalagentsTelco },
  { file: 'scenarios/foundation_models__insurance.json', data: scnFoundationmodelsInsurance },
  { file: 'scenarios/foundation_models__law_firms.json', data: scnFoundationmodelsLawfirms },
  { file: 'scenarios/foundation_models__consumer_brands.json', data: scnFoundationmodelsConsumerbrands },
  { file: 'scenarios/data_context__banking_fsi.json', data: scnDatacontextBankingfsi },
  { file: 'scenarios/data_context__insurance.json', data: scnDatacontextInsurance },
  { file: 'scenarios/data_context__law_firms.json', data: scnDatacontextLawfirms },
  { file: 'scenarios/data_context__consumer_brands.json', data: scnDatacontextConsumerbrands },
  { file: 'scenarios/agentic_harness__banking_fsi.json', data: scnAgenticharnessBankingfsi },
  { file: 'scenarios/agentic_harness__insurance.json', data: scnAgenticharnessInsurance },
  { file: 'scenarios/agentic_harness__law_firms.json', data: scnAgenticharnessLawfirms },
  { file: 'scenarios/agentic_harness__consumer_brands.json', data: scnAgenticharnessConsumerbrands },
  { file: 'scenarios/vertical_agents__banking_fsi.json', data: scnVerticalagentsBankingfsi },
  { file: 'scenarios/vertical_agents__insurance.json', data: scnVerticalagentsInsurance },
  { file: 'scenarios/vertical_agents__law_firms.json', data: scnVerticalagentsLawfirms },
  { file: 'scenarios/vertical_agents__consumer_brands.json', data: scnVerticalagentsConsumerbrands },
  { file: 'scenarios/compute_infra__healthcare.json', data: scnComputeinfraHealthcare },
  { file: 'scenarios/compute_infra__software_tech.json', data: scnComputeinfraSoftwaretech },
  { file: 'scenarios/foundation_models__healthcare.json', data: scnFoundationmodelsHealthcare },
  { file: 'scenarios/foundation_models__software_tech.json', data: scnFoundationmodelsSoftwaretech },
  { file: 'scenarios/data_context__healthcare.json', data: scnDatacontextHealthcare },
  { file: 'scenarios/data_context__software_tech.json', data: scnDatacontextSoftwaretech },
  { file: 'scenarios/agentic_harness__healthcare.json', data: scnAgenticharnessHealthcare },
  { file: 'scenarios/agentic_harness__software_tech.json', data: scnAgenticharnessSoftwaretech },
  { file: 'scenarios/vertical_agents__healthcare.json', data: scnVerticalagentsHealthcare },
  { file: 'scenarios/vertical_agents__software_tech.json', data: scnVerticalagentsSoftwaretech },
  { file: 'scenarios/vertical_agents__banking_fsi__coding_agents.json', data: playVaBankingCoding },
  { file: 'scenarios/vertical_agents__consumer_brands__coding_agents.json', data: playVaConsumerCoding },
  { file: 'scenarios/vertical_agents__healthcare__coding_agents.json', data: playVaHealthcareCoding },
  { file: 'scenarios/vertical_agents__insurance__coding_agents.json', data: playVaInsuranceCoding },
  { file: 'scenarios/vertical_agents__law_firms__coding_agents.json', data: playVaLawCoding },
  { file: 'scenarios/vertical_agents__banking_fsi__customer_agents.json', data: playVaBankingCustomer },
  { file: 'scenarios/vertical_agents__healthcare__customer_agents.json', data: playVaHealthcareCustomer },
  { file: 'scenarios/vertical_agents__insurance__customer_agents.json', data: playVaInsuranceCustomer },
  { file: 'scenarios/data_context__software_tech__governed_data_ai.json', data: playDataSoftwareGoverned },
  { file: 'scenarios/data_context__consumer_brands__vector_retrieval.json', data: playDataConsumerRetrieval },
  { file: 'scenarios/agentic_harness__banking_fsi__agent_integration.json', data: playHarnessBankingIntegration },
  { file: 'scenarios/agentic_harness__insurance__agent_integration.json', data: playHarnessInsuranceIntegration },
  { file: 'scenarios/agentic_harness__consumer_brands__agent_integration.json', data: playHarnessConsumerIntegration },
  { file: 'scenarios/agentic_harness__healthcare__agent_integration.json', data: playHarnessHealthcareIntegration },
  { file: 'scenarios/agentic_harness__software_tech__agent_integration.json', data: playHarnessSoftwareIntegration },
  { file: 'scenarios/data_context__banking_fsi__operational_ontology.json', data: playDataBankingOntology },
  { file: 'scenarios/data_context__insurance__operational_ontology.json', data: playDataInsuranceOntology },
  { file: 'scenarios/data_context__consumer_brands__operational_ontology.json', data: playDataConsumerOntology },
  { file: 'scenarios/data_context__healthcare__operational_ontology.json', data: playDataHealthcareOntology },
  { file: 'scenarios/compute_infra__banking_fsi__managed_ai.json', data: playComputeBankingManaged },
  { file: 'scenarios/compute_infra__insurance__managed_ai.json', data: playComputeInsuranceManaged },
  { file: 'scenarios/compute_infra__law_firms__managed_ai.json', data: playComputeLawManaged },
  { file: 'scenarios/compute_infra__consumer_brands__managed_ai.json', data: playComputeConsumerManaged },
  { file: 'scenarios/compute_infra__healthcare__managed_ai.json', data: playComputeHealthcareManaged },
  { file: 'scenarios/compute_infra__software_tech__managed_ai.json', data: playComputeSoftwareManaged },
  { file: 'scenarios/vertical_agents__banking_fsi__legal_ai.json', data: playVaBankingLegal },
  { file: 'scenarios/vertical_agents__insurance__legal_ai.json', data: playVaInsuranceLegal },
  { file: 'scenarios/vertical_agents__consumer_brands__legal_ai.json', data: playVaConsumerLegal },
  { file: 'scenarios/vertical_agents__healthcare__legal_ai.json', data: playVaHealthcareLegal },
  { file: 'scenarios/vertical_agents__software_tech__legal_ai.json', data: playVaSoftwareLegal },
  { file: 'seat_deals/foundation_models__insurance__openai.json', data: seatFoundationmodelsInsuranceOpenai },
  { file: 'seat_deals/foundation_models__insurance__anthropic.json', data: seatFoundationmodelsInsuranceAnthropic },
  { file: 'seat_deals/foundation_models__insurance__google.json', data: seatFoundationmodelsInsuranceGoogle },
  { file: 'seat_deals/foundation_models__insurance__mistral.json', data: seatFoundationmodelsInsuranceMistral },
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
  let interruptPack: Curriculum['interrupts'] | null = null;
  const seatDeals: Record<string, SeatDeal> = {};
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
    } else if (source.file === 'diagnostic.json') {
      diagnosticPack = parseSource(source, diagnosticSchema, issues);
    } else if (source.file === 'room.json') {
      roomPack = parseSource(source, roomSchema, issues);
    } else if (source.file === 'failure_modes.json') {
      failurePack = parseSource(source, failureModesSchema, issues)?.modes ?? null;
    } else if (source.file === 'plays.json') {
      playsPack = parseSource(source, playsFileSchema, issues);
    } else if (source.file === 'interrupts.json') {
      interruptPack = parseSource(source, interruptsSchema, issues)?.paths ?? null;
    } else if (folder === 'seat_deals') {
      const seat = parseSource(source, seatDealSchema, issues);
      if (!seat) continue;
      if (seat.id !== stem || seat.id !== `${seat.cluster_id}__${seat.vertical_id}__${seat.seat_id}`) issues.push(`${source.file}: id must be <cluster>__<vertical>__<seat> and match the file name`);
      seatDeals[seat.id] = seat;
    } else if (folder === 'arcs') {
      const arc = parseSource(source, arcSchema, issues);
      if (!arc) continue;
      if (arc.id !== stem || arc.id !== `${arc.cluster}__${arc.vertical}${arc.seat ? `__${arc.seat}` : ''}`) issues.push(`${source.file}: id must be <cluster>__<vertical>[__<seat>] and match the file name`);
      arcs[arc.id] = arc;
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
  if (!interruptPack) issues.push('missing interrupts.json');
  for (const [id, pillars] of Object.entries(interruptPack ?? {})) {
    if (!scenarios[id] && !arcs[id]) issues.push(`interrupts.json: unknown trajectory "${id}"`);
    for (const [tier, interrupt] of Object.entries(pillars)) {
      for (const mode of Object.values(interrupt.failures)) if (!failureIds.has(mode)) issues.push(`interrupts.json: ${id} tier ${tier} names unknown failure mode "${mode}"`);
      const sentences = interrupt.line.split(/(?<=[.?])\s+/);
      if (sentences.length < 2 || sentences.filter((sentence) => sentence === interrupt.catch).length !== 1) issues.push(`interrupts.json: ${id} tier ${tier} catch must be exactly one sentence of a line with two or more`);
    }
  }

  lintNameOnlyLines(
    { clusters, verticals, frameworks, rubrics, skills, scenarios, diagnostic: diagnosticPack, room: roomPack, failures: failurePack, arcs, interrupts: interruptPack, seats: seatDeals, plays: playsPack },
    'curriculum',
    issues
  );

  if (issues.length > 0 || !diagnosticPack || !roomPack || !failurePack || !interruptPack || !playsPack) throw new CurriculumError(issues);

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
        if (option.proof_span !== undefined) {
          if (!option.reply.includes(option.proof_span)) issues.push(`${where} proof_span is not in its reply: "${option.proof_span}"`);
          if (option.evidence?.level !== 'verbatim') issues.push(`${where} proof_span only on a reply that verifies (evidence level verbatim)`);
        }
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

let cached: Curriculum | undefined;

export function loadCurriculum(): Curriculum {
  cached ??= buildCurriculum();
  return cached;
}

export function signalDefinitions(curriculum: Curriculum): SignalDefinition[] {
  const signals = curriculum.frameworks.meddpicc?.signals;
  if (!signals) throw new Error('The meddpicc framework has no signal definitions');
  return signals;
}

/** The industry plus the deal this layer plays in it, as one pillar plays it, and as the learner's company plays it when it has a seat deal. */
export function pathVertical(curriculum: Curriculum, clusterId: ClusterId, verticalId: VerticalId, tier: number, drillIndex?: number, seatId?: string): DealVertical {
  return dealVertical(curriculum.verticals[verticalId], scenarioFor(curriculum, clusterId, verticalId, seatId), tier, drillIndex, seatDealFor(curriculum, clusterId, verticalId, seatId), seatRoomLine(clusterId, seatId, verticalId));
}

/** The buyer's line that names the company's rival at the top of the Competition beat: the case's own, else competition.json `room_line`. */
export function seatRoomLine(clusterId: ClusterId, seatId?: string, verticalId?: string): string | undefined {
  if (!seatId) return undefined;
  // Read raw: cases.ts validates against competition.ts, which loads after this module.
  const caseLine = (casesRegistry.cases as { seat: string; vertical?: string; room_line?: string }[]).find((item) => item.seat === seatId && item.vertical === verticalId)?.room_line;
  if (caseLine) return caseLine;
  const layers = competitionRegistry.layers as Record<string, { id: string; room_line?: string }[]>;
  return layers[clusterId]?.find((player) => player.id === seatId)?.room_line;
}

/** The company's side of this path, if it has been written. Paths without one play the path's own lines. */
export function seatDealFor(curriculum: Curriculum, clusterId: ClusterId, verticalId: VerticalId, seatId?: string): SeatDeal | undefined {
  return seatId ? curriculum.seatDeals[`${clusterId}__${verticalId}__${seatId}`] : undefined;
}

/**
 * The account a path plays. With the learner's company, it is the layer's account when the company sells what that
 * account buys; otherwise the play scenario for the first of the company's plays that has one in this industry
 * (product fit, 2026-11-30). Without a company, the layer's account.
 */
export function scenarioFor(curriculum: Curriculum, clusterId: ClusterId, verticalId: VerticalId, seatId?: string): Scenario {
  return pickScenario(curriculum.scenarios, curriculum.plays, clusterId, verticalId, seatId);
}

/**
 * What a company shares when its deal for the industry is not written: the layer's account ("Shared Vertical Agents"),
 * or its play's account, which every company selling that play meets ("Shared coding agent").
 */
/**
 * The authored arc a path plays: the company's own arc when one is written (Mistral ANZ, 2026-12-05), else the layer's.
 * A company that sells a different play on this account plays its own account, not the arc.
 */
export function arcFor(curriculum: Curriculum, clusterId: ClusterId, verticalId: VerticalId, seatId?: string): Arc | null {
  const id = `${clusterId}__${verticalId}`;
  const own = seatId ? curriculum.arcs[`${id}__${seatId}`] : undefined;
  const scenario = scenarioFor(curriculum, clusterId, verticalId, seatId);
  // A company's own arc plays on its play's account too (Wonderful x Westpac sits on the customer-agents account).
  if (own && seatArcPlays(curriculum.plays, scenario.id, id, seatId)) return own;
  const arc = curriculum.arcs[id];
  return arc && scenario.id === id ? arc : null;
}

/** A company arc plays on the layer's account, or on the account of a play the company sells. */
function seatArcPlays(plays: PlaysFile | null, scenarioId: string, pathId: string, seatId?: string): boolean {
  if (scenarioId === pathId) return true;
  return (plays?.seats[seatId ?? '']?.plays ?? []).some((play) => scenarioId === `${pathId}__${play}`);
}

/** The account a path plays: a company's own arc carries its own name, intel and veto, else the layer scenario's. */
export function dealAccount(curriculum: Curriculum, clusterId: ClusterId, verticalId: VerticalId, seatId?: string) {
  const scenario = scenarioFor(curriculum, clusterId, verticalId, seatId);
  const arc = arcFor(curriculum, clusterId, verticalId, seatId);
  const own = arc?.seat ? arc : null;
  const vetoMember = own?.account.veto ? own.pillars[0]?.cast.find((member) => member.id === own.account.veto) : undefined;
  return {
    name: own?.account.name ?? null,
    summary: own?.account.summary ?? null,
    badge: own?.account.badge ?? null,
    disclosure: own?.account.disclosure ?? null,
    intel: own?.account.intel ?? null,
    value: own?.account.value ?? null,
    veto: vetoMember ? { name: vetoMember.name, role: vetoMember.role } : { name: null, role: scenario.deal.veto_holder.role },
    scenario
  };
}

export function sharedDealName(curriculum: Curriculum, clusterId: ClusterId, verticalId: VerticalId, seatId?: string): string {
  const scenario = scenarioFor(curriculum, clusterId, verticalId, seatId);
  const play = scenario.id === `${clusterId}__${verticalId}` ? undefined : curriculum.plays.plays[scenario.fit.plays[0]!];
  return play?.label ?? curriculum.clusters[clusterId].display_name;
}

export function pickScenario(scenarios: Record<string, Scenario>, plays: PlaysFile | null, clusterId: ClusterId, verticalId: VerticalId, seatId?: string): Scenario {
  const base = scenarios[`${clusterId}__${verticalId}`];
  if (!base) throw new Error(`No scenario for ${clusterId} x ${verticalId}`);
  const sells = seatId ? plays?.seats[seatId]?.plays : undefined;
  if (!sells || sells.some((play) => base.fit.plays.includes(play))) return base;
  for (const play of sells) {
    const own = scenarios[`${clusterId}__${verticalId}__${play}`];
    if (own) return own;
  }
  return base;
}

export function skillById(curriculum: Curriculum, id: string): Skill {
  const skill = curriculum.skills.find((candidate) => candidate.id === id);
  if (!skill) throw new Error(`Unknown skill "${id}"`);
  return skill;
}

/**
 * The layer as a company sees it: a company that charges unlike its layer gets its own money cards and first check
 * question in the briefing, so a Palantir seller is not taught pure consumption (R2/A-202).
 */
export function clusterForSeat(curriculum: Curriculum, clusterId: ClusterId, seatId?: string): Cluster {
  const cluster = curriculum.clusters[clusterId];
  const own = seatId ? curriculum.plays.seats[seatId]?.briefing : undefined;
  if (!own) return cluster;
  const cards = cluster.lesson.cards.map((card, index) => (index === 1 ? { ...card, body: own.pays } : index === 2 ? { ...card, body: own.money } : card));
  const quiz = cluster.lesson.quiz.map((question, index) => (index === 0 ? { ...question, ...own.check } : question));
  return { ...cluster, pricing_unit: { ...cluster.pricing_unit, model: own.model, units: own.units }, lesson: { ...cluster.lesson, cards, quiz } };
}
