// Rule-based query parser (CLAUDE.md section 5). An LLM parser can be added
// later behind the same interface; it must only parse, never compute rewards.
import type { Channel, Query } from "@card-journey/shared";

export interface MerchantEntry {
  id: string;
  category: string;
  channel: Channel;
  aliases: string[];
}

export type ParseResult =
  | { ok: true; query: Query }
  | { ok: false; missing: ("amount" | "merchant")[]; partial: Partial<Query> };

const UNIT: Record<string, number> = {
  k: 1_000,
  thousand: 1_000,
  l: 1_00_000,
  lac: 1_00_000,
  lakh: 1_00_000,
  lakhs: 1_00_000,
  cr: 1_00_00_000,
  crore: 1_00_00_000,
};

/** Parse "70K", "70,000", "₹70000", "70 thousand", "1.2L" into a number. */
export function parseAmount(text: string): number | null {
  const re = /(?:₹|rs\.?|inr)?\s*(\d[\d,]*(?:\.\d+)?)\s*(k|thousand|lakhs?|lac|l|crore|cr)?\b/i;
  const m = text.match(re);
  if (!m) return null;
  const n = Number(m[1].replace(/,/g, ""));
  if (!Number.isFinite(n)) return null;
  const unit = m[2] ? UNIT[m[2].toLowerCase()] : 1;
  return Math.round(n * unit);
}

export function findMerchant(text: string, merchants: MerchantEntry[]): MerchantEntry | null {
  const lower = text.toLowerCase();
  for (const m of merchants) {
    for (const alias of m.aliases) {
      const escaped = alias.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      if (new RegExp(`\\b${escaped}\\b`).test(lower)) return m;
    }
  }
  return null;
}

export function parseQuery(text: string, merchants: MerchantEntry[], today: string): ParseResult {
  const amount = parseAmount(text);
  const merchant = findMerchant(text, merchants);
  const emi = /\bemi\b/i.test(text);
  const partial: Partial<Query> = {
    amount: amount ?? undefined,
    currency: "INR",
    merchant: merchant?.id ?? null,
    category: merchant?.category ?? null,
    channel: merchant?.channel ?? null,
    sub_context: null,
    emi_requested: emi,
    date: today,
  };
  const missing: ("amount" | "merchant")[] = [];
  if (amount == null) missing.push("amount");
  if (!merchant) missing.push("merchant");
  if (missing.length) return { ok: false, missing, partial };
  return { ok: true, query: partial as Query };
}
