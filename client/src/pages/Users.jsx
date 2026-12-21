import { useEffect, useState } from 'react';
import { Alert, Button, IconButton, Paper, Stack, Table, TableBody, TableCell, TableHead, TableRow, TextField } from '@mui/material';
import KeyIcon from '@mui/icons-material/VpnKeyOutlined';
import DeleteIcon from '@mui/icons-material/DeleteOutline';
import api, { errMsg } from '../api';
import PageHeader from '../components/PageHeader.jsx';

export default function Users() {
  const [users, setUsers] = useState([]);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState(null);

  const load = () => api.get('/users').then((r) => setUsers(r.data)).catch((e) => setMsg({ severity: 'error', text: errMsg(e) }));
  useEffect(() => { load(); }, []);

  const run = async (fn, okText) => {
    try { await fn(); if (okText) setMsg({ severity: 'success', text: okText }); load(); }
    catch (err) { setMsg({ severity: 'error', text: errMsg(err) }); }
  };

  const add = (e) => {
    e.preventDefault();
    run(async () => { await api.post('/users', { username, password }); setUsername(''); setPassword(''); }, 'User created.');
  };

  const resetPassword = (u) => {
    const p = window.prompt(`New password for ${u.username}`);
    if (p) run(() => api.put(`/users/${u._id}/password`, { password: p }), 'Password changed.');
  };

  const remove = (u) => {
    if (window.confirm(`Delete user ${u.username}?`)) run(() => api.delete(`/users/${u._id}`), 'User deleted.');
  };

  return (
    <Stack spacing={2.5} sx={{ maxWidth: 720 }}>
      <PageHeader title="User Management" description="Create user accounts and manage access to the invoice workspace." />
      {msg && <Alert severity={msg.severity} onClose={() => setMsg(null)}>{msg.text}</Alert>}

      <Paper component="form" onSubmit={add} sx={{ p: { xs: 2, sm: 2.5 } }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
          <TextField label="Username" value={username} onChange={(e) => setUsername(e.target.value)} required fullWidth />
          <TextField label="Password" value={password} onChange={(e) => setPassword(e.target.value)} required fullWidth />
          <Button type="submit" variant="contained" sx={{ flexShrink: 0 }}>Create user</Button>
        </Stack>
      </Paper>

      <Paper sx={{ overflowX: 'auto' }}>
        <Table size="small">
          <TableHead><TableRow><TableCell>Username</TableCell><TableCell>Created</TableCell><TableCell /></TableRow></TableHead>
          <TableBody sx={{ '& tr:last-child td': { borderBottom: 0 } }}>
            {users.map((u) => (
              <TableRow key={u._id}>
                <TableCell>{u.username}</TableCell>
                <TableCell>{new Date(u.createdAt).toLocaleDateString('en-GB')}</TableCell>
                <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                  <IconButton aria-label="Change password" onClick={() => resetPassword(u)}><KeyIcon fontSize="small" /></IconButton>
                  <IconButton aria-label="Delete" onClick={() => remove(u)}><DeleteIcon fontSize="small" /></IconButton>
                </TableCell>
              </TableRow>
            ))}
            {!users.length && <TableRow><TableCell colSpan={3} align="center" sx={{ py: 4, color: 'text.secondary' }}>No users yet.</TableCell></TableRow>}
          </TableBody>
        </Table>
      </Paper>
    </Stack>
  );
}
