import type { Card } from "@card-journey/shared";
import type { CatalogueRepository, Merchant } from "../src/domain/ports";

function card(card_id: string, name: string, issuer: string, extra: Partial<Card> = {}): Card {
  return {
    card_id,
    name,
    issuer,
    network: ["VISA"],
    type: "credit",
    reward_currency: "cashback",
    point_value_inr: 1,
    annual_fee: 500,
    base_rate: 0.01,
    rules: [],
    exclusions: [],
    min_txn_amount: 0,
    last_verified: "2026-12-01",
    source_url: "https://example.com/",
    rewards_verified: true,
    ...extra,
  };
}

const merchants: Merchant[] = [
  { id: "amazon", name: "Amazon", category: "online_shopping", channel: "online", aliases: ["amazon", "amzn"] },
  { id: "swiggy", name: "Swiggy", category: "food_delivery", channel: "online", aliases: ["swiggy"] },
  { id: "zomato", name: "Zomato", category: "food_delivery", channel: "online", aliases: ["zomato"] },
  { id: "makemytrip", name: "MakeMyTrip", category: "travel", channel: "online", aliases: ["makemytrip", "mmt"] },
];

const cards: Card[] = [
  card("amazon_pay_icici", "Amazon Pay ICICI Bank Credit Card", "ICICI Bank", {
    annual_fee: 0,
    rules: [
      { id: "prime", match: { merchant: "amazon", profile: { amazon_prime: true } }, rate: 0.05 },
      { id: "non_prime", match: { merchant: "amazon", profile: { amazon_prime: false } }, rate: 0.03 },
    ],
    exclusions: [{ category: "wallet_load" }],
  }),
  card("icici_mmt", "MakeMyTrip ICICI Bank Credit Card", "ICICI Bank", {
    rules: [{ id: "mmt", match: { merchant: "makemytrip" }, rate: 0.06 }],
  }),
  card("axis_ace", "Axis Bank ACE Credit Card", "Axis Bank", {
    rules: [
      { id: "food", match: { merchant: "swiggy" }, rate: 0.04, cap: 500, cap_period: "statement_cycle" },
      { id: "food", match: { merchant: "zomato" }, rate: 0.04, cap: 500, cap_period: "statement_cycle" },
    ],
  }),
  card("hdfc_millennia", "HDFC Bank Millennia Credit Card", "HDFC Bank"),
  card("hdfc_regalia", "HDFC Bank Regalia Credit Card", "HDFC Bank"),
  card("hdfc_regalia_gold", "HDFC Bank Regalia Gold Credit Card", "HDFC Bank", {
    network: ["MASTERCARD"],
    reward_currency: "points",
    point_value_inr: 0.5,
    base_rate: 0.02,
  }),
  card("kotak_811", "Kotak 811 Credit Card", "Kotak Mahindra Bank", { base_rate: 0, rewards_verified: false }),
  card("amex_platinum_travel", "Platinum Travel Credit Card", "American Express"),
  card("sbi_cashback", "Cashback SBI Card", "SBI Card", { highlight: "5% on online spends" }),
];

export const fakeCatalogue: CatalogueRepository = {
  getCards: () => cards,
  getMerchants: () => merchants,
  getActiveOffers: () => [],
};
