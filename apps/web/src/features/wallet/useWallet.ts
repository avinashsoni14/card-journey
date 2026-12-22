import { useCallback, useEffect, useState } from "react";
import { fetchCards } from "./api";
import { clearWallet, emptyWallet, loadWallet, saveWallet } from "./storage";
import type { CatalogueCard } from "./types";
import { refreshCards } from "./refreshCards";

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

  // Saved cards are copies, so bring in new fees and rewards when the user looks at them.
  useEffect(() => {
    if (panel !== "view") return;
    fetchCards("", null)
      .then((catalogue) => setCards((current) => refreshCards(current, catalogue)))
      .catch(() => undefined); // The saved copies still work offline.
  }, [panel]);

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
