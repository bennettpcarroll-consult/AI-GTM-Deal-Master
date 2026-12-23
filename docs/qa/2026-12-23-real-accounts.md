# Real accounts audit (2026-12-23)

Benney, 2026-12-23: "make sure that we have real companies and real customers in all of the categories... as anchored in real data and live data as humanly possible." The screen that raised it showed "Northbridge", a bank we made up.

## What was wrong

116 deals can be opened. 10 named a real company. 3 played Northbridge (invented), 2 an unnamed public body, and 101 showed only the industry.

## Rules now

- Every deal names a real company. Where one fits, it is a public customer of the company you sell for. Where none does, its public record fits the problem.
- Public facts are cited, dated and carry the day the source was last opened (`curriculum/accounts.json`). The Brief lists them under "On the record".
- People, dialogue, deal values and internal numbers stay simulated and say so. The setup opens "In this simulation".
- A seller opens on what they "hear" about an internal change, not what they "read": we cannot cite it, so the line does not claim a publication.
- `tests/rubric/real-accounts.test.ts` fails a deal without a named company, two cited facts and the label.

## Lines changed because they contradicted the company

| Account | Was | Now |
| --- | --- | --- |
| Temple & Webster | 400,000 products | 200,000, its public range |
| QBE | June reinsurance renewals | January renewals |
| Tampa General | twelve hospitals, 3,100 beds | six hospitals, 1,354 licensed beds |
| Wayfair | 1,400 engineers | 1,600 |
| Crosby | eight engineers, four hundred lawyers | twelve engineers, fifty lawyers |
| SoFi | calls rise as branches close | calls rise as membership grows (it has no branches) |

## How live it is

The site is a static build, so facts are as fresh as the last check. CI fails a fact nobody has re-read in 180 days. `.github/workflows/sources.yml` opens every source each Monday and fails when one is gone. Neither updates a figure on its own.

## Every deal

### Compute & Cloud Infra

| You sell for | Banking & FSI | Insurance | Law Firms | Consumer Brands | Healthcare | Software & Tech | Other |
| --- | --- | --- | --- | --- | --- | --- | --- |
| AWS | BBVA | Generali | Kirkland & Ellis | Temple & Webster | UCB | Workday |  |
| CoreWeave | Royal Bank of Canada |  |  |  |  | Zoom |  |
| Google Cloud | Commerzbank | Hiscox | Freshfields | Temple & Webster | UCB | Workday |  |
| Microsoft Azure | Commerzbank | Zurich Insurance | Clifford Chance | Temple & Webster | UCB | Docusign |  |
| NVIDIA | Royal Bank of Canada | QBE |  | Lowe's | Northwestern Medicine | Zoom |  |

### Foundation Models

| You sell for | Banking & FSI | Insurance | Law Firms | Consumer Brands | Healthcare | Software & Tech | Other |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Anthropic | Commonwealth Bank | AIG | Freshfields | Unilever | UC San Diego Health | Zendesk |  |
| Cohere | TD Bank Group |  |  |  | UC San Diego Health | Xero |  |
| Google | Deutsche Bank | Hiscox | Freshfields | Unilever | UC San Diego Health | Xero |  |
| Mistral | Commonwealth Bank | AXA |  | Unilever | UC San Diego Health | Xero | Defence CASG (Defence), Services Australia (Federal) |
| OpenAI | BBVA | Travelers | Gilbert + Tobin | Unilever | UC San Diego Health | Xero |  |

### Data & Context

| You sell for | Banking & FSI | Insurance | Law Firms | Consumer Brands | Healthcare | Software & Tech | Other |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Databricks | ING | Allianz UK |  | Danone | Mass General Brigham | Atlassian |  |
| Palantir | U.S. Bank | GNP Seguros |  | Wendy's | Tampa General Hospital |  |  |
| Pinecone | ING |  | Willkie Farr & Gallagher | Instacart |  | ZoomInfo |  |
| Snowflake | ING | Shelter Insurance | Willkie Farr & Gallagher | Kraft Heinz | Mass General Brigham | Drata |  |

### Agentic Harness

| You sell for | Banking & FSI | Insurance | Law Firms | Consumer Brands | Healthcare | Software & Tech | Other |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Arize | National Australia Bank | Travelers |  | Bunnings | Banner Health | PagerDuty |  |
| Braintrust | National Australia Bank |  | Quinn Emanuel |  |  | Dropbox |  |
| LangChain | National Australia Bank | Travelers | Quinn Emanuel | Bunnings | Banner Health | Box |  |
| MuleSoft Agent Fabric |  |  |  | Wynn Las Vegas | Rush University System for Health | Atlassian |  |

### Vertical Agents

| You sell for | Banking & FSI | Insurance | Law Firms | Consumer Brands | Healthcare | Software & Tech | Other |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Cognition | Itaú Unibanco | Hippo | Crosby | Wayfair | Evinova | Comarch |  |
| Factory AI | National Australia Bank |  |  |  |  | MongoDB |  |
| Grok Build | Commonwealth Bank |  |  |  |  |  |  |
| Harvey | HSBC | Talanx | Clayton Utz | Carvana | CVS Health | SUSE |  |
| Hilbert |  |  |  |  |  |  | Coles Supermarkets (Grocery), Dan Murphy's (Liquor), Super Retail Group (Retail) |
| Sierra | SoFi | Bupa |  | Gap Inc. | Banner Health |  |  |
| Wonderful | Westpac | Bupa |  | Mercado Libre | Maccabi |  | Telstra (Telco) |

