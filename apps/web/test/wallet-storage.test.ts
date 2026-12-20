import { describe, expect, it } from "vitest";
import {
  WALLET_STORAGE_KEY,
  clearWallet,
  emptyWallet,
  loadWallet,
  saveWallet,
} from "../src/features/wallet/storage";
import type { SavedWallet } from "../src/features/wallet/types";

class MemoryStorage implements Storage {
  private items = new Map<string, string>();
  get length() {
    return this.items.size;
  }
  clear() {
    this.items.clear();
  }
  getItem(key: string) {
    return this.items.get(key) ?? null;
  }
  key(index: number) {
    return [...this.items.keys()][index] ?? null;
  }
  removeItem(key: string) {
    this.items.delete(key);
  }
  setItem(key: string, value: string) {
    this.items.set(key, value);
  }
}

class FullStorage extends MemoryStorage {
  override setItem(): void {
    throw new Error("QuotaExceededError");
  }
}

const wallet: SavedWallet = {
  cards: [{ card_id: "axis_ace", name: "Axis ACE", issuer: "Axis", annual_fee: 499, highlight: null }],
  profile: { amazon_prime: true },
};

describe("wallet storage", () => {
  it("returns an empty wallet when nothing is saved", () => {
    expect(loadWallet(() => new MemoryStorage())).toEqual(emptyWallet);
  });

  it("loads what it saved", () => {
    const storage = new MemoryStorage();
    saveWallet(wallet, () => storage);
    expect(loadWallet(() => storage)).toEqual(wallet);
  });

  it("ignores corrupt or wrongly shaped data", () => {
    const storage = new MemoryStorage();
    storage.setItem(WALLET_STORAGE_KEY, "{not json");
    expect(loadWallet(() => storage)).toEqual(emptyWallet);
    storage.setItem(WALLET_STORAGE_KEY, JSON.stringify({ cards: [{ card_id: 1 }], profile: {} }));
    expect(loadWallet(() => storage)).toEqual(emptyWallet);
  });

  it("does not throw when storage is full", () => {
    expect(() => saveWallet(wallet, () => new FullStorage())).not.toThrow();
  });

  it("falls back to an empty wallet when storage is blocked", () => {
    const blocked = (): Storage => {
      throw new Error("SecurityError");
    };
    expect(loadWallet(blocked)).toEqual(emptyWallet);
    expect(() => saveWallet(wallet, blocked)).not.toThrow();
    expect(() => clearWallet(blocked)).not.toThrow();
  });

  it("clears the saved wallet", () => {
    const storage = new MemoryStorage();
    saveWallet(wallet, () => storage);
    clearWallet(() => storage);
    expect(loadWallet(() => storage)).toEqual(emptyWallet);
  });
});
