import { useCallback, useEffect, useState } from "react";
import { clearWallet, emptyWallet, loadWallet, saveWallet } from "./storage";
import type { CatalogueCard } from "./types";

export type WalletPanel = "add" | "view";

/** Wallet: selected cards plus profile flags, kept in this browser's local storage. */
export function useWallet() {
  const [saved] = useState(() => loadWallet());
  const [cards, setCards] = useState<CatalogueCard[]>(saved.cards);
  const [amazonPrime, setAmazonPrime] = useState(saved.profile.amazon_prime);
  const [panel, setPanel] = useState<WalletPanel | null>(null);

  useEffect(() => {
    if (cards.length === 0 && !amazonPrime) clearWallet();
    else saveWallet({ cards, profile: { amazon_prime: amazonPrime } });
  }, [cards, amazonPrime]);

  const forgetWallet = useCallback(() => {
    setCards(emptyWallet.cards);
    setAmazonPrime(emptyWallet.profile.amazon_prime);
  }, []);

  const closePanel = useCallback(() => setPanel(null), []);

  const isSelected = useCallback((cardId: string) => cards.some((c) => c.card_id === cardId), [cards]);

  const toggleCard = useCallback((card: CatalogueCard) => {
    setCards((current) =>
      current.some((c) => c.card_id === card.card_id)
        ? current.filter((c) => c.card_id !== card.card_id)
        : [...current, card],
    );
  }, []);

  return {
    cards,
    isSelected,
    toggleCard,
    profile: { amazon_prime: amazonPrime },
    setAmazonPrime,
    forgetWallet,
    panel,
    openPanel: setPanel,
    closePanel,
  };
}

export type WalletState = ReturnType<typeof useWallet>;
