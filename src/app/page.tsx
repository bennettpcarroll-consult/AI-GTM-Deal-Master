'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, CheckCircle2, Crown, ShieldAlert } from 'lucide-react';
import { Loading } from '@/components/ui';
import { useAppState } from '@/lib/use-app-state';
import { HeroSandbox } from '@/components/home/hero-sandbox';
import { Glyph, IconTile } from '@/components/glyph';
import { RolePortrait } from '@/components/reveal/role-portrait';
import { Mark } from '@/components/logo';
import { CAST_BY_ID } from '@/data/cast/cast-registry';
import { categoryStyle } from '@/lib/brand';
import { loadCurriculum } from '@/lib/curriculum/load';
import { CLUSTER_IDS, type ClusterId, type VerticalId } from '@/lib/curriculum/schema';
import { forecastFor } from '@/lib/forecast';
import type { ArchetypeAssignment } from '@/lib/role-archetypes';
import { addOrActivateTrajectory } from '@/lib/store';
import { MINERAL_WASH } from '@/lib/tokens';
import { trajectoryLabel } from '@/lib/views';

interface StackLayerSpec {
  id: ClusterId;
  name: string;
  vendors: string;
  pricing: string;
}

const STACK_LAYERS: StackLayerSpec[] = [
  {
    id: 'compute_infra',
    name: 'Compute & Cloud Infra',
    vendors: 'AWS Bedrock, Vertex, CoreWeave',
    pricing: 'EDP / GPU commits'
  },
  {
    id: 'foundation_models',
    name: 'Foundation Models',
    vendors: 'Anthropic, OpenAI, Mistral',
    pricing: 'Tokens + seats'
  },
  {
    id: 'data_context',
    name: 'Data, Context & Memory',
    vendors: 'Databricks, Snowflake, Palantir',
    pricing: 'DBUs / credits'
  },
  {
    id: 'agentic_harness',
    name: 'Agentic Harness',
    vendors: 'LangChain, Arize, Braintrust',
    pricing: 'Seats + traces'
  },
  {
    id: 'vertical_agents',
    name: 'Vertical Agents',
    vendors: 'Factory AI, Cognition, Sierra, Harvey',
    pricing: 'Outcome / ACUs'
  }
];

interface VerticalSpec {
  id: VerticalId;
  name: string;
  veto: string;
  committee: string[];
}

const VERTICALS: VerticalSpec[] = [
  {
    id: 'banking_fsi',
    name: 'Banking & FSI',
    veto: 'Model Risk (SR 11-7) & KYC/AML data egress',
    committee: ['CDO', 'FinCrime Tech', 'Data Gov', 'Ent. Architect', 'Data Eng']
  },
  {
    id: 'insurance',
    name: 'Insurance',
    veto: 'Combined-ratio proof & claims explainability',
    committee: ['CUO', 'CISO', 'Claims Ops', 'Chief Actuary', 'ML Platform']
  },
  {
    id: 'law_firms',
    name: 'Law Firms',
    veto: 'Client privilege walls & partner realization',
    committee: ['Mng. Partner', 'Gen. Counsel', 'CKO', 'IT Security', 'M&A Chair']
  },
  {
    id: 'software_tech',
    name: 'Software & Tech',
    veto: 'DIY build ego, latency budgets & eval rigor',
    committee: ['CTO', 'VP Eng', 'Platform AI', 'CFO', 'SecOps']
  },
  {
    id: 'healthcare',
    name: 'Healthcare',
    veto: 'HIPAA boundaries & clinical safety sign-off',
    committee: ['CMIO', 'CISO', 'CIO', 'Clinical Ops', 'Data Eng']
  },
  {
    id: 'consumer_brands',
    name: 'Consumer Brands',
    veto: 'Brand safety guardrails & outcome predictability',
    committee: ['CFO', 'VP CX', 'Brand Safety', 'Eng Dir', 'Support Ops']
  }
];

const STANCE_DEMO = [
  {
    id: 'guarded' as const,
    label: 'Guarded',
    name: 'Tariq · CDO',
    castId: 'cast-24',
    archetype: 'risk' as const,
    ring: 'ring-2 ring-leak grayscale',
    bar: 'w-1/3 bg-leak',
    tone: 'text-leak-ink',
    monologue: '“CDO holds back until KYC data residency and egress controls are proven.”'
  },
  {
    id: 'open' as const,
    label: 'Warming',
    name: 'Kavita · Architect',
    castId: 'cast-35',
    archetype: 'tech' as const,
    ring: 'ring-2 ring-work',
    bar: 'w-2/3 bg-work',
    tone: 'text-work-ink',
    monologue: '“Testing whether your connector roadmap survives legacy warehouse reality.”'
  },
  {
    id: 'leaning_in' as const,
    label: 'Leaning in',
    name: 'Grace · Data Eng',
    castId: 'cast-33',
    archetype: 'tech' as const,
    ring: 'ring-2 ring-profit',
    bar: 'w-full bg-profit',
    tone: 'text-profit-ink',
    monologue: '“Day-one blockers isolated — ready to co-author the 30-day exit gates.”'
  }
];

function demoPortrait(castId: string, archetype: ArchetypeAssignment['archetype']): ArchetypeAssignment {
  const member = CAST_BY_ID[castId];
  return {
    archetype,
    wash: MINERAL_WASH[archetype],
    variant: 0,
    avatarIndex: Number(castId.replace('cast-', '')) || 24,
    src: member?.src
  };
}

export default function FrontDoor() {
  const router = useRouter();
  const { state, update } = useAppState();
  const [stanceIdx, setStanceIdx] = useState<number>(2);
  const [selectedClusterId, setSelectedClusterId] = useState<ClusterId>('data_context');
  const [selectedVerticalId, setSelectedVerticalId] = useState<VerticalId>('banking_fsi');

  if (!state) return <Loading />;

  const curriculum = loadCurriculum();
  const active = state.trajectories.find((t) => t.id === state.activeTrajectoryId) ?? state.trajectories[0];
  const forecast = active ? forecastFor(curriculum, active) : null;
  const verifiedSignals = forecast?.verified ?? 0;
  const showReturningPill = Boolean(active && verifiedSignals > 0);

  const selectedStack = STACK_LAYERS.find((s) => s.id === selectedClusterId) ?? STACK_LAYERS[2]!;
  const selectedVertical = VERTICALS.find((v) => v.id === selectedVerticalId) ?? VERTICALS[0]!;
  const activeStance = STANCE_DEMO[stanceIdx] ?? STANCE_DEMO[2]!;

  const launchPath = (clusterId: ClusterId, verticalId: VerticalId, defaultSeat?: string) => {
    update((current) => addOrActivateTrajectory(current, clusterId, verticalId, [], undefined, defaultSeat));
    router.push('/path');
  };

  const handlePrimaryHeroEntry = () => {
    if (active) {
      router.push('/path');
      return;
    }
    launchPath('data_context', 'banking_fsi', 'databricks');
  };

  return (
    <div className="min-h-dvh bg-coolPaper text-ink">
      {/* Sticky Light-Mode Header */}
      <header className="sticky top-0 z-30 border-b border-hairline bg-paper">
        <div className="mx-auto flex h-14 w-full max-w-architect items-center justify-between gap-4 px-4 sm:px-8">
          <Link href="/" className="inline-flex items-center gap-2 text-ink">
            <Mark className="h-8 w-8" />
            <span className="t-brand text-ink">DealMaster</span>
          </Link>

          <button
            type="button"
            onClick={handlePrimaryHeroEntry}
            className="btn-quiet btn-small"
          >
            Step In Free →
          </button>
        </div>
      </header>

      {/* Architectural Guide-Rail Frame */}
      <main className="v6-rails mx-auto w-full max-w-architect">
        {/* BEAT 1: Monumental Hero + Interactive Living Table Cockpit */}
        <section className="border-b border-hairline bg-coolPaper py-12 lg:py-16">
          <div className="mx-auto flex w-full max-w-options flex-col items-center gap-4 px-4 text-center">
            {showReturningPill && active && (
              <Link
                href="/path"
                className="inline-flex min-h-tap items-center gap-2 rounded-full border border-rule bg-paper px-4 py-1.5 shadow-sm transition-colors duration-quick hover:border-rule-strong"
              >
                <span className="h-2 w-2 rounded-full bg-profit" aria-hidden="true" />
                <span className="t-chip text-ink">{trajectoryLabel(active)}</span>
                <span className="t-chip text-slate">
                  {verifiedSignals}/{forecast?.slots ?? 22} Signals
                </span>
                <span className="t-chip text-profit-ink">Resume →</span>
              </Link>
            )}

            <h1 className="max-w-none t-display text-ink">
              <span className="v6-hero-accent">Own the room</span> in the AI era.
            </h1>

            <HeroValueStrip />

            <div className="mt-2 flex items-center justify-center">
              <button
                type="button"
                onClick={handlePrimaryHeroEntry}
                className="btn-lit min-h-tap w-auto px-6"
              >
                {showReturningPill && active
                  ? `Resume ${trajectoryLabel(active)} →`
                  : 'Step Into a Live Room →'}
              </button>
            </div>
          </div>

          <HeroSandbox onLaunchDefault={handlePrimaryHeroEntry} />
        </section>

        {/* BEAT 2: Crafted Proof Bento */}
        <section id="why" className="border-t border-hairline bg-coolPaper px-4 py-16 sm:px-8 lg:py-20">
          <SectionHeader
            eyebrow="BUILT FOR YOUR NEXT CAREER LEAP"
            title="Train for the room you want to lead."
            subtitle="Build real committee instincts, clear procurement vetoes, and earn verifiable proof."
          />

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {/* Card 1: Interactive Stance-Shift Telemetry */}
            <article className="flex flex-col justify-between gap-6 rounded-card border border-hairline bg-paper p-6 shadow-sm">
              <div className="rounded-panel border border-hairline bg-coolPaper p-4">
                <div className="grid grid-cols-3 gap-2" role="group" aria-label="Interactive buyer stance selector">
                  {STANCE_DEMO.map((item, idx) => {
                    const selected = stanceIdx === idx;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setStanceIdx(idx)}
                        className={`flex flex-col items-center gap-1.5 rounded-tile border p-2 text-center transition-all duration-morph ${
                          selected
                            ? 'border-ink bg-paper shadow-sm'
                            : 'border-transparent opacity-70 hover:opacity-100'
                        }`}
                      >
                        <RolePortrait
                          assignment={demoPortrait(item.castId, item.archetype)}
                          size="md"
                          posture={item.id}
                          ringClass={item.ring}
                        />
                        <span className={`t-chip font-bold ${item.tone}`}>{item.label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-3">
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <span className="t-chip font-semibold text-ink">{activeStance.name}</span>
                    <span className={`font-mono t-chip font-bold ${activeStance.tone}`}>{activeStance.label}</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-deep">
                    <div className={`h-full rounded-full transition-all duration-morph ${activeStance.bar}`} />
                  </div>
                  <p className="mt-3 t-chip italic text-charcoal">{activeStance.monologue}</p>
                </div>
              </div>

              <div>
                <h3 className="t-heading text-ink">Read the room live.</h3>
                <p className="mt-2 t-small text-slate">
                  Spot the exact moment a CDO pulls back or an architect leans in—before your quarter is on the line.
                </p>
              </div>
            </article>

            {/* Card 2: Enterprise Compliance & Production Risk Monitor */}
            <article className="flex flex-col justify-between gap-6 rounded-card border border-hairline bg-paper p-6 shadow-sm">
              <div className="flex flex-col gap-2 rounded-panel border border-hairline bg-coolPaper p-4">
                <div className="mb-1 flex items-center justify-between">
                  <span className="font-mono t-label text-slate">ARCHITECTURE GATE</span>
                  <span className="font-mono t-chip text-slate">3 CHECKS</span>
                </div>

                <div className="flex items-center justify-between gap-2 rounded-tile border border-hairline bg-paper px-3 py-2">
                  <span className="t-chip font-semibold text-ink">VPC &amp; Data Egress</span>
                  <span className="rounded-full bg-profit-soft px-2 py-0.5 font-mono t-chip font-bold text-profit-ink">
                    Owned
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 rounded-tile border border-hairline bg-paper px-3 py-2">
                  <span className="t-chip font-semibold text-ink">Model Risk (SR 11-7)</span>
                  <span className="rounded-full bg-work-soft px-2 py-0.5 font-mono t-chip font-bold text-work-ink">
                    Review
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 rounded-tile border border-leak/30 bg-leak-soft/40 px-3 py-2">
                  <span className="t-chip font-semibold text-ink">2am P1 Escalation</span>
                  <span className="rounded-full bg-leak-soft px-2 py-0.5 font-mono t-chip font-bold text-leak-ink">
                    Unclear
                  </span>
                </div>
              </div>

              <div>
                <h3 className="t-heading text-ink">Clear real AI vetoes.</h3>
                <p className="mt-2 t-small text-slate">
                  Rehearse data egress, model risk, and 2am ops—not recycled SaaS discovery scripts.
                </p>
              </div>
            </article>

            {/* Card 3: Light-Mode Closed-Won Ledger Card */}
            <article className="flex flex-col justify-between gap-6 rounded-card border border-hairline bg-paper p-6 shadow-sm">
              <div className="rounded-panel border border-profit/40 bg-provenPaper p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono t-label text-profit-ink">CLOSED-WON LEDGER</span>
                  <Crown className="h-4 w-4 text-profit-ink" aria-hidden="true" />
                </div>

                <p className="mt-3 t-item text-ink">Data &amp; Context × Banking &amp; FSI</p>
                <p className="mt-1 t-chip text-slate">Displaced legacy warehouse · Veto cleared</p>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-profit/20 pt-3 font-mono t-chip tabular-nums text-profit-ink">
                  <span className="inline-flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5 text-profit" aria-hidden="true" />
                    22 / 22 SIGNALS
                  </span>
                  <span>4 / 4 PILLARS</span>
                </div>
              </div>

              <div>
                <h3 className="t-heading text-ink">Prove your judgment.</h3>
                <p className="mt-2 t-small text-slate">
                  Close all 4 pillars to engrave a verifiable Closed-Won record. Zero HR certificates.
                </p>
              </div>
            </article>
          </div>
        </section>

        {/* BEAT 3: Abstracted 5-Layer Strip */}
        <section id="configurator" className="border-t border-hairline bg-coolPaper py-16 lg:py-20">
          <div className="mx-auto flex w-full max-w-architect flex-col items-center px-4 text-center">
            <SectionHeader
              eyebrow="CHOOSE YOUR ARENA"
              title={
                <>
                  Five AI stack layers.{' '}
                  <span className="v6-section-accent">Six enterprise verticals.</span>
                </>
              }
              subtitle="Pick your layer of the stack and step into a live room—free, no login."
            />

            <div className="mt-8 grid w-full grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {CLUSTER_IDS.map((id) => {
                const item = curriculum.clusters[id];
                const style = categoryStyle(item.stack_order);
                return (
                  <Link
                    key={id}
                    href={`/start?cluster=${id}`}
                    className="flex items-center gap-3 rounded-panel border border-hairline bg-paper p-4 text-left shadow-sm transition-all duration-quick hover:border-rule-strong hover:shadow-lift lg:flex-col lg:items-start lg:gap-4 lg:p-5"
                  >
                    <IconTile tint={style.tint} color={style.ink}>
                      <Glyph name={item.glyph} className="h-6 w-6" />
                    </IconTile>
                    <span className="w-full truncate t-item text-ink">
                      {id === 'compute_infra' ? 'Compute & Cloud' : item.display_name}
                    </span>
                  </Link>
                );
              })}
            </div>

            <Link href="/start" className="btn-lit mt-8 min-h-tap w-auto px-8">
              Choose Your Path →
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}

function SectionHeader({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow: string;
  title: React.ReactNode;
  subtitle: string;
}) {
  return (
    <div className="mx-auto mb-10 flex w-full max-w-options flex-col items-center gap-2 text-center">
      <span className="t-label text-slate">{eyebrow}</span>
      <h2 className="t-title text-ink max-w-none">{title}</h2>
      <p className="t-lede text-slate max-w-stage mt-1">{subtitle}</p>
    </div>
  );
}

const VALUE_PROPS = [
  { id: '01', label: 'Rehearse live enterprise AI buying rooms' },
  { id: '02', label: 'Clear compliance vetoes' },
  { id: '03', label: 'Build the instincts that win the next decade' },
] as const;

function HeroValueStrip() {
  return (
    <ul
      aria-label="Core value propositions"
      className="mt-6 mb-8 flex flex-col items-start gap-2 sm:items-center lg:flex-row lg:items-center lg:justify-center lg:gap-6"
    >
      {VALUE_PROPS.map((item, idx) => (
        <li key={item.id} className="flex items-center lg:gap-6">
          <div className="flex items-center gap-2 whitespace-nowrap">
            <span className="t-body font-bold tabular-nums text-scale-ink">
              {item.id}
            </span>
            <span className="t-body font-medium tracking-tight text-charcoal">
              {item.label}
            </span>
          </div>
          {idx < VALUE_PROPS.length - 1 && (
            <span
              aria-hidden="true"
              className="hidden h-4 w-px bg-hairline lg:block"
            />
          )}
        </li>
      ))}
    </ul>
  );
}
