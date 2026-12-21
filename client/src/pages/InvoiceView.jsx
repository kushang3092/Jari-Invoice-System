import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Alert, Box, Button, Stack } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import PrintIcon from '@mui/icons-material/PrintOutlined';
import api, { errMsg } from '../api';
import InvoiceSheet from '../components/InvoiceSheet.jsx';
import PageHeader from '../components/PageHeader.jsx';

export default function InvoiceView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [invoice, setInvoice] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/invoices/${id}`).then((r) => setInvoice(r.data)).catch((e) => setError(errMsg(e)));
  }, [id]);

  return (
    <Box>
      <Stack direction="row" alignItems="flex-start" justifyContent="space-between" spacing={2} className="no-print" sx={{ maxWidth: 900, mx: 'auto', mb: 2 }}>
        <Box sx={{ flexGrow: 1 }}>
          <PageHeader
            title="Invoice Preview"
            description="Review the saved tax invoice or print a copy."
            badge={invoice ? `Invoice #${invoice.invoiceNumber}` : undefined}
          />
        </Box>
        <Stack direction="row" spacing={1} sx={{ pt: 0.5 }}>
          <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/records')}>Back</Button>
          <Button variant="contained" startIcon={<PrintIcon />} onClick={() => window.print()} disabled={!invoice}>Print</Button>
        </Stack>
      </Stack>
      {error && <Alert severity="error">{error}</Alert>}
      {invoice && <InvoiceSheet invoice={invoice} />}
    </Box>
  );
}
