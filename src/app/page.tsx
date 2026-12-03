'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, CheckCircle2, Crown, ShieldAlert } from 'lucide-react';
import { Loading } from '@/components/ui';
import { useAppState } from '@/lib/use-app-state';
import { HeroSandbox } from '@/components/home/hero-sandbox';
import { RolePortrait } from '@/components/reveal/role-portrait';
import { Mark } from '@/components/logo';
import { CAST_BY_ID } from '@/data/cast/cast-registry';
import { loadCurriculum } from '@/lib/curriculum/load';
import type { ClusterId, VerticalId } from '@/lib/curriculum/schema';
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
      {/* Precision Sticky Header */}
      <header className="sticky top-0 z-30 border-b border-hairline bg-coolPaper/85 backdrop-blur-md">
        <div className="mx-auto flex h-14 w-full max-w-architect items-center justify-between gap-4 px-4 sm:px-8">
          <Link href="/" className="inline-flex items-center gap-2 text-ink">
            <Mark className="h-8 w-8" />
            <span className="t-item tracking-tight text-ink">DealMaster</span>
          </Link>

          <nav aria-label="Homepage sections" className="hidden items-center gap-6 md:flex">
            <a href="#cockpit" className="t-chip font-medium text-slate transition hover:text-ink">
              The Room
            </a>
            <a href="#why" className="t-chip font-medium text-slate transition hover:text-ink">
              Why Train Here
            </a>
            <a href="#configurator" className="t-chip font-medium text-slate transition hover:text-ink">
              Buyer Situations
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <Link href="/connect" className="hidden t-chip font-medium text-slate transition hover:text-ink sm:inline">
              Connect
            </Link>
            <button
              type="button"
              onClick={handlePrimaryHeroEntry}
              className="inline-flex items-center gap-1.5 rounded-full bg-crestInk px-4 py-2 t-chip font-semibold text-white shadow-sm transition hover:bg-charcoal"
            >
              Step In Free
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Architectural Guide-Rail Frame */}
      <main className="v6-rails mx-auto w-full max-w-architect">
        {/* BEAT 1: Monumental Hero + Executive Cockpit */}
        <section className="relative px-4 pb-16 pt-12 sm:px-8 sm:pt-16">
          <div className="v6-hero-dots pointer-events-none absolute inset-x-0 top-0 h-80" aria-hidden="true" />

          <div className="relative flex flex-col items-center text-center">
            {showReturningPill && active && (
              <Link
                href="/path"
                className="mb-5 inline-flex items-center gap-2 rounded-full border border-hairline bg-paper py-1 pl-3 pr-1.5 shadow-sm transition hover:border-rule-strong"
              >
                <span className="h-2 w-2 animate-pulse rounded-full bg-profit" aria-hidden="true" />
                <span className="t-chip font-semibold text-ink">{trajectoryLabel(active)}</span>
                <span className="text-slate" aria-hidden="true">·</span>
                <span className="font-mono t-chip tabular-nums text-slate">
                  {verifiedSignals}/{forecast?.slots ?? 22} Signals
                </span>
                <span className="rounded-full bg-crestInk px-3 py-0.5 t-chip font-semibold text-white">
                  Resume →
                </span>
              </Link>
            )}

            <h1 className="t-display tracking-tight text-ink">
              Own the room
              <br />
              <span className="v6-hero-accent">in the AI era.</span>
            </h1>

            <p className="mx-auto mt-5 max-w-hero t-lede text-slate">
              The dream roles of the next decade belong to those who can lead an enterprise AI buying room. Build AI-era instincts, master procurement and compliance vetoes, and rehearse the moves that close the workload.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handlePrimaryHeroEntry}
                className="inline-flex min-h-tap items-center gap-2 rounded-full bg-crestInk px-6 py-3 t-small font-semibold text-white shadow-lift transition-all duration-morph hover:-translate-y-0.5 hover:bg-charcoal"
              >
                {showReturningPill && active ? `Resume ${trajectoryLabel(active)}` : 'Step Into a Live Room'}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <a
                href="#configurator"
                className="inline-flex min-h-tap items-center rounded-full border border-rule-strong bg-paper px-5 py-3 t-small font-semibold text-ink shadow-sm transition-all duration-morph hover:border-ink"
              >
                Explore 30 Buyer Situations
              </a>
            </div>
          </div>

          <div className="relative mt-12">
            <HeroSandbox onLaunchDefault={handlePrimaryHeroEntry} />
          </div>
        </section>

        {/* BEAT 2: Crafted Proof Bento */}
        <section id="why" className="v6-divider px-4 py-16 sm:px-8 sm:py-20">
          <div className="mb-10 text-center">
            <p className="font-mono t-label text-profit-ink">BUILT FOR YOUR NEXT CAREER LEAP</p>
            <h2 className="mt-2 t-title text-ink">Train for the room you want to lead.</h2>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {/* Card 1: Interactive Stance-Shift Telemetry */}
            <article className="flex flex-col justify-between gap-5 rounded-card border border-hairline bg-paper p-5 shadow-card">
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
                <h3 className="t-heading text-ink">Build AI-era instincts before it counts</h3>
                <p className="mt-1.5 t-small text-slate">
                  Read the exact moment a CDO pulls back or an architect leans in—building the executive presence that lands frontier AI roles.
                </p>
              </div>
            </article>

            {/* Card 2: Enterprise Compliance & Production Risk Monitor */}
            <article className="flex flex-col justify-between gap-5 rounded-card border border-hairline bg-paper p-5 shadow-card">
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
                <h3 className="t-heading text-ink">Master enterprise AI buying &amp; compliance</h3>
                <p className="mt-1.5 t-small text-slate">
                  Rehearse real procurement vetoes—data sovereignty, FinOps, and 2am ops—not recycled SaaS discovery scripts.
                </p>
              </div>
            </article>

            {/* Card 3: High-Contrast Obsidian & Champagne Credential Card */}
            <article className="v6-obsidian-ledger flex flex-col justify-between gap-5 rounded-card p-5 text-white">
              <div className="rounded-panel border border-white/10 bg-white/5 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono t-label text-crestGold">CLOSED-WON LEDGER</span>
                  <Crown className="h-4 w-4 text-crestGold" aria-hidden="true" />
                </div>

                <p className="mt-3 t-item text-white">Data &amp; Context × Banking &amp; FSI</p>
                <p className="mt-1 t-chip text-white/70">Displaced legacy warehouse · Veto cleared</p>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/10 pt-3 font-mono t-chip tabular-nums text-crestGold">
                  <span className="inline-flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5 text-profit" aria-hidden="true" />
                    22 / 22 SIGNALS
                  </span>
                  <span>4 / 4 PILLARS</span>
                </div>
              </div>

              <div>
                <h3 className="t-heading text-white">Earn a record that opens doors</h3>
                <p className="mt-1.5 t-small text-white/70">
                  Close all 4 pillars to engrave your Closed-Won ledger. Verifiable proof of judgment for hiring managers—zero HR certificates.
                </p>
              </div>
            </article>
          </div>
        </section>

        {/* BEAT 3: Split-Panel Mission Configurator */}
        <section id="configurator" className="v6-divider px-4 py-16 sm:px-8 sm:py-20">
          <div className="mb-10 text-center">
            <h2 className="t-title text-ink">Where are you winning next?</h2>
            <p className="mx-auto mt-2 max-w-hero t-body text-slate">
              Pair your layer of the AI stack with the buying committee across the table. 30 live enterprise situations—free, no login.
            </p>
          </div>

          <div className="v6-cockpit-stage grid grid-cols-1 overflow-hidden rounded-card bg-paper lg:grid-cols-12">
            {/* Left Column: Tactile Stack + Vertical Selectors */}
            <div className="flex flex-col gap-8 bg-paper p-6 sm:p-8 lg:col-span-7">
              <div>
                <p className="mb-3 font-mono t-label text-slate">
                  STEP 1 · WHAT YOU SELL (5 AI STACK LAYERS)
                </p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {STACK_LAYERS.map((layer) => {
                    const isSelected = layer.id === selectedClusterId;
                    return (
                      <button
                        key={layer.id}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => setSelectedClusterId(layer.id)}
                        className={`flex flex-col items-start gap-1 rounded-panel border p-3 text-left transition-all duration-morph ${
                          isSelected
                            ? 'border-crestInk bg-crestInk text-white shadow-sm'
                            : 'border-hairline bg-coolPaper text-ink hover:border-rule-strong hover:bg-paper'
                        }`}
                      >
                        <div className="flex w-full items-center justify-between gap-2">
                          <span className="t-small font-bold">{layer.name}</span>
                          <span
                            className={`font-mono t-chip ${
                              isSelected ? 'text-crestGold' : 'text-slate'
                            }`}
                          >
                            {layer.pricing}
                          </span>
                        </div>
                        <span className={`t-chip ${isSelected ? 'text-white/75' : 'text-slate'}`}>
                          {layer.vendors}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="mb-3 font-mono t-label text-slate">
                  STEP 2 · WHO’S ACROSS THE TABLE (6 ENTERPRISE VERTICALS)
                </p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {VERTICALS.map((vert) => {
                    const isSelected = vert.id === selectedVerticalId;
                    return (
                      <button
                        key={vert.id}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => setSelectedVerticalId(vert.id)}
                        className={`rounded-panel border px-3 py-3 text-left t-small font-semibold transition-all duration-morph ${
                          isSelected
                            ? 'border-profit bg-profit-soft text-profit-ink shadow-sm'
                            : 'border-hairline bg-coolPaper text-ink hover:border-rule-strong hover:bg-paper'
                        }`}
                      >
                        {vert.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right Column: Live Deal Brief Telemetry Panel */}
            <aside
              aria-label="Live deal brief"
              className="flex flex-col justify-between gap-6 bg-crestInk p-6 text-white sm:p-8 lg:col-span-5"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-profit" aria-hidden="true" />
                  <span className="font-mono t-label text-profit">LIVE DEAL BRIEF</span>
                </div>

                <h3 className="mt-3 t-heading text-white">
                  {selectedStack.name} × {selectedVertical.name}
                </h3>

                <div className="mt-6 flex flex-col gap-4 border-t border-white/10 pt-5">
                  <div>
                    <p className="font-mono t-label text-white/60">COMMERCIAL MODEL</p>
                    <p className="mt-1 t-small font-semibold text-white">
                      {selectedStack.pricing} · <span className="font-normal text-white/75">{selectedStack.vendors}</span>
                    </p>
                  </div>

                  <div>
                    <p className="font-mono t-label text-white/60">PRIMARY COMPLIANCE VETO</p>
                    <div className="mt-1.5 flex items-start gap-2 rounded-tile border border-leak/40 bg-leak/15 px-3 py-2">
                      <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-leak" aria-hidden="true" />
                      <span className="t-chip font-semibold text-white">{selectedVertical.veto}</span>
                    </div>
                  </div>

                  <div>
                    <p className="font-mono t-label text-white/60">5-SEAT BUYING COMMITTEE</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {selectedVertical.committee.map((seatTitle) => (
                        <span
                          key={seatTitle}
                          className="rounded-sm border border-white/15 bg-white/5 px-2 py-1 font-mono t-chip text-white/90"
                        >
                          {seatTitle}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => launchPath(selectedClusterId, selectedVerticalId)}
                  className="flex min-h-tap w-full items-center justify-between rounded-panel bg-paper px-5 py-3 t-small font-bold text-crestInk shadow-lift transition-all duration-morph hover:bg-deep"
                >
                  <span>Enter Deal Room</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </aside>
          </div>
        </section>
      </main>
    </div>
  );
}
