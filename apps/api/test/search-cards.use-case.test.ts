import { describe, expect, it } from "vitest";
import { SearchCardsUseCase } from "../src/application/search-cards.use-case";
import { fakeCatalogue } from "./fixtures";

const useCase = new SearchCardsUseCase(fakeCatalogue);
const ids = (text: string) => useCase.execute(text).map((c) => c.card_id);

describe("SearchCardsUseCase", () => {
  it("returns every card for an empty search", () => {
    expect(ids("  ")).toHaveLength(fakeCatalogue.getCards().length);
  });

  it.each([
    ["millennia", "hdfc_millennia"],
    ["milenia", "hdfc_millennia"],
    ["amzon icici", "amazon_pay_icici"],
    ["ace axis", "axis_ace"],
    ["SBI cash back", "sbi_cashback"],
    ["sbicard", "sbi_cashback"],
    ["amazonpay", "amazon_pay_icici"],
    ["mmt", "icici_mmt"],
    ["amex", "amex_platinum_travel"],
    ["swigy", "axis_ace"],
    ["mastercard", "hdfc_regalia_gold"],
    ["lifetime free", "amazon_pay_icici"],
  ])("finds %s first", (text, expected) => {
    expect(ids(text)[0]).toBe(expected);
  });

  it("needs every word to match", () => {
    expect(ids("hdfc regalia").sort()).toEqual(["hdfc_regalia", "hdfc_regalia_gold"]);
    expect(ids("axis regalia")).toEqual([]);
  });

  it("returns nothing for an unknown card", () => {
    expect(ids("zzzzqq")).toEqual([]);
  });
});
