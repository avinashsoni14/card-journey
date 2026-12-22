// Web journey: header, card buttons, then the chat (CLAUDE.md section 4).
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import { DesignSystemProvider } from "../design-system";
import { ChatSection } from "../features/chat";
import { WalletBar, useWallet } from "../features/wallet";
import { AppHeader } from "./AppHeader";

export function App() {
  const wallet = useWallet();
  return (
    <DesignSystemProvider>
      <Stack sx={{ height: "100dvh" }}>
        <AppHeader />
        <Container component="main" maxWidth="md" sx={{ flex: 1, minHeight: 0, py: { xs: 1, sm: 2 } }}>
          <Stack spacing={1.5} sx={{ height: "100%" }}>
            <WalletBar wallet={wallet} />
            <ChatSection wallet={wallet} />
          </Stack>
        </Container>
      </Stack>
    </DesignSystemProvider>
  );
}
