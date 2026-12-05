import { createTheme, Shadows } from "@mui/material/styles";

const brand = {
  green: "#216740",
  greenDark: "#174A2E",
  greenLight: "#E8F3EC",
  gold: "#E3C80D",
};

const ink = {
  900: "#0F172A",
  700: "#334155",
  500: "#64748B",
  400: "#94A3B8",
  200: "#E2E8F0",
  100: "#F1F5F9",
  50: "#F8FAFC",
};

const softShadows = [
  "none",
  "0 1px 2px rgba(15, 23, 42, 0.06)",
  "0 1px 3px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04)",
  "0 4px 6px -1px rgba(15, 23, 42, 0.08), 0 2px 4px -2px rgba(15, 23, 42, 0.05)",
  "0 6px 12px -2px rgba(15, 23, 42, 0.08), 0 3px 6px -3px rgba(15, 23, 42, 0.05)",
  "0 10px 15px -3px rgba(15, 23, 42, 0.08), 0 4px 6px -4px rgba(15, 23, 42, 0.05)",
  "0 12px 20px -4px rgba(15, 23, 42, 0.10), 0 4px 8px -4px rgba(15, 23, 42, 0.06)",
  "0 16px 24px -6px rgba(15, 23, 42, 0.12), 0 6px 10px -6px rgba(15, 23, 42, 0.06)",
  "0 20px 28px -8px rgba(15, 23, 42, 0.14), 0 8px 12px -6px rgba(15, 23, 42, 0.06)",
];
const shadows = Array.from(
  { length: 25 },
  (_, i) => softShadows[Math.min(i, softShadows.length - 1)],
) as Shadows;

export const theme = createTheme({
  palette: {
    primary: {
      main: brand.green,
      dark: brand.greenDark,
      light: brand.greenLight,
      contrastText: "#FFFFFF",
    },
    secondary: {
      main: brand.gold,
      light: "#0863FD",
      contrastText: ink[900],
    },
    text: {
      primary: ink[900],
      secondary: ink[500],
    },
    divider: ink[200],
    background: {
      default: "#F4F6F8",
      paper: "#FFFFFF",
    },
    grey: {
      50: ink[50],
      100: ink[100],
      200: ink[200],
      400: ink[400],
      500: ink[500],
      700: ink[700],
      900: ink[900],
    },
  },
  shape: {
    borderRadius: 8,
  },
  shadows,
  typography: {
    fontFamily:
      '"IBM Plex Sans", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
    h1: { fontWeight: 700 },
    h2: { fontWeight: 700 },
    h3: { fontWeight: 700 },
    h4: { fontWeight: 700, fontSize: "1.5rem" },
    h5: { fontWeight: 700, fontSize: "1.2rem" },
    h6: { fontWeight: 600, fontSize: "1rem" },
    subtitle1: { fontWeight: 500 },
    subtitle2: { fontWeight: 500, color: ink[500] },
    body1: { color: ink[700] },
    body2: { fontSize: "0.8125rem" },
    caption: { fontSize: "0.75rem", color: ink[500] },
    button: { textTransform: "none", fontWeight: 600 },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: "#F4F6F8",
          WebkitFontSmoothing: "antialiased",
        },
        "*::-webkit-scrollbar": { width: 8, height: 8 },
        "*::-webkit-scrollbar-thumb": {
          backgroundColor: ink[200],
          borderRadius: 8,
        },
      },
    },
    MuiButton: {
      defaultProps: {
        variant: "contained",
        disableElevation: true,
      },
      styleOverrides: {
        root: {
          padding: "8px 18px",
          borderRadius: 8,
          boxShadow: "none",
        },
        sizeSmall: {
          padding: "6px 12px",
          fontSize: "0.8125rem",
        },
        outlined: {
          borderColor: ink[200],
          color: ink[700],
          backgroundColor: "#fff",
          "&:hover": {
            borderColor: ink[400],
            backgroundColor: ink[50],
          },
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: { borderRadius: 8 },
      },
    },
    MuiPaper: {
      styleOverrides: {
        rounded: { borderRadius: 8 },
      },
    },
    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: {
          borderRadius: 8,
          border: `1px solid ${ink[200]}`,
          boxShadow: softShadows[1],
        },
      },
    },
    MuiMenu: {
      styleOverrides: {
        paper: {
          borderRadius: 8,
          border: `1px solid ${ink[200]}`,
          boxShadow: softShadows[6],
        },
      },
    },
    MuiPopover: {
      styleOverrides: {
        paper: { borderRadius: 8, boxShadow: softShadows[6] },
      },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: { fontSize: "0.875rem", borderRadius: 6 },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { fontWeight: 600, borderRadius: 6 },
        sizeSmall: { height: 24, fontSize: "0.75rem" },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          backgroundColor: ink[900],
          fontSize: "0.75rem",
          borderRadius: 6,
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          backgroundColor: "#fff",
          "& .MuiOutlinedInput-notchedOutline": { borderColor: ink[200] },
          "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: ink[400] },
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          borderBottom: `1px solid ${ink[200]}`,
          borderRight: `1px solid ${ink[200]}`,
          fontSize: "0.8125rem",
          "&:last-child": {
            borderRight: "none",
          },
        },
        head: {
          color: ink[500],
          fontWeight: 600,
          fontSize: "0.72rem",
          textTransform: "uppercase",
          letterSpacing: "0.04em",
          whiteSpace: "nowrap",
          borderBottom: `1px solid ${ink[200]}`,
          borderRight: `1px solid ${ink[200]}`,
          "&:last-child": {
            borderRight: "none",
          },
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: { borderRadius: 8, boxShadow: softShadows[8] },
      },
    },
    MuiContainer: {
      defaultProps: {
        maxWidth: "lg",
      },
    },
  },
});

export const brandColors = brand;
export const inkColors = ink;
