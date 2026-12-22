import { describe, expect, it } from "vitest";
import { refreshCards } from "../src/features/wallet/refreshCards";

const card = { card_id: "axis_ace", name: "Axis ACE", issuer: "Axis Bank", annual_fee: 499, highlight: null };

describe("refreshCards", () => {
  it("takes current details from the catalogue", () => {
    const current = { ...card, highlight: "4% on Swiggy", rewards_verified: true };
    expect(refreshCards([card], [current])).toEqual([current]);
  });

  it("keeps a saved card the catalogue no longer lists", () => {
    expect(refreshCards([card], [])).toEqual([card]);
  });
});
