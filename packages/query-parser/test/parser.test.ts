import { describe, expect, it } from "vitest";
import { parseAmount, parseQuery, type MerchantEntry } from "../src/index";

const merchants: MerchantEntry[] = [
  { id: "amazon", category: "online_shopping", channel: "online", aliases: ["amazon", "amzn"] },
  { id: "makemytrip", category: "travel", channel: "online", aliases: ["makemytrip", "mmt"] },
  { id: "swiggy", category: "food_delivery", channel: "online", aliases: ["swiggy"] },
];

describe("parseAmount", () => {
  it.each([
    ["70K", 70_000],
    ["70k", 70_000],
    ["70,000", 70_000],
    ["₹70000", 70_000],
    ["70 thousand", 70_000],
    ["1.2L", 1_20_000],
    ["Rs. 800", 800],
    ["2 lakh", 2_00_000],
  ])("%s -> %d", (text, want) => {
    expect(parseAmount(text)).toBe(want);
  });

  it("returns null with no number", () => {
    expect(parseAmount("which card for amazon")).toBeNull();
  });
});

describe("parseQuery", () => {
  it("parses a full query", () => {
    const r = parseQuery("I have to do a transaction of 70K on Amazon, which card?", merchants, "2026-12-20");
    expect(r).toEqual({
      ok: true,
      query: {
        amount: 70_000,
        currency: "INR",
        merchant: "amazon",
        category: "online_shopping",
        channel: "online",
        sub_context: null,
        emi_requested: false,
        date: "2026-12-20",
      },
    });
  });

  it("maps aliases", () => {
    const r = parseQuery("flight 25000 on MMT", merchants, "2026-12-20");
    expect(r.ok && r.query.merchant).toBe("makemytrip");
  });

  it("reports missing fields", () => {
    const r = parseQuery("Swiggy order", merchants, "2026-12-20");
    expect(r).toMatchObject({ ok: false, missing: ["amount"] });
  });
});
