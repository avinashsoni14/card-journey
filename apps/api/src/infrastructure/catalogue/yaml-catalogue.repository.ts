import { loadCards, loadMerchants, loadOffers } from "@card-journey/catalogue";
import type { Card, Offer } from "@card-journey/shared";
import type { CatalogueRepository, Merchant } from "../../domain/ports.js";

/** Reads the YAML catalogue once at startup and serves it from memory. */
export class YamlCatalogueRepository implements CatalogueRepository {
  private readonly cards: Card[] = loadCards();
  private readonly merchants: Merchant[] = loadMerchants();
  private readonly offers: Offer[] = loadOffers();

  getCards(): Card[] {
    return this.cards;
  }

  getMerchants(): Merchant[] {
    return this.merchants;
  }

  getActiveOffers(onDate: string): Offer[] {
    return this.offers.filter((o) => o.valid_from <= onDate && onDate <= o.valid_to);
  }
}
