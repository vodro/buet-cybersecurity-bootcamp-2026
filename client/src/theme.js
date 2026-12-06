import { createTheme } from "@mui/material/styles";

// Same navy + teal palette as the bootcamp documents.
const theme = createTheme({
  palette: {
    primary: { main: "#1F3A5F" },
    secondary: { main: "#2A9D8F", contrastText: "#FFFFFF" },
    success: { main: "#2E7D32" },
    background: { default: "#F3F6F9", paper: "#FFFFFF" },
  },
  shape: { borderRadius: 12 },
  typography: {
    // Roboto for English, Noto Sans Bengali for Bangla.
    fontFamily: '"Roboto", "Noto Sans Bengali", "Helvetica", "Arial", sans-serif',
    h4: { fontWeight: 700 },
    h5: { fontWeight: 700 },
    h6: { fontWeight: 600 },
    button: { textTransform: "none", fontWeight: 600 },
  },
  components: {
    MuiCard: { defaultProps: { elevation: 0 }, styleOverrides: { root: { border: "1px solid #DCE3EA" } } },
    MuiButton: { defaultProps: { disableElevation: true } },
  },
});

export default theme;
