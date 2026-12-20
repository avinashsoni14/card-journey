import { parseQuery } from "@card-journey/query-parser";
import { recommend } from "@card-journey/rule-engine";
import type { Profile, Query, Recommendation, WalletCard } from "@card-journey/shared";
import { IncompleteQueryError, ValidationError } from "../domain/errors.js";
import type { CatalogueRepository, Clock } from "../domain/ports.js";

export interface RecommendCardInput {
  /** Free text ("70k on Amazon") or a structured query from the web form. */
  text?: string;
  query?: Query;
  wallet: WalletCard[];
  profile?: Profile;
}

export class RecommendCardUseCase {
  constructor(
    private readonly catalogue: CatalogueRepository,
    private readonly clock: Clock,
  ) {}

  execute(input: RecommendCardInput): Recommendation {
    if (!Array.isArray(input.wallet) || input.wallet.length === 0) {
      throw new ValidationError("wallet must list at least one card");
    }
    const query = input.query ?? this.parse(input.text);
    return recommend({
      query,
      wallet: input.wallet,
      profile: input.profile ?? {},
      catalogue: this.catalogue.getCards(),
      offers: this.catalogue.getActiveOffers(query.date),
    });
  }

  private parse(text: string | undefined): Query {
    if (!text) throw new ValidationError("send text or query");
    const parsed = parseQuery(text, this.catalogue.getMerchants(), this.clock.today());
    if (!parsed.ok) throw new IncompleteQueryError(parsed.missing);
    return parsed.query;
  }
}
