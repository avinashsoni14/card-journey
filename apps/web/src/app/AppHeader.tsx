import CreditCardIcon from "@mui/icons-material/CreditCard";
import AppBar from "@mui/material/AppBar";
import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";

export function AppHeader() {
  return (
    <AppBar sx={{ borderBottom: 1, borderColor: "divider", bgcolor: "background.paper" }}>
      <Container maxWidth="md">
        <Toolbar disableGutters sx={{ gap: 1.5 }}>
          <CreditCardIcon color="primary" fontSize="large" />
          <Box>
            <Typography variant="h1">Card Journey</Typography>
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              The best card for every purchase
            </Typography>
          </Box>
        </Toolbar>
      </Container>
    </AppBar>
  );
}
