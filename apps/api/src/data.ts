// Catalogue data loaded once at startup.
import { loadCards, loadMerchants, loadOffers } from "@card-journey/catalogue";

export const catalogue = loadCards();
export const merchants = loadMerchants();
export const offers = loadOffers();

export function today(): string {
  return new Date().toISOString().slice(0, 10);
}
