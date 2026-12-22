// Loads the card catalogue, merchants and offers from YAML files in ../data.
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "yaml";
import type { Card, Offer } from "@card-journey/shared";

export interface Merchant {
  id: string;
  name: string;
  category: string;
  channel: "online" | "offline" | "app" | "upi";
  aliases: string[];
}

const DATA_DIR = join(dirname(fileURLToPath(import.meta.url)), "..", "data");

function readYamlDir<T>(dir: string): T[] {
  return readdirSync(dir)
    .filter((f) => f.endsWith(".yaml") || f.endsWith(".yml"))
    .sort()
    .map((f) => parse(readFileSync(join(dir, f), "utf8")) as T)
    .map(normaliseDates);
}

// The default YAML 1.2 schema keeps dates as strings; this guards against
// Date objects if a file opts into YAML 1.1 timestamps.
function normaliseDates<T>(obj: T): T {
  if (obj instanceof Date) return obj.toISOString().slice(0, 10) as T;
  if (Array.isArray(obj)) return obj.map(normaliseDates) as T;
  if (obj && typeof obj === "object") {
    return Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, normaliseDates(v)])) as T;
  }
  return obj;
}

export function loadCards(dataDir = DATA_DIR): Card[] {
  return readYamlDir<Partial<Card>>(join(dataDir, "cards")).map(
    (c) => ({ exclusions: [], rules: [], min_txn_amount: 0, rewards_verified: false, ...c }) as Card,
  );
}

export function loadOffers(dataDir = DATA_DIR): Offer[] {
  return readYamlDir<Offer>(join(dataDir, "offers"));
}

export function loadMerchants(dataDir = DATA_DIR): Merchant[] {
  return parse(readFileSync(join(dataDir, "merchants.yaml"), "utf8")) as Merchant[];
}

/** Banks with at least one card, sorted by name. */
export function listBanks(cards: Card[]): string[] {
  return [...new Set(cards.map((c) => c.issuer))].sort();
}

/** Cards for one bank, for the web card grid and WhatsApp list builder. */
export function cardsForBank(cards: Card[], bank: string): Card[] {
  return cards.filter((c) => c.issuer.toLowerCase() === bank.toLowerCase());
}
