import { z } from 'zod';
import { citedFactSchema } from './cited-fact';
import { ALL_VERTICAL_IDS, CLUSTER_IDS, FAMILY_IDS, GLYPH_IDS, ICON_IDS, SIGNAL_IDS, VERTICAL_IDS, SCENARIO_REVEAL_IDS, type SignalId } from './ids';

export * from './ids';

const isValidRegex = (pattern: string): boolean => {
  try {
    return new RegExp(pattern, 'i') instanceof RegExp;
  } catch {
    return false;
  }
};

const nonEmpty = z.string().min(1);
const regexString = nonEmpty.refine(isValidRegex, { message: 'Not a valid regular expression' });
const hexColor = z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Expected a six-digit hex color');
const tierSchema = z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]);
const signalIdSchema = z.enum(SIGNAL_IDS);
const skillIdSchema = z.string().regex(/^[a-z_]+$/, 'Skill ids use lowercase letters and underscores');

const lessonSchema = z.object({
  cards: z.array(z.object({ title: nonEmpty, body: nonEmpty })).length(4),
  quiz: z
    .array(
      z
        .object({
          prompt: nonEmpty,
          options: z.array(nonEmpty).length(3),
          answer: z.number().int().min(0).max(2),
          why: nonEmpty
        })
    )
    // One question that takes judgement, not three that repeat the card just read (QA round 4, A-417).
    .length(1)
});
export type Lesson = z.infer<typeof lessonSchema>;

const moveTriple = z.object({ elite: nonEmpty, weak: nonEmpty, trap: nonEmpty });
/** Three ways to answer an objection, the buyer's reply to each, what they heard, and the lesson. */
const objectionAnswerShape = { moves: moveTriple, replies: moveTriple, heard: moveTriple, why: nonEmpty };
const squeezeLine = z.string().includes('{ask}');

export const clusterSchema = z.object({
  id: z.enum(CLUSTER_IDS),
  display_name: nonEmpty,
  glyph: z.enum(GLYPH_IDS),
  value_chain_layer: nonEmpty,
  /** Position in the AI value chain, 1 = closest to silicon. */
  stack_order: z.number().int().min(1).max(5),
  archetypal_vendors: z.array(nonEmpty).min(1),
  /** Three short vendor names for the onboarding card, so it fits one line. */
  card_vendors: z.array(nonEmpty).length(3),
  pricing_unit: z.object({
    model: nonEmpty,
    units: z.array(nonEmpty).min(1),
    summary: nonEmpty
  }),
  core_competitive_threats: z.array(nonEmpty).min(1),
  cluster_objections: z.array(nonEmpty).min(1),
  /** The answers to each of the layer's objections, in the same order. `asks` is the job of the person who raises it. */
  objection_answers: z.array(z.object({ asks: z.enum(['risk', 'money', 'tech', 'business']), ...objectionAnswerShape }).strict()),
  marquee_lineage: z.array(z.object({ label: nonEmpty, url: z.string().url() })).min(1),
  priority_skills: z.array(skillIdSchema).min(2).max(5),
  /** One line on how the key players compete, shown on the onboarding market map. */
  market_map: z.object({ competition: nonEmpty }),
  lesson: lessonSchema
});
export type Cluster = z.infer<typeof clusterSchema>;

const buyerRevealSchema = z.object({
  speaker: nonEmpty,
  /** The speaker raises the topic first, naming every term the seller's opening question then uses. */
  setup: nonEmpty,
  partial: nonEmpty,
  verbatim: nonEmpty
});
const buyerRevealsShape = Object.fromEntries(SIGNAL_IDS.map((id) => [id, buyerRevealSchema])) as Record<SignalId, typeof buyerRevealSchema>;

/** The seller's elite lines for one signal in this industry: the opening question, then the follow-up that pins it down. */
const ladderSchema = z.object({ open: nonEmpty, pin: nonEmpty });
const talkTracksShape = Object.fromEntries(SIGNAL_IDS.map((id) => [id, ladderSchema])) as Record<SignalId, typeof ladderSchema>;

export const verticalSchema = z.object({
  id: z.enum(ALL_VERTICAL_IDS),
  display_name: nonEmpty,
  short_name: nonEmpty,
  glyph: z.enum(GLYPH_IDS),
  regulatory_and_risk_profile: z.array(nonEmpty).min(1),
  paper_process_blockers: z.array(nonEmpty).min(1),
  dominant_friction: nonEmpty,
  /**
   * The three price squeezes a deal can meet, one per pillar from the second (rigor audit, wave 6): the signer's budget,
   * the money seat's terms, then the co-signer's question. `{ask}` and `{signer}` are filled in.
   */
  squeezes: z.object({ budget: squeezeLine, terms: squeezeLine, cosign: squeezeLine }).strict(),
  value_frame: nonEmpty,
  buying_committee: z
    .array(
      z.object({
        role: nonEmpty,
        kpis: z.array(nonEmpty).min(1),
        primary_fear: nonEmpty
      })
    )
    .min(3),
  /** The person who can kill the deal, shown on onboarding as "What you will face". */
  veto_holder: z.object({ role: nonEmpty, reason: nonEmpty }),
  /** The buyer's last call when a deal is not won, one per ending (deal-life.ts): what happened inside the account. */
  loss_reviews: z.object({ no_decision: nonEmpty, closed_lost: nonEmpty })
});
export type Vertical = z.infer<typeof verticalSchema>;

export const signalDefinitionSchema = z.object({
  id: signalIdSchema,
  label: nonEmpty,
  /** One word for the room header, where two signals share a phone's width (QA round 4, A-407). */
  short: nonEmpty,
  definition: nonEmpty,
  coach_hint: nonEmpty,
  probes: z.object({
    partial: z.array(regexString).min(1),
    verbatim: z.array(regexString).min(1)
  })
});
export type SignalDefinition = z.infer<typeof signalDefinitionSchema>;

export const frameworkSchema = z.object({
  id: z.string().regex(/^[a-z0-9_]+$/, 'Use lowercase letters, digits, and underscores'),
  display_name: nonEmpty,
  summary: nonEmpty,
  evidence_standard: z.string().optional(),
  core_moves: z.array(nonEmpty).min(2),
  used_in_tiers: z.array(tierSchema).min(1),
  signals: z.array(signalDefinitionSchema).optional()
});
export type Framework = z.infer<typeof frameworkSchema>;

export const detectorSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('pattern_without'),
    trigger: z.array(regexString).min(1),
    required: z.array(regexString).min(1)
  }),
  z.object({
    type: z.literal('pattern_never_seen'),
    patterns: z.array(regexString).min(1)
  }),
  z.object({
    type: z.literal('signal_never_probed'),
    signal: signalIdSchema
  })
]);
export type Detector = z.infer<typeof detectorSchema>;

export const rubricSchema = z.object({
  id: z.string().regex(/^tier_[1-4]_[a-z_]+$/, 'Expected tier_<n>_<name>'),
  tier: tierSchema,
  pillar: z.string().regex(/^0[1-4]$/),
  role_title: nonEmpty,
  pillar_theme: nonEmpty,
  color: hexColor,
  text_color: hexColor,
  icon: z.enum(ICON_IDS),
  acv_band: nonEmpty,
  frameworks: z.array(nonEmpty).min(1),
  supporting_frameworks: z.array(nonEmpty),
  core_gate_pass_min: z.number().min(0).max(100),
  boss_pass_min: z.number().min(0).max(100),
  auto_fail_flags: z
    .array(
      z.object({
        id: z.string().regex(/^[a-z_]+$/),
        label: nonEmpty,
        description: nonEmpty,
        skill: skillIdSchema,
        detector: detectorSchema
      })
    )
    .min(1),
  artifact: nonEmpty,
  transition_banner: z.object({ kicker: nonEmpty, title: nonEmpty, body: nonEmpty }),
  drills: z
    .array(
      z.object({
        id: z.string().regex(/^d[1-3]$/),
        title: nonEmpty,
        /** The drill's topic icon on the path. Falls back to its first skill's glyph. */
        glyph: z.enum(GLYPH_IDS).optional(),
        prompt: nonEmpty,
        target_signals: z.array(signalIdSchema).min(1).max(3),
        practices_skills: z.array(skillIdSchema).min(1),
        placement_credit_eligible: z.boolean().optional()
      })
    )
    .length(3),
  boss_fight: z.object({
    title: nonEmpty,
    persona_count: z.number().int().min(1).max(3),
    learner_brief: nonEmpty
  })
});
export type Rubric = z.infer<typeof rubricSchema>;

const probesSchema = z.object({
  partial: z.array(regexString).min(1),
  verbatim: z.array(regexString).min(1)
});

export const skillSchema = z.object({
  id: skillIdSchema,
  code: z.string().regex(/^[FMCE][1-8]$/, 'Expected a code such as F1 or M8'),
  label: nonEmpty,
  /** Every skill carries a topic icon, so any new drill that practises it gets one for free. */
  glyph: z.enum(GLYPH_IDS),
  definition: nonEmpty,
  evidence: nonEmpty,
  talk_track: z.object({
    move: nonEmpty,
    strong: nonEmpty,
    weak: nonEmpty,
    proof: nonEmpty,
    /** Follow-up that turns a partial answer into buyer proof. Required for skills the buyer can prove. */
    pin: nonEmpty.optional(),
    /** Weak follow-up: accepts the vague answer. */
    settle: nonEmpty.optional(),
    /** Trap follow-up: assumes the answer instead of asking. */
    assume: nonEmpty.optional()
  }),
  rep: z.object({
    buyer_line: nonEmpty,
    off_move: nonEmpty,
    /**
     * What the buyer says back to each move, written to answer that exact line (see docs/dialogue-style.md).
     * Elite is optional for skills where the strong move always earns a buyer reveal instead.
     */
    replies: z.object({
      elite: nonEmpty.optional(),
      weak: nonEmpty,
      trap: nonEmpty,
      /** Answers to the follow-up moves on a pin beat (talk_track.settle and talk_track.assume). */
      settle: nonEmpty.optional(),
      assume: nonEmpty.optional()
    }),
    /** What the buyer says back in a later pillar, so no reply comes round twice in a deal (rigor audit, wave 6). */
    replies_by_tier: z.record(z.enum(['2', '3', '4']), z.object({ weak: nonEmpty, trap: nonEmpty, settle: nonEmpty, assume: nonEmpty })).optional(),
    /** The seller drives this beat, so the buyer does not set it up mid-meeting. */
    seller_led: z.boolean().optional()
  }),
  /**
   * Other wordings of the same wrong moves (QA round 5, LU-01). One fixed line per skill was learned by sight: a bot that
   * remembered which lines had been wrong passed half the drills. Each wording makes the same mistake, so the buyer's
   * reply and "hears" line still answer it.
   */
  variants: z
    .object({
      weak: z.array(nonEmpty).optional(),
      off_move: z.array(nonEmpty).optional(),
      settle: z.array(nonEmpty).optional(),
      assume: z.array(nonEmpty).optional()
    })
    .optional(),
  /**
   * What the buyer actually heard: one short first-person thought per move, shown in the feedback
   * sheet as "<role> hears". Each answers that exact move, like a reply (docs/dialogue-style.md).
   */
  heard: z.object({
    elite: nonEmpty,
    weak: nonEmpty,
    trap: nonEmpty,
    settle: nonEmpty.optional(),
    assume: nonEmpty.optional(),
    /** The elite pin-down, which the buyer hears differently from the open (R2/A-216: one line on both turns). */
    pinned: nonEmpty.optional()
  }),
  /**
   * A rapid-fire executive curveball for daily reps: a situation no drill plays, so reps never
   * repeat a deal-room line. Elite, weak (polite but empty) and trap (premature pitch) replies.
   */
  curveball: z.object({ speaker: nonEmpty, line: nonEmpty, elite: nonEmpty, weak: nonEmpty, trap: nonEmpty }),
  /**
   * A later pillar's own version of a rep beat, for a skill practised in more than one pillar, so no
   * pillar replays another's lines (heuristic invalidation, docs/game-design-rubric.md).
   */
  tiers: z
    .record(
      z.enum(['2', '3', '4']),
      z.object({
        buyer_line: nonEmpty,
        strong: nonEmpty,
        weak: nonEmpty,
        off_move: nonEmpty,
        replies: z.object({ elite: nonEmpty, weak: nonEmpty, trap: nonEmpty }),
        heard: z.object({ elite: nonEmpty, weak: nonEmpty, trap: nonEmpty })
      })
    )
    .optional(),
  signal: signalIdSchema.optional(),
  probes: probesSchema.optional(),
  scenario_reveal: z.enum(SCENARIO_REVEAL_IDS).optional()
});
export type Skill = z.infer<typeof skillSchema>;

export const skillFamilySchema = z.object({
  id: z.enum(FAMILY_IDS),
  display_name: nonEmpty,
  glyph: z.enum(GLYPH_IDS),
  summary: nonEmpty,
  skills: z.array(skillSchema).min(1)
});
export type SkillFamily = z.infer<typeof skillFamilySchema>;

const revealLineSchema = z.object({ speaker: nonEmpty, partial: nonEmpty, verbatim: nonEmpty });

const committeeSchema = z
  .array(
    z.object({
      role: nonEmpty,
      kpis: z.array(nonEmpty).min(1),
      primary_fear: nonEmpty,
      /** Who this person listens to, answers to or stands in the way of, and why (rigor audit, wave 6). `to` is a role. */
      link: z.object({ kind: z.enum(['trusts', 'reports_to', 'blocks']), to: nonEmpty, why: nonEmpty }).strict()
    })
  )
  .min(3);

/**
 * The deal one layer of the AI stack plays in one industry (Benney, 2026-11-29: every layer had the same
 * customer conversation). A compute deal turns on capacity and commits, a data deal on data gravity and
 * retrieval, so the buyers, their lines, the seller's elite questions and the objections live here, per path.
 */
/**
 * How long this deal's approvals and its paperwork take, in weeks, as the buyers' own lines say (deal-calendar.ts).
 * A line that gives no number (a list of terms, not a review) is tagged with a short review of its own.
 */
export const calendarSchema = z.object({ decision_weeks: z.number().int().min(1).max(16), paper_weeks: z.number().int().min(1).max(16) }).strict();

/** `line` is the buyer's own opening, where the ask rests on a fact they have to raise first; without it a shared one plays. */
const commitmentSchema = z.object({ line: nonEmpty.optional(), ask: nonEmpty, reply: nonEmpty });
const commitmentsShape = { '9': commitmentSchema, '10': commitmentSchema, '11': commitmentSchema, '12': commitmentSchema };

/** A deal's own lines for a skill's beat: what the buyer opens with, the strong move and the buyer's answer to it. */
const repLinesShape = { buyer_line: nonEmpty.optional(), strong: nonEmpty.optional(), reply: nonEmpty.optional() };
/** `later` is the same skill met again in Pillar 4, where the rep has its own beat (`tiers`), so neither meeting repeats the other. */
const repOverrideSchema = z.object({ ...repLinesShape, later: z.object(repLinesShape).strict().optional() }).strict();

export const pathDealSchema = z.object({
  buying_committee: committeeSchema,
  veto_holder: z.object({ role: nonEmpty, reason: nonEmpty }),
  signature_objections: z.array(nonEmpty).min(2),
  /** The answers to each objection, in the same order, and who on the committee raises it (rigor audit, wave 6).
   * An account that only plays as an authored arc raises none, so it writes none. */
  objection_answers: z.array(z.object({ by: nonEmpty, ...objectionAnswerShape }).strict()),
  calendar: calendarSchema,
  /** The dated step each late meeting asks for, and the buyer's yes, by meeting. An authored arc marks its own (`commits`). */
  commitments: z.object(commitmentsShape).optional(),
  buyer_reveals: z.object(buyerRevealsShape),
  /** The seller's elite lines for this deal, so a data deal never hears a compute question. */
  talk_tracks: z.object(talkTracksShape),
  /** This deal's version of a skill's buyer line or strong reply, used in deal-room beats. */
  rep_overrides: z.record(skillIdSchema, repOverrideSchema).optional(),
  /**
   * Pillar-specific buyer lines and ladders, keyed by tier ("2"), or by tier and drill ("2.3") when two drills
   * in one pillar play the same signal. A pillar that revisits a signal plays a new situation (Pillar 03 is
   * post-land expansion), so no pillar or drill replays another one's questions.
   */
  tier_overrides: z
    .record(
      z.string().regex(/^[234](\.[123])?$/, 'Use a tier ("2") or a tier and drill ("2.3")'),
      z.object({
        buyer_reveals: z.object(buyerRevealsShape).partial(),
        talk_tracks: z.object(talkTracksShape).partial()
      })
    )
    .optional()
});
export type PathDeal = z.infer<typeof pathDealSchema>;

/**
 * Product fit (Benney, 2026-11-30: "each deal flow has to be tightly anchored to a genuine combination of a
 * company's core USP and a real customer problem"). A scenario names the plays (product jobs, curriculum/plays.json)
 * that can credibly sell its account, how the buyer pays and where it runs, and the cited case studies
 * (field_signals.json ids) its premise is drawn from. tests/rubric/product-fit.test.ts grades every company x
 * industry cell against it.
 */
export const PRICING_MODELS = ['usage', 'seat', 'outcome', 'subscription', 'licence', 'reserved'] as const;
export type PricingModel = (typeof PRICING_MODELS)[number];
export const DEPLOYS = ['saas', 'cloud', 'vpc', 'on_prem'] as const;
export type Deploy = (typeof DEPLOYS)[number];
const playIdSchema = z.string().regex(/^[a-z_]+$/);
export const scenarioFitSchema = z
  .object({
    plays: z.array(playIdSchema).min(1),
    pricing: z.enum(PRICING_MODELS),
    deploy: z.enum(DEPLOYS),
    anchors: z.array(z.string().regex(/^[a-z0-9-]+$/))
  })
  .strict();
export type ScenarioFit = z.infer<typeof scenarioFitSchema>;

export const playSchema = z
  .object({
    cluster: z.enum(CLUSTER_IDS),
    /** Short name for the job, as onboarding says "Shared <label> deal". */
    label: nonEmpty,
    job: nonEmpty,
    buyer: nonEmpty,
    replaces: z.array(nonEmpty).min(1),
    /** Use-case nouns this play owns. A deal in the same layer that plays another job may not use them. */
    lexicon: z.array(nonEmpty)
  })
  .strict();
export type Play = z.infer<typeof playSchema>;

export const seatPlaySchema = z
  .object({
    plays: z.array(playIdSchema).min(1),
    /** How the company really charges, the one it leads with first. */
    pricing: z.array(z.enum(PRICING_MODELS)).min(1),
    /** Where its product runs for enterprise buyers, the one it leads with first. */
    deploys: z.array(z.enum(DEPLOYS)).min(1),
    /** Industries it does not credibly sell into. Onboarding hides them. Every other industry is playable. */
    industries: z.record(z.enum(ALL_VERTICAL_IDS), z.literal('none')).optional(),
    /** Fields the outside desk audit must confirm from primary sources. */
    verify: z.array(z.enum(['plays', 'pricing', 'deploys', 'industries'])).optional(),
    /**
     * The briefing's money cards for a company that charges unlike its layer (R2/A-202: Palantir taught as pure
     * consumption). Replaces the layer's "what the customer pays for", "how the money works" and first check question.
     */
    briefing: z
      .object({
        model: nonEmpty,
        units: z.array(nonEmpty).min(1).max(3),
        pays: nonEmpty,
        money: nonEmpty,
        check: z.object({ prompt: nonEmpty, options: z.array(nonEmpty).length(3), answer: z.number().int().min(0).max(2), why: nonEmpty }).strict()
      })
      .strict()
      .optional()
  })
  .strict();
export type SeatPlay = z.infer<typeof seatPlaySchema>;

export const playsFileSchema = z
  .object({
    checked: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    plays: z.record(playIdSchema, playSchema),
    seats: z.record(z.string().regex(/^[a-z0-9_]+$/), seatPlaySchema)
  })
  .strict();
export type PlaysFile = z.infer<typeof playsFileSchema>;

const moveKindRecord = <T extends z.ZodTypeAny>(item: T) => z.object({ elite: item, weak: item, trap: item });

/**
 * A mid-room interrupt: someone new cuts in on one drill of a pillar and changes the frame.
 * Every move carries its own reply from the person who cut in and its own heard line.
 */
export const interruptSchema = z.object({
  speaker: nonEmpty,
  line: nonEmpty,
  /** The one sentence of `line` that puts the deal at risk: the answer to "Catch the line". */
  catch: nonEmpty,
  moves: moveKindRecord(nonEmpty),
  replies: moveKindRecord(nonEmpty),
  heard: moveKindRecord(nonEmpty),
  /** One line on why the elite move holds the deal. */
  why: nonEmpty,
  /** The named failure mode behind each wrong move (curriculum/failure_modes.json). */
  failures: z.object({ weak: skillIdSchema, trap: skillIdSchema })
});
export type Interrupt = z.infer<typeof interruptSchema>;

/** One deal's interrupts, one per pillar: they sit in the deal's own scenario or arc file. */
export const interruptsSchema = z.object({ '1': interruptSchema, '2': interruptSchema, '3': interruptSchema, '4': interruptSchema });
export type Interrupts = z.infer<typeof interruptsSchema>;

/**
 * A scenario is one account. `<cluster>__<vertical>` is the layer's account in the industry; `<cluster>__<vertical>__<play>`
 * is a play scenario: the account a company that sells that play really works in the industry, when the layer's account
 * is not one it sells to (Factory x Banking plays a bank's engineering org, not its fraud queue).
 */
export const scenarioSchema = z.object({
  id: z.string().regex(/^[a-z_]+__[a-z_]+(__[a-z_]+)?$/),
  cluster_id: z.enum(CLUSTER_IDS),
  vertical_id: z.enum(ALL_VERTICAL_IDS),
  situation: nonEmpty,
  workload: nonEmpty,
  consumption_profile: z.object({
    unit: nonEmpty,
    current_volume: nonEmpty,
    growth: nonEmpty,
    seasonality: nonEmpty,
    /** The share of the forecast the buyer commits in year one, as their ramp line says it (Round 14, deal economics). */
    year_one_share_pct: z.number().int().min(5).max(100),
    /** Yearly growth the buyer states; the model caps it at 50 for the commit ramp. */
    growth_pct: z.number().int().min(0).max(200),
    /** The economic buyer's own signing limit, as their line states it (thousands); absent where the line names none. */
    signing_limit_k: z.number().int().positive().optional(),
    /** Who signs above that limit, in the economic buyer's own words ("CFO", "management committee"). */
    co_signer: nonEmpty,
    /**
     * Who puts their name to a multi-year term (progression audit, 2026-12-23). The limit above is a yearly one, so a 3-year
     * total never says who signs: the buyers' own lines do. Nearly always the co-signer; `buyer` where the term draws on a
     * commitment the economic buyer already holds.
     */
    term_signer: z.enum(['co_signer', 'buyer']),
    reveals: z.object({ forecast: revealLineSchema, ramp: revealLineSchema })
  }),
  fit: scenarioFitSchema,
  deal: pathDealSchema,
  interrupts: interruptsSchema.optional()
});
export type Scenario = z.infer<typeof scenarioSchema>;


/**
 * A buyer objection aimed at the company the learner sells for, with its own three answers, the buyer's
 * reply to each and what the buyer heard. It replaces the path's own objections, so an
 * OpenAI rep and a Mistral rep never answer the same objection with the same line.
 */
export const seatObjectionSchema = z
  .object({ line: nonEmpty, ...objectionAnswerShape })
  .strict();
export type SeatObjection = z.infer<typeof seatObjectionSchema>;

/** The company's signature mistake on one skill: the trap move, the buyer's reply and what the buyer heard. */
export const seatTrapSchema = z.object({ off_move: nonEmpty, reply: nonEmpty, heard: nonEmpty }).strict();
export type SeatTrap = z.infer<typeof seatTrapSchema>;

/**
 * The seller's side of one path, played as one company (Benney, 2026-11-30: "diverse competitors cannot run
 * the same generic pitch"). The account (committee, veto holder, pains, numbers) stays the path's. This patch
 * holds only what changes with the company: the rival the buyer names, the buyer's objections, the company's
 * pitch lines, its traps and the signals where the company changes the buyer's answer.
 */
export const seatDealSchema = z
  .object({
    id: z.string().regex(/^[a-z_]+__[a-z_]+__[a-z0-9_]+$/),
    cluster_id: z.enum(CLUSTER_IDS),
    vertical_id: z.enum(VERTICAL_IDS),
    seat_id: z.string().regex(/^[a-z0-9_]+$/),
    /** The rival this deal is played against: a competition.json player the seat has a counter for. */
    rival: z.string().regex(/^[a-z0-9_]+$/),
    /** The path's situation, retold from where this company starts (its install base or gap). */
    situation: nonEmpty,
    objections: z.array(seatObjectionSchema).min(2),
    buyer_reveals: z.object(buyerRevealsShape).partial(),
    talk_tracks: z.object(talkTracksShape).partial(),
    rep_overrides: z.record(skillIdSchema, repOverrideSchema).optional(),
    traps: z.record(skillIdSchema, seatTrapSchema),
    /** The dated steps this company asks for, where its deal differs from the path's. */
    commitments: z.object(commitmentsShape).partial().optional(),
    /** How this company's deal is bought, when it differs from the path's (Mistral: licensed, on its own servers). */
    fit: z.object({ pricing: z.enum(PRICING_MODELS), deploy: z.enum(DEPLOYS) }).strict().optional(),
    tier_overrides: z
      .record(
        z.string().regex(/^[234](\.[123])?$/),
        z.object({ buyer_reveals: z.object(buyerRevealsShape).partial(), talk_tracks: z.object(talkTracksShape).partial() }).strict()
      )
      .optional()
  })
  .strict();
export type SeatDeal = z.infer<typeof seatDealSchema>;

/** The industry facts plus the deal this layer plays there, as one pillar plays it. Everything the room needs. */
export type DealVertical = Omit<Vertical, 'buying_committee' | 'veto_holder'> & PathDeal;

export const diagnosticSchema = z.object({
  id: nonEmpty,
  title: nonEmpty,
  intro: nonEmpty,
  items: z.array(z.object({ skill_id: skillIdSchema })).min(4)
});
export type Diagnostic = z.infer<typeof diagnosticSchema>;

const effectSchema = z.object({ trust: z.number(), risk: z.number(), urgency: z.number() });

/** Deal-room rules: the hidden buyer state and the words every room shares. */
const listenerCue = z.object({ up: z.tuple([nonEmpty, nonEmpty]), down: z.tuple([nonEmpty, nonEmpty]) });

/** One piece of prep: its title and the SE's line on it. */
const repairSchema = interruptSchema.omit({ speaker: true, catch: true });
const afterPair = z.array(nonEmpty).length(2);
const afterLines = z.object({ proven: afterPair, partial: afterPair, missing: afterPair }).strict();
const vpLines = z.object({ identify_pain: nonEmpty, economic_buyer: nonEmpty, competition: nonEmpty, champion: nonEmpty, decision_process: nonEmpty, paper_process: nonEmpty });
const prepWork = z.object({ title: nonEmpty, line: nonEmpty }).strict();

export const roomSchema = z.object({
  id: z.literal('room'),
  mood: z.object({
    start: effectSchema,
    walkout_trust: z.number(),
    objection_risk: z.number(),
    boss_objection_every: z.number().int().min(2)
  }),
  effects: moveKindRecord(effectSchema),
  walkout: nonEmpty,
  /** The buyer's posture in one word, read from the hidden state after every move. */
  posture: z.object({ leaning_in: nonEmpty, open: nonEmpty, guarded: nonEmpty, checking_out: nonEmpty, gone: nonEmpty }),
  /** What a silent listener does when a move touches their job (UX teardown R2, T9): two cues per job and tone. */
  listener_cues: z.object({ risk: listenerCue, money: listenerCue, tech: listenerCue, business: listenerCue }),
  /** The meeting's agenda, in three parts (R2, T14): what the top bar names as the meeting moves. Never a clock. */
  /** Shown above the line of a speaker who has no seat at the table. */
  dialled_in: nonEmpty,
  agenda: z.object({ opening: nonEmpty, value: nonEmpty, next: nonEmpty }),
  /** What the speaker does when you go quiet on your move (R2 silence tell): two lines, one per beat. */
  silence_tell: z.tuple([nonEmpty, nonEmpty]),
  /** The Monday follow-up's fixed words (R2, C14); every other line is the buyer's own, from bound turns. */
  share: z.object({ cta: nonEmpty, done: nonEmpty, title: nonEmpty }),
  follow_up: z.object({ kept: nonEmpty, open: nonEmpty, open_none: nonEmpty, none: nonEmpty, gaps: nonEmpty, next: nonEmpty, money: nonEmpty, money_line: nonEmpty, title: nonEmpty, copy: nonEmpty, copied: nonEmpty, book: nonEmpty }),
  /** The debrief leads with the deal (R2, C13 / AG-UX-23): did the meeting earn the next one. */
  /** Between meetings (Round 14, T7): one note from the inside, chosen from deal state; `{name}`, `{signer}`, `{amount}` filled in. */
  champion_note: z.object({
    from: nonEmpty,
    /** The one plain warning before a deal can end (deal-life.ts). */
    warning: nonEmpty,
    /** Two meetings in a row fell short, so the next one moves back a week (deal-calendar.ts). */
    postponed: nonEmpty,
    slipped: nonEmpty,
    cosign: nonEmpty,
    sized: nonEmpty,
    /** The meeting goal that answers each note (Deal Pulse): the same person or ask. `{n}` plus the note's own fields. */
    goal_warning: nonEmpty,
    goal_postponed: nonEmpty,
    goal_slipped: nonEmpty,
    goal_cosign: nonEmpty,
    goal_sized: nonEmpty
  }),
  /** Catch the row (Round 14, T8): the SE's cost sheet in the huddle, one row Finance would send back. */
  cost_sheet: z.object({ title: nonEmpty, chip: nonEmpty, ask: nonEmpty, volume: nonEmpty, year_one: nonEmpty, three_year: nonEmpty, share: nonEmpty, off: nonEmpty, signs: nonEmpty, right: nonEmpty, not_that: nonEmpty, why_cosign: nonEmpty, why_commit: nonEmpty }),
  /** The squeeze (Round 14, T9): the buyer asks past the discount band; hold, trade a term inside it, or concede over it. */
  pushback: z.object({ hold: nonEmpty, trade: nonEmpty, concede: nonEmpty, held: nonEmpty, traded: nonEmpty, conceded: nonEmpty, band: nonEmpty }),
  /** The front door's ladder (Round 14, A-016): the five stages, each with its exit criteria. */
  ladder: z.object({ title: nonEmpty, body: nonEmpty, close: nonEmpty }),
  /** One deal desk line on the debrief (Round 14, T3): approved at the Year 1 figure, or why not. Replaces the score line. */
  /** The debrief's three lines (rigor audit 2026-12-21, wave 4): the move, what the buyer heard, what to do next time. */
  coach: z.object({ title: nonEmpty, earned: nonEmpty, turned: nonEmpty, heard: z.string().includes('{name}'), next: nonEmpty, room: nonEmpty, returns: z.string().includes('{name}'), conceded: nonEmpty, record: nonEmpty, strong: z.string().includes('{total}') }),
  /** What the huddle pick does at the table, and what a slow meeting cost: who it wins, who it leaves asking, the seat's cue, the weeks lost. */
  prep: z
    .object({
      back: nonEmpty,
      /** Somebody the pick leaves guarded. */
      guarded: nonEmpty,
      open: nonEmpty,
      cue: nonEmpty,
      weeks_lost: nonEmpty,
      /** Why the work is for this person, from the deal so far (meeting-prep.ts). */
      anchor: z.object({ guarded: nonEmpty, said: nonEmpty, measured: nonEmpty, link: nonEmpty, first: nonEmpty, unheard: nonEmpty, silent: nonEmpty, recent: nonEmpty, nobody: nonEmpty }).strict(),
      unnamed: z.object({ name: nonEmpty, amount: nonEmpty, rival: nonEmpty }).strict(),
      /** One job a meeting, 1 to 12, with a piece of work for each person's job at the table. */
      jobs: z.array(z.object({ ask: nonEmpty, sheet: z.literal(true).optional(), work: z.object({ risk: prepWork, money: prepWork, tech: prepWork, business: prepWork }).strict() }).strict()).length(12)
    })
    .strict(),
  deal_desk: z.object({ label: nonEmpty, approved: nonEmpty, sized: nonEmpty, need: nonEmpty, unsized: nonEmpty, none: nonEmpty, soft: nonEmpty, walked: nonEmpty, cosign: nonEmpty, over: nonEmpty, over_signs: nonEmpty, over_co_signs: nonEmpty, term_co_signs: nonEmpty, conceded: nonEmpty, now: nonEmpty, traded: nonEmpty, stamp: z.object({ approved: nonEmpty, held: nonEmpty, slipped: nonEmpty }) }),
  /** The one money line (Round 14, T1): `{amount}` from src/lib/deal-economics.ts once the volume is proven, else `{holder}`. */
  economics: z.object({ sized: nonEmpty, unsized: nonEmpty, simulated: nonEmpty }),
  /** How a meeting ends on screen (Round 7, T2): the top bar, the last beat and the plate of the seat that walked. */
  meeting_end: z.object({ closed: nonEmpty, walked_out: nonEmpty }),
  /** The deal remembers (Round 7, T1): what the last meeting left, on the title card, the cooled seat and the breakout. `{name}`, `{n}` are filled in. */
  memory: z.object({ cold: nonEmpty, won: nonEmpty, seat: nonEmpty, breakout: nonEmpty }),
  /**
   * The huddle before a meeting (Round 8, T2/T3): one team conversation in the room's light, and the one anchor
   * sentence carried from the huddle to the title card, the room's top line and the debrief. `{a}`, `{b}`, `{n}`,
   * `{signals}`, `{asset}` are filled in; every signal has its own phrase.
   */
  huddle: z.object({
    label: nonEmpty,
    anchor_one: nonEmpty,
    anchor_two: nonEmpty,
    anchor_boss: nonEmpty,
    open: nonEmpty,
    /** Someone who was not at the last meeting's table (Round 11, A-013): the RVP names them, so the debrief's promise is kept. */
    joins: nonEmpty,
    walk_in: nonEmpty,
    /** The room, carried from the huddle (2026-12-15): the win conditions' label, the team chip, the opening line. */
    win: nonEmpty,
    team: nonEmpty,
    opening: nonEmpty,
    on_table: nonEmpty,
    seat_new: nonEmpty,
    /** The debrief's first line answers the anchor (Round 8, T7): what you left with, and every signal still missing. */
    left_with: nonEmpty,
    left_without: nonEmpty,
    still_missing: nonEmpty,
    signals: z.record(signalIdSchema, nonEmpty).refine((map) => SIGNAL_IDS.every((id) => Boolean(map[id])), 'every signal needs an anchor phrase'),
    /** Round 12, T4 (never asked twice): the phrase for a signal the buyer already proved earlier in the deal. A later
     * meeting tests it, so its anchor asks for the test, never for the same thing again. */
    tested: z.record(signalIdSchema, nonEmpty).refine((map) => SIGNAL_IDS.every((id) => Boolean(map[id])), 'every signal needs a tested phrase')
  }),
  /** The deal page's one card (Round 9, T1/T3): our position, the next meeting by its anchor, who can stop it, the rival, one action. */
  /**
   * The last beat of meetings 9 to 12: the buyer asks what happens next. The strong answer and the buyer's dated reply
   * are the account's own (`deal.commitments`); the soft and trap answers come in three sets per meeting.
   */
  commitment: z.object({
    why: nonEmpty,
    heard: z.object({ elite: nonEmpty, weak: nonEmpty, trap: nonEmpty }),
    failures: z.object({ weak: skillIdSchema, trap: skillIdSchema }),
    sets: z.record(
      z.enum(['9', '10', '11', '12']),
      z.array(z.object({ line: nonEmpty, weak: nonEmpty, weak_reply: nonEmpty, trap: nonEmpty, trap_reply: nonEmpty })).length(3)
    )
  }),
  /** The one calendar line on the Deal page (deal-calendar.ts). */
  calendar: z.object({
    week: nonEmpty,
    week_past: nonEmpty,
    unknown: nonEmpty,
    serial: nonEmpty,
    lands: nonEmpty,
    late: nonEmpty,
    signed: nonEmpty,
    signed_late: nonEmpty
  }),
  /** The mutual plan built as meeting 7 closes (mutual-plan.ts). */
  plan: z.object({
    title: nonEmpty,
    cta: nonEmpty,
    ask: nonEmpty,
    before: nonEmpty,
    steps: z.object({ test: nonEmpty, legal: nonEmpty, approvals: nonEmpty, signature: nonEmpty }),
    go_live: nonEmpty,
    unknown: nonEmpty,
    holds: nonEmpty,
    late: z.object({ test: nonEmpty, legal: nonEmpty, approvals: nonEmpty })
  }),
  /** Three events before meetings 5 and 9, and time for one (between.ts). */
  /** The regional VP on the forecast call (forecast-call.ts): what they say back to each answer, in their own words. */
  vp: z
    .object({
      after: nonEmpty,
      press: nonEmpty,
      press_call: nonEmpty,
      on: nonEmpty,
      see: nonEmpty,
      holds: nonEmpty,
      fails: nonEmpty,
      source: nonEmpty,
      held: vpLines,
      honest: vpLines,
      off: nonEmpty,
      missed: nonEmpty,
      topics: z.record(signalIdSchema, nonEmpty).refine((map) => SIGNAL_IDS.every((id) => Boolean(map[id])), 'every signal needs a topic'),
      agree: nonEmpty,
      differ: nonEmpty,
      committee: nonEmpty
    })
    .strict(),
  /** The page a won deal ends on (win-review.tsx). */
  win: z
    .object({
      title: nonEmpty,
      late: nonEmpty,
      who: nonEmpty,
      signs: nonEmpty,
      veto: nonEmpty,
      said: nonEmpty,
      said_signer: nonEmpty,
      price: nonEmpty,
      none: nonEmpty,
      held: nonEmpty,
      traded: nonEmpty,
      conceded: nonEmpty,
      quarter: nonEmpty,
      forecast: nonEmpty,
      calls: nonEmpty,
      no_calls: nonEmpty,
      proof: nonEmpty,
      review: nonEmpty,
      next: nonEmpty,
      brief: nonEmpty
    })
    .strict(),
  /** What a buyer says once the door closes: two lines for each signal, by how far this meeting got it (after-you-left.ts). */
  after: z
    .object({
      label: nonEmpty,
      leaned: nonEmpty,
      moved: nonEmpty,
      lines: z.record(signalIdSchema, afterLines).refine((map) => SIGNAL_IDS.every((id) => Boolean(map[id])), 'every signal needs its lines')
    })
    .strict(),
  /** What your own Legal says in the huddle while the contract is open (after-you-left.ts). */
  legal: z.object({ ask: nonEmpty, stuck: nonEmpty, retest: nonEmpty, date: nonEmpty }).strict(),
  /** Where the deal stands, who is in the next meeting, and how Year 1 was worked out (deal-stakes.ts). */
  stakes: z
    .object({ strong: nonEmpty, holding: nonEmpty, slowing: nonEmpty, thin: nonEmpty, last: nonEmpty, table: nonEmpty, working: z.object({ volume: nonEmpty, share: nonEmpty, off: z.string().min(1) }).strict() })
    .strict(),
  /** The seller's record across the deals that are over (career.ts). */
  career: z.object({ title: nonEmpty, closed: nonEmpty, of: nonEmpty, won: nonEmpty, on_time: nonEmpty, calls: nonEmpty, price: nonEmpty, hostile: nonEmpty }).strict(),
  between: z.object({
    label: nonEmpty,
    /** How each of the three reached you. */
    channel: z.object({ champion: nonEmpty, legal: nonEmpty, rival: nonEmpty }),
    title: nonEmpty,
    sent_title: nonEmpty,
    send: nonEmpty,
    on: nonEmpty,
    unnamed: z.object({ champion: nonEmpty, legal: nonEmpty, target: nonEmpty }),
    notes: z.object({ first: z.object({ champion: nonEmpty, legal: nonEmpty, rival: nonEmpty }), handled: z.object({ champion: nonEmpty, legal: nonEmpty, rival: nonEmpty }), left: z.object({ champion: nonEmpty, legal: nonEmpty, rival: nonEmpty }) }),
    answer: z.object({ champion: nonEmpty, legal: nonEmpty, rival: nonEmpty }),
    done: z.object({ champion: nonEmpty, legal: nonEmpty, rival: nonEmpty }),
    cost: z.object({ champion: nonEmpty, champion_away: nonEmpty, legal: nonEmpty, rival: nonEmpty })
  }),
  /** One page a manager can coach from, and the deal film beside it (deal-proof.ts). */
  deal_brief: z.object({
    title: nonEmpty,
    open: nonEmpty,
    export: nonEmpty,
    back: nonEmpty,
    empty: nonEmpty,
    practise_title: nonEmpty,
    seen: nonEmpty,
    seen_many: nonEmpty,
    needed: nonEmpty,
    clean: nonEmpty,
    practise: z.object({ price: z.object({ label: nonEmpty }), plan: z.object({ label: nonEmpty, next: nonEmpty }), call: z.object({ label: nonEmpty, next: nonEmpty }) }),
    price_title: nonEmpty,
    price: nonEmpty,
    held: nonEmpty,
    off: nonEmpty,
    simulated: nonEmpty,
    unsized: nonEmpty,
    signers_title: nonEmpty,
    signs: nonEmpty,
    signs_role: nonEmpty,
    limit: nonEmpty,
    cosign: nonEmpty,
    no_signer: nonEmpty,
    veto: nonEmpty,
    veto_role: nonEmpty,
    plan_title: nonEmpty,
    unsaid: nonEmpty,
    said_title: nonEmpty,
    calls_title: nonEmpty,
    call: nonEmpty,
    film_title: nonEmpty,
    won: nonEmpty,
    soft: nonEmpty,
    lost: nonEmpty,
    proved: nonEmpty,
    missed: nonEmpty,
    later: nonEmpty,
    sooner: nonEmpty,
    between: nonEmpty,
    picked: z.object({ champion: nonEmpty, legal: nonEmpty, rival: nonEmpty }),
    call_frame: nonEmpty
  }),
  /** The VP's forecast call after meetings 6 and 12 (forecast-call.ts). */
  forecast_call: z.object({
    title: nonEmpty,
    asker: nonEmpty,
    step: nonEmpty,
    asks: z.object({ identify_pain: nonEmpty, economic_buyer: nonEmpty, competition: nonEmpty, champion: nonEmpty, decision_process: nonEmpty, paper_process: nonEmpty }),
    gap: nonEmpty,
    honest: nonEmpty,
    question: nonEmpty,
    options: z.object({ commit: nonEmpty, best_case: nonEmpty, pipeline: nonEmpty }),
    names: z.object({ commit: nonEmpty, best_case: nonEmpty, pipeline: nonEmpty }),
    why: z.object({ commit: nonEmpty, late: nonEmpty, undated: nonEmpty, open: nonEmpty, early: nonEmpty, slipped: nonEmpty, warned: nonEmpty }),
    result: nonEmpty,
    matched: nonEmpty,
    backed: nonEmpty,
    accuracy: nonEmpty
  }),
  /** Shown in the workspace once the browser refuses to store progress. */
  unsaved: z.string().min(1),
  deal_card: z.object({
    position: nonEmpty,
    /** Who said the newest proof, when the champion has no news. */
    said: nonEmpty,
    meeting: nonEmpty,
    prep: nonEmpty,
    retry: nonEmpty,
    veto: nonEmpty,
    rival: nonEmpty,
    market: nonEmpty,
    /** The pulse row (Round 10, T3): stage, signals proven, the meeting of the pillar. */
    stage: nonEmpty,
    signals: nonEmpty,
    meeting_of: nonEmpty,
    meeting_label: nonEmpty,
    stakes: nonEmpty,
    /** Just now (Round 11, T7): the card picks up where the last meeting ended, the line you won and who moved. */
    just_now: nonEmpty,
    last_label: nonEmpty,
    joins: nonEmpty,
    /** Who signs (Round 14, T6): the co-signer once the economic buyer has named a limit the 3-year commit passes. */
    signs: nonEmpty,
    signs_sub: nonEmpty,
    cooled: nonEmpty,
    /** The meeting goal, from this meeting's target phrases. `{n}` `{a}` `{b}`. */
    goal_one: nonEmpty,
    goal_two: nonEmpty,
    goal_more: nonEmpty,
    /** The quiet prep link. No check until the module is finished. */
    suggested: nonEmpty,
    /** The collapsed board: "{n} of {total} proven". */
    proven_of: nonEmpty,
    /** The prep rail in the card's footer: the rival's Skills module. */
    rival_link: nonEmpty,
    /** A target the deal already proved, back under test this meeting (Round 12 tested); an open target has no prefix. */
    retest: nonEmpty,
    /** The spine's account brief drawer: three lines from the brief, then the full brief. */
    brief_veto: nonEmpty,
    brief_rival: nonEmpty,
    brief_full: nonEmpty,
    /** The strip's figure. Simulated stays on the money line, not in this one line. */
    y1: nonEmpty,
    year_open: nonEmpty,
    /** The debrief's one so-what, from the board. */
    so_won: nonEmpty,
    so_won_only: nonEmpty,
    so_slipped: nonEmpty,
    so_none: nonEmpty,
    room_all: nonEmpty,
    room_some: nonEmpty,
    room_open: nonEmpty,
    room_moved: nonEmpty,
    follow_email: nonEmpty,
    up_next: nonEmpty,
    share_label: nonEmpty,
    /** One meeting state (2026-12-15): the timeline row's word, the same state as the card's button. */
    state_start: nonEmpty,
    state_next: nonEmpty,
    state_retry: nonEmpty,
    /** Today's reps, one quiet row inside the card above the button. `{n}`. */
    reps_due: nonEmpty,
    /** Enterprise Deal Center labels (2026-12-18). */
    center_title: nonEmpty,
    kpi_segment: nonEmpty,
    kpi_year_one: nonEmpty,
    kpi_stage: nonEmpty,
    kpi_progress: nonEmpty,
    kpi_three_year: nonEmpty,
    kpi_veto: nonEmpty,
    recommended_next: nonEmpty,
    sequence_title: nonEmpty,
    signal_title: nonEmpty,
    retest_meeting: nonEmpty,
    targets_meeting: nonEmpty,
    prep_title: nonEmpty,
    status_complete: nonEmpty,
    status_upcoming: nonEmpty,
    not_sized: nonEmpty,
    over_limit: nonEmpty
  }),
  /** Skills is the market (Round 13): Competition, Regulation and Market modules, one read, three decisions, one line to carry. */
  modules: z.object({
    label: nonEmpty,
    competition: nonEmpty,
    regulation: nonEmpty,
    paper: nonEmpty,
    prep: nonEmpty,
    paid: nonEmpty,
    replay: nonEmpty,
    huddle_carry: nonEmpty,
    brief: nonEmpty,
    market: nonEmpty,
    next: nonEmpty,
    minutes: nonEmpty,
    done: nonEmpty,
    start: nonEmpty,
    again: nonEmpty,
    other: nonEmpty,
    pick_company: nonEmpty,
    read: nonEmpty,
    carry: nonEmpty,
    finish: nonEmpty,
    score: nonEmpty,
    source: nonEmpty,
    title_competition: nonEmpty,
    title_regulation: nonEmpty,
    title_market: nonEmpty,
    kicker_competition: nonEmpty,
    kicker_regulation: nonEmpty,
    kicker_market: nonEmpty,
    q_counter: nonEmpty,
    q_exposed: nonEmpty,
    q_ask: nonEmpty,
    q_rule: nonEmpty,
    q_fear: nonEmpty,
    q_kpi: nonEmpty,
    q_veto: nonEmpty,
    due: nonEmpty,
  }),
  /** Intel nested under mission control (Round 10, T4): one control, three views, detail in disclosures. */
  deal_intel: z.object({
    label: nonEmpty,
    competitive: nonEmpty,
    market: nonEmpty,
    regulation: nonEmpty,
    in_deal: nonEmpty,
    attack: nonEmpty,
    pivot: nonEmpty,
    gap: nonEmpty,
    ask: nonEmpty,
    other_rivals: nonEmpty,
    battlecards: nonEmpty,
    threats: nonEmpty,
    pricing: nonEmpty,
    win: nonEmpty,
    exposed: nonEmpty,
    pitch: nonEmpty,
    briefing: nonEmpty,
    rules: nonEmpty,
    paper: nonEmpty,
    account: nonEmpty
  }),
  /** The deal board (Round 12, T1): the eight signals' states, what the next stage needs, and a stage that moved. */
  board: z.object({
    label: nonEmpty,
    open: nonEmpty,
    heard: nonEmpty,
    at_risk: nonEmpty,
    new_tag: nonEmpty,
    /** How strong a proof is (deal-board.ts): said once, proven again in another meeting, or a dated step agreed. */
    claimed: nonEmpty,
    corroborated: nonEmpty,
    committed: nonEmpty,
    level_in: nonEmpty,
    /** A stage that needs a signal proven a second time. */
    again: nonEmpty,
    /** Procurement's own progress: the dated steps buyers agreed in meetings 9 to 12. */
    dates: nonEmpty,
    resolve_in: nonEmpty,
    needs: nonEmpty,
    moved: nonEmpty,
    /** A dashed cell's pill on the Deal page (onboarding, 2026-12-19): why it is dashed. `{n}` the meeting. */
    target: nonEmpty
  }),
  /**
   * First-run signposts (onboarding, 2026-12-19; src/lib/onboarding.ts): one title and one body per cue, each body at
   * most 18 words once filled. `{meetings}`, `{signals}`, `{deal}`, `{rival}`, `{veto}`, `{se}`, `{rvp}` are filled in.
   */
  onboarding: z.object({
    got_it: nonEmpty,
    dismiss: nonEmpty,
    first_arrival: z.object({ title: nonEmpty, body: nonEmpty }),
    new_deal: z.object({ title: nonEmpty, rival: nonEmpty, veto: nonEmpty, body: nonEmpty }),
    deal_switcher: z.object({ title: nonEmpty, body: nonEmpty }),
    huddle_strategy: z.object({ title: nonEmpty, body: nonEmpty }),
    room_controls: z.object({ title: nonEmpty, body: nonEmpty, keys: nonEmpty }),
    brief_drawer: z.object({ title: nonEmpty, body: nonEmpty }),
    team_drawer: z.object({ title: nonEmpty, body: nonEmpty }),
    debrief_delta: z.object({ title: nonEmpty, body: nonEmpty }),
    skills_intro: z.object({ title: nonEmpty, body: nonEmpty }),
    settings_power: z.object({ title: nonEmpty, body: nonEmpty }),
    start_line: nonEmpty,
    hints_new: nonEmpty,
    team_empty: nonEmpty,
    reset: nonEmpty,
    reset_done: nonEmpty
  }),
  /** The deal's forecast category. Verified buyer proof across the path moves it up; the final review closes it. */
  forecast: z.object({
    /** Five buying stages (Round 14, T5, 3 of 3): Discovery, Validation, Business case, Procurement, Closed won. */
    stages: z.tuple([nonEmpty, nonEmpty, nonEmpty, nonEmpty, nonEmpty]),
    /** The exit criteria of each stage before Closed won: the signals the buyer must have stated, in any meeting. */
    gates: z.tuple([z.array(signalIdSchema).min(1), z.array(signalIdSchema).min(1), z.array(signalIdSchema).min(1), z.array(signalIdSchema).min(1)]),
    /** A stage can fall back: the latest meeting left proof open. `{stage}`, `{n}` are filled in. */
    slipped: nonEmpty,
    /** How a deal ends when it is not won (deal-life.ts). */
    no_decision: nonEmpty,
    closed_lost: nonEmpty,
    at_risk: nonEmpty
  }),
  /** The one-page loss review on the Deal page. */
  loss_review: z.object({ from: nonEmpty, cost: nonEmpty, unsized: nonEmpty, turned: nonEmpty, soft: nonEmpty, lost: nonEmpty, missed: nonEmpty, next: nonEmpty, cta: nonEmpty, locked: nonEmpty, open: nonEmpty, again: nonEmpty, see: nonEmpty }),
  verdicts: z.object({
    proven: nonEmpty,
    partial: nonEmpty,
    rep: nonEmpty,
    objection: nonEmpty,
    weak: nonEmpty,
    trap: nonEmpty,
    /** An elite answer to a mid-room interrupt. */
    interrupt: nonEmpty,
    /** The buyer agreed to a dated step (meetings 9 to 12). */
    commit: nonEmpty
  }),
  /** The mid-room interrupt (the twist beat): its coaching goal and the tag on its line. */
  interrupt: z.object({ goal: nonEmpty, tag: nonEmpty }),
  /** The buyer's hard stop: once a deal the signer has to leave early, and a poor answer ends the meeting one topic short. */
  hard_stop: z.array(interruptSchema.omit({ speaker: true })).min(3),
  /**
   * The second signer, once a deal, when the 3-year commit passes the first signer's limit and nobody else gives them a
   * voice. {amount} is that commit. The speaker comes from the deal.
   */
  co_sign: z.array(interruptSchema.omit({ speaker: true })).min(3),
  /** The first line of a meeting held again (progression audit, 2026-12-23): how the last try ended, from the person it lost. */
  /**
   * The first move of a meeting held again (deal craft, 2026-12-26). {did} is the learner's own miss last time, from
   * `did`, by failure mode. Each further try takes the next set, so a retry never opens on moves already played.
   */
  repair: z
    .object({
      verdict: nonEmpty,
      goal: nonEmpty,
      walked_out: z.array(repairSchema).min(4),
      no_step: z.array(repairSchema).min(4),
      did_unknown: nonEmpty,
      /** Where no failure mode was named: what the lost meeting came for and never got. */
      open: z.record(signalIdSchema, nonEmpty).refine((map) => SIGNAL_IDS.every((id) => Boolean(map[id])), 'every signal needs a phrase'),
      did: z.record(z.string(), nonEmpty)
    })
    .strict(),
  /** Under a strong move that cooled somebody else. {name} is who. */
  cools: nonEmpty,
  /** How the brief states each person's link. {name} is the other person. */
  influence: z.object({ trusts: nonEmpty, reports_to: nonEmpty, blocks: nonEmpty }),
  /** Under a lost cross-examination: what the meeting gave back. {signal} is the signal's label. */
  taken_back: nonEmpty
});
export type RoomRules = z.infer<typeof roomSchema>;

/** Named ways a seller loses a buyer. Every wrong option in an authored arc points at one. */
export const failureModesSchema = z.object({
  id: z.literal('failure_modes'),
  modes: z.array(z.object({ id: skillIdSchema, label: nonEmpty, lesson: nonEmpty, /** What to do instead, as one instruction: the debrief's last line. */ next_time: nonEmpty.max(80) })).min(1)
});
export type FailureMode = z.infer<typeof failureModesSchema>['modes'][number];

const arcOptionSchema = z.object({
  kind: z.enum(['elite', 'weak', 'trap']),
  text: nonEmpty,
  /** What the buyer says back. Spoken by the beat's speaker unless reply_by names another cast member. */
  reply: nonEmpty,
  reply_by: z.string().optional(),
  /** The exact words in the reply that prove the signal, underlined on the table (room redesign spec 4.5). Optional: a
   * reply with a number falls back to its first numbered sentence (src/lib/proof-span.ts). */
  proof_span: z.string().optional(),
  /** Elite options only: the buyer proof this reply earns. key is a signal id or a skill id. */
  evidence: z.object({ key: skillIdSchema, level: z.enum(['partial', 'verbatim']) }).optional(),
  /** Elite options only: the reply agrees to a dated step, so the signal it proves is committed. */
  commits: z.literal(true).optional(),
  /** Wrong options only: the named failure mode. */
  failure: skillIdSchema.optional(),
  /** A rubric red flag this option trips in a capstone. */
  flag: z.string().optional()
});

const arcBeatSchema = z.object({
  id: nonEmpty,
  speaker: nonEmpty,
  line: nonEmpty,
  /** The move's goal, shown as a label while the scaffold is on. */
  goal: z.string().optional(),
  /** Optional SE tactical whisper shown in the right-rail Private ping card on high-stakes beats. */
  whisper: z.string().optional(),
  skill: skillIdSchema,
  signal: signalIdSchema.optional(),
  /** Capstone beats on the fast track. */
  core: z.boolean().optional(),
  why: nonEmpty,
  options: z.array(arcOptionSchema).min(3).max(4)
});
export type ArcBeat = z.infer<typeof arcBeatSchema>;

const arcSceneSchema = z.object({
  title: nonEmpty,
  /** The scene's topic icon on the path. Falls back to the glyph of the first skill it plays. */
  glyph: z.enum(GLYPH_IDS).optional(),
  setting: nonEmpty,
  /** A field signal id to show before this scene, in place of the planner's pick (the case's own peer proof). */
  proof: z.string().optional(),
  beats: z.array(arcBeatSchema).min(3)
});

/**
 * A real company a deal is played on (Benney, 2026-12-23: no invented accounts). `facts` are its public record, cited
 * and dated. `premise` is the simulated setup in its name and says so. `seats` names the companies that meet this
 * account on that scenario; without it, the account is everyone else's.
 */
export const accountSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9_]+$/),
    name: nonEmpty,
    facts: z.array(citedFactSchema).min(2).max(4),
    deals: z.array(z.object({ scenario: nonEmpty, seats: z.array(z.string().regex(/^[a-z_]+$/)).min(1).optional(), premise: z.string().startsWith('In this simulation, ') }).strict()).min(1)
  })
  .strict();
export type Account = z.infer<typeof accountSchema>;

export const accountsFileSchema = z.object({ id: z.literal('accounts'), note: nonEmpty, accounts: z.array(accountSchema).min(1) }).strict();

export const arcSchema = z.object({
  id: nonEmpty,
  cluster: z.enum(CLUSTER_IDS),
  vertical: z.enum(ALL_VERTICAL_IDS),
  /** A company's own arc (<cluster>__<vertical>__<seat>): plays only on that company's path, which keeps the layer's account. */
  seat: z.string().regex(/^[a-z_]+$/).optional(),
  account: z.object({
    name: nonEmpty,
    summary: nonEmpty,
    /** Account intel shown before every room of this arc, in place of the layer scenario's situation. */
    intel: z.array(nonEmpty).min(2).max(4).optional(),
    /** Lead times the arc's own people quote, where they differ from the account underneath. */
    calendar: calendarSchema.optional(),
    /** The cast id (pillar 1) of the person who holds the veto, shown on the path and at setup. */
    veto: z.string().optional(),
    /** Why the veto holder can stop this deal, in the account's own terms (Round 9, B-009): shown on the deal card and the Brief. */
    veto_reason: nonEmpty.optional(),
    /** A short label for the case this arc plays (e.g. "ANZ case"), shown on its industry at setup and on the path. */
    badge: z.string().max(16).optional(),
    /** A real company played as a simulation says so wherever the account appears (Benney, 2026-12-06: name CBA, people simulated). */
    disclosure: z.string().optional(),
    /** The deal's size from the arc's own economics, shown beside the forecast stage. basis says how it was reached. */
    value: z.object({ amount: z.string().max(24), basis: z.string().max(90) }).optional(),
    /** The account's position in a sentence or two, where no case file tells it: the Deal page and the Brief open on it. */
    situation: nonEmpty.optional(),
    /**
     * Who signs and who holds the volume, as this arc's own people say it (progression audit, 2026-12-23). The scenario
     * underneath belongs to another committee, so an arc that leaned on it named signers nobody in the deal had met.
     */
    signing: z
      .object({
        limit_k: z.number().int().positive(),
        /** Who signs a multi-year term. */
        co_signer: nonEmpty,
        /** Who signs, or co-signs, above the limit ("Name, Role"), as meeting 2 says it. The money names them until a buyer names the term's signer. */
        over_limit: z.object({ who: nonEmpty, co_signs: z.boolean() }).strict(),
        /** The words of the buyer line that first names the term's signer. Nobody on screen signs the term before it is said. */
        term_says: nonEmpty,
        /** "Name, Role", from the arc's cast. */
        volume_holder: nonEmpty,
        volume: nonEmpty,
        year_one_share_pct: z.number().int().min(5).max(100),
        growth_pct: z.number().int().min(0).max(200)
      })
      .strict()
  }),
  pillars: z
    .array(
      z.object({
        tier: tierSchema,
        stage: nonEmpty,
        problem: nonEmpty,
        concept: z.object({ title: nonEmpty, body: nonEmpty, weak: nonEmpty, strong: nonEmpty }),
        cast: z.array(z.object({ id: nonEmpty, name: nonEmpty, role: nonEmpty })).min(3),
        drills: z.array(arcSceneSchema.extend({ id: z.enum(['d1', 'd2', 'd3']) })).length(3),
        capstone: arcSceneSchema.extend({ curveball: nonEmpty })
      })
    )
    .length(4),
  interrupts: interruptsSchema.optional(),
  /** What the people who sit silent ask, once each, when a soft answer touches their job. `by` is "Name, Role" from the cast. */
  silent_objections: z.array(z.object({ line: nonEmpty, by: nonEmpty, asks: z.enum(['risk', 'money', 'tech', 'business']), ...objectionAnswerShape }).strict()).optional()
});
export type Arc = z.infer<typeof arcSchema>;
export type ArcPillar = Arc['pillars'][number];
