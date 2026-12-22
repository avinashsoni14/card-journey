import { describe, expect, it } from "vitest";
import { createContainer } from "../src/container";
import { buildServer } from "../src/interfaces/http/server";
import { formatRecommendation } from "../src/interfaces/whatsapp/reply-formatter";

process.env.NODE_ENV = "test";
const wallet = ["amazon_pay_icici", "sbi_cashback", "axis_ace", "hdfc_millennia"].map((card_id) => ({ card_id }));

describe("api", () => {
  const app = buildServer(createContainer({ clock: { today: () => "2026-12-20" } }));

  it("lists the catalogue for a bank", async () => {
    const res = await app.inject({ method: "GET", url: "/cards/catalogue?bank=ICICI" });
    expect(res.statusCode).toBe(200);
    const amazonPay = res.json().cards.find((c: { card_id: string }) => c.card_id === "amazon_pay_icici");
    expect(amazonPay.rewards_verified).toBe(true);
  });

  it("recommends from free text", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/recommend",
      payload: { text: "70K on Amazon", wallet, profile: { amazon_prime: true } },
    });
    expect(res.statusCode).toBe(200);
    expect(res.json().best.card_id).toBe("amazon_pay_icici");
  });

  it("asks for missing fields", async () => {
    const res = await app.inject({ method: "POST", url: "/recommend", payload: { text: "amazon", wallet } });
    expect(res.statusCode).toBe(422);
    expect(res.json().missing).toEqual(["amount"]);
  });

  it("formats a WhatsApp reply with Indian digit grouping", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/recommend",
      payload: { text: "1.2L on Amazon", wallet, profile: { amazon_prime: true } },
    });
    const text = formatRecommendation(res.json());
    expect(text).toContain("*Amazon Pay ICICI Bank Credit Card*");
    expect(text).toContain("₹6,000");
    expect(text.split("\n").length).toBeLessThanOrEqual(12);
  });

  it("searches the catalogue with a typo", async () => {
    const res = await app.inject({ method: "GET", url: "/cards/catalogue?search=milenia" });
    expect(res.statusCode).toBe(200);
    expect(res.json().cards[0].card_id).toBe("hdfc_millennia");
  });

  it("answers a chat message", async () => {
    const res = await app.inject({ method: "POST", url: "/chat", payload: { text: "benefits of axis ace", wallet } });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toMatchObject({ kind: "card_benefits", card: { card_id: "axis_ace" } });
  });

  it("rejects an empty chat message", async () => {
    const res = await app.inject({ method: "POST", url: "/chat", payload: { text: "", wallet } });
    expect(res.statusCode).toBe(400);
  });
});
