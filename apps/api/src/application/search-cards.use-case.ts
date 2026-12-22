import type { Card } from "@card-journey/shared";
import Fuse, { type Expression } from "fuse.js";
import type { CatalogueRepository, Merchant } from "../domain/ports.js";

interface SearchEntry {
  card: Card;
  name: string;
  /** The bank, with the short name people use for it. */
  issuer: string;
  keywords: string[];
}

const NAME_KEYS = [
  { name: "name", weight: 3 },
  { name: "issuer", weight: 2 },
];
const ALL_KEYS = [...NAME_KEYS, { name: "keywords", weight: 1 }];

/** Short names that typo matching cannot reach from the full bank name. */
const BANK_SHORT_NAMES: Record<string, string> = { "American Express": "amex" };

/** Share of a word that may be mistyped: "milenia" finds "Millennia", three-letter words must be exact. */
const TYPO_THRESHOLD = 0.3;
const MIN_FUZZY_WORD = 4;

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
      const cardWords = toWords(`${issuerText(card)} ${card.name}`);
      return words.every((word) => cardWords.includes(word));
    });
    if (exact.length > 0) return exact;
    // Very short words ("hi") sit inside many names, so they never count as a near match.
    return words.every((word) => word.length >= MIN_FUZZY_WORD) ? this.search(text, NAME_KEYS) : [];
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

const issuerText = ({ issuer }: Card) => `${issuer} ${BANK_SHORT_NAMES[issuer] ?? ""}`.trim();

function toEntry(card: Card, merchants: Merchant[]): SearchEntry {
  const rewarded = merchants.filter((m) => card.rules.some((r) => r.match.merchant === m.id));
  const categories = card.rules.flatMap((r) => (r.match.category ? [r.match.category.replaceAll("_", " ")] : []));
  return {
    card,
    name: card.name,
    issuer: issuerText(card),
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
