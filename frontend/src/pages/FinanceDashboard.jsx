import React, { useState, useEffect } from 'react';
import api from '../api/axiosConfig';
import { useAuth } from '../auth/AuthContext';
import {
    Container, Typography, Box, Button, Paper, Table, TableBody,
    TableCell, TableContainer, TableHead, TableRow, Chip,
    Dialog, DialogTitle, DialogContent, DialogActions, TextField,
    Alert
} from '@mui/material';

const FinanceDashboard = () => {
    const { user } = useAuth();
    const [bills, setBills] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState({ type: '', text: '' });
    const companyId = 1; // Default for demo

    // Profile State
    const [profileDialog, setProfileDialog] = useState(false);
    const [profileData, setProfileData] = useState({
        id: null,
        name: '',
        email: '',
        password: '',
        role: ''
    });

    useEffect(() => {
        fetchBills();
    }, [user]);

    const fetchBills = async () => {
        try {
            const res = await api.get(`/billing/history/${companyId}`);
            setBills(res.data || []);
            setLoading(false);
        } catch (err) {
            console.error('Failed to fetch bills:', err);
            setLoading(false);
        }
    };

    const handleOpenProfile = async () => {
        if (!user?.userId) {
            setMessage({ type: 'error', text: 'Cannot fetch profile: User ID missing' });
            return;
        }

        try {
            const res = await api.get(`/employees/id/${user.userId}`);
            setProfileData({
                id: res.data.id,
                name: res.data.name,
                email: res.data.email,
                password: '',
                role: res.data.role
            });
            setProfileDialog(true);
        } catch (err) {
            console.error('Failed to fetch profile:', err);
            setMessage({ type: 'error', text: 'Failed to fetch profile details' });
        }
    };

    const handleUpdateProfile = async () => {
        try {
            await api.put(`/employees/${profileData.id}`, profileData);
            setMessage({ type: 'success', text: 'Profile updated successfully' });
            setTimeout(() => setMessage({ type: '', text: '' }), 3000);
            setProfileDialog(false);
        } catch (err) {
            console.error('Failed to update profile:', err);
            setMessage({ type: 'error', text: 'Failed to update profile' });
        }
    };

    const handleDeleteProfile = async () => {
        if (window.confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
            try {
                await api.delete(`/employees/${profileData.id}`);
                alert('Account deleted successfully');
                window.location.href = '/login';
            } catch (err) {
                console.error('Failed to delete profile:', err);
                setMessage({ type: 'error', text: 'Failed to delete account' });
            }
        }
    };

    const handlePayBill = async (billId) => {
        try {
            await api.put(`/billing/${billId}/pay`);
            setMessage({ type: 'success', text: 'Bill marked as PAID!' });
            setTimeout(() => setMessage({ type: '', text: '' }), 3000);
            fetchBills();
        } catch (err) {
            console.error('Failed to pay bill:', err);
            setMessage({ type: 'error', text: 'Failed to update bill status' });
        }
    };

    const handleDeleteBill = async (billId) => {
        if (window.confirm('Are you sure you want to delete this bill record?')) {
            try {
                await api.delete(`/billing/${billId}`);
                setMessage({ type: 'info', text: 'Bill deleted' });
                setTimeout(() => setMessage({ type: '', text: '' }), 3000);
                fetchBills();
            } catch (err) {
                console.error('Failed to delete bill:', err);
                setMessage({ type: 'error', text: 'Failed to delete bill' });
            }
        }
    };

    if (loading) return <Container sx={{ mt: 4 }}><Typography>Loading Bills...</Typography></Container>;

    return (
        <Box className="auth-background" sx={{ py: 8, display: 'block', minHeight: '100vh' }}>
            <Container maxWidth="lg">
                <Box className="glass-card fade-in" sx={{ p: { xs: 2, md: 4 }, minHeight: '80vh' }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
                        <Box>
                            <Typography variant="h3" sx={{ fontWeight: 700, mb: 1, color: 'var(--primary-gold)', fontFamily: 'Outfit' }}>
                                Finance Control
                            </Typography>
                            <Typography variant="subtitle1" sx={{ color: 'var(--text-secondary)' }}>
                                {user?.username} - Accounts & Invoices
                            </Typography>
                        </Box>
                        <Button
                            variant="outlined"
                            onClick={handleOpenProfile}
                            sx={{
                                borderRadius: '12px',
                                color: 'var(--primary-gold)',
                                borderColor: 'var(--primary-gold)',
                                textTransform: 'none',
                                fontWeight: 600,
                                px: 3,
                                '&:hover': { borderColor: 'var(--primary-gold-hover)', bgcolor: 'rgba(212,175,55,0.05)' }
                            }}
                        >
                            My Profile
                        </Button>
                    </Box>

                    {message.text && (
                        <Alert
                            severity={message.type === 'error' ? 'error' : (message.type === 'success' ? 'success' : 'info')}
                            sx={{ mb: 3, borderRadius: '12px', bgcolor: 'rgba(255,255,255,0.05)', color: message.type === 'error' ? '#ff5252' : '#4fc3f7', border: '1px solid rgba(255,255,255,0.1)' }}
                            onClose={() => setMessage({ type: '', text: '' })}
                        >
                            {message.text}
                        </Alert>
                    )}

                    <Box className="glass-card" sx={{ overflow: 'hidden', borderRadius: '16px', border: '1px solid var(--glass-border)', bgcolor: 'rgba(255,255,255,0.01)' }}>
                        <Box sx={{ p: 2.5, bgcolor: 'rgba(255,255,255,0.03)', borderBottom: '1px solid var(--glass-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Typography variant="h6" sx={{ color: 'white', fontWeight: 600 }}>Master Invoice Registry</Typography>
                            <Chip label="FINANCE ADMIN" size="small" sx={{ bgcolor: 'var(--primary-gold)', color: 'black', fontWeight: 700 }} />
                        </Box>
                        <TableContainer sx={{ maxHeight: '60vh' }}>
                            <Table stickyHeader sx={{ '& .MuiTableCell-stickyHeader': { bgcolor: 'rgba(40,40,40,0.95)', color: 'var(--primary-gold)', fontWeight: 700, borderBottom: '2px solid var(--glass-border)' } }}>
                                <TableHead>
                                    <TableRow>
                                        <TableCell>Bill ID</TableCell>
                                        <TableCell>Driver Name</TableCell>
                                        <TableCell>Billing Month</TableCell>
                                        <TableCell>Total Amount</TableCell>
                                        <TableCell>Status</TableCell>
                                        <TableCell align="right">Actions</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {bills.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={6} align="center" sx={{ py: 8, color: 'var(--text-secondary)', borderBottom: 'none' }}>
                                                <Typography variant="body1">No billing history found in the registry.</Typography>
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        bills.map((bill) => (
                                            <TableRow key={bill.id} hover sx={{ '&:hover': { bgcolor: 'rgba(255,255,255,0.02) !important' } }}>
                                                <TableCell sx={{ color: 'white', borderBottomColor: 'var(--glass-border)' }}>#{bill.id}</TableCell>
                                                <TableCell sx={{ color: 'white', borderBottomColor: 'var(--glass-border)' }}>{bill.driverName || 'N/A'}</TableCell>
                                                <TableCell sx={{ color: 'var(--text-secondary)', borderBottomColor: 'var(--glass-border)' }}>{bill.month}</TableCell>
                                                <TableCell sx={{ color: 'white', fontWeight: 600, borderBottomColor: 'var(--glass-border)' }}>₹{bill.totalAmount?.toFixed(2)}</TableCell>
                                                <TableCell sx={{ borderBottomColor: 'var(--glass-border)' }}>
                                                    <Chip
                                                        label={bill.status}
                                                        size="small"
                                                        sx={{
                                                            bgcolor: bill.status === 'PAID' ? 'rgba(76,175,80,0.1)' : 'rgba(212,175,55,0.1)',
                                                            color: bill.status === 'PAID' ? '#4caf50' : 'var(--primary-gold)',
                                                            fontWeight: 700,
                                                            border: `1px solid ${bill.status === 'PAID' ? 'rgba(76,175,80,0.3)' : 'rgba(212,175,55,0.3)'}`
                                                        }}
                                                    />
                                                </TableCell>
                                                <TableCell align="right" sx={{ borderBottomColor: 'var(--glass-border)' }}>
                                                    {bill.status === 'DUE' && (
                                                        <Button
                                                            size="small"
                                                            variant="contained"
                                                            onClick={() => handlePayBill(bill.id)}
                                                            sx={{
                                                                mr: 1,
                                                                borderRadius: '8px',
                                                                bgcolor: '#4caf50',
                                                                color: 'white',
                                                                fontWeight: 600,
                                                                textTransform: 'none',
                                                                '&:hover': { bgcolor: '#45a049' }
                                                            }}
                                                        >
                                                            Mark Paid
                                                        </Button>
                                                    )}
                                                    <Button
                                                        size="small"
                                                        variant="outlined"
                                                        color="error"
                                                        onClick={() => handleDeleteBill(bill.id)}
                                                        sx={{ borderRadius: '8px', textTransform: 'none', fontWeight: 600 }}
                                                    >
                                                        Delete
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Box>
                </Box>
            </Container>

            {/* Profile Dialog */}
            <Dialog open={profileDialog} onClose={() => setProfileDialog(false)} maxWidth="sm" fullWidth
                PaperProps={{ className: 'glass-card', sx: { bgcolor: 'rgba(30,30,30,0.9)', backdropFilter: 'blur(10px)', color: 'white' } }}
            >
                <DialogTitle sx={{ color: 'var(--primary-gold)', fontWeight: 600 }}>Finance Executive Profile</DialogTitle>
                <DialogContent>
                    <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                        <TextField
                            label="Account Manager"
                            value={profileData.name}
                            onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                            fullWidth
                            sx={inputStyles}
                        />
                        <TextField
                            label="Email"
                            value={profileData.email}
                            disabled
                            fullWidth
                            sx={{ ...inputStyles, opacity: 0.7 }}
                        />
                        <TextField
                            label="Security Credentials (New Password)"
                            type="password"
                            placeholder="Leave blank to keep current"
                            value={profileData.password}
                            onChange={(e) => setProfileData({ ...profileData, password: e.target.value })}
                            fullWidth
                            sx={inputStyles}
                        />
                        <Box sx={{ p: 2, bgcolor: 'rgba(255,255,255,0.05)', borderRadius: 2, border: '1px solid var(--glass-border)' }}>
                            <Typography variant="body2" color="var(--text-secondary)">Access Level: <strong>{profileData.role}</strong> (Company Financials)</Typography>
                        </Box>
                    </Box>
                </DialogContent>
                <DialogActions sx={{ justifyContent: 'space-between', p: 3 }}>
                    <Button onClick={handleDeleteProfile} color="error" variant="outlined" sx={{ borderRadius: '12px', textTransform: 'none' }}>
                        Decommission Account
                    </Button>
                    <Box>
                        <Button onClick={() => setProfileDialog(false)} sx={{ color: 'var(--text-secondary)', mr: 1 }}>Cancel</Button>
                        <Button
                            onClick={handleUpdateProfile}
                            variant="contained"
                            sx={{
                                bgcolor: 'var(--primary-gold)',
                                color: 'black',
                                fontWeight: 700,
                                borderRadius: '12px',
                                px: 4,
                                '&:hover': { bgcolor: 'var(--primary-gold-hover)' }
                            }}
                        >
                            Update
                        </Button>
                    </Box>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

const inputStyles = {
    '& .MuiOutlinedInput-root': {
        borderRadius: '12px',
        color: 'white',
        '& fieldset': { borderColor: 'rgba(255,255,255,0.2)' },
        '&:hover fieldset': { borderColor: 'var(--primary-gold)' },
        '&.Mui-focused fieldset': { borderColor: 'var(--primary-gold)' },
    },
    '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.5)' },
    '& .MuiInputLabel-root.Mui-focused': { color: 'var(--primary-gold)' },
};

export default FinanceDashboard;
