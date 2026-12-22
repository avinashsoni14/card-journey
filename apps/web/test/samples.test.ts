import { describe, expect, it } from "vitest";
import { sampleQuestions } from "../src/features/chat/samples";

describe("sample questions", () => {
  it("asks about the user's own card once they have one", () => {
    expect(sampleQuestions(["Axis Bank ACE Credit Card"])[0]).toBe(
      "What are the benefits of Axis Bank ACE Credit Card?",
    );
  });

  it("asks about an example card before that", () => {
    expect(sampleQuestions([])[0]).toBe("What are the benefits of HDFC Millennia?");
  });
});
