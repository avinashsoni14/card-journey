import { afterEach, describe, expect, it, vi } from "vitest";
import { ClaudeChatInterpreter } from "../src/infrastructure/llm/claude-chat.interpreter";
import { fakeCatalogue } from "./fixtures";

const intent = {
  kind: "spend",
  amount: 70000,
  merchant_id: "amazon",
  category: "online_shopping",
  place: "Amazon",
  channel: "online",
  emi_requested: false,
  card_ids: [],
};

function setUp(answer: { text?: string; stop_reason?: string; status?: number }) {
  const fetch = vi.fn(async (_url: unknown, _init?: RequestInit) => {
    const { text = JSON.stringify(intent), stop_reason = "end_turn", status = 200 } = answer;
    const body = {
      id: "msg_1",
      type: "message",
      role: "assistant",
      model: "claude-opus-5-6",
      content: [{ type: "text", text }],
      stop_reason,
      usage: { input_tokens: 1, output_tokens: 1 },
    };
    return new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
  });
  const interpreter = new ClaudeChatInterpreter(fakeCatalogue, { apiKey: "test", fetch });
  const read = (text: string) => interpreter.interpret({ text, previous_texts: [], owned_card_ids: ["axis_ace"] });
  return { read, sentBody: () => JSON.parse(String(fetch.mock.calls[0][1]?.body)) };
}

describe("ClaudeChatInterpreter", () => {
  afterEach(() => vi.restoreAllMocks());

  it("returns what Claude understood", async () => {
    const { read, sentBody } = setUp({});
    expect(await read("70k amazon pe")).toEqual(intent);
    const { output_config, messages } = sentBody();
    expect(output_config.format.type).toBe("json_schema");
    expect(JSON.parse(messages[0].content)).toMatchObject({ text: "70k amazon pe", owned_card_ids: ["axis_ace"] });
  });

  it("sends card and shop ids but no reward data", async () => {
    const { read, sentBody } = setUp({});
    await read("70k on amazon");
    const prompt: string = sentBody().system[0].text;
    expect(prompt).toContain("hdfc_regalia_gold");
    expect(prompt).not.toMatch(/0\.0\d|\d%|example\.com/);
  });

  it("removes card numbers before sending", async () => {
    const { read, sentBody } = setUp({});
    await read("my card 4111 1111 1111 1111, 70,000 on amazon");
    expect(sentBody().messages[0].content).toContain("my card [number removed], 70,000 on amazon");
  });

  it.each([
    ["a refusal", { stop_reason: "refusal" }],
    ["a cut-off answer", { text: '{"kind":"sp', stop_reason: "max_tokens" }],
    ["a shop that is not in the table", { text: JSON.stringify({ ...intent, merchant_id: "nykaa" }) }],
    ["an API error", { status: 401 }],
  ])("returns null on %s", async (_case, answer) => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(await setUp(answer).read("70k on amazon")).toBeNull();
    expect(warn).toHaveBeenCalledOnce();
  });
});
