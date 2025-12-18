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
        <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h4" fontWeight="bold">Finance Dashboard</Typography>
                <Button variant="outlined" startIcon={<span className="material-icons">account_circle</span>} onClick={handleOpenProfile}>
                    My Profile
                </Button>
            </Box>

            {message.text && (
                <Alert severity={message.type || 'info'} sx={{ mb: 3 }} onClose={() => setMessage({ type: '', text: '' })}>
                    {message.text}
                </Alert>
            )}

            <Paper sx={{ width: '100%', overflow: 'hidden', borderRadius: 2, boxShadow: 3 }}>
                <Box sx={{ p: 2, bgcolor: '#f5f5f5', borderBottom: '1px solid #ddd' }}>
                    <Typography variant="h6">Company Invoices - {user?.username} (Admin)</Typography>
                </Box>
                <TableContainer>
                    <Table stickyHeader>
                        <TableHead>
                            <TableRow>
                                <TableCell><strong>Bill ID</strong></TableCell>
                                <TableCell><strong>Driver Name</strong></TableCell>
                                <TableCell><strong>Billing Month</strong></TableCell>
                                <TableCell><strong>Total Amount</strong></TableCell>
                                <TableCell><strong>Status</strong></TableCell>
                                <TableCell align="right"><strong>Actions</strong></TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {bills.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} align="center">
                                        <Typography color="text.secondary" sx={{ py: 2 }}>No billing history found.</Typography>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                bills.map((bill) => (
                                    <TableRow key={bill.id} hover>
                                        <TableCell>#{bill.id}</TableCell>
                                        <TableCell>{bill.driverName || 'N/A'}</TableCell>
                                        <TableCell>{bill.month}</TableCell>
                                        <TableCell>${bill.totalAmount?.toFixed(2)}</TableCell>
                                        <TableCell>
                                            <Chip
                                                label={bill.status}
                                                color={bill.status === 'PAID' ? 'success' : 'warning'}
                                                size="small"
                                            />
                                        </TableCell>
                                        <TableCell align="right">
                                            {bill.status === 'DUE' && (
                                                <Button
                                                    size="small"
                                                    variant="contained"
                                                    color="success"
                                                    onClick={() => handlePayBill(bill.id)}
                                                    sx={{ mr: 1 }}
                                                >
                                                    Mark Paid
                                                </Button>
                                            )}
                                            <Button
                                                size="small"
                                                variant="outlined"
                                                color="error"
                                                onClick={() => handleDeleteBill(bill.id)}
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
            </Paper>

            {/* Profile Dialog */}
            <Dialog open={profileDialog} onClose={() => setProfileDialog(false)} maxWidth="sm" fullWidth>
                <DialogTitle>Finance Administrator Profile</DialogTitle>
                <DialogContent>
                    <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <TextField
                            label="Name"
                            value={profileData.name}
                            onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                            fullWidth
                        />
                        <TextField
                            label="Email"
                            value={profileData.email}
                            onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                            fullWidth
                        />
                        <TextField
                            label="New Password (leave blank to keep current)"
                            type="password"
                            value={profileData.password}
                            onChange={(e) => setProfileData({ ...profileData, password: e.target.value })}
                            fullWidth
                        />
                        <Typography variant="caption" color="text.secondary">
                            Role: {profileData.role} (Cannot be changed)
                        </Typography>
                    </Box>
                </DialogContent>
                <DialogActions sx={{ justifyContent: 'space-between', px: 3, pb: 2 }}>
                    <Button onClick={handleDeleteProfile} color="error" variant="outlined">
                        Delete Account
                    </Button>
                    <Box>
                        <Button onClick={() => setProfileDialog(false)} sx={{ mr: 1 }}>Cancel</Button>
                        <Button onClick={handleUpdateProfile} variant="contained">Update</Button>
                    </Box>
                </DialogActions>
            </Dialog>
        </Container>
    );
};

export default FinanceDashboard;
