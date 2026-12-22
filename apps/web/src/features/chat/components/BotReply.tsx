import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { benefitsQuestion } from "../samples";
import type { ChatMessage } from "../types";
import { CardBenefitsView } from "./CardBenefitsView";
import { RecommendationView } from "./RecommendationView";

export interface BotReplyProps {
  message: Extract<ChatMessage, { from: "bot" }>;
  onAsk: (text: string) => void;
  onAddCard: () => void;
}

/** Shows each kind of chat reply in its own way. */
export function BotReply({ message, onAsk, onAddCard }: BotReplyProps) {
  if ("error" in message) {
    return <Typography color="error">I could not get an answer ({message.error}). Please try again.</Typography>;
  }
  const { reply } = message;
  switch (reply.kind) {
    case "recommendation":
      return <RecommendationView place={reply.place} recommendation={reply.recommendation} />;
    case "card_benefits":
      return <CardBenefitsView card={reply.card} />;
    case "card_choices":
      return (
        <Stack spacing={1} sx={{ alignItems: "flex-start" }}>
          <Typography>Which card do you mean?</Typography>
          {reply.cards.map((card) => (
            <Chip key={card.card_id} label={card.name} onClick={() => onAsk(benefitsQuestion(card.name))} />
          ))}
          {reply.total > reply.cards.length && (
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              {reply.total - reply.cards.length} more match. Type more of the card's name to narrow it down.
            </Typography>
          )}
        </Stack>
      );
    case "card_not_found":
      return <Typography>I do not know that card yet. Tap Add card to see every card I know.</Typography>;
    case "follow_up":
      return (
        <Typography>
          {reply.missing.includes("amount")
            ? "How much will you spend?"
            : `Which shop is it? I know ${reply.known_merchants.join(", ")}.`}
        </Typography>
      );
    case "empty_wallet":
      return (
        <Stack spacing={1} sx={{ alignItems: "flex-start" }}>
          <Typography>Add the cards you own first, then ask me again.</Typography>
          <Button size="small" onClick={onAddCard}>
            Add card
          </Button>
        </Stack>
      );
    case "help":
      return (
        <Typography>
          Tell me an amount and a shop, like “70k on Amazon”, or ask about a card, like “
          {benefitsQuestion("HDFC Millennia")}”
        </Typography>
      );
  }
}
