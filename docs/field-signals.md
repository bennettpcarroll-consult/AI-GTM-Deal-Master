# Field signals

Real, dated, cited customer proof from public announcements. One registry, `curriculum/field_signals.json`, feeds every surface.

## Where they show

- Market briefing, card 1: up to two signals for the learner's layer and vertical, under "Who plays here".
- Before each drill: one signal. The whole path (briefing plus 12 drills) is planned at once, so no card repeats on a path and vendors rotate.
- `/signals`: the full list, searchable and filterable by layer and vertical. Linked from the Competition tab. Competition also shows each player's newest signal.

Never inside the deal room, and never quizzed.

On a company path (the learner sells for a company), every card is that company's own proof: the briefing shows its two best, the drills take the rest in order, and a drill with none left shows no card. A rival's win on the seller's own card reads as theirs to quote (QA round 1, 2026-11-30); rivals' proof shows on their Competition rows instead. Thin seats need more cards before their paths feel complete: Azure, Sierra and Harvey have none; NVIDIA 2; Cohere, CoreWeave and Palantir 3; Mistral and Braintrust 4.

## Matching

`planForPath` walks the path in order. Each drill takes the best unused card for its layer: same vertical first (unless that card's vendor already has 4 drill cards on the path), then the vendor shown least so far, then proof on the drill's skills, then a new customer, then the newest.

## Adding a signal

1. Open the primary source (the customer's or vendor's own release, case study or a reputable outlet). Drop anything you cannot confirm on the page itself. A vendor roundup page (for example Google Cloud's list of customer use cases) may back several cards, one per customer.
2. Add an entry: `id`, `kind` (`win`, `expansion`, `shift`, `governance`), `cluster`, `vertical` (omit for cross-industry), `skills` (drill skill ids), `customer`, `vendor`, `headline` (12 words or fewer, names the customer, no em dashes, figures exactly as the source states them), `date` (announcement date), `source` (`name`, `url`), `checked` (today).
3. Undated case studies set `"undated": true` and use the month you checked as `date`. They show as "Case study".
4. Run `pnpm test:rubric` and `pnpm curriculum:validate`.

## Freshness

`curriculum:validate` and `tests/rubric/field-signals.test.ts` fail when a signal was announced more than `max_age_months` ago, its source was last checked more than `recheck_days` ago, or a date is in the future. Re-open the source, update `checked`, or retire the card.
