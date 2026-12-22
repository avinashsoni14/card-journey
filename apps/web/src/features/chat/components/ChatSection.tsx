import Paper from "@mui/material/Paper";
import type { WalletState } from "../../wallet";
import { sampleQuestions } from "../samples";
import { useChat } from "../useChat";
import { ChatInput } from "./ChatInput";
import { MessageList } from "./MessageList";
import { SampleChips } from "./SampleChips";

export function ChatSection({ wallet }: { wallet: WalletState }) {
  const walletCards = wallet.cards.map((c) => ({ card_id: c.card_id }));
  const { messages, loading, send } = useChat(walletCards, wallet.profile);

  return (
    <Paper
      component="section"
      variant="outlined"
      aria-label="Chat"
      sx={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column", overflow: "hidden" }}
    >
      <MessageList messages={messages} loading={loading} onAsk={send} onAddCard={() => wallet.openPanel("add")} />
      <SampleChips questions={sampleQuestions(wallet.cards.map((c) => c.name))} disabled={loading} onAsk={send} />
      <ChatInput disabled={loading} onSend={send} />
    </Paper>
  );
}
