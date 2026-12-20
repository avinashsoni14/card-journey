// Ports: interfaces the application layer depends on.
// Infrastructure provides the implementations; the domain never imports them.
import type { Card, Offer } from "@card-journey/shared";

export interface Merchant {
  id: string;
  name: string;
  category: string;
  channel: "online" | "offline" | "app" | "upi";
  aliases: string[];
}

export interface CatalogueRepository {
  getCards(): Card[];
  getMerchants(): Merchant[];
  getActiveOffers(onDate: string): Offer[];
}

export interface Clock {
  /** Today's date as YYYY-MM-DD. */
  today(): string;
}
