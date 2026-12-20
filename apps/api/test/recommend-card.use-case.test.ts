import { describe, expect, it } from "vitest";
import { loadCards, loadMerchants } from "@card-journey/catalogue";
import { RecommendCardUseCase } from "../src/application/recommend-card.use-case";
import { IncompleteQueryError, ValidationError } from "../src/domain/errors";
import type { CatalogueRepository } from "../src/domain/ports";

const fakeCatalogue: CatalogueRepository = {
  getCards: () => loadCards(),
  getMerchants: () => loadMerchants(),
  getActiveOffers: () => [],
};
const useCase = new RecommendCardUseCase(fakeCatalogue, { today: () => "2026-12-20" });

describe("RecommendCardUseCase", () => {
  it("rejects an empty wallet", () => {
    expect(() => useCase.execute({ text: "70k on amazon", wallet: [] })).toThrow(ValidationError);
  });

  it("reports missing fields from free text", () => {
    expect(() => useCase.execute({ text: "amazon", wallet: [{ card_id: "axis_ace" }] })).toThrow(IncompleteQueryError);
  });

  it("uses the clock for the query date", () => {
    const rec = useCase.execute({ text: "800 on swiggy", wallet: [{ card_id: "axis_ace" }] });
    expect(rec.query.date).toBe("2026-12-20");
    expect(rec.best?.net_value_inr).toBe(12);
  });
});
