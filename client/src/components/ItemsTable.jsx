import { Autocomplete, IconButton, Table, TableBody, TableCell, TableHead, TableRow, TextField } from '@mui/material';
import DeleteIcon from '@mui/icons-material/DeleteOutline';
import { fmt } from '../utils';

const UNITS = ['BDL', 'PCS', 'KG', 'MTR', 'BOX'];
// Same table as the paper invoice. editable=true on the create page, false for viewing/printing.
export default function ItemsTable({ rows, totals, editable = false, setRows }) {
  const update = (i, key, value) => setRows(rows.map((r, idx) => (idx === i ? { ...r, [key]: value } : r)));
  const remove = (i) => setRows(rows.length > 1 ? rows.filter((_, idx) => idx !== i) : rows);

  const input = (r, i, key, props = {}) =>
    editable ? (
      <TextField
        variant="standard" fullWidth value={r[key] ?? ''} onChange={(e) => update(i, key, e.target.value)}
        slotProps={{ input: { disableUnderline: true }, htmlInput: { min: 0, 'aria-label': key } }} {...props}
      />
    ) : (
      r[key]
    );

  const totalQty = totals.items.reduce((s, r) => s + (Number(r.quantity) || 0), 0);
  const cols = editable ? 8 : 7;
  const label = { fontWeight: 600, textAlign: 'right' };
  const footer = [
    ['TAXABLE', totals.taxable],
    ['CGST 2.5%', totals.cgst],
    ['SGST 2.5%', totals.sgst],
    ['IGST 5%', totals.igst],
    ['TOTAL', totals.totalAmount],
  ];

  return (
    <Table
      size="small"
      sx={editable ? {
        tableLayout: 'fixed',
        minWidth: 840,
        '& th, & td': { border: '1px solid #d5d9e0', py: 0.8, px: 1, color: '#1f2937' },
        '& th': { bgcolor: '#f3f4f6', fontWeight: 700, fontSize: 11, whiteSpace: 'nowrap' },
        '& tbody tr:hover': { bgcolor: '#e9ebef' },
        '& .MuiTableCell-alignRight': { fontVariantNumeric: 'tabular-nums' },
      } : {
        '& th, & td': { border: '1px solid #333', py: 0.5, px: 1, color: '#000' },
        '& th': {
          bgcolor: '#fff',
          color: '#000',
          fontWeight: 600,
          fontSize: 14,
          letterSpacing: 'normal',
          textTransform: 'none',
        },
        tableLayout: 'fixed',
        minWidth: 0,
      }}
    >
      <TableHead>
        <TableRow>
          <TableCell sx={{ width: 40 }}>No</TableCell>
          <TableCell>Description</TableCell>
          <TableCell sx={{ width: 100 }}>HSN/SAC</TableCell>
          <TableCell sx={{ width: 90 }}>Quantity</TableCell>
          <TableCell sx={{ width: 90 }}>Unit</TableCell>
          <TableCell sx={{ width: 90 }}>Rate</TableCell>
          <TableCell sx={{ width: 110 }}>Amount</TableCell>
          {editable && <TableCell sx={{ width: 44, border: 'none !important' }} />}
        </TableRow>
      </TableHead>
      <TableBody>
        {rows.map((r, i) => (
          <TableRow key={i} sx={!editable && i === rows.length - 1 ? { height: 110, verticalAlign: 'top' } : {}}>
            <TableCell>{i + 1}</TableCell>
            <TableCell>{input(r, i, 'description', { multiline: true })}</TableCell>
            <TableCell>{input(r, i, 'hsn')}</TableCell>
            <TableCell>{input(r, i, 'quantity', { type: 'number' })}</TableCell>
            <TableCell>
              {editable ? (
                <Autocomplete
                  freeSolo disableClearable options={UNITS} inputValue={r.unit ?? ''}
                  onInputChange={(_, v) => update(i, 'unit', v)}
                  renderInput={(p) => <TextField {...p} variant="standard" slotProps={{ input: { ...p.InputProps, disableUnderline: true } }} />}
                />
              ) : (
                r.unit
              )}
            </TableCell>
            <TableCell>{input(r, i, 'rate', { type: 'number' })}</TableCell>
            <TableCell align="right">{fmt(totals.items[i]?.total ?? r.total)}</TableCell>
            {editable && (
              <TableCell sx={{ border: 'none !important', p: 0 }}>
                <IconButton size="small" aria-label="Remove row" onClick={() => remove(i)} disabled={rows.length === 1}>
                  <DeleteIcon fontSize="small" />
                </IconButton>
              </TableCell>
            )}
          </TableRow>
        ))}
        <TableRow>
          <TableCell colSpan={3} />
          <TableCell sx={{ fontWeight: 600 }}>{fmt(totalQty)}</TableCell>
          <TableCell />
          <TableCell sx={label}>{footer[0][0]}</TableCell>
          <TableCell align="right">{fmt(footer[0][1])}</TableCell>
          {editable && <TableCell sx={{ border: 'none !important' }} />}
        </TableRow>
        {footer.slice(1).map(([name, value]) => (
          <TableRow key={name}>
            <TableCell colSpan={5} sx={{ borderBottom: 'none', borderTop: 'none' }} />
            <TableCell sx={label}>{name}</TableCell>
            <TableCell align="right" sx={name === 'TOTAL' ? { fontWeight: 700 } : {}}>{fmt(value)}</TableCell>
            {editable && <TableCell sx={{ border: 'none !important' }} />}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
