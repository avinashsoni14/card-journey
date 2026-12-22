import { describe, expect, it } from "vitest";
import { recentQuestions } from "../src/features/chat/recentQuestions";
import type { ChatMessage } from "../src/features/chat/types";

const user = (id: number, text: string): ChatMessage => ({ id, from: "user", text });

describe("recentQuestions", () => {
  it("keeps the user's last four messages, oldest first, without bot replies", () => {
    const messages: ChatMessage[] = [
      user(0, "a"),
      { id: 1, from: "bot", reply: { kind: "help" } },
      ...["b", "c", "d", "e"].map((text, i) => user(i + 2, text)),
    ];
    expect(recentQuestions(messages)).toEqual(["b", "c", "d", "e"]);
  });
});
