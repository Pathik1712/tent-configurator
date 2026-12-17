import { createTheme } from "@mui/material/styles"

export const theme = createTheme({
  palette: {
    primary: { main: "#111827" },
  },
  shape: { borderRadius: 8 },
  typography: {
    fontFamily: "system-ui, sans-serif",
    button: { textTransform: "none" },
  },
  components: {
    MuiButton: { defaultProps: { size: "small", disableElevation: true } },
    MuiTextField: { defaultProps: { size: "small", fullWidth: true } },
    MuiSlider: { defaultProps: { size: "small" } },
  },
})
