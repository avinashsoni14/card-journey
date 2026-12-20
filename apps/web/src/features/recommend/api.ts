import type { Profile, Recommendation, WalletCard } from "@card-journey/shared";
import { apiFetch } from "../../shared/http";

export function fetchRecommendation(text: string, wallet: WalletCard[], profile: Profile): Promise<Recommendation> {
  return apiFetch<Recommendation>("/recommend", {
    method: "POST",
    body: JSON.stringify({ text, wallet, profile }),
  });
}
