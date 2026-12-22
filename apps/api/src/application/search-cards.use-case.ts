import type { Card } from "@card-journey/shared";
import Fuse, { type Expression } from "fuse.js";
import type { CatalogueRepository, Merchant } from "../domain/ports.js";

interface SearchEntry {
  card: Card;
  name: string;
  issuer: string;
  keywords: string[];
}

const NAME_KEYS = [
  { name: "name", weight: 3 },
  { name: "issuer", weight: 2 },
];
const ALL_KEYS = [...NAME_KEYS, { name: "keywords", weight: 1 }];

/** Share of a word that may be mistyped: "milenia" finds "Millennia", three-letter words must be exact. */
const TYPO_THRESHOLD = 0.3;

/** Fuzzy card search: every word must match somewhere, in any order, typos allowed. Best match first. */
export class SearchCardsUseCase {
  constructor(private readonly catalogue: CatalogueRepository) {}

  /** Searches names, banks, networks, highlights and the merchants a card rewards. */
  execute(text: string): Card[] {
    return this.search(text, ALL_KEYS);
  }

  /** Searches names and banks only, for finding the card a chat message talks about. */
  findByName(text: string): Card[] {
    const words = toWords(text);
    if (words.length === 0) return [];
    const exact = this.catalogue.getCards().filter((card) => {
      const cardWords = toWords(`${card.issuer} ${card.name}`);
      return words.every((word) => cardWords.includes(word));
    });
    return exact.length > 0 ? exact : this.search(text, NAME_KEYS);
  }

  private search(text: string, keys: typeof ALL_KEYS): Card[] {
    const words = toWords(text);
    if (words.length === 0) return this.catalogue.getCards();
    const merchants = this.catalogue.getMerchants();
    const entries = this.catalogue.getCards().map((card) => toEntry(card, merchants));
    const fuse = new Fuse(entries, { keys, threshold: TYPO_THRESHOLD, ignoreLocation: true });
    const everyWord: Expression = {
      $and: words.map((word) => ({ $or: keys.map((key) => ({ [key.name]: word })) })),
    };
    return fuse.search(everyWord).map((match) => match.item.card);
  }
}

export function toWords(text: string): string[] {
  return text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
}

function toEntry(card: Card, merchants: Merchant[]): SearchEntry {
  const rewarded = merchants.filter((m) => card.rules.some((r) => r.match.merchant === m.id));
  const categories = card.rules.flatMap((r) => (r.match.category ? [r.match.category.replaceAll("_", " ")] : []));
  return {
    card,
    name: card.name,
    issuer: card.issuer,
    keywords: [
      toWords(card.name).join(""),
      toWords(card.issuer).join(""),
      card.type,
      card.reward_currency,
      ...card.network,
      ...categories,
      ...rewarded.flatMap((m) => [m.name, ...m.aliases]),
      ...(card.highlight ? [card.highlight] : []),
      ...(card.annual_fee === 0 ? ["lifetime free", "no annual fee"] : []),
    ],
  };
}
