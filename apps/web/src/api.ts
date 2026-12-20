import type { Profile, Recommendation, WalletCard } from "@card-journey/shared";

export interface CatalogueCard {
  card_id: string;
  name: string;
  issuer: string;
  annual_fee: number;
  highlight: string | null;
}

async function json<T>(res: Response): Promise<T> {
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? res.statusText);
  return res.json() as Promise<T>;
}

export async function getBanks(): Promise<string[]> {
  return (await json<{ banks: string[] }>(await fetch("/api/cards/banks"))).banks;
}

export async function getCards(bank: string): Promise<CatalogueCard[]> {
  const res = await fetch(`/api/cards/catalogue?bank=${encodeURIComponent(bank)}`);
  return (await json<{ cards: CatalogueCard[] }>(res)).cards;
}

export async function recommend(text: string, wallet: WalletCard[], profile: Profile): Promise<Recommendation> {
  const res = await fetch("/api/recommend", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ text, wallet, profile }),
  });
  return json<Recommendation>(res);
}
