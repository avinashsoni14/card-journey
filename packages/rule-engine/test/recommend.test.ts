import { describe, expect, it } from "vitest";
import { loadCards } from "@card-journey/catalogue";
import type { Card, Offer, Query } from "@card-journey/shared";
import { evaluateCard, recommend } from "../src/index";

const catalogue = loadCards();
const wallet = ["amazon_pay_icici", "sbi_cashback", "axis_ace", "hdfc_millennia"].map((card_id) => ({ card_id }));

const amazon70k: Query = {
  amount: 70_000,
  currency: "INR",
  merchant: "amazon",
  category: "online_shopping",
  channel: "online",
  sub_context: null,
  emi_requested: false,
  date: "2026-12-20",
};

describe("golden: 70K on Amazon, Prime member", () => {
  const rec = recommend({ query: amazon70k, wallet, profile: { amazon_prime: true }, catalogue });

  it("ranks Amazon Pay ICICI first (uncapped 5% beats SBI Cashback's ₹2,000 online cap)", () => {
    expect(rec.best?.card_id).toBe("amazon_pay_icici");
    expect(rec.ranked.map((r) => r.card_id)).toEqual([
      "amazon_pay_icici",
      "sbi_cashback",
      "axis_ace",
      "hdfc_millennia",
    ]);
  });

  it("computes the verified-rate values", () => {
    const net = Object.fromEntries(rec.ranked.map((r) => [r.card_id, r.net_value_inr]));
    expect(net).toEqual({ amazon_pay_icici: 3500, sbi_cashback: 2000, axis_ace: 1050, hdfc_millennia: 1000 });
  });

  it("flags caps that may apply", () => {
    const sbi = rec.ranked.find((r) => r.card_id === "sbi_cashback")!;
    expect(sbi.warnings.some((w) => w.includes("Cap"))).toBe(true);
  });
});

describe("rules", () => {
  const icici = catalogue.find((c) => c.card_id === "amazon_pay_icici")!;
  const sbi = catalogue.find((c) => c.card_id === "sbi_cashback")!;

  it("uses the non-Prime rate when not a Prime member", () => {
    const r = evaluateCard(icici, { card_id: icici.card_id }, amazon70k, { amazon_prime: false });
    expect(r.rule_applied).toBe("amazon_non_prime");
    expect(r.net_value_inr).toBe(2100);
  });

  it("applies stored cap usage", () => {
    const r = evaluateCard(sbi, { card_id: sbi.card_id, reward_used: { online_5pct: 1500 } }, amazon70k, {});
    expect(r.cap_applied).toBe(true);
    expect(r.net_value_inr).toBe(500);
  });

  it("shares one cap across partner merchants that use the same rule id", () => {
    const millennia = catalogue.find((c) => c.card_id === "hdfc_millennia")!;
    const swiggy: Query = { ...amazon70k, merchant: "swiggy", category: "food_delivery", amount: 2000 };
    const r = evaluateCard(millennia, { card_id: millennia.card_id, reward_used: { partners_5pct: 950 } }, swiggy, {});
    expect(r.rule_applied).toBe("partners_5pct");
    expect(r.net_value_inr).toBe(50);
  });

  it("gives Swiggy BLCK 10% on Swiggy, with a cap separate from its 5% online cap", () => {
    const blck = catalogue.find((c) => c.card_id === "hdfc_swiggy_blck")!;
    const swiggy: Query = { ...amazon70k, merchant: "swiggy", category: "food_delivery", amount: 2000 };
    const r = evaluateCard(blck, { card_id: blck.card_id, reward_used: { online_5pct: 1500 } }, swiggy, {});
    expect(r.rule_applied).toBe("swiggy_10pct");
    expect(r.net_value_inr).toBe(200);
  });

  it("caps Airtel Axis value back on Zomato at ₹200 a month", () => {
    const airtel = catalogue.find((c) => c.card_id === "axis_airtel")!;
    const zomato: Query = { ...amazon70k, merchant: "zomato", category: "food_delivery", amount: 3000 };
    const r = evaluateCard(airtel, { card_id: airtel.card_id }, zomato, {});
    expect(r.rule_applied).toBe("zomato_10pct");
    expect(r.net_value_inr).toBe(200);
  });

  it("caps Myntra at ₹4,000 per quarter on Flipkart Axis", () => {
    const flipkartAxis = catalogue.find((c) => c.card_id === "flipkart_axis")!;
    const myntra: Query = { ...amazon70k, merchant: "myntra" };
    const r = evaluateCard(flipkartAxis, { card_id: flipkartAxis.card_id }, myntra, {});
    expect(r.rule_applied).toBe("myntra_7_5pct");
    expect(r.gross_reward).toBe(5250);
    expect(r.net_value_inr).toBe(4000);
  });

  it("excludes fuel", () => {
    const fuel: Query = { ...amazon70k, merchant: "hpcl", category: "fuel", channel: "offline", amount: 3000 };
    const r = evaluateCard(icici, { card_id: icici.card_id }, fuel, {});
    expect(r.eligible).toBe(false);
    expect(r.net_value_inr).toBe(0);
  });

  it("gives no Amazon Pay ICICI rewards on education", () => {
    const fees: Query = { ...amazon70k, merchant: null, category: "education", amount: 50_000 };
    const r = evaluateCard(icici, { card_id: icici.card_id }, fees, { amazon_prime: true });
    expect(r.eligible).toBe(false);
  });

  it("adds a matching offer, respecting max discount", () => {
    const offer: Offer = {
      offer_id: "amazon_icici_test",
      card_match: { issuer: "ICICI" },
      merchant: "amazon",
      type: "instant_discount",
      value: { percent: 0.1, max_discount: 1500 },
      min_txn_amount: 5000,
      emi_only: false,
      valid_from: "2026-12-15",
      valid_to: "2026-12-25",
      stacks_with_card_rewards: true,
      source_url: "https://example.com",
    };
    const r = evaluateCard(icici, { card_id: icici.card_id }, amazon70k, { amazon_prime: true }, [offer]);
    expect(r.offers_applied).toEqual([{ offer_id: "amazon_icici_test", value_inr: 1500 }]);
    expect(r.net_value_inr).toBe(5000);
  });

  it("leaves cards with unverified rewards out of the comparison", () => {
    const listed: Card = { ...icici, card_id: "listed_only", rewards_verified: false };
    const r = evaluateCard(listed, { card_id: listed.card_id }, amazon70k, { amazon_prime: true });
    expect(r.eligible).toBe(false);
    expect(r.rule_applied).toBe("not_verified");
    expect(r.net_value_inr).toBe(0);
  });

  it("warns when rules are older than 60 days", () => {
    const old: Card = { ...icici, last_verified: "2026-09-01" };
    const r = evaluateCard(old, { card_id: old.card_id }, amazon70k, { amazon_prime: true });
    expect(r.warnings.some((w) => w.includes("may be outdated"))).toBe(true);
  });
});
