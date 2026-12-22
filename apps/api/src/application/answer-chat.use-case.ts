import { parseQuery } from "@card-journey/query-parser";
import type { Card, ChatReply, Profile, WalletCard } from "@card-journey/shared";
import { ValidationError } from "../domain/errors.js";
import type { CatalogueRepository, Clock } from "../domain/ports.js";
import type { DescribeCardUseCase } from "./describe-card.use-case.js";
import type { RecommendCardUseCase } from "./recommend-card.use-case.js";
import { toWords, type SearchCardsUseCase } from "./search-cards.use-case.js";

export interface AnswerChatInput {
  text: string;
  /** The earlier message this one completes, when the last reply was a follow-up question. */
  pending_text?: string;
  wallet: WalletCard[];
  profile?: Profile;
}

const MAX_CHOICES = 6;

const BENEFIT_WORDS = new Set(
  "benefit benefits feature features reward rewards perk perks fee fees charges detail details about".split(" "),
);

/** Words that carry no card name, removed before looking for a card in the message. */
const FILLER_WORDS = new Set(
  (
    "a an and any are best can card cards credit debit do does for from get give have how i in is it me my of on " +
    "please should show tell the this to use what whats which with you your annual s"
  ).split(" "),
);

/** Answers one chat message: a spend question, a question about a card, or help. */
export class AnswerChatUseCase {
  constructor(
    private readonly catalogue: CatalogueRepository,
    private readonly clock: Clock,
    private readonly searchCards: SearchCardsUseCase,
    private readonly describeCard: DescribeCardUseCase,
    private readonly recommendCard: RecommendCardUseCase,
  ) {}

  execute(input: AnswerChatInput): ChatReply {
    const text = typeof input.text === "string" ? input.text.trim() : "";
    if (!text) throw new ValidationError("send text");
    if (!Array.isArray(input.wallet)) throw new ValidationError("wallet must be a list");

    const named = this.findFullName(text);
    if (named) return this.benefitsOf([named]);

    const words = toWords(text);
    const cardText = words.filter((w) => !BENEFIT_WORDS.has(w) && !FILLER_WORDS.has(w)).join(" ");
    const asksBenefits = words.some((w) => BENEFIT_WORDS.has(w));
    if (asksBenefits) {
      const cards = this.searchCards.findByName(cardText);
      if (cards.length > 0) return this.benefitsOf(cards);
    }

    return this.answerSpend(input, text, cardText) ?? { kind: asksBenefits ? "card_not_found" : "help" };
  }

  private answerSpend(input: AnswerChatInput, text: string, cardText: string): ChatReply | null {
    const merchants = this.catalogue.getMerchants();
    const parse = (value: string) => parseQuery(value, merchants, this.clock.today());

    let parsed = parse(text);
    const nothingFound = !parsed.ok && parsed.missing.length === 2;
    const onlyMerchant = merchants.some((m) => m.aliases.includes(cardText));
    // Checked even when an amount was found, because card names can hold numbers ("Kotak 811").
    if (!parsed.ok && !onlyMerchant && /\p{L}/u.test(cardText)) {
      const cards = this.searchCards.findByName(cardText);
      if (cards.length > 0) return this.benefitsOf(cards);
    }
    if (nothingFound) return null;
    if (!parsed.ok && input.pending_text) parsed = parse(`${input.pending_text} ${text}`);
    if (!parsed.ok) {
      return { kind: "follow_up", missing: parsed.missing, known_merchants: merchants.map((m) => m.name) };
    }

    if (input.wallet.length === 0) return { kind: "empty_wallet" };
    const { wallet, profile } = input;
    return {
      kind: "recommendation",
      recommendation: this.recommendCard.execute({ query: parsed.query, wallet, profile }),
    };
  }

  /** The longest card name written out in full, so "Regalia Gold" is not read as "Regalia". */
  private findFullName(text: string): Card | null {
    const lower = text.toLowerCase();
    const named = this.catalogue.getCards().filter((c) => lower.includes(c.name.toLowerCase()));
    return named.sort((a, b) => b.name.length - a.name.length)[0] ?? null;
  }

  private benefitsOf(cards: Card[]): ChatReply {
    if (cards.length === 1) return { kind: "card_benefits", card: this.describeCard.execute(cards[0]) };
    return {
      kind: "card_choices",
      cards: cards.slice(0, MAX_CHOICES).map(({ card_id, name }) => ({ card_id, name })),
      total: cards.length,
    };
  }
}
