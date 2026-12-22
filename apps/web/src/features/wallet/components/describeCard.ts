import { formatFee } from "../../../shared/format";
import type { CatalogueCard } from "../types";

/** "₹499/yr · 5% on online spends", or "₹499/yr · Rewards not verified yet". */
export const describeCard = (card: CatalogueCard) =>
  [formatFee(card.annual_fee), card.rewards_verified === false ? "Rewards not verified yet" : card.highlight].filter(Boolean).join(" · ");
