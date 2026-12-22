import { cardsForBank } from "@card-journey/catalogue";
import type { SearchCardsUseCase } from "./search-cards.use-case.js";

export interface CatalogueCardDto {
  card_id: string;
  name: string;
  issuer: string;
  type: "credit" | "debit";
  annual_fee: number;
  highlight: string | null;
  last_verified: string;
  rewards_verified: boolean;
}

export class ListCardsUseCase {
  constructor(private readonly searchCards: SearchCardsUseCase) {}

  /** All cards, narrowed by bank and by a fuzzy search text when given. */
  execute(bank?: string, search = ""): CatalogueCardDto[] {
    const found = this.searchCards.execute(search);
    const cards = bank ? cardsForBank(found, bank) : found;
    return cards.map((c) => ({
      card_id: c.card_id,
      name: c.name,
      issuer: c.issuer,
      type: c.type,
      annual_fee: c.annual_fee,
      highlight: c.highlight ?? null,
      last_verified: c.last_verified,
      rewards_verified: c.rewards_verified,
    }));
  }
}
