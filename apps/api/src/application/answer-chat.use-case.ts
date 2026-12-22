import { parseQuery } from "@card-journey/query-parser";
import type { Card, ChatReply, Profile, Query, WalletCard } from "@card-journey/shared";
import { ValidationError } from "../domain/errors.js";
import type { CatalogueRepository, ChatIntent, ChatInterpreter, Clock } from "../domain/ports.js";
import type { DescribeCardUseCase } from "./describe-card.use-case.js";
import type { RecommendCardUseCase } from "./recommend-card.use-case.js";
import { toWords, type SearchCardsUseCase } from "./search-cards.use-case.js";

export interface AnswerChatInput {
  text: string;
  /** The earlier message this one completes, when the last reply was a follow-up question. */
  pending_text?: string;
  /** The user's earlier messages, oldest first, so "and on Flipkart?" can be understood. */
  previous_texts?: string[];
  wallet: WalletCard[];
  profile?: Profile;
}

const MAX_CHOICES = 6;
const MAX_TEXT_LENGTH = 1_000;
const MAX_PREVIOUS_TEXTS = 4;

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
    private readonly interpreter: ChatInterpreter | null,
  ) {}

  async execute(input: AnswerChatInput): Promise<ChatReply> {
    const text = typeof input.text === "string" ? input.text.trim() : "";
    if (!text) throw new ValidationError("send text");
    if (!Array.isArray(input.wallet)) throw new ValidationError("wallet must be a list");
    if (text.length > MAX_TEXT_LENGTH) throw new ValidationError("message is too long");

    const intent = await this.interpreter?.interpret({
      text,
      previous_texts: recentTexts(input.previous_texts),
      owned_card_ids: input.wallet.map((w) => w.card_id),
    });
    return intent ? this.answerIntent(input, intent) : this.answerByRules(input, text);
  }

  private answerIntent(input: AnswerChatInput, intent: ChatIntent): ChatReply {
    if (intent.kind === "card_info") {
      const cards = this.catalogue.getCards().filter((c) => intent.card_ids.includes(c.card_id));
      return cards.length > 0 ? this.benefitsOf(cards) : { kind: "card_not_found" };
    }
    if (intent.kind === "other") return { kind: "help" };

    const merchant = this.catalogue.getMerchants().find((m) => m.id === intent.merchant_id);
    const category = intent.category ?? merchant?.category ?? null;
    const { amount } = intent;
    const hasAmount = amount != null && Number.isFinite(amount) && amount > 0;
    if (!hasAmount || !category) {
      return this.followUp([...(hasAmount ? [] : ["amount" as const]), ...(category ? [] : ["merchant" as const])]);
    }
    const query: Query = {
      amount,
      currency: "INR",
      merchant: merchant?.id ?? null,
      category,
      channel: intent.channel ?? merchant?.channel ?? null,
      sub_context: null,
      emi_requested: intent.emi_requested,
      date: this.clock.today(),
    };
    return this.recommend(input, query, merchant?.name ?? intent.place ?? category.replaceAll("_", " "));
  }

  /** Used when no language model is set up, or when it fails. */
  private answerByRules(input: AnswerChatInput, text: string): ChatReply {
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
    if (!parsed.ok) return this.followUp(parsed.missing);
    const { query } = parsed;
    return this.recommend(input, query, merchants.find((m) => m.id === query.merchant)?.name ?? "");
  }

  private followUp(missing: ("amount" | "merchant")[]): ChatReply {
    return { kind: "follow_up", missing, known_merchants: this.catalogue.getMerchants().map((m) => m.name) };
  }

  private recommend({ wallet, profile }: AnswerChatInput, query: Query, place: string): ChatReply {
    if (wallet.length === 0) return { kind: "empty_wallet" };
    return { kind: "recommendation", place, recommendation: this.recommendCard.execute({ query, wallet, profile }) };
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

function recentTexts(texts: unknown): string[] {
  if (!Array.isArray(texts)) return [];
  const valid = texts.filter((t): t is string => typeof t === "string" && t.length <= MAX_TEXT_LENGTH);
  return valid.slice(-MAX_PREVIOUS_TEXTS);
}
