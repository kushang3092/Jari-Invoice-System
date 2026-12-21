import { Box, Table, TableBody, TableCell, TableRow, Typography } from '@mui/material';
import ItemsTable from './ItemsTable.jsx';
import { fmt, fmtDate, placeOfSupply } from '../utils';

const line = '1px solid #333';
const TERMS = [
  'Complaint, if any, regarding this invoice must be settled immediately',
  'Goods once sold will not be taken back or exchanged',
  'Goods are dispatched at the account and risk of the buyer',
  'Payment will be made within 30 days',
  'Subject to Surat jurisdiction',
];

// Read-only invoice, laid out like the paper tax invoice. Used for viewing and printing.
export default function InvoiceSheet({ invoice }) {
  const e = invoice.enterpriseSnapshot || {};
  const p = invoice.partySnapshot || {};
  const bank = e.bank || {};
  const supply = p.placeOfSupply || placeOfSupply(p.gstNumber);

  return (
    <Box sx={{ border: line, bgcolor: '#fff', color: '#000', maxWidth: 900, mx: 'auto', fontSize: 14, overflowX: 'auto' }}>
      <Typography align="center" fontWeight={600} sx={{ pt: 1 }}>&quot;SHREE GANESHAY NAMAH&quot;</Typography>
      <Typography align="center" fontWeight={700} fontSize={20} sx={{ borderBottom: line, pb: 0.5 }}>TAX INVOICE</Typography>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 260px' }, borderBottom: line }}>
        <Box>
          <Box sx={{ p: 1, borderBottom: line }}>
            <Typography fontWeight={700}>{e.name}</Typography>
            <div style={{ whiteSpace: 'pre-line' }}>{e.address}</div>
            {e.email && <div><b>Email:</b> {e.email}</div>}
            {e.mobiles?.length > 0 && <div><b>Mobile:</b> {e.mobiles.join(', ')}</div>}
            <div style={{ fontWeight: 600 }}>GSTIN: {e.gstNumber}</div>
          </Box>
          <Box sx={{ p: 1 }}>
            <Typography fontWeight={700}>{p.name}</Typography>
            <div style={{ whiteSpace: 'pre-line' }}>{p.address}</div>
            {p.gstNumber && <div style={{ fontWeight: 600 }}>GSTIN: {p.gstNumber}</div>}
            {supply && <div>PLACE OF SUPPLY: {supply}</div>}
          </Box>
        </Box>
        <Box sx={{ p: 1, borderLeft: { sm: line }, borderTop: { xs: line, sm: 'none' }, fontWeight: 600, lineHeight: 2 }}>
          <div>Date : {fmtDate(invoice.date)}</div>
          <div>Invoice no: {invoice.invoiceNumber}</div>
          <div>PARCEL : {invoice.parcels}</div>
        </Box>
      </Box>

      <ItemsTable rows={invoice.items} totals={invoice} />

      <Box sx={{ p: 1, borderTop: line, borderBottom: line }}>
        <b>Amount In Words:</b> {invoice.amountInWords}
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, borderBottom: line }}>
        <Box sx={{ p: 1, borderRight: { sm: line } }}>
          <Typography fontWeight={700}>Bank Detail:</Typography>
          <div>Ac/No : {bank.accountNo}</div>
          <div>Branch : {bank.branch}</div>
          <div>Ifsc Code : {bank.ifsc}</div>
        </Box>
        <Box sx={{ p: 1 }}>
          <Typography fontWeight={700} align="center">TAX</Typography>
          <Table size="small" sx={{
            maxWidth: 260,
            mx: 'auto',
            '& td': { border: line, color: '#000', py: 0.5, px: 1 },
          }}>
            <TableBody>
              {[['CGST', invoice.cgst], ['SGST', invoice.sgst], ['IGST', invoice.igst]].map(([name, value]) => (
                <TableRow key={name}>
                  <TableCell sx={{ fontWeight: 700 }}>{name}</TableCell>
                  <TableCell align="right">{fmt(value)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>
      </Box>

      <Box sx={{ p: 1, display: 'flex', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap' }}>
        <Box>
          <b>Terms And Condition:</b>
          {TERMS.map((t, i) => <div key={i}>{i + 1}) {t}</div>)}
          <Box sx={{ mt: 2 }}>Checked By</Box>
        </Box>
        <Box sx={{ textAlign: 'right', alignSelf: 'flex-end' }}>
          <div>FOR, <b>{e.name}</b></div>
          <Box sx={{ mt: 5 }}>authorised signature</Box>
        </Box>
      </Box>
    </Box>
  );
}
