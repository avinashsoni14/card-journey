import SearchIcon from "@mui/icons-material/Search";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import InputAdornment from "@mui/material/InputAdornment";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { PanelDialog } from "../../../design-system";
import { useCardSearch } from "../useCardSearch";
import type { WalletState } from "../useWallet";
import { CardSearchList } from "./CardSearchList";

export function AddCardDialog({ wallet }: { wallet: WalletState }) {
  const { banks, search, setSearch, bank, setBank, cards, error } = useCardSearch();

  return (
    <PanelDialog
      title="Add a card"
      onClose={wallet.closePanel}
      actions={
        <>
          <Typography variant="body2" sx={{ color: "text.secondary", flex: 1, pl: 1 }}>
            {wallet.cards.length} selected
          </Typography>
          <Button onClick={wallet.closePanel}>Done</Button>
        </>
      }
    >
      <Stack spacing={1.5}>
        <TextField
          autoFocus
          label="Search cards"
          placeholder="Card, bank or shop"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            },
          }}
        />
        <Stack direction="row" role="group" aria-label="Filter by bank" sx={{ gap: 1, overflowX: "auto", pb: 0.5 }}>
          {banks.map((name) => (
            <Chip
              key={name}
              label={name}
              color={name === bank ? "primary" : "default"}
              aria-pressed={name === bank}
              onClick={() => setBank(name === bank ? null : name)}
              sx={{ flexShrink: 0 }}
            />
          ))}
        </Stack>
        {error && <Alert severity="error">Could not load cards: {error}</Alert>}
        <Box role="status">
          {cards?.length === 0 && (
            <Typography sx={{ color: "text.secondary" }}>No card matches. Try fewer letters or another bank.</Typography>
          )}
        </Box>
        {cards && <CardSearchList cards={cards} isSelected={wallet.isSelected} onToggle={wallet.toggleCard} />}
      </Stack>
    </PanelDialog>
  );
}
