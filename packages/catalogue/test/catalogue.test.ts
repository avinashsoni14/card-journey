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
    expect(cardsForBank(cards, "icici").map((c) => c.card_id)).toEqual(["amazon_pay_icici"]);
    expect(cardsForBank(cards, "axis bank").map((c) => c.card_id)).toEqual(["axis_ace", "flipkart_axis"]);
  });

  it("loads merchants", () => {
    expect(loadMerchants().find((m) => m.id === "amazon")?.category).toBe("online_shopping");
  });
});
