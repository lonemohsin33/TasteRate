import { alpha, createTheme } from '@mui/material/styles';

const INK = '#18181B';
const MUTED = '#71717A';
const ACCENT = '#D94E1F';
const BG = '#FAF9F7';
const BORDER = 'rgba(24, 24, 27, 0.09)';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: INK,
      light: '#27272A',
      dark: '#09090B',
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: ACCENT,
      light: '#EA580C',
      dark: '#9A3412',
      contrastText: '#FFFFFF',
    },
    background: {
      default: BG,
      paper: '#FFFFFF',
    },
    text: {
      primary: INK,
      secondary: MUTED,
    },
    divider: BORDER,
    error: { main: '#DC2626' },
    success: { main: '#16A34A' },
    warning: { main: '#D97706' },
  },
  shape: {
    borderRadius: 12,
  },
  typography: {
    fontFamily: '"Plus Jakarta Sans", Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    h3: { fontWeight: 800, letterSpacing: '-0.03em' },
    h4: { fontWeight: 800, letterSpacing: '-0.025em' },
    h5: { fontWeight: 700, letterSpacing: '-0.02em' },
    h6: { fontWeight: 700, letterSpacing: '-0.015em' },
    subtitle1: { fontWeight: 600 },
    subtitle2: { fontWeight: 600 },
    button: { textTransform: 'none', fontWeight: 600, letterSpacing: '-0.01em' },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: BG,
          color: INK,
          WebkitFontSmoothing: 'antialiased',
          MozOsxFontSmoothing: 'grayscale',
        },
        '::selection': {
          backgroundColor: alpha(ACCENT, 0.16),
          color: INK,
        },
      },
    },
    MuiButton: {
      defaultProps: {
        disableElevation: true,
      },
      styleOverrides: {
        root: {
          borderRadius: 10,
          paddingInline: 16,
          transition: 'all 160ms cubic-bezier(0.2, 0, 0, 1)',
        },
        sizeLarge: {
          paddingBlock: 11,
          paddingInline: 22,
          fontSize: '0.95rem',
        },
        containedPrimary: {
          backgroundColor: INK,
          '&:hover': {
            backgroundColor: '#27272A',
          },
        },
        outlined: {
          borderColor: 'rgba(24, 24, 27, 0.14)',
          '&:hover': {
            borderColor: 'rgba(24, 24, 27, 0.32)',
            backgroundColor: 'rgba(24, 24, 27, 0.03)',
          },
        },
      },
    },
    MuiPaper: {
      defaultProps: {
        elevation: 0,
      },
      styleOverrides: {
        root: {
          backgroundImage: 'none',
        },
        outlined: {
          borderColor: BORDER,
        },
      },
    },
    MuiCard: {
      defaultProps: {
        elevation: 0,
      },
      styleOverrides: {
        root: {
          borderRadius: 16,
          border: `1px solid ${BORDER}`,
          backgroundColor: '#FFFFFF',
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          backgroundColor: '#FFFFFF',
          transition: 'box-shadow 150ms ease, border-color 150ms ease',
          '& .MuiOutlinedInput-notchedOutline': {
            borderColor: 'rgba(24, 24, 27, 0.14)',
          },
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: 'rgba(24, 24, 27, 0.32)',
          },
          '&.Mui-focused': {
            boxShadow: `0 0 0 3px ${alpha(INK, 0.08)}`,
          },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: INK,
            borderWidth: 1.5,
          },
          '&.Mui-error.Mui-focused': {
            boxShadow: '0 0 0 3px rgba(220, 38, 38, 0.12)',
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 999,
          fontWeight: 500,
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 16,
          border: `1px solid ${BORDER}`,
          boxShadow: '0 24px 48px -12px rgba(24, 24, 27, 0.18)',
        },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: {
          borderRadius: 12,
        },
      },
    },
    MuiRating: {
      styleOverrides: {
        iconFilled: {
          color: '#F59E0B',
        },
        iconHover: {
          color: '#F59E0B',
        },
      },
    },
  },
});

export default theme;
