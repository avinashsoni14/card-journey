// Ports: interfaces the application layer depends on.
// Infrastructure provides the implementations; the domain never imports them.
import type { Card, Channel, Offer } from "@card-journey/shared";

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

/** What a chat message asks for. It never holds a reward, rate or fee: those come only from the catalogue. */
export interface ChatIntent {
  kind: "spend" | "card_info" | "other";
  /** ₹, or null when the user has not said it. */
  amount: number | null;
  /** Id from the merchant table, or null when the shop is not in it. */
  merchant_id: string | null;
  category: string | null;
  /** The shop or purchase in the user's words, e.g. "Nykaa" or "dinner". */
  place: string | null;
  channel: Channel | null;
  emi_requested: boolean;
  /** The cards a card_info question is about. */
  card_ids: string[];
}

export interface ChatMessageContext {
  text: string;
  /** The user's earlier messages, oldest first. */
  previous_texts: string[];
  owned_card_ids: string[];
}

export interface ChatInterpreter {
  /** Null when the message could not be interpreted, so the caller can use its own rules. */
  interpret(message: ChatMessageContext): Promise<ChatIntent | null>;
}

export interface Clock {
  /** Today's date as YYYY-MM-DD. */
  today(): string;
}
