// Types shared by the rule engine, API, WhatsApp adapter and web app.
// They mirror the data models in CLAUDE.md sections 5 and 6.

export type Channel = "online" | "offline" | "app" | "upi";
export type CapPeriod = "statement_cycle" | "month" | "quarter" | "year";
export type RewardCurrency = "cashback" | "points" | "miles";

/** Parsed transaction (CLAUDE.md section 5). */
export interface Query {
  amount: number;
  currency: "INR";
  merchant: string | null;
  category: string | null;
  channel: Channel | null;
  sub_context: string | null;
  emi_requested: boolean;
  date: string; // ISO date, YYYY-MM-DD
}

export interface RuleMatch {
  merchant?: string;
  category?: string;
  channel?: Channel;
  profile?: Record<string, boolean | string>;
}

export interface RewardRule {
  id: string;
  match: RuleMatch;
  rate: number;
  cap?: number | null;
  cap_period?: CapPeriod | null;
}

/** Card catalogue entry (CLAUDE.md section 6.2). */
export interface Card {
  card_id: string;
  name: string;
  issuer: string;
  network: string[];
  type: "credit" | "debit";
  reward_currency: RewardCurrency;
  point_value_inr: number;
  annual_fee: number;
  base_rate: number;
  rules: RewardRule[];
  exclusions: { category: string }[];
  min_txn_amount: number;
  last_verified: string;
  source_url: string;
  highlight?: string;
  /** False for cards listed so users can find them, before their reward rules are verified. */
  rewards_verified: boolean;
}

/** Time-bound offer (CLAUDE.md section 6.3). */
export interface Offer {
  offer_id: string;
  card_match: { issuer?: string; type?: "credit" | "debit"; card_ids?: string[] };
  merchant: string;
  type: "instant_discount" | "cashback" | "bonus_points" | "no_cost_emi";
  value: { percent?: number; flat?: number; max_discount?: number };
  min_txn_amount: number;
  emi_only: boolean;
  valid_from: string;
  valid_to: string;
  per_user_limit?: number;
  stacks_with_card_rewards: boolean;
  source_url: string;
}

/** Profile flags that change rewards, e.g. { amazon_prime: true }. */
export type Profile = Record<string, boolean | string>;

/** One card in the user's wallet, with spend already used this period. */
export interface WalletCard {
  card_id: string;
  /** ₹ of reward already earned per rule id this period, if known. */
  reward_used?: Record<string, number>;
}

/** Per-card result and trace (CLAUDE.md section 6.6). */
export interface CardResult {
  card_id: string;
  card_name: string;
  eligible: boolean;
  rule_applied: string;
  rate: number;
  gross_reward: number;
  cap_applied: boolean;
  cap: number | null;
  cap_remaining: number | null;
  offers_applied: { offer_id: string; value_inr: number }[];
  net_value_inr: number;
  effective_rate: number;
  warnings: string[];
  /** The bank page the card's rules were read from, and when. */
  source_url: string;
  last_verified: string;
}

export interface Recommendation {
  query: Query;
  best: CardResult | null;
  ranked: CardResult[];
}

/** One line of a card's benefits: what earns the rate, and its limits. */
export interface CardBenefit {
  label: string;
  /** ₹ value earned per ₹ spent. */
  rate: number;
  cap: number | null;
  cap_period: CapPeriod | null;
}

/** Plain summary of a catalogue card, for "what are the benefits of ...?". */
export interface CardBenefits {
  card_id: string;
  name: string;
  issuer: string;
  annual_fee: number;
  benefits: CardBenefit[];
  base_rate: number;
  exclusions: string[];
  /** False when the reward rules are not verified yet, so benefits and base_rate say nothing. */
  rewards_verified: boolean;
  last_verified: string;
  source_url: string;
}

/** Answer to one chat message. The front end decides how to show each kind. */
export type ChatReply =
  | { kind: "recommendation"; place: string; recommendation: Recommendation }
  | { kind: "card_benefits"; card: CardBenefits }
  | { kind: "card_choices"; cards: { card_id: string; name: string }[]; total: number }
  | { kind: "card_not_found" }
  | { kind: "follow_up"; missing: ("amount" | "merchant")[]; known_merchants: string[] }
  | { kind: "empty_wallet" }
  | { kind: "help" };
