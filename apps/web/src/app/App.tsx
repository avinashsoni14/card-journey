// First cut of the web journey: guest wallet (bank -> cards), Ask, Result.
// Sign-in, saved wallet and the full result view come next (CLAUDE.md section 4).
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { DesignSystemProvider } from "../design-system";
import { RecommendSection } from "../features/recommend";
import { WalletSection, useWallet } from "../features/wallet";

export function App() {
  const wallet = useWallet();
  return (
    <DesignSystemProvider>
      <Container maxWidth="md" sx={{ py: 3 }}>
        <Stack spacing={3}>
          <div>
            <Typography variant="h1">Card Journey</Typography>
            <Typography color="text.secondary">Pick your cards, then ask which one to use.</Typography>
          </div>
          <WalletSection wallet={wallet} />
          <RecommendSection wallet={wallet} />
        </Stack>
      </Container>
    </DesignSystemProvider>
  );
}
