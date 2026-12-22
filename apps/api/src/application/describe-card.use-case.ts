import type { Card, CardBenefit, CardBenefits, RewardRule } from "@card-journey/shared";
import type { CatalogueRepository } from "../domain/ports.js";

/** Turns a card's stored rules into a readable list of benefits. */
export class DescribeCardUseCase {
  constructor(private readonly catalogue: CatalogueRepository) {}

  execute(card: Card): CardBenefits {
    return {
      card_id: card.card_id,
      name: card.name,
      issuer: card.issuer,
      annual_fee: card.annual_fee,
      benefits: groupRules(card.rules)
        .map((rules) => this.toBenefit(card, rules))
        .sort((a, b) => b.rate - a.rate),
      base_rate: card.base_rate * card.point_value_inr,
      exclusions: card.exclusions.map((e) => readable(e.category)),
      rewards_verified: card.rewards_verified,
      last_verified: card.last_verified,
      source_url: card.source_url,
    };
  }

  private toBenefit(card: Card, rules: RewardRule[]): CardBenefit {
    const [first] = rules;
    const places = [...new Set(rules.map((r) => this.describePlace(r)))].join(", ");
    return {
      label: `${places}${describeProfile(first)}`,
      rate: first.rate * card.point_value_inr,
      cap: first.cap == null ? null : first.cap * card.point_value_inr,
      cap_period: first.cap_period ?? null,
    };
  }

  private describePlace({ match }: RewardRule): string {
    if (match.merchant) {
      return this.catalogue.getMerchants().find((m) => m.id === match.merchant)?.name ?? readable(match.merchant);
    }
    if (match.category) return readable(match.category);
    if (match.channel) return `${match.channel} spends`;
    return "all spends";
  }
}

/** Rules that share an id share one cap, so they read as one benefit. */
function groupRules(rules: RewardRule[]): RewardRule[][] {
  const groups = new Map<string, RewardRule[]>();
  for (const rule of rules) {
    const key = JSON.stringify([rule.id, rule.rate, rule.match.profile]);
    groups.set(key, [...(groups.get(key) ?? []), rule]);
  }
  return [...groups.values()];
}

/** { amazon_prime: true } -> " (with Amazon Prime)". */
function describeProfile({ match }: RewardRule): string {
  const conditions = Object.entries(match.profile ?? {}).map(([flag, want]) => {
    if (want === true) return `with ${titleCase(readable(flag))}`;
    if (want === false) return `without ${titleCase(readable(flag))}`;
    return `${readable(flag)}: ${want}`;
  });
  return conditions.length > 0 ? ` (${conditions.join(", ")})` : "";
}

const readable = (key: string) => key.replaceAll("_", " ");
const capitalise = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const titleCase = (text: string) => text.split(" ").map(capitalise).join(" ");
