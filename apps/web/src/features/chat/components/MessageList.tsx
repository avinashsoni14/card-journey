import { useEffect, useRef } from "react";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import type { ChatMessage } from "../types";
import { BotReply } from "./BotReply";
import { Bubble } from "./Bubble";

export interface MessageListProps {
  messages: ChatMessage[];
  loading: boolean;
  onAsk: (text: string) => void;
  onAddCard: () => void;
}

export function MessageList({ messages, loading, onAsk, onAddCard }: MessageListProps) {
  const lastQuestion = useRef<HTMLDivElement>(null);
  const lastQuestionId = messages.filter((m) => m.from === "user").at(-1)?.id;

  // Bring the newest question to the top, so a long answer is read from its start.
  useEffect(() => {
    lastQuestion.current?.scrollIntoView({ block: "start" });
  }, [messages.length]);

  return (
    <Stack role="log" aria-label="Conversation" tabIndex={0} spacing={1.5} sx={{ flex: 1, minHeight: 0, overflowY: "auto", p: 2 }}>
      <Bubble from="bot">
        <Typography>
          Hi! Add your cards, then tell me what you are buying. I will tell you which card gives the most back. You can
          also ask about any card.
        </Typography>
      </Bubble>
      {messages.map((message) => (
        <Box
          key={message.id}
          ref={message.id === lastQuestionId ? lastQuestion : undefined}
          sx={{ scrollMarginTop: (theme) => theme.spacing(2) }}
        >
          <Bubble from={message.from}>
            {message.from === "user" ? (
              <Typography>{message.text}</Typography>
            ) : (
              <BotReply message={message} onAsk={onAsk} onAddCard={onAddCard} />
            )}
          </Bubble>
        </Box>
      ))}
      {loading && (
        <Bubble from="bot">
          <Typography sx={{ color: "text.secondary" }}>Checking…</Typography>
        </Bubble>
      )}
    </Stack>
  );
}
