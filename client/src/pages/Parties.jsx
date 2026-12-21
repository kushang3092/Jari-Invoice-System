import { useEffect, useState } from 'react';
import { Alert, Box, Button, IconButton, Paper, Stack, Table, TableBody, TableCell, TableHead, TableRow, TextField, Typography } from '@mui/material';
import EditIcon from '@mui/icons-material/EditOutlined';
import DeleteIcon from '@mui/icons-material/DeleteOutline';
import api, { errMsg } from '../api';
import PageHeader from '../components/PageHeader.jsx';

const blank = { name: '', address: '', gstNumber: '', placeOfSupply: '' };

export default function Parties() {
  const [parties, setParties] = useState([]);
  const [form, setForm] = useState(blank);
  const [editId, setEditId] = useState(null);
  const [msg, setMsg] = useState(null); // { severity, text }

  const load = () => api.get('/parties').then((r) => setParties(r.data)).catch((e) => setMsg({ severity: 'error', text: errMsg(e) }));
  useEffect(() => { load(); }, []);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    try {
      if (editId) await api.put(`/parties/${editId}`, form);
      else await api.post('/parties', form);
      setMsg({ severity: 'success', text: editId ? 'Party updated.' : 'Party added.' });
      setForm(blank);
      setEditId(null);
      load();
    } catch (err) {
      setMsg({ severity: 'error', text: errMsg(err) });
    }
  };

  const remove = async (p) => {
    if (!window.confirm(`Delete ${p.name}? Old invoices will not change.`)) return;
    try { await api.delete(`/parties/${p._id}`); load(); } catch (err) { setMsg({ severity: 'error', text: errMsg(err) }); }
  };

  return (
    <Stack spacing={2.5} sx={{ maxWidth: 960 }}>
      <PageHeader title="Add New Party" description="Manage consumer and customer details for your invoices." />
      {msg && <Alert severity={msg.severity} onClose={() => setMsg(null)}>{msg.text}</Alert>}

      <Paper component="form" onSubmit={save} sx={{ p: { xs: 2, sm: 2.5 } }}>
        <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' } }}>
          <TextField label="Party name" value={form.name} onChange={set('name')} required />
          <TextField label="GST number" value={form.gstNumber} onChange={set('gstNumber')} slotProps={{ htmlInput: { maxLength: 15 } }} />
          <TextField label="Place of supply" value={form.placeOfSupply} onChange={set('placeOfSupply')} />
          <TextField label="Address" value={form.address} onChange={set('address')} required multiline minRows={2} sx={{ gridColumn: { md: '1 / -1' } }} />
        </Box>
        <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
          <Button type="submit" variant="contained">{editId ? 'Save changes' : 'Add party'}</Button>
          {editId && <Button onClick={() => { setEditId(null); setForm(blank); }}>Cancel</Button>}
        </Stack>
      </Paper>

      <Paper sx={{ overflowX: 'auto' }}>
        <Table size="small">
          <TableHead><TableRow><TableCell>Name</TableCell><TableCell>GST number</TableCell><TableCell>Place of supply</TableCell><TableCell>Address</TableCell><TableCell /></TableRow></TableHead>
          <TableBody sx={{ '& tr:last-child td': { borderBottom: 0 } }}>
            {parties.map((p) => (
              <TableRow key={p._id}>
                <TableCell>{p.name}</TableCell><TableCell>{p.gstNumber}</TableCell><TableCell>{p.placeOfSupply}</TableCell><TableCell>{p.address}</TableCell>
                <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                  <IconButton aria-label="Edit" onClick={() => { setEditId(p._id); setForm({ name: p.name, address: p.address, gstNumber: p.gstNumber, placeOfSupply: p.placeOfSupply || '' }); window.scrollTo(0, 0); }}><EditIcon fontSize="small" /></IconButton>
                  <IconButton aria-label="Delete" onClick={() => remove(p)}><DeleteIcon fontSize="small" /></IconButton>
                </TableCell>
              </TableRow>
            ))}
            {!parties.length && <TableRow><TableCell colSpan={5} align="center" sx={{ py: 4, color: 'text.secondary' }}>No parties yet. Add your first party above.</TableCell></TableRow>}
          </TableBody>
        </Table>
      </Paper>
    </Stack>
  );
}
