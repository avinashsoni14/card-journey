import type { CatalogueCard } from "./types";

/** Replaces saved card details with the catalogue's current ones; keeps cards the catalogue dropped. */
export function refreshCards(saved: CatalogueCard[], catalogue: CatalogueCard[]): CatalogueCard[] {
  const current = new Map(catalogue.map((card) => [card.card_id, card]));
  return saved.map((card) => current.get(card.card_id) ?? card);
}
