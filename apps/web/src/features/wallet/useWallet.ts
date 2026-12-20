import { useCallback, useEffect, useState } from "react";
import { fetchBanks, fetchCards } from "./api";
import { clearWallet, emptyWallet, loadWallet, saveWallet } from "./storage";
import type { CatalogueCard } from "./types";

/** Wallet: bank -> cards selection plus profile flags, kept in this browser's local storage. */
export function useWallet() {
  const [saved] = useState(() => loadWallet());
  const [banks, setBanks] = useState<string[]>([]);
  const [selectedBank, setSelectedBank] = useState<string | null>(null);
  const [bankCards, setBankCards] = useState<CatalogueCard[]>([]);
  const [cards, setCards] = useState<CatalogueCard[]>(saved.cards);
  const [amazonPrime, setAmazonPrime] = useState(saved.profile.amazon_prime);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchBanks().then(setBanks).catch((e: Error) => setError(e.message));
  }, []);

  useEffect(() => {
    if (!selectedBank) return;
    fetchCards(selectedBank).then(setBankCards).catch((e: Error) => setError(e.message));
  }, [selectedBank]);

  useEffect(() => {
    if (cards.length === 0 && !amazonPrime) clearWallet();
    else saveWallet({ cards, profile: { amazon_prime: amazonPrime } });
  }, [cards, amazonPrime]);

  const forgetWallet = useCallback(() => {
    setCards(emptyWallet.cards);
    setAmazonPrime(emptyWallet.profile.amazon_prime);
  }, []);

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
    forgetWallet,
    error,
  };
}

export type WalletState = ReturnType<typeof useWallet>;
