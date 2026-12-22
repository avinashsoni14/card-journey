// Pure, deterministic rule engine (CLAUDE.md section 6). No I/O.
import type {
  Card,
  CardResult,
  Offer,
  Profile,
  Query,
  Recommendation,
  RewardRule,
  WalletCard,
} from "@card-journey/shared";

export interface RecommendInput {
  query: Query;
  wallet: WalletCard[];
  profile: Profile;
  catalogue: Card[];
  offers?: Offer[];
}

const STALE_DAYS = 60;
const inr = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

/** Specificity of a rule: merchant > category > channel > profile-only. */
function specificity(rule: RewardRule): number {
  if (rule.match.merchant) return 3;
  if (rule.match.category) return 2;
  if (rule.match.channel) return 1;
  return 0;
}

function ruleMatches(rule: RewardRule, query: Query, profile: Profile): boolean {
  const m = rule.match;
  if (m.merchant && m.merchant !== query.merchant) return false;
  if (m.category && m.category !== query.category) return false;
  if (m.channel && m.channel !== query.channel) return false;
  if (m.profile) {
    for (const [key, want] of Object.entries(m.profile)) {
      // Unknown profile flags count as false.
      const have = profile[key] ?? false;
      if (have !== want) return false;
    }
  }
  return true;
}

/** Step 2: most specific matching rule wins; ties go to the higher rate. */
export function pickRule(card: Card, query: Query, profile: Profile): RewardRule | null {
  const matches = card.rules.filter((r) => ruleMatches(r, query, profile));
  if (matches.length === 0) return null;
  return matches.sort((a, b) => specificity(b) - specificity(a) || b.rate - a.rate)[0];
}

function offerApplies(offer: Offer, card: Card, query: Query): boolean {
  const cm = offer.card_match;
  if (cm.card_ids && !cm.card_ids.includes(card.card_id)) return false;
  if (cm.issuer && cm.issuer !== card.issuer) return false;
  if (cm.type && cm.type !== card.type) return false;
  if (offer.merchant !== query.merchant) return false;
  if (query.date < offer.valid_from || query.date > offer.valid_to) return false;
  if (query.amount < offer.min_txn_amount) return false;
  if (offer.emi_only && !query.emi_requested) return false;
  return true;
}

function offerValue(offer: Offer, amount: number): number {
  let v = (offer.value.flat ?? 0) + amount * (offer.value.percent ?? 0);
  if (offer.value.max_discount != null) v = Math.min(v, offer.value.max_discount);
  return v;
}

function daysBetween(a: string, b: string): number {
  return (Date.parse(b) - Date.parse(a)) / 86_400_000;
}

/** Evaluate one card for one query (CLAUDE.md section 6.4). */
export function evaluateCard(
  card: Card,
  walletCard: WalletCard,
  query: Query,
  profile: Profile,
  offers: Offer[] = [],
): CardResult {
  const warnings: string[] = [];
  const base: CardResult = {
    card_id: card.card_id,
    card_name: card.name,
    eligible: true,
    rule_applied: "base",
    rate: card.base_rate,
    gross_reward: 0,
    cap_applied: false,
    cap: null,
    cap_remaining: null,
    offers_applied: [],
    net_value_inr: 0,
    effective_rate: 0,
    warnings,
    source_url: card.source_url,
    last_verified: card.last_verified,
  };

  if (daysBetween(card.last_verified, query.date) > STALE_DAYS) {
    warnings.push(`Rules last verified on ${card.last_verified}; may be outdated`);
  }

  // 0. Listed cards whose reward rules are not verified yet are never compared.
  if (!card.rewards_verified) {
    warnings.push("Rewards for this card are not verified yet, so it is left out of the comparison");
    return { ...base, eligible: false, rule_applied: "not_verified", rate: 0 };
  }

  // 1. Eligibility
  if (query.category && card.exclusions.some((e) => e.category === query.category)) {
    warnings.push(`No rewards on ${query.category}`);
    return { ...base, eligible: false, rule_applied: "excluded", rate: 0 };
  }
  if (query.amount < card.min_txn_amount) {
    warnings.push(`Minimum transaction ₹${inr.format(card.min_txn_amount)} for rewards`);
    return { ...base, rule_applied: "below_min", rate: 0 };
  }

  // 2. Pick rule
  const rule = pickRule(card, query, profile);
  const rate = rule ? rule.rate : card.base_rate;
  const ruleId = rule ? rule.id : "base";

  // 3. Compute reward (in card's reward units)
  let reward = query.amount * rate;
  const gross = reward;

  // 4. Caps (cap is in ₹ of reward per period)
  let capApplied = false;
  let capRemaining: number | null = null;
  const cap = rule?.cap ?? null;
  if (cap != null) {
    const usedKnown = walletCard.reward_used?.[ruleId];
    const used = usedKnown ?? 0;
    capRemaining = Math.max(cap - used, 0);
    if (reward > capRemaining) {
      reward = capRemaining;
      capApplied = true;
    }
    if (usedKnown == null) {
      const period = (rule?.cap_period ?? "period").replace("_", " ");
      warnings.push(`Cap ₹${inr.format(cap)} per ${period} may apply; assumed unused`);
    }
  }

  // 5. Convert to ₹
  let net = reward * card.point_value_inr;

  // 6. Offers
  const applied: CardResult["offers_applied"] = [];
  for (const offer of offers) {
    if (!offerApplies(offer, card, query)) continue;
    const v = offerValue(offer, query.amount);
    applied.push({ offer_id: offer.offer_id, value_inr: v });
    net = offer.stacks_with_card_rewards ? net + v : Math.max(net, v);
  }

  // 7-8. Milestones and costs: not implemented yet.

  net = Math.round(net * 100) / 100;
  return {
    ...base,
    rule_applied: ruleId,
    rate,
    gross_reward: gross,
    cap_applied: capApplied,
    cap,
    cap_remaining: capRemaining,
    offers_applied: applied,
    net_value_inr: net,
    effective_rate: query.amount > 0 ? net / query.amount : 0,
  };
}

const cashRank: Record<Card["reward_currency"], number> = { cashback: 0, points: 1, miles: 2 };

/** Rank owned cards (CLAUDE.md section 6.5). */
export function recommend(input: RecommendInput): Recommendation {
  const byId = new Map(input.catalogue.map((c) => [c.card_id, c]));
  const scored = input.wallet
    .map((w) => {
      const card = byId.get(w.card_id);
      return card ? { card, result: evaluateCard(card, w, input.query, input.profile, input.offers) } : null;
    })
    .filter((x): x is { card: Card; result: CardResult } => x !== null);

  scored.sort((a, b) => {
    const diff = b.result.net_value_inr - a.result.net_value_inr;
    if (diff !== 0) return diff;
    // Tie-breaks: instant discount first, then cash over points, then uncapped over capped.
    const aInstant = a.result.offers_applied.length > 0 ? 0 : 1;
    const bInstant = b.result.offers_applied.length > 0 ? 0 : 1;
    if (aInstant !== bInstant) return aInstant - bInstant;
    const cur = cashRank[a.card.reward_currency] - cashRank[b.card.reward_currency];
    if (cur !== 0) return cur;
    const aCapped = a.result.cap == null ? 0 : 1;
    const bCapped = b.result.cap == null ? 0 : 1;
    if (aCapped !== bCapped) return aCapped - bCapped;
    // Lower chance of hitting cap: more headroom left after this txn.
    return (b.result.cap_remaining ?? Infinity) - (a.result.cap_remaining ?? Infinity);
  });

  const ranked = scored.map((s) => s.result);
  const best = ranked.find((r) => r.eligible && r.net_value_inr > 0) ?? null;
  return { query: input.query, best, ranked };
}
