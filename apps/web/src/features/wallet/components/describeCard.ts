import { formatFee } from "../../../shared/format";
import type { CatalogueCard } from "../types";

/** "₹499/yr · 5% on online spends". */
export const describeCard = (card: CatalogueCard) =>
  [formatFee(card.annual_fee), card.highlight].filter(Boolean).join(" · ");
