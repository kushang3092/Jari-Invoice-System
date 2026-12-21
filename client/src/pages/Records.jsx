import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert, Autocomplete, Box, IconButton, Paper, Table, TableBody, TableCell, TableHead, TableRow, TextField, Tooltip } from '@mui/material';
import EditIcon from '@mui/icons-material/EditOutlined';
import api, { errMsg } from '../api';
import { fmt, fmtDate } from '../utils';
import PageHeader from '../components/PageHeader.jsx';

export default function Records() {
  const navigate = useNavigate();
  const [enterprises, setEnterprises] = useState([]);
  const [enterprise, setEnterprise] = useState(null);
  const [q, setQ] = useState('');
  const [invoices, setInvoices] = useState([]);
  const [error, setError] = useState('');
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    api.get('/enterprises').then((r) => setEnterprises(r.data)).catch((e) => setError(errMsg(e)));
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      api.get('/invoices', { params: { enterprise_id: enterprise?._id, q } })
        .then((r) => { setInvoices(r.data); setLoaded(true); })
        .catch((e) => setError(errMsg(e)));
    }, 300);
    return () => clearTimeout(t);
  }, [enterprise, q]);

  return (
    <Box>
      <PageHeader title="Invoice Records" description="Search and review invoices created for your enterprises." />
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      <Paper sx={{ p: 2, mb: 2 }}>
        <Box sx={{ display: 'grid', gap: 1.75, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' } }}>
          <Autocomplete
            options={enterprises} value={enterprise} onChange={(_, v) => setEnterprise(v)}
            getOptionLabel={(o) => o.name} isOptionEqualToValue={(a, b) => a._id === b._id}
            renderInput={(p) => <TextField {...p} label="Enterprise (all)" />}
          />
          <TextField label="Search party name or invoice no." value={q} onChange={(e) => setQ(e.target.value)} />
        </Box>
      </Paper>
      <Paper sx={{ overflowX: 'auto' }}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Invoice no.</TableCell><TableCell>Date</TableCell><TableCell>Enterprise</TableCell>
              <TableCell>Party</TableCell><TableCell align="right">Total</TableCell><TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {invoices.map((inv) => (
              <TableRow key={inv._id} hover sx={{ cursor: 'pointer' }} onClick={() => navigate(`/records/${inv._id}`)}>
                <TableCell>{inv.invoiceNumber}</TableCell>
                <TableCell>{fmtDate(inv.date)}</TableCell>
                <TableCell>{inv.enterpriseSnapshot?.name}</TableCell>
                <TableCell>{inv.partySnapshot?.name}</TableCell>
                <TableCell align="right">₹ {fmt(inv.totalAmount)}</TableCell>
                <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                  <Tooltip title="Edit invoice">
                    <IconButton
                      aria-label={`Edit invoice ${inv.invoiceNumber}`}
                      size="small"
                      onClick={(event) => {
                        event.stopPropagation();
                        navigate(`/records/${inv._id}/edit`);
                      }}
                    >
                      <EditIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}
            {loaded && !invoices.length && (
              <TableRow><TableCell colSpan={6} align="center" sx={{ py: 4, color: 'text.secondary' }}>No invoices found.</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </Paper>
    </Box>
  );
}
