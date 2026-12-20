import { useCallback, useEffect, useState } from "react";
import { fetchBanks, fetchCards } from "./api";
import type { CatalogueCard } from "./types";

/** Guest wallet: bank -> cards selection plus profile flags. Not saved yet. */
export function useWallet() {
  const [banks, setBanks] = useState<string[]>([]);
  const [selectedBank, setSelectedBank] = useState<string | null>(null);
  const [bankCards, setBankCards] = useState<CatalogueCard[]>([]);
  const [cards, setCards] = useState<CatalogueCard[]>([]);
  const [amazonPrime, setAmazonPrime] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchBanks().then(setBanks).catch((e: Error) => setError(e.message));
  }, []);

  useEffect(() => {
    if (!selectedBank) return;
    fetchCards(selectedBank).then(setBankCards).catch((e: Error) => setError(e.message));
  }, [selectedBank]);

  const isSelected = useCallback((cardId: string) => cards.some((c) => c.card_id === cardId), [cards]);

  const toggleCard = useCallback((card: CatalogueCard) => {
    setCards((current) =>
      current.some((c) => c.card_id === card.card_id)
        ? current.filter((c) => c.card_id !== card.card_id)
        : [...current, card],
    );
  }, []);

  return {
    banks,
    selectedBank,
    selectBank: setSelectedBank,
    bankCards,
    cards,
    isSelected,
    toggleCard,
    profile: { amazon_prime: amazonPrime },
    setAmazonPrime,
    error,
  };
}

export type WalletState = ReturnType<typeof useWallet>;
