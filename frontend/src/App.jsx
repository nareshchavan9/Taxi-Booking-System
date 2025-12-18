import React from 'react';
import { Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminDashboard from './pages/AdminDashboard';
import EmployeeDashboard from './pages/EmployeeDashboard';
import FinanceDashboard from './pages/FinanceDashboard';
import DriverDashboard from './pages/DriverDashboard';
import { useAuth } from './auth/AuthContext';
import { AppBar, Toolbar, Typography, Button, Box } from '@mui/material';

const PrivateRoute = ({ children }) => {
    const { token } = useAuth();
    return token ? children : <Navigate to="/login" />;
};

const Navigation = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    // Hide navigation on login and register pages
    if (location.pathname === '/login' || location.pathname === '/register') {
        return null;
    }

    return (
        <AppBar position="sticky" sx={{ background: 'rgba(15, 15, 15, 0.8)', backdropFilter: 'blur(10px)', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
            <Toolbar>
                <Typography
                    variant="h5"
                    component="div"
                    sx={{ flexGrow: 1, cursor: 'pointer', fontWeight: 700, fontFamily: 'Outfit', color: 'var(--primary-gold)' }}
                    onClick={() => navigate('/')}
                >
                    LuxTaxi
                </Typography>
                {user ? (
                    <>
                        <Typography variant="subtitle1" sx={{ mr: 2, color: 'var(--text-secondary)' }}>
                            {user.username}
                        </Typography>
                        <Button color="inherit" onClick={logout} sx={{ borderRadius: '8px', textTransform: 'none' }}>Logout</Button>
                    </>
                ) : (
                    <>
                        <Button color="inherit" onClick={() => navigate('/login')} sx={{ mr: 1, borderRadius: '8px', textTransform: 'none' }}>Login</Button>
                        <Button variant="contained" onClick={() => navigate('/register')} sx={{ bgcolor: 'var(--primary-gold)', borderRadius: '8px', textTransform: 'none', '&:hover': { bgcolor: 'var(--primary-gold-hover)' } }}>Register</Button>
                    </>
                )}
            </Toolbar>
        </AppBar>
    );
}

function App() {
    return (
        <Box sx={{ minHeight: '100vh', bgcolor: 'var(--dark-bg)' }}>
            <Navigation />
            <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/admin" element={<PrivateRoute><AdminDashboard /></PrivateRoute>} />
                <Route path="/employee" element={<PrivateRoute><EmployeeDashboard /></PrivateRoute>} />
                <Route path="/driver" element={<PrivateRoute><DriverDashboard /></PrivateRoute>} />
                <Route path="/finance" element={<PrivateRoute><FinanceDashboard /></PrivateRoute>} />
                <Route path="/" element={<Navigate to="/login" />} />
            </Routes>
        </Box>
    );
}

export default App;
