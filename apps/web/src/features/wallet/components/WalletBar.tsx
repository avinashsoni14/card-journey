import { Suspense, lazy } from "react";
import AddCardIcon from "@mui/icons-material/AddCard";
import WalletIcon from "@mui/icons-material/Wallet";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import type { WalletState } from "../useWallet";

// Loaded on first use, so the chat page itself starts fast.
const AddCardDialog = lazy(() => import("./AddCardDialog").then((m) => ({ default: m.AddCardDialog })));
const MyCardsDialog = lazy(() => import("./MyCardsDialog").then((m) => ({ default: m.MyCardsDialog })));

/** Buttons above the chat: add a card, view (and remove) saved cards. */
export function WalletBar({ wallet }: { wallet: WalletState }) {
  return (
    <Stack component="section" direction="row" spacing={1} aria-label="Your cards">
      <Button startIcon={<AddCardIcon />} onClick={() => wallet.openPanel("add")}>
        Add card
      </Button>
      <Button variant="outlined" startIcon={<WalletIcon />} onClick={() => wallet.openPanel("view")}>
        View my cards ({wallet.cards.length})
      </Button>
      <Suspense fallback={null}>
        {wallet.panel === "add" && <AddCardDialog wallet={wallet} />}
        {wallet.panel === "view" && <MyCardsDialog wallet={wallet} />}
      </Suspense>
    </Stack>
  );
}
