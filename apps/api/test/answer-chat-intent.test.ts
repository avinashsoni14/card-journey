import { describe, expect, it, vi } from "vitest";
import { createContainer } from "../src/container";
import type { ChatIntent } from "../src/domain/ports";
import { fakeCatalogue } from "./fixtures";

const spend: ChatIntent = {
  kind: "spend",
  amount: 5000,
  merchant_id: "swiggy",
  category: "food_delivery",
  place: "Swiggy",
  channel: "online",
  emi_requested: false,
  card_ids: [],
};
const wallet = [{ card_id: "amazon_pay_icici" }, { card_id: "axis_ace" }];

function setUp(intent: ChatIntent | null) {
  const interpret = vi.fn(async () => intent);
  const { answerChat } = createContainer({
    catalogue: fakeCatalogue,
    clock: { today: () => "2026-12-20" },
    interpreter: { interpret },
  });
  return { interpret, ask: (text: string, extra = {}) => answerChat.execute({ text, wallet, ...extra }) };
}

describe("AnswerChatUseCase with an interpreter", () => {
  it("takes the reward from the rule engine, with the bank's page", async () => {
    expect(await setUp(spend).ask("paanch hazaar ka khana mangwana hai")).toMatchObject({
      kind: "recommendation",
      place: "Swiggy",
      recommendation: {
        best: { card_id: "axis_ace", net_value_inr: 200, source_url: "https://example.com/", last_verified: "2026-12-01" },
      },
    });
  });

  it("uses general rates for a shop that is not in the table", async () => {
    const intent = { ...spend, merchant_id: null, category: "online_shopping", place: "Nykaa" };
    expect(await setUp(intent).ask("5k nykaa")).toMatchObject({
      place: "Nykaa",
      recommendation: { query: { merchant: null, category: "online_shopping" }, best: { rate: 0.01 } },
    });
  });

  it("applies an exclusion even at a listed shop", async () => {
    const intent = { ...spend, merchant_id: "amazon", category: "wallet_load" };
    const reply = await setUp(intent).ask("load 5000 in amazon wallet", { wallet: [wallet[0]] });
    expect(reply).toMatchObject({ recommendation: { best: null, ranked: [{ rule_applied: "excluded" }] } });
  });

  it("asks for what the user did not say", async () => {
    expect(await setUp({ ...spend, amount: null }).ask("swiggy")).toMatchObject({ missing: ["amount"] });
    expect(await setUp({ ...spend, amount: 0 }).ask("swiggy")).toMatchObject({ missing: ["amount"] });
    const noPlace = { ...spend, merchant_id: null, category: null, place: null };
    expect(await setUp(noPlace).ask("5000")).toMatchObject({ missing: ["merchant"] });
  });

  it("describes the named cards and ignores ids that do not exist", async () => {
    const info = (card_ids: string[]): ChatIntent => ({ ...spend, kind: "card_info", card_ids });
    expect(await setUp(info(["axis_ace", "made_up"])).ask("ace?")).toMatchObject({
      kind: "card_benefits",
      card: { card_id: "axis_ace" },
    });
    expect(await setUp(info(["hdfc_regalia", "hdfc_regalia_gold"])).ask("regalia")).toMatchObject({ total: 2 });
    expect(await setUp(info(["made_up"])).ask("some card")).toEqual({ kind: "card_not_found" });
  });

  it("passes on the last four earlier messages", async () => {
    const { ask, interpret } = setUp(spend);
    await ask("and on swiggy?", { previous_texts: ["a", "b", "c", "d", "e"] });
    expect(interpret).toHaveBeenCalledWith({
      text: "and on swiggy?",
      previous_texts: ["b", "c", "d", "e"],
      owned_card_ids: ["amazon_pay_icici", "axis_ace"],
    });
  });

  it("falls back to the built-in rules when the message could not be interpreted", async () => {
    expect(await setUp(null).ask("5000 on zomato")).toMatchObject({
      place: "Zomato",
      recommendation: { best: { card_id: "axis_ace" } },
    });
  });
});
