// Composition root: the only place that wires infrastructure into use cases.
import { AnswerChatUseCase } from "./application/answer-chat.use-case.js";
import { DescribeCardUseCase } from "./application/describe-card.use-case.js";
import { ListBanksUseCase } from "./application/list-banks.use-case.js";
import { ListCardsUseCase } from "./application/list-cards.use-case.js";
import { RecommendCardUseCase } from "./application/recommend-card.use-case.js";
import { SearchCardsUseCase } from "./application/search-cards.use-case.js";
import type { CatalogueRepository, Clock } from "./domain/ports.js";
import { YamlCatalogueRepository } from "./infrastructure/catalogue/yaml-catalogue.repository.js";
import { SystemClock } from "./infrastructure/system-clock.js";

export interface Container {
  listBanks: ListBanksUseCase;
  listCards: ListCardsUseCase;
  recommendCard: RecommendCardUseCase;
  answerChat: AnswerChatUseCase;
}

export function createContainer(
  deps: { catalogue?: CatalogueRepository; clock?: Clock } = {},
): Container {
  const catalogue = deps.catalogue ?? new YamlCatalogueRepository();
  const clock = deps.clock ?? new SystemClock();
  const searchCards = new SearchCardsUseCase(catalogue);
  const describeCard = new DescribeCardUseCase(catalogue);
  const recommendCard = new RecommendCardUseCase(catalogue, clock);
  return {
    listBanks: new ListBanksUseCase(catalogue),
    listCards: new ListCardsUseCase(searchCards),
    recommendCard,
    answerChat: new AnswerChatUseCase(catalogue, clock, searchCards, describeCard, recommendCard),
  };
}
