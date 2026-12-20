import { apiFetch } from "../../shared/http";
import type { CatalogueCard } from "./types";

export async function fetchBanks(): Promise<string[]> {
  return (await apiFetch<{ banks: string[] }>("/cards/banks")).banks;
}

export async function fetchCards(bank: string): Promise<CatalogueCard[]> {
  return (await apiFetch<{ cards: CatalogueCard[] }>(`/cards/catalogue?bank=${encodeURIComponent(bank)}`)).cards;
}
