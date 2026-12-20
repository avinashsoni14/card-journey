import { Checkbox, Heading, Inline, Text } from "../../../design-system";
import type { WalletState } from "../useWallet";
import { BankCardList } from "./BankCardList";
import { BankGrid } from "./BankGrid";

export function WalletSection({ wallet }: { wallet: WalletState }) {
  return (
    <section>
      <Heading level={2}>1. Your cards</Heading>
      <BankGrid banks={wallet.banks} selected={wallet.selectedBank} onSelect={wallet.selectBank} />
      {wallet.selectedBank && (
        <BankCardList cards={wallet.bankCards} isSelected={wallet.isSelected} onToggle={wallet.toggleCard} />
      )}
      <Inline>
        <Text>{wallet.cards.length} card(s) selected.</Text>
        <Checkbox checked={wallet.profile.amazon_prime} onChange={wallet.setAmazonPrime}>
          Amazon Prime member
        </Checkbox>
      </Inline>
      {wallet.error && <Text tone="danger">{wallet.error}</Text>}
    </section>
  );
}
