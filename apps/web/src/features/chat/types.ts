import type { ChatReply } from "@card-journey/shared";

/** One bubble in the conversation. */
export type ChatMessage =
  | { id: number; from: "user"; text: string }
  | { id: number; from: "bot"; reply: ChatReply }
  | { id: number; from: "bot"; error: string };
