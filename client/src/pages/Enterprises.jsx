import { useEffect, useState } from 'react';
import { Alert, Autocomplete, Box, Button, IconButton, Paper, Stack, Table, TableBody, TableCell, TableHead, TableRow, TextField } from '@mui/material';
import EditIcon from '@mui/icons-material/EditOutlined';
import DeleteIcon from '@mui/icons-material/DeleteOutline';
import api, { errMsg } from '../api';
import PageHeader from '../components/PageHeader.jsx';

const blank = { name: '', address: '', email: '', mobiles: '', gstNumber: '', accountNo: '', branch: '', ifsc: '', user: null };

export default function Enterprises() {
  const [list, setList] = useState([]);
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(blank);
  const [editId, setEditId] = useState(null);
  const [msg, setMsg] = useState(null);

  const load = () =>
    Promise.all([api.get('/enterprises'), api.get('/users')])
      .then(([e, u]) => { setList(e.data); setUsers(u.data); })
      .catch((err) => setMsg({ severity: 'error', text: errMsg(err) }));
  useEffect(() => { load(); }, []);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    if (!form.user) return setMsg({ severity: 'error', text: 'Select the user who will use this enterprise.' });
    const body = {
      name: form.name, address: form.address, email: form.email, mobiles: form.mobiles, gstNumber: form.gstNumber,
      bank: { accountNo: form.accountNo, branch: form.branch, ifsc: form.ifsc }, user_id: form.user._id,
    };
    try {
      if (editId) await api.put(`/enterprises/${editId}`, body);
      else await api.post('/enterprises', body);
      setMsg({ severity: 'success', text: editId ? 'Enterprise updated.' : 'Enterprise added.' });
      setForm(blank);
      setEditId(null);
      load();
    } catch (err) {
      setMsg({ severity: 'error', text: errMsg(err) });
    }
  };

  const edit = (en) => {
    setEditId(en._id);
    setForm({
      name: en.name, address: en.address, email: en.email || '', mobiles: (en.mobiles || []).join(', '), gstNumber: en.gstNumber,
      accountNo: en.bank?.accountNo || '', branch: en.bank?.branch || '', ifsc: en.bank?.ifsc || '',
      user: users.find((u) => u._id === en.user_id?._id) || null,
    });
    window.scrollTo(0, 0);
  };

  const remove = async (en) => {
    if (!window.confirm(`Delete ${en.name}?`)) return;
    try { await api.delete(`/enterprises/${en._id}`); load(); } catch (err) { setMsg({ severity: 'error', text: errMsg(err) }); }
  };

  return (
    <Stack spacing={2.5} sx={{ maxWidth: 960 }}>
      <PageHeader title="Enterprise Management" description="Manage business profiles and assign each enterprise to its user." />
      {msg && <Alert severity={msg.severity} onClose={() => setMsg(null)}>{msg.text}</Alert>}

      <Paper component="form" onSubmit={save} sx={{ p: { xs: 2, sm: 2.5 } }}>
        <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' } }}>
          <TextField label="Enterprise name" value={form.name} onChange={set('name')} required />
          <TextField label="GST number" value={form.gstNumber} onChange={set('gstNumber')} required slotProps={{ htmlInput: { maxLength: 15 } }} />
          <TextField label="Address" value={form.address} onChange={set('address')} required multiline minRows={2} sx={{ gridColumn: { md: '1 / -1' } }} />
          <TextField label="Email" type="email" value={form.email} onChange={set('email')} />
          <TextField label="Mobile numbers (separate with comma)" value={form.mobiles} onChange={set('mobiles')} />
          <TextField label="Bank account number" value={form.accountNo} onChange={set('accountNo')} />
          <TextField label="Bank branch" value={form.branch} onChange={set('branch')} />
          <TextField label="IFSC code" value={form.ifsc} onChange={set('ifsc')} />
          <Autocomplete
            options={users} value={form.user} onChange={(_, v) => setForm({ ...form, user: v })}
            getOptionLabel={(o) => o.username} isOptionEqualToValue={(a, b) => a._id === b._id}
            noOptionsText="Create a user first (Users page)"
            renderInput={(p) => <TextField {...p} label="Belongs to user" required />}
          />
        </Box>
        <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
          <Button type="submit" variant="contained">{editId ? 'Save changes' : 'Add enterprise'}</Button>
          {editId && <Button onClick={() => { setEditId(null); setForm(blank); }}>Cancel</Button>}
        </Stack>
      </Paper>

      <Paper sx={{ overflowX: 'auto' }}>
        <Table size="small">
          <TableHead><TableRow><TableCell>Name</TableCell><TableCell>GST number</TableCell><TableCell>User</TableCell><TableCell /></TableRow></TableHead>
          <TableBody sx={{ '& tr:last-child td': { borderBottom: 0 } }}>
            {list.map((en) => (
              <TableRow key={en._id}>
                <TableCell>{en.name}</TableCell><TableCell>{en.gstNumber}</TableCell><TableCell>{en.user_id?.username}</TableCell>
                <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                  <IconButton aria-label="Edit" onClick={() => edit(en)}><EditIcon fontSize="small" /></IconButton>
                  <IconButton aria-label="Delete" onClick={() => remove(en)}><DeleteIcon fontSize="small" /></IconButton>
                </TableCell>
              </TableRow>
            ))}
            {!list.length && <TableRow><TableCell colSpan={4} align="center" sx={{ py: 4, color: 'text.secondary' }}>No enterprises yet.</TableCell></TableRow>}
          </TableBody>
        </Table>
      </Paper>
    </Stack>
  );
}
