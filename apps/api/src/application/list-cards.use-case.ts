import { cardsForBank } from "@card-journey/catalogue";
import type { CatalogueRepository } from "../domain/ports.js";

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
  constructor(private readonly catalogue: CatalogueRepository) {}

  execute(bank?: string): CatalogueCardDto[] {
    const all = this.catalogue.getCards();
    const cards = bank ? cardsForBank(all, bank) : all;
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
