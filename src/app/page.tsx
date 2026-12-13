import Link from 'next/link';
import { BrandMark } from '@/components/logo';
import { Glyph, IconTile } from '@/components/glyph';
import { HeroSandbox, type HeroRoomProps } from '@/components/home/hero-sandbox';
import { ResumeLink } from '@/components/home/resume-link';
import {
  CISO,
  CRO,
  HERO_ACCOUNT_SEED,
  HERO_CLUSTER,
  HERO_LEDGER,
  HERO_LINE,
  HERO_MOVES,
  HERO_SEATS,
  HERO_VERTICAL,
  SET_UP_LINE,
  SHORT
} from '@/components/home/hero-script';
import { loadCompetition, seatsFor } from '@/lib/competition';
import { loadCurriculum } from '@/lib/curriculum/load';
import { CLUSTER_IDS, TIERS, VERTICAL_IDS } from '@/lib/curriculum/schema';
import { castLookup } from '@/lib/role-archetypes';
import { COLOR } from '@/lib/tokens';
import { PLATE_LABELS } from '@/lib/trophy';

/**
 * The front door (rebuild 2026-12-09, Benney: "a pretty basic and uninspiring introduction to what the platform
 * actually does"; synthesis of the Grok homepage teardown, ledger docs/qa/2026-12-09-homepage-teardown.md).
 *
 * A server component: names, faces, the ladder and the rooms are resolved from the curriculum at build time, so the
 * page is static HTML that paints at once, with no "Loading…" frame and no curriculum chunk. Only the room and the
 * header link hydrate. Three beats, each with one job:
 *   1. The room is the hero: promise and mechanism on the left, the CISO's veto and three moves above the fold.
 *   2. The ladder: four rungs, from the first plate to Closed Won. Who you become.
 *   3. Which room is yours? Five layers, each opening setup on that layer. The close is the choice, not a second CTA.
 */
export default function FrontDoor() {
  const curriculum = loadCurriculum();
  const competition = loadCompetition();

  const cast = castLookup(HERO_SEATS, HERO_ACCOUNT_SEED);
  const nameOf = (role: string) => cast(role)?.firstName ?? SHORT[role] ?? role;
  const rubric = (tier: (typeof TIERS)[number]) => curriculum.rubrics[tier];
  const [, stage1, stage2] = ['', ...curriculum.room.forecast.stages];

  const room: HeroRoomProps = {
    label: `${curriculum.clusters[HERO_CLUSTER].display_name} × ${curriculum.verticals[HERO_VERTICAL].display_name}`,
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
    plate: { label: PLATE_LABELS[0], title: rubric(1).role_title, next: rubric(2).role_title },
    ledger: HERO_LEDGER.map((row) => ({
      ...row,
      before: SHORT[row.before] ? nameOf(row.before) : row.before,
      after: SHORT[row.after] ? nameOf(row.after) : row.after
    })),
    forecast: { before: stage1!, after: stage2! }
  };

  const heroCta = (
    <div className="flex min-w-0 flex-col gap-6">
      <Link href="/start" className="btn-primary lg:w-auto lg:self-start lg:px-8">
        Start a live deal →
      </Link>
      <dl className="grid grid-cols-3 gap-4 border-t border-hairline pt-4">
        {PROOF.map((item) => (
          <div key={item.value} className="flex flex-col gap-1">
            <dt className="t-small font-medium text-ink">{item.value}</dt>
            <dd className="text-small font-medium font-normal text-slate">{item.label}</dd>
          </div>
        ))}
      </dl>
    </div>
  );

  return (
    <div className="min-h-dvh bg-coolPaper text-ink">
      <header className="sticky top-0 z-30 border-b border-hairline bg-paper">
        <div className="mx-auto flex h-14 w-full max-w-page items-center justify-between gap-4 px-4 lg:h-16 lg:px-8">
          <Link href="/" aria-label="Deal Master home">
            <BrandMark />
          </Link>
          <nav className="flex items-center gap-6" aria-label="Home">
            <a href="#ladder" className="hidden t-small text-slate hover:text-ink md:inline">How it works</a>
            <a href="#rooms" className="hidden t-small text-slate hover:text-ink md:inline">AI stack</a>
            <ResumeLink />
          </nav>
        </div>
      </header>

      <main>
        <section className="mx-auto grid w-full max-w-page grid-cols-1 gap-4 px-4 pb-12 pt-4 lg:grid-cols-12 lg:gap-x-12 lg:px-8 lg:py-12">
          {/* The words and the CTA are one block, top-aligned beside the room: the buyer's reply can grow the room without moving the CTA (Round 7, B-019). */}
          <div className="flex min-w-0 flex-col gap-3 lg:col-span-5 lg:gap-6 lg:self-start lg:pt-24">
            <h1 className="t-display text-ink">Own the room where AI gets bought.</h1>
            <p className="t-body text-slate max-w-stage">Face CIO, CISO and CRO buying committees. You’re graded on what they actually say back.</p>
            <div className="hidden lg:block">{heroCta}</div>
          </div>
          <div className="min-w-0 lg:col-span-7 lg:col-start-6 lg:self-start">
            <HeroSandbox {...room} />
          </div>
          <div className="pt-2 lg:hidden">{heroCta}</div>
        </section>

        <section id="ladder" className="scroll-mt-16 border-t border-hairline bg-paper">
          <div className="mx-auto w-full max-w-page px-4 py-12 lg:px-8 lg:py-16">
            <h2 className="t-title text-ink">Four gates to a {rubric(4).acv_band.replace(/ multi-year$/, '')} AI close.</h2>
            <p className="mt-2 t-body text-slate">Each rung stamps the buyer quotes you earned into your deal memo.</p>
            <ol className="cascade mt-8 grid gap-3 md:grid-cols-2 lg:grid-cols-4">
              {TIERS.map((tier, idx) => {
                const r = rubric(tier);
                return (
                  <li key={tier} className={`flex flex-col gap-4 rounded-panel border border-hairline border-t-4 bg-coolPaper p-4 lg:p-6 ${RUNG[idx]}`}>
                    <span className="flex items-center justify-between gap-2">
                      <span className={`t-small font-medium ${PILLAR_INK[idx]}`}>{PLATE_LABELS[idx]}</span>
                      <span className="shrink-0 rounded-full border border-hairline bg-paper px-2 text-small font-medium text-ink">{r.acv_band}</span>
                    </span>
                    <span className="flex flex-col gap-1">
                      <span className="t-heading text-ink">{r.role_title}</span>
                      <span className="t-small font-medium text-charcoal">{r.transition_banner.title}</span>
                      <span className="t-small text-slate">{r.transition_banner.body}</span>
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>

        <section id="rooms" className="scroll-mt-16 border-t border-hairline">
          <div className="mx-auto w-full max-w-page px-4 py-12 lg:px-8 lg:py-16">
            <h2 className="t-title text-ink">Which room is yours?</h2>
            <p className="mt-2 t-body text-slate">Pick your layer of the AI stack. Every layer has its own deal in {VERTICAL_COUNT} industries.</p>
            <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {CLUSTER_IDS.map((id) => {
                const layer = curriculum.clusters[id];
                const sellers = seatsFor(competition, id).slice(0, 3).map((seat) => seat.name);
                return (
                  <li key={id}>
                    <Link href={`/start?cluster=${id}`} className="choice group h-full flex-col items-stretch gap-4 p-4 lg:p-6">
                      <span className="flex items-start justify-between gap-2">
                        <IconTile tint={COLOR.deep} color={COLOR.ink}>
                          <Glyph name={layer.glyph} className="h-6 w-6" />
                        </IconTile>
                        <span className="rounded-full bg-deep px-2 text-small font-medium text-slate">{VERTICAL_COUNT} industries</span>
                      </span>
                      <span className="flex flex-1 flex-col gap-1">
                        <span className="text-body font-medium text-ink">{layer.display_name}</span>
                        <span className="t-small text-slate">Up against: {lowerFirst(layer.core_competitive_threats[0]!)}</span>
                      </span>
                      <span className="flex items-center justify-between gap-2 border-t border-hairline pt-3">
                        <span className="text-small font-medium font-normal text-slate">{sellers.join(' · ')}</span>
                        <span aria-hidden="true" className="t-small text-ink">→</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      </main>

      <footer className="border-t border-hairline">
        <div className="mx-auto flex w-full max-w-page flex-wrap items-center justify-between gap-3 px-4 py-6 lg:px-8">
          <BrandMark />
          <span className="t-small text-slate">Simulated buyers. Real companies, cited sources.</span>
        </div>
      </footer>
    </div>
  );
}

const VERTICAL_COUNT = VERTICAL_IDS.length;
const PATH_COUNT = CLUSTER_IDS.length * VERTICAL_IDS.length;
/** The proof strip under the hero CTA: what it costs, how much there is, how it grades. All counted, never claimed. */
const PROOF = [
  { value: 'Free', label: 'No login' },
  { value: `${PATH_COUNT} deal rooms`, label: `${CLUSTER_IDS.length} layers × ${VERTICAL_COUNT} industries` },
  { value: 'MEDDPICC', label: 'Graded on buyer evidence' }
];
const lowerFirst = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);

/** Pillar colours are identity only: each rung's top edge and plate label. */
const RUNG = ['border-t-value', 'border-t-work', 'border-t-people', 'border-t-scale'];
const PILLAR_INK = ['text-value-ink', 'text-work-ink', 'text-people-ink', 'text-scale-ink'];
