import { Heading, Text } from "../../../design-system";
import type { WalletState } from "../../wallet";
import { useRecommendation } from "../useRecommendation";
import { AskForm } from "./AskForm";
import { ResultView } from "./ResultView";

export function RecommendSection({ wallet }: { wallet: WalletState }) {
  const { result, error, loading, ask } = useRecommendation();
  const walletCards = wallet.cards.map((c) => ({ card_id: c.card_id }));

  return (
    <section>
      <Heading level={2}>2. Ask</Heading>
      <AskForm disabled={walletCards.length === 0 || loading} onAsk={(text) => ask(text, walletCards, wallet.profile)} />
      {error && <Text tone="danger">{error}</Text>}
      {result && <ResultView result={result} />}
    </section>
  );
}
