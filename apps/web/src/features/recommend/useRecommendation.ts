import { useState } from "react";
import type { Profile, Recommendation, WalletCard } from "@card-journey/shared";
import { fetchRecommendation } from "./api";

export function useRecommendation() {
  const [result, setResult] = useState<Recommendation | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function ask(text: string, wallet: WalletCard[], profile: Profile) {
    setLoading(true);
    setError(null);
    try {
      setResult(await fetchRecommendation(text, wallet, profile));
    } catch (e) {
      setResult(null);
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }

  return { result, error, loading, ask };
}
