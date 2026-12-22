// The app's Material UI theme: the single source of colours, typography,
// spacing, shape and component defaults. Change the look here, not in features.
import { createTheme } from "@mui/material/styles";

export const theme = createTheme({
  palette: {
    mode: "dark",
    primary: { main: "#8ab4ff" },
    success: { main: "#5fd39a" },
    // background.default is repeated in index.html for the first paint.
    background: { default: "#0f1218", paper: "#1a1f29" },
  },
  shape: { borderRadius: 12 },
  spacing: 8,
  typography: {
    fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
    h1: { fontSize: "1.25rem", fontWeight: 700 },
    h2: { fontSize: "1.125rem", fontWeight: 600 },
    button: { textTransform: "none", fontWeight: 600 },
  },
  components: {
    MuiButton: { defaultProps: { variant: "contained", disableElevation: true } },
    MuiTextField: { defaultProps: { fullWidth: true, size: "medium" } },
    MuiAppBar: { defaultProps: { color: "transparent", elevation: 0, position: "static" } },
    // Dark mode lightens raised surfaces with an overlay image; dialogs keep the plain paper colour.
    MuiDialog: { styleOverrides: { paper: { backgroundImage: "none" } } },
    MuiCard: { defaultProps: { variant: "outlined" } },
  },
});
