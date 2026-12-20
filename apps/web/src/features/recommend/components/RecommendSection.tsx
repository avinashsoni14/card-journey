import Alert from "@mui/material/Alert";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import type { WalletState } from "../../wallet";
import { useRecommendation } from "../useRecommendation";
import { AskForm } from "./AskForm";
import { ResultView } from "./ResultView";

export function RecommendSection({ wallet }: { wallet: WalletState }) {
  const { result, error, loading, ask } = useRecommendation();
  const walletCards = wallet.cards.map((c) => ({ card_id: c.card_id }));

  return (
    <Stack component="section" spacing={2}>
      <Typography variant="h2">2. Ask</Typography>
      <AskForm disabled={walletCards.length === 0 || loading} onAsk={(text) => ask(text, walletCards, wallet.profile)} />
      {error && <Alert severity="error">{error}</Alert>}
      {result && <ResultView result={result} />}
    </Stack>
  );
}
