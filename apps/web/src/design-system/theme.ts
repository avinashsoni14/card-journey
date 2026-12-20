// The app's Material UI theme: the single source of colours, typography,
// spacing, shape and component defaults. Change the look here, not in features.
import { createTheme } from "@mui/material/styles";

export const theme = createTheme({
  palette: {
    mode: "light",
    primary: { main: "#2457d6" },
    success: { main: "#1e8e4f" },
    background: { default: "#fafafa", paper: "#ffffff" },
  },
  shape: { borderRadius: 8 },
  spacing: 8,
  typography: {
    fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
    h1: { fontSize: "1.75rem", fontWeight: 700 },
    h2: { fontSize: "1.25rem", fontWeight: 600 },
    button: { textTransform: "none", fontWeight: 600 },
  },
  components: {
    MuiButton: { defaultProps: { variant: "contained", disableElevation: true } },
    MuiTextField: { defaultProps: { fullWidth: true, size: "medium" } },
    MuiCard: { defaultProps: { variant: "outlined" } },
  },
});
