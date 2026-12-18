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
import { heroRival, matrixLayers } from '@/components/home/matrix-model';
import { PrimaryCta, ResumeLink } from '@/components/home/resume-link';
import { StackMatrix } from '@/components/home/stack-matrix';
import { DealLoop, MeddpiccEngine } from '@/components/home/home-sections';
import { loadCompetition } from '@/lib/competition';
import { loadCurriculum } from '@/lib/curriculum/load';
import { CLUSTER_IDS, SIGNAL_IDS, VERTICAL_IDS } from '@/lib/curriculum/schema';
import { castLookup } from '@/lib/role-archetypes';

/**
 * The front door. A server component: names, faces and the matrix resolve at build time, so the page
 * paints with no "Loading…" frame and ships no curriculum chunk. Only the room, the matrix tabs and
 * the header link hydrate.
 */
export default function FrontDoor() {
  const curriculum = loadCurriculum();
  const competition = loadCompetition();
  const cast = castLookup(HERO_SEATS, HERO_ACCOUNT_SEED);
  const nameOf = (role: string) => cast(role)?.firstName ?? SHORT[role] ?? role;
  const [, stage1, stage2] = ['', ...curriculum.room.forecast.stages];
  const signalTotal = SIGNAL_IDS.length;
  const pathCount = CLUSTER_IDS.length * VERTICAL_IDS.length;

  const room: HeroRoomProps = {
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

  const ciso = room.seats.find((seat) => seat.role === CISO)!;
  const cro = room.seats.find((seat) => seat.role === CRO)!;
  const others = room.seats.filter((seat) => seat.role !== CISO && seat.role !== CRO).slice(0, 1);
  const sample = room.moves.find((move) => move.optimal)!;

  const heroCta = (
    <div className="flex min-w-0 flex-col gap-6">
      <PrimaryCta className="btn-primary lg:w-auto lg:self-start lg:px-8" start="Enter the room" />
      <dl className="grid grid-cols-3 gap-4 border-t border-hairline pt-4">
        {proof(pathCount, signalTotal).map((item) => (
          <div key={item.value} className="flex flex-col gap-1">
            <dt className="t-meta font-medium text-ink">{item.value}</dt>
            <dd className="t-meta text-slate">{item.label}</dd>
          </div>
        ))}
      </dl>
    </div>
  );

  return (
    <div className="min-h-dvh bg-coolPaper text-ink">
      <header className="sticky top-0 z-30 h-14 border-b border-hairline bg-paper/95 backdrop-blur">
        <div className="mx-auto flex h-full w-full max-w-page items-center justify-between gap-4 px-4 lg:px-8">
          <Link href="/" aria-label="Deal Master home">
            <BrandMark />
          </Link>
          <nav className="flex items-center gap-4" aria-label="Home">
            <a href="#loop" className="hidden t-meta text-slate hover:text-ink md:inline">The loop</a>
            <a href="#meddpicc" className="hidden t-meta text-slate hover:text-ink md:inline">MEDDPICC</a>
            <a href="#matrix" className="hidden t-meta text-slate hover:text-ink md:inline">{pathCount} deal rooms</a>
            <ResumeLink />
          </nav>
        </div>
      </header>

      <main>
        <section className="mx-auto grid w-full max-w-page grid-cols-1 gap-6 px-4 pb-12 pt-6 lg:grid-cols-12 lg:items-start lg:gap-x-10 lg:px-8 lg:py-12">
          <div className="flex min-w-0 flex-col gap-4 lg:col-span-5 lg:pt-8">
            <p className="t-eyebrow text-slate">Enterprise AI sales simulation · Zero login · Zero typing</p>
            <h1 className="t-display text-ink">Own the room where AI gets bought.</h1>
            <p className="t-body text-slate">Close the deal, then close the workload. Face live CIO, CISO and CRO buying committees across {pathCount} deals. Every move shifts a buyer’s stance and the proof on the table.</p>
            {heroCta}
          </div>
          <div className="min-w-0 lg:col-span-7">
            <HeroSandbox {...room} />
          </div>
        </section>

        <DealLoop />
        <MeddpiccEngine seats={[cro, ...others, ciso]} cisoRole={CISO} quote={sample.reply} rival={room.rival} signalTotal={signalTotal} />

        <section id="matrix" className="scroll-mt-16 border-t border-hairline bg-paper">
          <div className="mx-auto flex w-full max-w-page flex-col gap-8 px-4 py-12 lg:px-8 lg:py-16">
            <div className="flex flex-col gap-2">
              <p className="t-eyebrow text-slate">{pathCount} live deal rooms</p>
              <h2 className="t-title text-ink">Pick your layer of the AI stack, and your buyer’s industry.</h2>
              <p className="t-body text-slate">Five layers, six industries. The companies and the rivals are the ones in the product. Nothing here is an alias.</p>
            </div>
            <StackMatrix layers={matrixLayers(curriculum, competition)} initialId={HERO_CLUSTER} />
          </div>
        </section>
      </main>

      <footer className="border-t border-hairline">
        <div className="mx-auto flex w-full max-w-page flex-wrap items-center justify-between gap-3 px-4 py-6 lg:px-8">
          <BrandMark />
          <span className="t-meta text-slate">Simulated buying committees. Real enterprise AI stacks and cited sources.</span>
        </div>
      </footer>
    </div>
  );
}

function proof(pathCount: number, signalTotal: number) {
  return [
    { value: `${pathCount} live deals`, label: `${CLUSTER_IDS.length} layers × ${VERTICAL_IDS.length} industries` },
    { value: `${signalTotal} signals`, label: 'Verified on buyer words' },
    { value: 'Free', label: 'No login' }
  ];
}
