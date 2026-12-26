import { createContext, useCallback, useContext, useState } from 'react';
import { Alert, Snackbar } from '@mui/material';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);

  const notify = useCallback((message, severity = 'info') => {
    setToast((current) => ({
      message,
      severity,
      key: (current?.key || 0) + 1,
    }));
  }, []);

  const close = (_, reason) => {
    if (reason !== 'clickaway') setToast(null);
  };

  return (
    <ToastContext.Provider value={notify}>
      {children}
      <Snackbar
        key={toast?.key}
        open={Boolean(toast)}
        autoHideDuration={toast?.severity === 'error' ? null : 5000}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
        onClose={close}
      >
        <Alert severity={toast?.severity || 'info'} variant="filled" onClose={close} sx={{ width: '100%' }}>
          {toast?.message}
        </Alert>
      </Snackbar>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const notify = useContext(ToastContext);
  if (!notify) throw new Error('useToast must be used within ToastProvider.');
  return notify;
}
