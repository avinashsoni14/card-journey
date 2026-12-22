import { describe, expect, it } from "vitest";
import { createContainer } from "../src/container";
import { ValidationError } from "../src/domain/errors";
import { fakeCatalogue } from "./fixtures";

const { answerChat } = createContainer({ catalogue: fakeCatalogue, clock: { today: () => "2026-12-20" } });
const wallet = [{ card_id: "amazon_pay_icici" }, { card_id: "axis_ace" }];
const ask = (text: string, extra = {}) => answerChat.execute({ text, wallet, ...extra });

describe("AnswerChatUseCase", () => {
  it("recommends a card for a spend question", async () => {
    expect(await ask("70k on Amazon, which card?", { profile: { amazon_prime: true } })).toMatchObject({
      kind: "recommendation",
      recommendation: { best: { card_id: "amazon_pay_icici", net_value_inr: 3500 } },
    });
  });

  it.each([
    ["What are the benefits of HDFC Bank Regalia Credit Card?", "hdfc_regalia"],
    ["What are the benefits of HDFC Bank Regalia Gold Credit Card?", "hdfc_regalia_gold"],
    ["what are the benefit of milenia card", "hdfc_millennia"],
    ["tell me about amazon pay icici", "amazon_pay_icici"],
    ["amazon pay", "amazon_pay_icici"],
    ["axis ace", "axis_ace"],
    ["kotak 811", "kotak_811"],
  ])("answers a card question: %s", async (text, card_id) => {
    expect(await ask(text)).toMatchObject({ kind: "card_benefits", card: { card_id } });
  });

  it("describes benefits in words, joining rules that share a cap", async () => {
    expect(await ask("benefits of axis ace")).toMatchObject({
      card: {
        benefits: [{ label: "Swiggy, Zomato", rate: 0.04, cap: 500, cap_period: "statement_cycle" }],
      },
    });
    expect(await ask("benefits of amazon pay icici")).toMatchObject({
      card: {
        benefits: [{ label: "Amazon (with Amazon Prime)" }, { label: "Amazon (without Amazon Prime)" }],
        exclusions: ["wallet load"],
      },
    });
  });

  it("values points in rupees", async () => {
    expect(await ask("benefits of regalia gold")).toMatchObject({ card: { base_rate: 0.01 } });
  });

  it("says when a card's rewards are not verified yet", async () => {
    expect(await ask("benefits of kotak 811")).toMatchObject({ card: { rewards_verified: false, benefits: [] } });
  });

  it("offers choices when several cards match", async () => {
    expect(await ask("benefits of hdfc cards")).toMatchObject({
      kind: "card_choices",
      cards: [{ card_id: "hdfc_millennia" }, { card_id: "hdfc_regalia" }, { card_id: "hdfc_regalia_gold" }],
      total: 3,
    });
  });

  it("asks for what is missing, then completes the question", async () => {
    expect(await ask("best card for amazon")).toMatchObject({ kind: "follow_up", missing: ["amount"] });
    expect(await ask("5000", { pending_text: "best card for amazon" })).toMatchObject({
      kind: "recommendation",
      recommendation: { query: { amount: 5000, merchant: "amazon" } },
    });
    expect(await ask("swiggy", { pending_text: "5000" })).toMatchObject({
      kind: "recommendation",
      recommendation: { query: { amount: 5000, merchant: "swiggy" } },
    });
  });

  it("asks for cards first when the wallet is empty", async () => {
    expect(await ask("70k on amazon", { wallet: [] })).toEqual({ kind: "empty_wallet" });
  });

  it("falls back to help or says the card is unknown", async () => {
    expect(await ask("hello there")).toEqual({ kind: "help" });
    expect(await ask("hi")).toEqual({ kind: "help" });
    expect(await ask("benefits of qwertyuiop card")).toEqual({ kind: "card_not_found" });
  });

  it("rejects an empty message", async () => {
    await expect(ask("  ")).rejects.toThrow(ValidationError);
  });
});
