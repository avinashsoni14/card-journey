// Composition root: the only place that wires infrastructure into use cases.
import { ListBanksUseCase } from "./application/list-banks.use-case.js";
import { ListCardsUseCase } from "./application/list-cards.use-case.js";
import { RecommendCardUseCase } from "./application/recommend-card.use-case.js";
import type { CatalogueRepository, Clock } from "./domain/ports.js";
import { YamlCatalogueRepository } from "./infrastructure/catalogue/yaml-catalogue.repository.js";
import { SystemClock } from "./infrastructure/system-clock.js";

export interface Container {
  listBanks: ListBanksUseCase;
  listCards: ListCardsUseCase;
  recommendCard: RecommendCardUseCase;
}

export function createContainer(
  deps: { catalogue?: CatalogueRepository; clock?: Clock } = {},
): Container {
  const catalogue = deps.catalogue ?? new YamlCatalogueRepository();
  const clock = deps.clock ?? new SystemClock();
  return {
    listBanks: new ListBanksUseCase(catalogue),
    listCards: new ListCardsUseCase(catalogue),
    recommendCard: new RecommendCardUseCase(catalogue, clock),
  };
}
