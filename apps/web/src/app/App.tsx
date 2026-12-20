// First cut of the web journey: guest wallet (bank -> cards), Ask, Result.
// Sign-in, saved wallet and the full result view come next (CLAUDE.md section 4).
import { Heading, Page, Text } from "../design-system";
import { RecommendSection } from "../features/recommend";
import { WalletSection, useWallet } from "../features/wallet";

export function App() {
  const wallet = useWallet();
  return (
    <Page>
      <Heading level={1}>Card Journey</Heading>
      <Text tone="muted">Pick your cards, then ask which one to use.</Text>
      <WalletSection wallet={wallet} />
      <RecommendSection wallet={wallet} />
    </Page>
  );
}
