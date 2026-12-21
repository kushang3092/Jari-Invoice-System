import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Avatar, Box, Button, Divider, Drawer, IconButton, List, ListItemButton, ListItemIcon, ListItemText, Stack, Typography,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import NoteAddIcon from '@mui/icons-material/NoteAddOutlined';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLongOutlined';
import PersonAddIcon from '@mui/icons-material/PersonAddAltOutlined';
import BusinessIcon from '@mui/icons-material/BusinessOutlined';
import GroupIcon from '@mui/icons-material/GroupOutlined';
import LogoutIcon from '@mui/icons-material/LogoutOutlined';
import ReceiptIcon from '@mui/icons-material/ReceiptLong';
import { useAuth } from '../auth.jsx';

const WIDTH = 248;

const menus = {
  user: [
    { label: 'Create Invoice', to: '/create-invoice', icon: <NoteAddIcon /> },
    { label: 'Invoices', to: '/records', icon: <ReceiptLongIcon /> },
    { label: 'Consumers', to: '/parties', icon: <PersonAddIcon /> },
  ],
  admin: [
    { label: 'Enterprise Management', to: '/enterprises', icon: <BusinessIcon /> },
    { label: 'User Management', to: '/users', icon: <GroupIcon /> },
  ],
};

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const drawer = (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <Stack direction="row" spacing={1.25} alignItems="center" sx={{ px: 2.25, py: 2, minHeight: 72 }}>
        <Box sx={{ width: 36, height: 36, borderRadius: 1.5, display: 'grid', placeItems: 'center', bgcolor: 'primary.main', color: '#fff' }}>
          <ReceiptIcon fontSize="small" />
        </Box>
        <Box>
          <Typography fontWeight={700} fontSize={15} lineHeight={1.2}>Jari Ledger</Typography>
          <Typography variant="caption" color="text.secondary">Billing &amp; GST</Typography>
        </Box>
      </Stack>
      <Divider />
      <Typography variant="overline" sx={{ px: 2.25, pt: 2, pb: 0.75, color: 'text.secondary', fontSize: 10, fontWeight: 700, letterSpacing: '0.1em' }}>
        {user.role === 'admin' ? 'Administration' : 'Workspace'}
      </Typography>
      <List sx={{ px: 1.25, pt: 0 }}>
        {menus[user.role].map((m) => (
          <ListItemButton
            key={m.to}
            component={NavLink}
            to={m.to}
            onClick={() => setOpen(false)}
            sx={{
              minHeight: 42,
              mb: 0.5,
              borderRadius: 1.25,
              color: 'text.secondary',
              '& .MuiListItemIcon-root': { color: 'inherit' },
              '&:hover': { bgcolor: 'primary.light', color: 'primary.dark' },
              '&.active': {
                bgcolor: 'primary.main',
                color: '#fff',
                '&:hover': { bgcolor: 'primary.dark' },
              },
            }}
          >
            <ListItemIcon sx={{ minWidth: 36 }}>{m.icon}</ListItemIcon>
            <ListItemText primary={m.label} primaryTypographyProps={{ fontSize: 13, fontWeight: 600 }} />
          </ListItemButton>
        ))}
      </List>
      <Box sx={{ flexGrow: 1 }} />
      <Divider />
      <Stack direction="row" spacing={1.25} alignItems="center" sx={{ px: 2, py: 1.75 }}>
        <Avatar sx={{ width: 34, height: 34, bgcolor: 'primary.light', color: 'primary.dark', fontSize: 13, fontWeight: 700 }}>
          {user.username.slice(0, 2).toUpperCase()}
        </Avatar>
        <Box sx={{ minWidth: 0 }}>
          <Typography noWrap fontSize={12} fontWeight={700}>{user.username}</Typography>
          <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'capitalize' }}>{user.role}</Typography>
        </Box>
      </Stack>
      <Box sx={{ px: 1.5, pb: 1.5 }}>
        <Button
          fullWidth
          variant="outlined"
          startIcon={<LogoutIcon />}
          onClick={() => { logout(); navigate('/login'); }}
          sx={{ minHeight: 36, borderColor: 'divider', color: 'text.primary', fontSize: 12 }}
        >
          Logout
        </Button>
      </Box>
    </Box>
  );

  return (
    <Box className="app-shell" sx={{ display: 'flex', minHeight: '100vh' }}>
      <Box component="nav" className="no-print" sx={{ width: { md: WIDTH }, flexShrink: 0 }}>
        <Drawer variant="temporary" open={open} onClose={() => setOpen(false)}
          sx={{ display: { xs: 'block', md: 'none' }, '& .MuiDrawer-paper': { width: WIDTH, borderRight: '1px solid', borderRightColor: 'divider', backgroundImage: 'linear-gradient(180deg, #ffffff 0%, #e5e7eb 100%)' } }}>
          {drawer}
        </Drawer>
        <Drawer variant="permanent" open
          sx={{ display: { xs: 'none', md: 'block' }, '& .MuiDrawer-paper': { width: WIDTH, boxSizing: 'border-box', borderRight: '1px solid', borderRightColor: 'divider', backgroundImage: 'linear-gradient(180deg, #ffffff 0%, #e5e7eb 100%)' } }}>
          {drawer}
        </Drawer>
      </Box>

      <Box component="main" sx={{ flexGrow: 1, minWidth: 0, px: { xs: 2, md: 3.5 }, py: { xs: 2, md: 3 }, bgcolor: 'background.default' }}>
        <Stack direction="row" alignItems="center" spacing={1} className="no-print" sx={{ display: { xs: 'flex', md: 'none' }, mb: 2 }}>
          <IconButton aria-label="Open navigation" onClick={() => setOpen(true)} sx={{ bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider' }}>
            <MenuIcon />
          </IconButton>
          <Typography fontWeight={700}>Jari Ledger</Typography>
        </Stack>
        <Box sx={{ maxWidth: 1240, mx: 'auto' }}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}
