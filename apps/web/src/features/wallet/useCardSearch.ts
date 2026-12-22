import { useEffect, useState } from "react";
import { fetchBanks, fetchCards } from "./api";
import type { CatalogueCard } from "./types";

/** Wait for a short pause in typing before asking the API. */
const TYPING_PAUSE_MS = 150;

/** Catalogue search for the add-card dialog: free text plus an optional bank filter. */
export function useCardSearch() {
  const [banks, setBanks] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [bank, setBank] = useState<string | null>(null);
  /** null until the first answer arrives. */
  const [cards, setCards] = useState<CatalogueCard[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchBanks().then(setBanks).catch((e: Error) => setError(e.message));
  }, []);

  useEffect(() => {
    let current = true;
    const timer = setTimeout(
      () => {
        fetchCards(search, bank)
          .then((found) => {
            if (!current) return;
            setCards(found);
            setError(null);
          })
          .catch((e: Error) => current && setError(e.message));
      },
      search ? TYPING_PAUSE_MS : 0,
    );
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [search, bank]);

  return { banks, search, setSearch, bank, setBank, cards, error };
}
