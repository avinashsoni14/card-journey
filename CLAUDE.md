# Card Journey (Web App + WhatsApp Bot): Context File

> Purpose of this file: give any developer (or AI coding assistant) everything needed to build the product without asking again. Keep it updated as decisions change.

## 1. What we are building

**Card Journey** is a card advisor that answers one question well, through **two journeys**:

- **Journey A: WhatsApp chat bot** (section 3): ask in chat, get the best card in one reply.
- **Journey B: Web app** (section 4): a dark chat page with fuzzy card search, sample questions and a comparison of the owned cards.

Both journeys share the **same backend**: one card catalogue and one rule engine. Wallets are kept per journey: the web app has **no sign-in** and keeps the wallet in the browser's local storage; WhatsApp keeps it server-side against the chat's mobile number. The two wallets are not linked.

The question:

**"I am about to spend ₹X at merchant Y. Which of my cards gives me the best return?"**

The user registers the cards they own once. Every query after that is run through a **rule engine** that holds the reward rules and current offers for every supported card. The engine computes the net value each owned card would give for that transaction, ranks them, and the bot or web app shows the best card, the expected savings, and any conditions.

Primary market: India (INR, Indian card issuers, merchants such as Amazon, Flipkart, Swiggy, Zomato, MakeMyTrip).

## 2. Users and goals

- **User:** a person holding 2 to 10 credit or debit cards who wants to maximise rewards without remembering every card's rules.
- **Goal (WhatsApp):** a correct answer in one reply, in under 5 seconds.
- **Goal (Web):** the same answer plus a clear side-by-side comparison, and easy wallet management.
- **Non-goals (v1):** making payments, reading bank statements, applying for new cards, storing card numbers.

## 3. Journey A: WhatsApp chat bot

### 3.1 Onboarding (first message from a new number)

Cards are **selected from the bot's own catalogue list**, not typed. This avoids spelling mistakes and guarantees every saved card maps to a card the rule engine knows.

```
Bot:  Hi! I help you pick the best card for every purchase.
      How many credit/debit cards do you use?
      [ 1-2 ]  [ 3-5 ]  [ 6+ ]                      <- reply buttons
User: taps 3-5
Bot:  Let's add your cards. Pick the bank of card 1:
      [ Choose bank ]                              <- list message
        HDFC Bank / SBI Card / ICICI Bank / Axis Bank / Kotak /
        American Express / IDFC FIRST / AU Bank / Other banks...
User: picks ICICI Bank
Bot:  Which ICICI card?
      [ Choose card ]                              <- list message
        Amazon Pay ICICI / Coral / Rubyx / Sapphiro / Emeralde /
        MakeMyTrip ICICI / More ICICI cards...
User: picks Amazon Pay ICICI
Bot:  Added Amazon Pay ICICI. Add another card?
      [ Add another ]  [ Done ]
...repeat until Done...
Bot:  You have 4 cards saved:
      1. Amazon Pay ICICI   2. SBI Cashback
      3. Axis ACE           4. HDFC Millennia
      [ Looks good ]  [ Edit ]
User: taps Looks good
Bot:  One quick question that changes rewards:
      Are you an Amazon Prime member?  [ Yes ]  [ No ]
Bot:  All set. Ask me anything like:
      "70k on Amazon" or "Swiggy order 800" or "flight 25000 on MMT"
```

Rules:
- The bank and card lists come straight from the card catalogue (section 6.2), so the bot can only offer cards the rule engine supports.
- WhatsApp list messages hold at most 10 rows, so the flow goes **bank first, then card**. If a bank has more than 9 cards, show the 9 most popular plus a "More <bank> cards..." row that opens the next page. Banks work the same way ("Other banks...").
- Reply buttons hold at most 3 options; use them for count, Add another / Done, and Yes / No questions.
- Optional upgrade: a **WhatsApp Flow** (form screen) with a bank dropdown and a multi-select checkbox list of cards, so several cards can be picked on one screen. Use it if the WhatsApp Business account has Flows enabled; fall back to list messages otherwise.
- The count question only sets expectations ("Card 1 of ~4"); the user can always add more or stop early with Done.
- If the user's card is not in the list, offer a "My card isn't listed" row: save it as a request for the admin to add, and leave it out of comparisons until it is added.
- Only ask profile questions that affect a rule for a card they own (Prime membership, card variant, spend so far this cycle).
- Never ask for or store card numbers, CVV, expiry, or OTPs. If a user sends one, reply that it is not needed and delete the message from storage.

### 3.2 Recommendation query

```
User: I have to do a transaction of 70K on Amazon, which card?
Bot:  Best card: Amazon Pay ICICI
      You get about ₹3,500 back (5% for Prime members, no cap).

      Your other cards:
      2. SBI Cashback: ₹3,500 at 5%, but the cap is ₹5,000/cycle (check what you've used)
      3. Axis Ace: ₹1,050 (1.5%)
      4. HDFC Millennia: ₹1,000 (5%, but capped at ₹1,000/cycle)

      Tip: No-cost EMI on HDFC for this product may be worth more if you need EMI.
      Reply "details" for the breakdown or "split" to split across cards.
```

(Numbers above are illustrative; real values come from the rule engine data.)

### 3.3 Other intents

| Intent | Example | Behaviour |
|---|---|---|
| Add card | "add card" | open the bank → card selection lists, confirm, save |
| Remove card | "remove card" | show saved cards as a list, pick one, confirm, remove |
| List cards | "my cards" | list saved cards |
| Update profile | "I cancelled Prime" | update flag |
| Cycle spend | "I've spent 40k on SBI Cashback this month" | store spend so caps are applied |
| Details | "details" | full breakdown of last answer |
| Split | "split" | best allocation across cards when caps apply |
| Help | "help" | examples |
| Unknown | anything else | short help + example queries |

## 4. Journey B: Web app

### 4.1 Layout

One page that looks like a chat bot, in **dark mode**:

| Part | Purpose |
|---|---|
| Header | Product name and tagline |
| Card buttons, directly above the chat | **Add card** and **View my cards (n)** |
| Chat | Questions and answers, sample questions, message box |

### 4.2 Adding, viewing and removing cards

Cards are **selected from the catalogue**, so every saved card maps to a card the rule engine knows. On the web the user finds them by **fuzzy search** (WhatsApp keeps the bank → card lists of section 3.1).

- **Add card** opens a panel with a search box, bank filter chips and the matching cards as checkboxes. With an empty search it lists every card.
- The search runs in the API (`/cards/catalogue?search=`). Every word must match, in any order, with typos allowed, against card name, bank, network, type, highlight and the shops the card rewards.
- **View my cards** lists the saved cards, each with a **Remove** button, plus the Amazon Prime switch and "Forget my cards".
- Cards with `rewards_verified: false` can be found and saved, and are marked "Rewards not verified yet" in the panels and in chat answers.
- "My card isn't listed" request form: not built yet.

No card numbers, CVV or expiry, ever.

### 4.3 Chat

The web sends each message to `POST /chat` with the wallet and profile. The API answers with one `ChatReply` kind (`packages/shared`), and the web decides how to show it:

| Message | Reply kind |
|---|---|
| "70k on Amazon" | `recommendation` |
| "What are the benefits of HDFC Millennia?" | `card_benefits`, or `card_choices` when several cards match, or `card_not_found` |
| "best card for Amazon" | `follow_up`; the next message completes it through `pending_text` or `previous_texts` |
| A spend question with no saved cards | `empty_wallet` |
| Anything else | `help` |

Tappable **sample questions** sit above the message box. The benefits sample uses the user's own first card once they have one. The conversation is kept in memory only; history is v1.1.

### 4.4 Recommendation answer

- **Best card** first: name, "You get approx. ₹3,500 back (5%)".
- **Comparison table:** every owned card, ranked, with net ₹ value, effective % and any cap or data warning.
- Later: breakdown per card, split suggestion, active offers.

### 4.5 Web-specific notes

- Mobile-first responsive layout; most users will open it on a phone.
- Show results instantly on the same page (no page reload).
- **Fast first paint:** no images or web fonts, the dark background is set in `index.html` before any script loads, and the card panels are loaded on first use.
- **No sign-in.** The wallet (selected cards + profile flags) is saved in the browser's `localStorage` under the versioned key `card-journey.wallet.v1`, so it survives reloads on that browser only. Only catalogue data is stored, never card numbers. "Forget my cards" removes the key ("delete my data").
- The web app sends the wallet with each `/chat` call; the API keeps no web wallet.

## 5. Query understanding (shared)

The web chat reads each message with **Claude** (`apps/api/src/infrastructure/llm/claude-chat.interpreter.ts`, behind the `ChatInterpreter` port). It returns a `ChatIntent` in strict JSON: spend question, card question or other, with the amount, shop, category, channel and card ids. It handles typos, Hinglish and follow-ups ("and on Flipkart?"). Without `ANTHROPIC_API_KEY`, or when the call fails, the chat uses the rule-based parser in `packages/query-parser`.

Either way a spend question becomes this query:

```json
{
  "amount": 70000,
  "currency": "INR",
  "merchant": "amazon",
  "category": "online_shopping",
  "channel": "online",          // online | offline | app | upi
  "sub_context": null,          // e.g. "amazon_pay_balance", "flights", "fuel"
  "emi_requested": false,
  "date": "2026-12-20"
}
```

- Parse "70K", "70k", "70,000", "₹70000", "70 thousand", "1.2L" into a number.
- Map merchant to a canonical merchant id and a category using a merchant table (amazon → online_shopping, swiggy → food_delivery, irctc → travel_rail, HPCL → fuel).
- If amount or merchant is missing, ask one short follow-up question.
- The LLM only parses. **It never decides the reward value.** All math is deterministic in the rule engine. The LLM is never sent rates, caps or fees, and `ChatIntent` has no field for them.
- Shops and categories the LLM may return are limited to those in the catalogue; card ids it returns are checked against the catalogue.
- A shop that is not in the merchant table keeps `merchant: null` with a category, and the answer says general rates were used.
- Card numbers are removed from a message before it is sent to the LLM.
- Every reward shown links to the bank page it was read from, with the date it was checked.

## 6. Rule engine (shared)

### 6.1 Principle

Deterministic, data-driven, explainable. Every recommendation must be reproducible from the stored rules plus the query plus the user profile, and the bot must be able to show the breakdown.

### 6.2 Card catalogue data model

```yaml
card_id: amazon_pay_icici
name: Amazon Pay ICICI Bank Credit Card
issuer: ICICI
network: [VISA]
type: credit            # credit | debit
reward_currency: cashback   # cashback | points | miles
point_value_inr: 1.0        # ₹ value of 1 unit of reward (for points cards)
annual_fee: 0
base_rate: 0.01             # applies when nothing else matches
rules:
  - id: amazon_prime
    match: { merchant: amazon, profile: { amazon_prime: true } }
    rate: 0.05
    cap: null               # ₹ per period, null = uncapped
    cap_period: null        # statement_cycle | month | quarter | year
  - id: amazon_non_prime
    match: { merchant: amazon, profile: { amazon_prime: false } }
    rate: 0.03
  - id: amazon_pay_partners
    match: { category: amazon_pay_partner }
    rate: 0.02
exclusions:                 # no rewards at all
  - category: fuel
  - category: rent
  - category: wallet_load
min_txn_amount: 0
last_verified: 2026-12-01
source_url: https://...     # issuer's official T&C page
rewards_verified: true      # false = listed so users can find it, left out of comparisons
```

### 6.3 Offers data model (time-bound, stackable on top of card rewards)

```yaml
offer_id: amazon_hdfc_dec26
card_match: { issuer: HDFC, type: credit }   # or explicit card_ids
merchant: amazon
type: instant_discount     # instant_discount | cashback | bonus_points | no_cost_emi
value: { percent: 0.10, max_discount: 1500 }
min_txn_amount: 5000
emi_only: false
valid_from: 2026-12-15
valid_to: 2026-12-25
per_user_limit: 1
stacks_with_card_rewards: true
source_url: https://...
```

### 6.4 Evaluation algorithm (per owned card)

1. **Eligibility:** drop the card if the category is excluded, or if the network is not accepted at the merchant.
2. **Pick the reward rule:** the most specific matching rule wins (merchant > category > channel > base). If several match at the same level, take the highest rate.
3. **Compute reward:** `reward = amount × rate`.
4. **Apply caps:** `reward = min(reward, cap − used_this_period)` using the user's stored cycle spend if known. If unknown, assume zero used and flag "cap may apply".
5. **Convert to ₹:** `reward_inr = reward × point_value_inr` (points and miles cards).
6. **Add offers:** for each active offer that matches card, merchant, date and min amount, add its ₹ value (respecting max discount, EMI-only flags).
7. **Add milestone value (optional):** if the spend crosses a milestone threshold for the user (needs cycle/annual spend), add the pro-rated milestone benefit, and label it.
8. **Subtract costs:** forex markup for international txns, surcharge (fuel, rent, wallet) if any.
9. **Net value** = rewards + offers + milestone − costs.
10. **Effective rate** = net value ÷ amount.

### 6.5 Ranking and tie-breaks

- Sort by net value (₹), highest first.
- Ties: prefer instant discount over cashback over points (cash in hand first), then uncapped over capped, then the card with the lower chance of hitting its cap.
- If the best card is capped below the full amount, run the **split optimiser**: greedily assign amount to the highest marginal-rate card until its cap is hit, then move on. Offer this as "split" rather than default, because many merchants do not allow split payments.

### 6.6 Explainability

Each result carries a trace:

```json
{
  "card_id": "sbi_cashback",
  "rule_applied": "online_5pct",
  "gross_reward": 3500,
  "cap_applied": true,
  "cap_remaining": 5000,
  "offers_applied": [],
  "net_value_inr": 3500,
  "effective_rate": 0.05,
  "warnings": ["Cap ₹5,000 per statement cycle; shared with all online spends"]
}
```

The "details" command renders this trace in plain text.

## 7. Data: keeping rules accurate

- Card reward rules and offers change often. Every rule and offer stores `source_url` and `last_verified`.
- Rules older than 60 days are flagged as "may be outdated" in the reply.
- Sources: issuer official product and T&C pages, merchant offer pages (Amazon/Flipkart bank offers). Third-party blogs only as hints, never as the source of truth.
- Start with a curated catalogue of the 30 to 50 most common Indian cards; admin can add cards via YAML/JSON files or an admin sheet.
- Offers have expiry dates; a daily job deactivates expired ones.

## 8. Architecture

```
 WhatsApp user                                   Web user (browser / phone)
      │                                                   │
 WhatsApp Business Cloud API ──webhook──┐       Web frontend (React + MUI)    
                                        ▼                 │ HTTPS (JSON)
                               ┌────────────────────────────────────────┐
                               │ Core API (Node.js + Fastify, TS)       │
                               │  ├── WhatsApp adapter                  │
                               │  │    (state machine, list/buttons,    │
                               │  │     WhatsApp text formatter)        │
                               │  ├── Web endpoints (REST)              │
                               │  │    /cards/catalogue, /chat          │
                               │  │    (web wallet lives in the browser)│
                               │  ├── Query parser (LLM → strict JSON)  │
                               │  ├── Rule engine (pure functions)      │
                               │  └── Storage (Postgres)                │
                               │       users (mobile, profile flags)    │
                               │       user_cards (user, card, spend)   │
                               │       cards, rules, offers, merchants  │
                               │       query_log                        │
                               └────────────────────────────────────────┘
```

- **One rule engine, two front doors.** Both journeys call the same `recommend(query, wallet, profile)` function and get the same ranked result + trace. Only the presentation differs.
- **Wallets:** the web wallet lives in the browser's local storage (no sign-in, no accounts) and is sent with each request. The WhatsApp wallet is stored server-side against the number WhatsApp provides.
- **Catalogue API:** `/cards/catalogue?bank=HDFC` returns the bank's cards with fee and highlight, and `?search=` adds the fuzzy search; used by the web card search and the WhatsApp list builder alike.
- WhatsApp Cloud API: 24-hour customer-service window; replies within the window are free-form text. Use interactive list/buttons for card selection.
- Keep the rule engine a pure library with no I/O so it can be tested with fixtures.
- Store as little personal data as possible; support "delete my data" on both journeys.

## 8a. Repository layout (monorepo)

Frontend and backend live together in this one repo as a **pnpm workspace**, all in **TypeScript** (Node.js 22+).

```
apps/
  web/            React + Vite + Material UI web app (Journey B). Feature folders; see apps/web/CLAUDE.md.
  api/            Node.js + Fastify core API and WhatsApp webhook (Journey A). Clean architecture; see apps/api/CLAUDE.md.
packages/
  shared/         Types shared by everything: Query, Card, Offer, CardResult, Recommendation
  rule-engine/    Pure recommend() / evaluateCard(); no I/O (section 6)
  catalogue/      Card, merchant and offer data as YAML in data/, plus loaders
  query-parser/   Free text -> Query (section 5), rule-based; the chat's fallback when the LLM is off or fails
```

- Packages are consumed as TypeScript source (`main: src/index.ts`); there is no build step for packages. Vite builds the web app; the API runs with `tsx`.
- Dependency direction: `web` → `shared` only (it talks to the API over HTTP). `api` → all packages. `rule-engine` → `shared` only. Never import `catalogue` (file I/O) into `rule-engine`'s `src`.
- Add a card: drop a YAML file in `packages/catalogue/data/cards/` following section 6.2, with a real `source_url` and `last_verified`. The sample cards there use **placeholder rates** from the appendix until verified.
- Tests: Vitest, run from the root; test files sit in each package's `test/` folder.

Commands (from the repo root):

| Command | What it does |
|---|---|
| `pnpm install` | Install all workspaces |
| `pnpm dev` | Run API (port 3001) and web (port 5173) together |
| `pnpm dev:api` / `pnpm dev:web` | Run one side only |
| `pnpm test` | All tests (Vitest) |
| `pnpm typecheck` | `tsc` in every workspace |
| `pnpm build` | Production build of the web app |

API settings go in `apps/api/.env` (see `.env.example`); never commit real tokens.

## 8b. Coding standards (read before writing code)

These rules apply to every change, by people or AI assistants.

1. **Do not invent new patterns.** Before writing code, find the closest existing example in the repo and copy its structure, naming and style. If nothing fits, follow the standard for that layer below. A genuinely new pattern needs Avinash's agreement first and must then be added to this file.
2. **One fixed pattern per kind of thing.** Use cases, repositories, routes, React features, hooks and design-system components each have exactly one shape, described in `apps/api/CLAUDE.md` and `apps/web/CLAUDE.md`. Follow it every time.
3. **Backend: clean architecture.** Dependencies point inwards: `interfaces` → `application` → `domain`. Infrastructure implements domain ports. Business rules never import Fastify, file system, database or HTTP code.
4. **Frontend: feature-wise folders.** Code for a feature (wallet, chat, history, ...) lives in `apps/web/src/features/<feature>/`. Features talk to each other only through their `index.ts`.
5. **Frontend: always use the design system, Material UI.** All UI is built from MUI components themed by `apps/web/src/design-system/theme.ts`, plus app composites in `design-system/`. No other UI library, no CSS files, no raw colours or pixel sizes in features.
6. **Standards over cleverness:** TypeScript `strict`, no `any`, small functions with one job, descriptive names, no dead code, no commented-out code. Pure functions where possible.
7. **Naming:** files `kebab-case.ts` in the backend and packages; React components `PascalCase.tsx`; hooks `useThing.ts`; types and classes `PascalCase`; functions and variables `camelCase`; data keys from the spec (`card_id`, `net_value_inr`) stay `snake_case`.
8. **Every change ships with tests** at the right level (rule engine and use cases unit-tested; routes via `app.inject`). `pnpm test` and `pnpm typecheck` must pass before a PR.
9. Keep this file and the app-level CLAUDE.md files up to date in the same PR when a convention changes.

### Commit messages

Follow [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/):

```
<type>(<optional scope>): <subject in imperative, lower case, no full stop>

<optional body: what and why>

<optional footer: BREAKING CHANGE: ..., Refs: #12>
```

- Types: `feat`, `fix`, `docs`, `refactor`, `test`, `chore`, `build`, `ci`, `perf`, `style`, `revert`.
- Scopes match the workspace folders: `web`, `api`, `whatsapp`, `rule-engine`, `catalogue`, `query-parser`, `shared`, or `repo` for root config.
- Examples: `feat(rule-engine): add split optimiser`, `fix(query-parser): parse "1.5 lakh"`, `docs: describe repo layout`.
- Subject at most 72 characters. Breaking changes use `!` after the type (`feat(api)!: ...`) or a `BREAKING CHANGE:` footer.
- PR titles follow the same format, because PRs are squash-merged and the PR title becomes the commit on `main`.

## 9. WhatsApp reply format rules

- Lead with the best card and the ₹ value. One line.
- Then the other owned cards, ranked, one line each.
- Then at most one tip (offer, EMI, cap warning).
- Use ₹ with Indian digit grouping (₹70,000, ₹1,20,000).
- No more than ~12 lines; WhatsApp bold with `*text*` for the card name.
- Always say "approx." and note caps or conditions that the bot could not verify.

## 10. Edge cases

- User owns only one card: still answer, plus show the effective rate.
- No card earns anything (e.g. rent, fuel exclusions): say so and suggest the least-cost option.
- Debit cards: usually low or zero rewards; include them but they rarely win.
- Amazon Pay balance / gift card loads, wallet loads: different category, often excluded.
- International merchants: include forex markup.
- EMI: compare no-cost EMI offers separately; rewards often do not apply on EMI.
- Ambiguous merchant ("online shopping 5k"): use category rules and say so.
- Amount above card limit: the bot does not know limits; add a note only if the user stored one.

## 11. Testing

- Unit tests for the rule engine with fixture cards and queries, including caps, exclusions, offers and ties.
- Golden test: "70K on Amazon" with the sample 4-card wallet must rank Amazon Pay ICICI first for a Prime user.
- Parser tests for amount formats and merchant aliases.
- Parity test: the same query and wallet must give the same ranking on web and WhatsApp.
- Where they live: `packages/rule-engine/test` (golden + rules), `packages/query-parser/test`, `packages/catalogue/test` (data checks), `apps/api/test` (endpoints + WhatsApp formatter).

## 12. Open decisions

- Personal use only, or open to other users? (affects privacy, scale, WhatsApp verification)
- Which journey to build first (suggestion: rule engine + web app first, since it is easier to test, then the WhatsApp adapter).
- Hosting. (Stack decided: pnpm monorepo, Node.js + Fastify API, React + Vite + Material UI web, TypeScript; see section 8a.)
- Who maintains the card catalogue and how often.
- Which cards Avinash holds (seed the first wallet and tests).

## Appendix: worked example

Query: ₹70,000 on Amazon, Prime member, cards: Amazon Pay ICICI, SBI Cashback, Axis Ace, HDFC Millennia. Rates below are **illustrative placeholders to show the method; verify each against the issuer's current T&C before loading into the engine.**

| Card | Rule | Gross | Cap | Net |
|---|---|---|---|---|
| Amazon Pay ICICI | Amazon, Prime, 5% | ₹3,500 | none | ₹3,500 |
| SBI Cashback | Online 5% | ₹3,500 | ₹5,000/cycle | ₹3,500 if cap unused |
| HDFC Millennia | Amazon 5% | ₹3,500 | ₹1,000/cycle | ₹1,000 |
| Axis Ace | Base 1.5% | ₹1,050 | none | ₹1,050 |

Result: tie at ₹3,500 between Amazon Pay ICICI and SBI Cashback; tie-break picks Amazon Pay ICICI because it is uncapped, so it does not use up SBI Cashback's cap for other online spends this cycle.
