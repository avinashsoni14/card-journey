import { listBanks } from "@card-journey/catalogue";
import type { CatalogueRepository } from "../domain/ports.js";

export class ListBanksUseCase {
  constructor(private readonly catalogue: CatalogueRepository) {}

  execute(): string[] {
    return listBanks(this.catalogue.getCards());
  }
}
