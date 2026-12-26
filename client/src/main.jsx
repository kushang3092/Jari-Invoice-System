import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { CssBaseline, GlobalStyles, ThemeProvider, createTheme } from '@mui/material';
import App from './App.jsx';
import { AuthProvider } from './auth.jsx';
import { ToastProvider } from './components/ToastProvider.jsx';

const theme = createTheme({
  palette: {
    primary: { main: '#374151', light: '#d1d5db', dark: '#1f2937', contrastText: '#ffffff' },
    secondary: { main: '#4b5563', light: '#e5e7eb', dark: '#374151', contrastText: '#ffffff' },
    background: { default: '#e5e7eb', paper: '#ffffff' },
    text: { primary: '#111827', secondary: '#4b5563' },
    divider: '#cbd0d8',
  },
  shape: { borderRadius: 10 },
  typography: {
    fontFamily: '"Noto Sans", "Segoe UI", Roboto, sans-serif',
    button: { textTransform: 'none', fontWeight: 600 },
    h4: { fontWeight: 700, letterSpacing: '-0.035em' },
    h5: { fontWeight: 700, letterSpacing: '-0.025em' },
  },
  components: {
    MuiPaper: {
      defaultProps: { variant: 'outlined' },
      styleOverrides: {
        outlined: {
          borderColor: '#cbd0d8',
          backgroundImage: 'none',
        },
      },
    },
    MuiTextField: { defaultProps: { size: 'small' } },
    MuiButtonBase: {
      styleOverrides: {
        root: { transition: 'background-color 140ms ease, border-color 140ms ease' },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          backgroundColor: '#fff',
          '& fieldset': { borderColor: '#b8bec8' },
          '&:hover fieldset': { borderColor: '#737b88' },
          '&.Mui-focused fieldset': { borderWidth: 1, borderColor: '#374151' },
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          padding: '13px 16px',
          borderBottom: '1px solid #d5d9e0',
          color: '#1f2937',
          fontSize: 13,
        },
        head: {
          backgroundColor: '#f3f4f6',
          color: '#374151',
          fontSize: 11,
          fontWeight: 700,
          letterSpacing: '0.06em',
          textTransform: 'uppercase',
          whiteSpace: 'nowrap',
        },
      },
    },
    MuiTableRow: {
      styleOverrides: {
        root: {
          '&.MuiTableRow-hover:hover': { backgroundColor: '#e9ebef' },
        },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { borderRadius: 8, minHeight: 40 },
        containedPrimary: {
          backgroundColor: '#374151',
          '&:hover': { backgroundColor: '#1f2937' },
        },
      },
    },
  },
});

// Print only the invoice: hide the app navigation and screen-only controls.
const printStyles = {
  '@media print': {
    '.no-print': { display: 'none !important' },
    body: { background: '#fff' },
    main: { padding: '0 !important' },
  },
};

ReactDOM.createRoot(document.getElementById('root')).render(
  <ThemeProvider theme={theme}>
    <CssBaseline />
    <GlobalStyles styles={printStyles} />
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  </ThemeProvider>
);
