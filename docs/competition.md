# Competition

The Competition tab is the central map of competitive dynamics for the learner's layer. One registry, `curriculum/competition.json`, feeds it.

## Shape

Each layer lists players:

- `usp`, `wins`, `exposed`, `ask` on every player (14, 14, 14 and 16 words at most).
- Seats (companies a learner could sell for) also carry `tagline` (5 words, the onboarding row), `value` (12 words, the explicit value proposition the journey optimises for), `rival` (the rival the buyer raises most, which needs a counter), `narrative` (24 words) and `counters`, one line per rival the seat really meets (24 words). Leave a pair out when the two rarely meet in a deal.
- Rival-only players (the status quo) carry no narrative or counters, and at least one seat must counter them.
- The industries a company really sells into come from `curriculum/plays.json` (a seat marks the others `none`; onboarding offers only the rest). Optional on seats: `never` (phrases that contradict how it sells, such as "per resolution" for a seat-priced company; `qa-themes.test.ts` fails any line on its paths that uses one). Since 2026-12-06 everything is open from day one: Competition is the Brief's Rivals tab, each card built only from that rival's lines (their attack beside your pivot, their gap beside the question), and a seat may carry `asks` (by rival id) where the rival's own `ask` would argue the rival's case from that seat (Mistral vs Cohere, Cohere vs open weights). The same `competition.test.ts` caps and near-duplicate check cover `asks`.
- `vendor` matches the vendor name in `field_signals.json`, so the player's newest customer proof shows beside it.
- `facts`: dated, sourced claims (14 words). Every seat has at least one.

## Rules

1. Coaching lines are positioning; anything checkable goes in a `fact` with its source. Open the source before adding it.
2. Never generic: the test fails on any two lines in the registry with 60% or more content-word overlap.
3. No em dashes. Vertical Agents seats: Cognition, Factory, Wonderful, Sierra and Harvey (Benney, 2026-11-30, reversing the 2026-11-29 Sierra removal).
4. Run `pnpm test:rubric` and `pnpm curriculum:validate`.

## Freshness

Facts follow the field-signal gate: older than `max_age_months`, unchecked for `recheck_days`, or future-dated fails CI. Re-open the source, update `checked`, or replace the fact.
