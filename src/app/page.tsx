import Link from 'next/link';
import { BrandMark } from '@/components/logo';
import { HeroSandbox, type HeroRoomProps } from '@/components/home/hero-sandbox';
import {
  CISO,
  CRO,
  HERO_ACCOUNT_SEED,
  HERO_CLUSTER,
  HERO_LEDGER,
  HERO_LINE,
  HERO_MOVES,
  HERO_SEAT,
  HERO_SEATS,
  HERO_VERTICAL,
  SET_UP_LINE,
  SHORT
} from '@/components/home/hero-script';
import { DealTension } from '@/components/home/deal-tension';
import { MasteryArc } from '@/components/home/mastery-arc';
import { catalogSummary, heroRival, stackLayers } from '@/components/home/matrix-model';
import { PrimaryCta, ResumeLink } from '@/components/home/resume-link';
import { StackMatrix } from '@/components/home/stack-matrix';
import { loadCompetition } from '@/lib/competition';
import { loadCurriculum } from '@/lib/curriculum/load';
import { SIGNAL_IDS } from '@/lib/curriculum/schema';
import { dealEconomics, formatMoneyK } from '@/lib/deal-economics';
import { castLookup } from '@/lib/role-archetypes';
import { trajectoryId } from '@/lib/composer';
import { publicAsset } from '@/lib/logos';
import { resolveRoomStage, SHARED_LAYERS } from '@/lib/room-stages';
import type { Trajectory } from '@/lib/store';

/**
 * DealMaster front door (`/`). Server Component: all cast portraits, deal economics, and the 5-layer
 * AI stack showcase resolve at build time with zero "Loading…" frame and zero curriculum payload shipped to the browser.
 */
export default function FrontDoor() {
  const curriculum = loadCurriculum();
  const competition = loadCompetition();
  const cast = castLookup(HERO_SEATS, HERO_ACCOUNT_SEED);
  const nameOf = (role: string) => cast(role)?.firstName ?? SHORT[role] ?? role;
  const [, stage1, stage2] = ['', ...curriculum.room.forecast.stages];
  const signalTotal = SIGNAL_IDS.length;

  // The hero plays in the room the hero's own deal resolves to, so Enter the room walks into the same room (2026-12-21).
  const heroStage = resolveRoomStage({ dealId: trajectoryId(HERO_CLUSTER, HERO_VERTICAL, HERO_SEAT), verticalId: HERO_VERTICAL });
  const srcSet = (image: { desktop: string; mobile: string }) => `${publicAsset(image.mobile)} 960w, ${publicAsset(image.desktop)} 1920w`;
  const heroCta = (
    <div className="flex flex-col items-center gap-2 pt-1">
      <PrimaryCta className="btn-primary sm:w-auto sm:px-8" start="Enter the room" arrow />
      <p className="t-meta text-charcoal">100% local in your browser · no login · instant save</p>
    </div>
  );
  const heroIntro = (
    <div className="mx-auto flex max-w-stage flex-col items-center gap-3 px-4 text-center">
      <h1 className="t-display text-ink">Own the room where AI gets bought.</h1>
      <p className="max-w-hero t-body text-charcoal">Close the deal, then close the workload.</p>
      {heroCta}
    </div>
  );

  const room: HeroRoomProps = {
    scene: {
      bg: publicAsset(heroStage.background.mobile),
      bgSet: srcSet(heroStage.background),
      table: publicAsset(SHARED_LAYERS.tableForeground.mobile),
      tableSet: srcSet(SHARED_LAYERS.tableForeground)
    },
    intro: heroIntro,
    label: `${curriculum.clusters[HERO_CLUSTER].display_name} × ${curriculum.verticals[HERO_VERTICAL].display_name}`,
    rival: heroRival(competition, HERO_CLUSTER, HERO_SEAT),
    seats: HERO_SEATS.map((seat) => {
      const assignment = cast(seat.role)!;
      return { role: seat.role, short: SHORT[seat.role]!, firstName: assignment.firstName, assignment };
    }),
    speaker: CISO,
    setUp: { role: CRO, line: SET_UP_LINE },
    line: HERO_LINE,
    moves: HERO_MOVES.map((move) => ({
      text: move.text,
      optimal: move.optimal,
      cooled: move.cooled,
      reply: move.reply(nameOf),
      hears: move.hears(nameOf)
    })),
    posture: curriculum.room.posture,
    ledger: HERO_LEDGER.map((row) => ({
      ...row,
      before: SHORT[row.before] ? nameOf(row.before) : row.before,
      after: SHORT[row.after] ? nameOf(row.after) : row.after
    })),
    forecast: { before: stage1!, after: stage2! },
    signalTotal
  };

  // Beat 2: real enterprise deal (Factory x Tier-1 Banking & FSI)
  const tensionCluster = 'vertical_agents' as const;
  const tensionVertical = 'banking_fsi' as const;
  const tensionSeat = 'factory';
  const tensionEcon = dealEconomics(curriculum, {
    id: 'home-tension',
    clusterId: tensionCluster,
    verticalId: tensionVertical,
    seatId: tensionSeat,
    boss: {},
    drills: {},
    signals: {}
  } as unknown as Trajectory);
  const tensionRoles = [
    'Head of Fraud Operations',
    'Chief Risk Officer',
    'Head of Model Risk (MRM)',
    'Head of Vendor Management'
  ];
  const tensionCast = castLookup(
    tensionRoles.map((role) => ({ key: role, name: role, role })),
    `${tensionCluster}__${tensionVertical}`
  );
  const memberOf = (role: string, short: string) => {
    const assignment = tensionCast(role)!;
    return { role, short, firstName: assignment.firstName, assignment };
  };

  const layers = stackLayers(curriculum, competition);
  const catalog = catalogSummary(competition);
  return (
    <div className="min-h-dvh bg-coolPaper text-ink">
      <header className="sticky top-0 z-30 h-14 border-b border-hairline bg-paper/95 backdrop-blur">
        <div className="mx-auto flex h-full w-full max-w-architect items-center justify-between gap-4 px-4 lg:px-8">
          <Link href="/" aria-label="Deal Master home">
            <BrandMark />
          </Link>
          <nav className="flex items-center gap-5" aria-label="Home">
            <a href="#pressure" className="hidden t-meta text-slate transition-colors hover:text-ink md:inline">
              Deal under pressure
            </a>
            <a href="#matrix" className="hidden t-meta text-slate transition-colors hover:text-ink md:inline">
              The AI stack
            </a>
            <a href="#mastery" className="hidden t-meta text-slate transition-colors hover:text-ink md:inline">
              Mastery
            </a>
            <ResumeLink />
          </nav>
        </div>
      </header>

      <main>
        {/* Beat 1 — Above the Fold: Walk Into the Room in 3 Seconds */}
        <section className="mx-auto flex w-full max-w-architect flex-col px-4 pb-12 pt-6 lg:px-8 lg:pb-16 lg:pt-6">
          <HeroSandbox {...room} />
        </section>

        {/* Beat 2 — Living MEDDPICC & Deal Tension Showcase */}
        <DealTension
          dealLabel="Tier-1 Banking & FSI"
          matchup={heroRival(competition, tensionCluster, tensionSeat)}
          yearOne={formatMoneyK(tensionEcon.yearOneK)}
          threeYear={formatMoneyK(tensionEcon.threeYearK)}
          stages={curriculum.room.forecast.stages}
          members={{
            fraud: memberOf('Head of Fraud Operations', 'Fraud Ops'),
            risk: memberOf('Chief Risk Officer', 'Risk'),
            mrm: memberOf('Head of Model Risk (MRM)', 'Model Risk')
          }}
        />

        {/* Beat 3 — Full 5-Layer AI Stack Showcase + Setup Handoff */}
        <section id="matrix" className="scroll-mt-16 border-t border-hairline bg-coolPaper">
          <div className="mx-auto flex w-full max-w-architect flex-col gap-6 px-4 py-12 lg:gap-8 lg:px-8 lg:py-20">
            <div className="flex flex-col gap-2">
              <p className="t-eyebrow text-slate">
                The full AI stack · {catalog.layers} layers · {catalog.companies} companies · {catalog.deals} live deals
              </p>
              <h2 className="t-title text-ink">From compute to vertical agents. Preview any layer.</h2>
            </div>
            <StackMatrix layers={layers} catalog={catalog} />
          </div>
        </section>

        {/* Beat 4 — Mastery & Retention Pull */}
        <MasteryArc />
      </main>

      <footer className="border-t border-hairline bg-coolPaper">
        <div className="mx-auto flex w-full max-w-architect flex-wrap items-center justify-between gap-3 px-4 py-6 lg:px-8">
          <BrandMark />
          <span className="t-meta text-slate">Simulated buying committees. Real enterprise AI stacks.</span>
        </div>
      </footer>
    </div>
  );
}
