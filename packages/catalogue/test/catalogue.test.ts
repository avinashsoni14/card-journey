import { describe, expect, it } from "vitest";
import { cardsForBank, listBanks, loadCards, loadMerchants } from "../src/index";

describe("catalogue", () => {
  const cards = loadCards();

  it("loads every card with required fields", () => {
    expect(cards.length).toBeGreaterThan(0);
    for (const c of cards) {
      expect(c.card_id).toBeTruthy();
      expect(c.source_url).toMatch(/^https:\/\//);
      expect(c.last_verified).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it("has unique card ids", () => {
    const ids = cards.map((c) => c.card_id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("lists banks and their cards", () => {
    expect(listBanks(cards)).toContain("ICICI");
    expect(cardsForBank(cards, "icici").map((c) => c.card_id)).toContain("amazon_pay_icici");
    expect(cardsForBank(cards, "axis bank").map((c) => c.card_id)).toEqual(
      expect.arrayContaining(["axis_ace", "flipkart_axis"]),
    );
  });

  it("never gives a card with unverified rewards any rates", () => {
    const listed = cards.filter((c) => !c.rewards_verified);
    expect(listed.length).toBeGreaterThan(0);
    for (const c of listed) {
      expect(c.rules).toEqual([]);
      expect(c.base_rate).toBe(0);
    }
  });

  it("has a non-negative annual fee for every card", () => {
    for (const c of cards) expect(c.annual_fee).toBeGreaterThanOrEqual(0);
  });

  it("loads merchants", () => {
    expect(loadMerchants().find((m) => m.id === "amazon")?.category).toBe("online_shopping");
  });
});
