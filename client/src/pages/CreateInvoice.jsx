import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Alert, Autocomplete, Box, Button, Divider, Paper, Stack, TextField, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import SaveOutlinedIcon from '@mui/icons-material/SaveOutlined';
import api, { errMsg } from '../api';
import ItemsTable from '../components/ItemsTable.jsx';
import PageHeader from '../components/PageHeader.jsx';
import { calcTotals, fmt } from '../utils';

const emptyRow = () => ({ description: '', hsn: '', quantity: '', unit: '', rate: '' });
const today = () => new Date().toISOString().slice(0, 10);
const autoPopulatedFieldSx = {
  '& .MuiInputBase-input.Mui-disabled': { WebkitTextFillColor: '#111827' },
};

function InvoiceSection({ section, title, step, children, action }) {
  return (
    <Paper sx={{ p: { xs: 2, sm: 2.5 }, borderRadius: 1.5 }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={2} sx={{ mb: 1.75 }}>
        <Box>
          <Typography variant="overline" sx={{ color: 'secondary.dark', fontWeight: 700, lineHeight: 1.3, letterSpacing: '0.08em' }}>
            {section}
          </Typography>
          <Typography variant="h6" sx={{ fontWeight: 700, fontSize: 17, lineHeight: 1.4 }}>{title}</Typography>
        </Box>
        <Stack direction="row" alignItems="center" spacing={1.5}>
          {action}
          <Typography variant="caption" color="text.secondary" sx={{ whiteSpace: 'nowrap' }}>{step}</Typography>
        </Stack>
      </Stack>
      <Divider sx={{ mb: 2 }} />
      {children}
    </Paper>
  );
}

function SummaryField({ label, value }) {
  return (
    <Box sx={{ minWidth: 0 }}>
      <Typography variant="overline" color="text.secondary" sx={{ fontSize: 9, lineHeight: 1.5, fontWeight: 700 }}>
        {label}
      </Typography>
      <Typography variant="body2" sx={{ fontSize: 12, fontWeight: 600, overflowWrap: 'anywhere' }}>
        {value || '—'}
      </Typography>
    </Box>
  );
}

export default function CreateInvoice() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = Boolean(id);
  const [enterprises, setEnterprises] = useState([]);
  const [parties, setParties] = useState([]);
  const [enterprise, setEnterprise] = useState(null);
  const [invoiceNumber, setInvoiceNumber] = useState(null);
  const [numberLoading, setNumberLoading] = useState(false);
  const [party, setParty] = useState(null);
  const [date, setDate] = useState(today());
  const [parcels, setParcels] = useState(1);
  const [rows, setRows] = useState([emptyRow()]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [loadingInvoice, setLoadingInvoice] = useState(isEditing);

  useEffect(() => {
    let active = true;
    if (id) {
      setLoadingInvoice(true);
      setError('');
    }
    const requests = [api.get('/enterprises'), api.get('/parties')];
    if (id) requests.push(api.get(`/invoices/${id}`));

    Promise.all(requests)
      .then(([e, p, invoiceResponse]) => {
        if (!active) return;
        setEnterprises(e.data);
        setParties(p.data);
        if (invoiceResponse) {
          const invoice = invoiceResponse.data;
          const enterpriseId = typeof invoice.enterprise_id === 'object'
            ? invoice.enterprise_id._id
            : invoice.enterprise_id;
          setEnterprise(e.data.find((item) => item._id === enterpriseId) || {
            _id: enterpriseId,
            name: invoice.enterpriseSnapshot?.name || 'Original enterprise',
          });
          setParty(p.data.find((item) => item._id === invoice.consumer_id) || null);
          setInvoiceNumber(invoice.invoiceNumber);
          setDate(new Date(invoice.date).toISOString().slice(0, 10));
          setParcels(invoice.parcels);
          setRows(invoice.items?.length ? invoice.items.map((item) => ({
            description: item.description || '',
            hsn: item.hsn || '',
            quantity: item.quantity ?? '',
            unit: item.unit || '',
            rate: item.rate ?? '',
          })) : [emptyRow()]);
        } else if (e.data.length === 1) {
          setEnterprise(e.data[0]);
        }
      })
      .catch((err) => {
        if (active) setError(errMsg(err));
      })
      .finally(() => {
        if (active) setLoadingInvoice(false);
      });

    return () => { active = false; };
  }, [id]);

  useEffect(() => {
    if (isEditing) {
      setNumberLoading(false);
      return undefined;
    }
    if (!enterprise?._id) {
      setInvoiceNumber(null);
      setNumberLoading(false);
      return undefined;
    }

    let active = true;
    setInvoiceNumber(null);
    setNumberLoading(true);
    setError('');
    api.get('/invoices/next-number', { params: { enterprise_id: enterprise._id } })
      .then(({ data }) => {
        if (active) setInvoiceNumber(data.nextNumber);
      })
      .catch((err) => {
        if (active) setError(errMsg(err));
      })
      .finally(() => {
        if (active) setNumberLoading(false);
      });

    return () => { active = false; };
  }, [enterprise?._id, isEditing]);

  const totals = useMemo(() => calcTotals(rows), [rows]);
  const canSave = !loadingInvoice && enterprise && party && invoiceNumber !== null && rows.some((r) => r.description.trim());

  const save = async () => {
    setBusy(true);
    setError('');
    try {
      const payload = { consumer_id: party._id, date, parcels, items: rows };
      const { data } = isEditing
        ? await api.put(`/invoices/${id}`, payload)
        : await api.post('/invoices', { ...payload, enterprise_id: enterprise._id, invoiceNumber });
      navigate(`/records/${data._id}`);
    } catch (err) {
      setError(errMsg(err));
      if (err.response?.status === 409 && Number.isSafeInteger(err.response.data?.nextNumber)) {
        setInvoiceNumber(err.response.data.nextNumber);
      }
      setBusy(false);
    }
  };

  if (isEditing && loadingInvoice) {
    return (
      <Stack spacing={2}>
        <PageHeader
          title="Edit Tax Invoice"
          description="Update the invoice details and products. Totals and GST recalculate when saved."
          badge="GST Compliant"
        />
        <Typography color="text.secondary">Loading invoice details…</Typography>
      </Stack>
    );
  }

  return (
    <Stack spacing={2}>
      <PageHeader
        title={isEditing ? 'Edit Tax Invoice' : 'Create Tax Invoice'}
        description={isEditing
          ? 'Update the invoice details and products. Totals and GST recalculate when saved.'
          : 'Select your enterprise, choose a consumer party, and enter the products. Totals and GST calculate automatically.'}
        badge="GST Compliant"
      />
      {error && <Alert severity="error">{error}</Alert>}

      <InvoiceSection section="SECTION A" title="Invoice Information" step="Step 1 of 3">
        <Box sx={{ display: 'grid', gap: 1.75, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', lg: '1fr 1fr 1.25fr 0.8fr' } }}>
          <TextField
            label="Invoice number"
            value={invoiceNumber ?? ''}
            disabled
            helperText={isEditing ? 'Invoice number cannot be changed' : numberLoading ? 'Loading next invoice number…' : 'Auto-generated sequence'}
          />
          <TextField
            label="Invoice date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            slotProps={{ inputLabel: { shrink: true } }}
          />
          <Autocomplete
            options={enterprises}
            value={enterprise}
            onChange={(_, v) => setEnterprise(v)}
            disabled={isEditing}
            getOptionLabel={(o) => o.name}
            isOptionEqualToValue={(a, b) => a._id === b._id}
            noOptionsText="No enterprise found. Ask your admin to add one."
            renderInput={(p) => <TextField {...p} label="Select enterprise" required helperText={isEditing ? 'Enterprise cannot be changed' : undefined} />}
          />
          <TextField
            label="Parcels"
            type="number"
            value={parcels}
            onChange={(e) => setParcels(e.target.value)}
            slotProps={{ htmlInput: { min: 1 } }}
          />
        </Box>
        {enterprise && (
          <Box sx={{
            display: 'grid',
            gap: { xs: 1.25, sm: 2 },
            gridTemplateColumns: { xs: '1fr 1fr', md: '1.1fr 1fr 1.35fr 1.1fr' },
            mt: 2,
            p: 1.5,
            border: '1px solid #cbd0d8',
            borderRadius: 1.25,
            bgcolor: '#eceef1',
          }}>
            <SummaryField label="Enterprise name" value={enterprise.name} />
            <SummaryField label="GSTIN" value={enterprise.gstNumber} />
            <SummaryField label="Address" value={enterprise.address} />
            <SummaryField label="Contact details" value={[...(enterprise.mobiles || []), enterprise.email].filter(Boolean).join(', ')} />
          </Box>
        )}
      </InvoiceSection>

      {enterprise && (
        <>
          <InvoiceSection section="SECTION B" title="Consumer / Party Details" step="Step 2 of 3">
            <Box sx={{ display: 'grid', gap: 1.75, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', lg: '1.2fr 0.8fr 1fr 1.2fr' } }}>
              <Autocomplete
                options={parties}
                value={party}
                onChange={(_, v) => setParty(v)}
                getOptionLabel={(o) => o.name}
                isOptionEqualToValue={(a, b) => a._id === b._id}
                noOptionsText="No party found. Add it from 'Add New Party'."
                renderInput={(p) => <TextField {...p} label="Select consumer party" required />}
              />
              <TextField label="GST number" value={party?.gstNumber || ''} disabled helperText="Auto-populated from selected party" sx={autoPopulatedFieldSx} />
              <TextField label="Place of supply" value={party?.placeOfSupply || ''} disabled helperText="Auto-populated from selected party" sx={autoPopulatedFieldSx} />
              <TextField label="Address" value={party?.address || ''} disabled helperText="Auto-populated from selected party" sx={autoPopulatedFieldSx} />
            </Box>
          </InvoiceSection>

          <InvoiceSection
            section="SECTION C"
            title="Invoice Product Details"
            step="Step 3 of 3"
            action={(
              <Button
                startIcon={<AddIcon />}
                variant="contained"
                onClick={() => setRows([...rows, emptyRow()])}
                sx={{ whiteSpace: 'nowrap' }}
              >
                Add Item
              </Button>
            )}
          >
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              justifyContent="space-between"
              alignItems={{ xs: 'flex-start', sm: 'center' }}
              spacing={1}
              sx={{ p: 1.25, mb: 1.5, bgcolor: '#eceef1', border: '1px solid #cbd0d8', borderRadius: 1 }}
            >
              <Typography variant="caption" color="text.secondary">
                GST calculation <Box component="span" sx={{ color: 'text.primary', fontWeight: 600, ml: 0.5 }}>Automatically applied at 5%</Box>
              </Typography>
              <Typography variant="caption" color="text.secondary">Edit product description, HSN, quantity, unit, or rate.</Typography>
            </Stack>
            <Box sx={{ overflowX: 'auto', border: '1px solid #cbd0d8', borderRadius: 1.25 }}>
              <ItemsTable rows={rows} setRows={setRows} totals={totals} editable />
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2, mt: 1.5, flexWrap: 'wrap' }}>
              <Typography variant="caption" color="text.secondary">{rows.length} line item{rows.length === 1 ? '' : 's'}</Typography>
              <Typography variant="body2" fontWeight={700}>Grand total&nbsp; ₹{fmt(totals.totalAmount)}</Typography>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'center' }, gap: 2, flexWrap: 'wrap', mt: 1.5, px: 1.5, py: 1.25, bgcolor: '#eceef1', border: '1px solid #cbd0d8', borderRadius: 1 }}>
              <Typography variant="caption" color="text.secondary">Amount in words</Typography>
              <Typography variant="body2" fontWeight={600} textAlign={{ xs: 'left', sm: 'right' }}>{totals.amountInWords}</Typography>
            </Box>
          </InvoiceSection>

          <Paper sx={{
            p: 1.5,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 2,
            position: { md: 'sticky' },
            bottom: 12,
            zIndex: 1,
            boxShadow: '0 4px 18px rgba(31,41,55,0.16)',
          }}>
            <Typography variant="body2" color="text.secondary" sx={{ display: { xs: 'none', sm: 'block' } }}>
              {party ? (isEditing ? 'Review the changes before updating your invoice.' : 'Review the details before saving your invoice.') : 'Select a party to continue.'}
            </Typography>
            {isEditing && (
              <Button onClick={() => navigate(`/records/${id}`)} disabled={busy}>
                Cancel
              </Button>
            )}
            <Button
              variant="contained"
              size="large"
              startIcon={<SaveOutlinedIcon />}
              onClick={save}
              disabled={!canSave || busy}
              sx={{ minWidth: 160, ml: 'auto' }}
            >
              {busy ? 'Saving…' : isEditing ? 'Update Invoice' : 'Save Invoice'}
            </Button>
          </Paper>
        </>
      )}
    </Stack>
  );
}
