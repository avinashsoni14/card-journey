import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import type { WalletState } from "../useWallet";
import { BankCardList } from "./BankCardList";
import { BankGrid } from "./BankGrid";

export function WalletSection({ wallet }: { wallet: WalletState }) {
  return (
    <Stack component="section" spacing={2}>
      <Typography variant="h2">1. Your cards</Typography>
      <BankGrid banks={wallet.banks} selected={wallet.selectedBank} onSelect={wallet.selectBank} />
      {wallet.selectedBank && (
        <BankCardList cards={wallet.bankCards} isSelected={wallet.isSelected} onToggle={wallet.toggleCard} />
      )}
      <Stack direction="row" spacing={2} sx={{ alignItems: "center", flexWrap: "wrap" }}>
        <Typography>{wallet.cards.length} card(s) selected.</Typography>
        <FormControlLabel
          control={<Checkbox checked={wallet.profile.amazon_prime} onChange={(e) => wallet.setAmazonPrime(e.target.checked)} />}
          label="Amazon Prime member"
        />
        {wallet.cards.length > 0 && (
          <Button variant="text" color="inherit" onClick={wallet.forgetWallet}>
            Forget my cards
          </Button>
        )}
      </Stack>
      <Typography variant="body2" color="text.secondary">
        Your cards are saved only in this browser. No sign-in, no card numbers.
      </Typography>
      {wallet.error && <Alert severity="error">{wallet.error}</Alert>}
    </Stack>
  );
}
