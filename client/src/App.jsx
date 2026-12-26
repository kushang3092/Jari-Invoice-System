import { Navigate, Route, Routes } from 'react-router-dom';
import { Alert, Box, CircularProgress } from '@mui/material';
import { useAuth } from './auth.jsx';
import Layout from './components/Layout.jsx';
import Login from './pages/Login.jsx';
import CreateInvoice from './pages/CreateInvoice.jsx';
import Records from './pages/Records.jsx';
import InvoiceView from './pages/InvoiceView.jsx';
import Parties from './pages/Parties.jsx';
import Enterprises from './pages/Enterprises.jsx';
import Users from './pages/Users.jsx';

const home = (user) => (user.role === 'admin' ? '/enterprises' : '/create-invoice');

// Only lets the right role into a page
const Role = ({ allow, children }) => {
  const { user } = useAuth();
  return user.role === allow ? children : <Navigate to={home(user)} replace />;
};

export default function App() {
  const { user, loading, authError } = useAuth();
  if (loading) {
    return <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}><CircularProgress /></Box>;
  }
  if (authError) {
    return <Box sx={{ maxWidth: 600, mx: 'auto', mt: 4, p: 2 }}><Alert severity="error">{authError}</Alert></Box>;
  }
  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="*" element={<Navigate to="/login" replace />} />    
      </Routes>
    );
  }
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/create-invoice" element={<Role allow="user"><CreateInvoice /></Role>} />
        <Route path="/records" element={<Role allow="user"><Records /></Role>} />
        <Route path="/records/:id/edit" element={<Role allow="user"><CreateInvoice /></Role>} />
        <Route path="/records/:id" element={<Role allow="user"><InvoiceView /></Role>} />
        <Route path="/parties" element={<Role allow="user"><Parties /></Role>} />
        <Route path="/enterprises" element={<Role allow="admin"><Enterprises /></Role>} />
        <Route path="/users" element={<Role allow="admin"><Users /></Role>} />
        <Route path="*" element={<Navigate to={home(user)} replace />} />
      </Route>
    </Routes>
  );
}
