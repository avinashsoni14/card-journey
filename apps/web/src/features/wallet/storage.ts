import type { CatalogueCard, SavedWallet } from "./types";

/** Versioned key, so a future change of shape can ignore old data instead of crashing. */
export const WALLET_STORAGE_KEY = "card-journey.wallet.v1";

/** Reaching localStorage can itself throw (blocked cookies), so callers pass a getter. */
type GetStorage = () => Storage;
const browserStorage: GetStorage = () => window.localStorage;

export const emptyWallet: SavedWallet = { cards: [], profile: { amazon_prime: false } };

/** Reads the saved wallet; returns an empty wallet when nothing valid is stored. */
export function loadWallet(getStorage: GetStorage = browserStorage): SavedWallet {
  try {
    const raw = getStorage().getItem(WALLET_STORAGE_KEY);
    if (!raw) return emptyWallet;
    const parsed: unknown = JSON.parse(raw);
    return isSavedWallet(parsed) ? parsed : emptyWallet;
  } catch {
    return emptyWallet;
  }
}

/** Saves the wallet; ignores storage errors (private mode, quota) so the app keeps working. */
export function saveWallet(wallet: SavedWallet, getStorage: GetStorage = browserStorage): void {
  try {
    getStorage().setItem(WALLET_STORAGE_KEY, JSON.stringify(wallet));
  } catch {
    // Saving is best effort: the in-memory wallet still works for this visit.
  }
}

/** Removes the saved wallet ("delete my data", CLAUDE.md section 8). */
export function clearWallet(getStorage: GetStorage = browserStorage): void {
  try {
    getStorage().removeItem(WALLET_STORAGE_KEY);
  } catch {
    // Nothing stored or storage unavailable: nothing to delete.
  }
}

function isSavedWallet(value: unknown): value is SavedWallet {
  if (typeof value !== "object" || value === null) return false;
  const { cards, profile } = value as Record<string, unknown>;
  return (
    Array.isArray(cards) &&
    cards.every(isCatalogueCard) &&
    typeof profile === "object" &&
    profile !== null &&
    typeof (profile as Record<string, unknown>).amazon_prime === "boolean"
  );
}

function isCatalogueCard(value: unknown): value is CatalogueCard {
  if (typeof value !== "object" || value === null) return false;
  const card = value as Record<string, unknown>;
  return (
    typeof card.card_id === "string" &&
    typeof card.name === "string" &&
    typeof card.issuer === "string" &&
    typeof card.annual_fee === "number" &&
    (typeof card.highlight === "string" || card.highlight === null)
  );
}
