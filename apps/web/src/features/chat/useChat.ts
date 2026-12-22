import { useCallback, useRef, useState } from "react";
import type { Profile, WalletCard } from "@card-journey/shared";
import { sendChatMessage } from "./api";
import { recentQuestions } from "./recentQuestions";
import type { ChatMessage } from "./types";

/** The conversation, kept in memory for this visit. */
export function useChat(wallet: WalletCard[], profile: Profile) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  /** Set while the bot waits for a missing amount or shop. */
  const pendingText = useRef<string | undefined>(undefined);

  const send = useCallback(
    async (text: string) => {
      setLoading(true);
      setMessages((all) => [...all, { id: all.length, from: "user", text }]);
      try {
        const reply = await sendChatMessage({
          text,
          pending_text: pendingText.current,
          previous_texts: recentQuestions(messages),
          wallet,
          profile,
        });
        pendingText.current = reply.kind === "follow_up" ? text : undefined;
        setMessages((all) => [...all, { id: all.length, from: "bot", reply }]);
      } catch (e) {
        const error = e instanceof Error ? e.message : String(e);
        setMessages((all) => [...all, { id: all.length, from: "bot", error }]);
      } finally {
        setLoading(false);
      }
    },
    [messages, wallet, profile],
  );

  return { messages, loading, send };
}
