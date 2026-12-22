export interface CatalogueCard {
  card_id: string;
  name: string;
  issuer: string;
  annual_fee: number;
  highlight: string | null;
  /** Missing in wallets saved before this flag existed. */
  rewards_verified?: boolean;
}

/** What the browser keeps between visits: selected cards and profile flags. Never card numbers. */
export interface SavedWallet {
  cards: CatalogueCard[];
  profile: { amazon_prime: boolean };
}
