import { apiFetch } from "../../shared/http";
import type { CatalogueCard } from "./types";

export async function fetchBanks(): Promise<string[]> {
  return (await apiFetch<{ banks: string[] }>("/cards/banks")).banks;
}

/** Catalogue cards matching a fuzzy search text, optionally for one bank only. */
export async function fetchCards(search: string, bank: string | null): Promise<CatalogueCard[]> {
  const params = new URLSearchParams({ search });
  if (bank) params.set("bank", bank);
  return (await apiFetch<{ cards: CatalogueCard[] }>(`/cards/catalogue?${params}`)).cards;
}
