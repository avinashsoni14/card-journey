import type { ChatMessage } from "./types";

const MAX_QUESTIONS = 4;

/** The user's last few messages, oldest first, so the API can understand "and on Flipkart?". */
export function recentQuestions(messages: ChatMessage[]): string[] {
  return messages.flatMap((m) => (m.from === "user" ? [m.text] : [])).slice(-MAX_QUESTIONS);
}
