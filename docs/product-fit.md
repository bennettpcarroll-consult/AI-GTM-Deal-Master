# Product fit

Every company path plays an account that company really sells to, priced and deployed the way it sells, drawn from cited customer wins (Benney, 2026-11-30: "each deal flow has to be tightly anchored to a genuine combination of a company's core USP and its alignment to a real customer problem"). Before this, deals were keyed by layer and industry and the company was painted on afterwards: Factory, which sells coding agents, played a bank replacing its fraud-alert BPO.

## The model

- **Play** (`curriculum/plays.json` `plays`): one product job a company sells, in one layer. It names the job, the buyer, what it replaces, and the use-case words (`lexicon`) no other job in the layer may use.
- **Seat spec** (`plays.json` `seats`): the plays each company sells, how it charges (`usage`, `seat`, `outcome`, `subscription`, `licence`, `reserved`; the one it leads with first), where it runs (`saas`, `cloud`, `vpc`, `on_prem`), the industries it does not sell into (`none`, hidden in onboarding) and the fields the outside desk audit must still confirm (`verify`).
- **Scenario fit** (`fit` in every `curriculum/scenarios/*.json`): the plays that can sell the account, how the buyer pays, where it runs, and `anchors`: the field-signal ids of the real case studies the premise is drawn from.
- **Seat deal fit** (optional `fit` in a seat deal): how this company's version of the deal is bought when it differs (Mistral: licensed, on its own servers).

Hyperscalers (AWS, Azure, Google Cloud) sell the `managed_ai` play: models and agents run as a managed service inside the customer's own cloud and drawn down against the commit it already signed. Their accounts (`compute_infra__<industry>__managed_ai.json`) are built on their own cited wins; GPU capacity (`cloud_capacity`) and the per-GPU software licence (`ai_platform`) stay with CoreWeave and NVIDIA (round 3, T14).

## Grades (`src/lib/plays.ts`)

| Grade | Meaning |
| --- | --- |
| fit | The company sells this job, priced and deployed as the deal assumes |
| stretch | Right job, wrong motion: a pricing model or deployment it does not offer. Fix with a seat deal |
| mismatch | No play of the company can sell this account. Fix with a play scenario, or hide the cell |

Proof is graded apart: `proven` (its own cited win from a buyer in this industry), `adjacent` (only from software vendors selling into it, `vendor_customer` in `field_signals.json`; in Software & Tech a software company is the buyer), `credible` (own wins elsewhere), `unproven` (none). Only `proven` and `adjacent` cells are playable: a company with no cited win of its own in an industry has that industry hidden (round 3, T12). `adjacent` cells are on the ratchet until they get an enterprise win or a vendor-buyer account.

## Gate

`tests/rubric/product-fit.test.ts` (theme T11 in `docs/qa-method.md`): every seat has a spec in its own layer; anchors are real signals from the same layer and industry; no deal uses another job's words; a seat deal is written only where the company sells and only in a model it charges; and the ratchet in `tests/rubric/fit-ratchet.json` (mismatch, stretch, unproven, unanchored, orphan scenarios) may only go down. Mismatch must reach 0.

`pnpm fit:audit` prints the grades and every cell that is not a clean fit; `--all` prints every cell; `--md FILE` writes the matrix for the outside desk audit.

## Authoring rule

Start from the case study, not the category. Pick the company's cited wins in the industry, name the buyer, what they replaced, how they pay and what decided it, then write the account. A premise no cited win supports is a guess.
