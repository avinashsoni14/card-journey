import DeleteIcon from "@mui/icons-material/DeleteOutlined";
import Button from "@mui/material/Button";
import FormControlLabel from "@mui/material/FormControlLabel";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemText from "@mui/material/ListItemText";
import Stack from "@mui/material/Stack";
import Switch from "@mui/material/Switch";
import Typography from "@mui/material/Typography";
import { PanelDialog } from "../../../design-system";
import type { WalletState } from "../useWallet";
import { describeCard } from "./describeCard";

export function MyCardsDialog({ wallet }: { wallet: WalletState }) {
  return (
    <PanelDialog
      title={`My cards (${wallet.cards.length})`}
      onClose={wallet.closePanel}
      actions={
        <>
          {wallet.cards.length > 0 && (
            <Button variant="text" color="error" onClick={wallet.forgetWallet}>
              Forget my cards
            </Button>
          )}
          <Button onClick={() => wallet.openPanel("add")}>Add card</Button>
        </>
      }
    >
      <Stack spacing={2}>
        {wallet.cards.length === 0 && <Typography>You have not added any cards yet.</Typography>}
        <List disablePadding>
          {wallet.cards.map((card) => (
            <ListItem key={card.card_id} disableGutters divider sx={{ gap: 1 }}>
              <ListItemText primary={card.name} secondary={describeCard(card)} />
              <Button
                variant="outlined"
                color="error"
                size="small"
                startIcon={<DeleteIcon />}
                aria-label={`Remove ${card.name}`}
                onClick={() => wallet.toggleCard(card)}
                sx={{ flexShrink: 0 }}
              >
                Remove
              </Button>
            </ListItem>
          ))}
        </List>
        <FormControlLabel
          control={
            <Switch checked={wallet.profile.amazon_prime} onChange={(e) => wallet.setAmazonPrime(e.target.checked)} />
          }
          label="I am an Amazon Prime member"
        />
        <Typography variant="body2" sx={{ color: "text.secondary" }}>
          Your cards are saved only in this browser. No sign-in, no card numbers.
        </Typography>
      </Stack>
    </PanelDialog>
  );
}
