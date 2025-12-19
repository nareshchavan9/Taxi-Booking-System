import React, { useState, useEffect, useRef } from 'react';
import api from '../api/axiosConfig';
import { useAuth } from '../auth/AuthContext';
import { Container, Typography, Card, CardContent, Button, List, ListItem, ListItemText, Box, Chip, Dialog, DialogTitle, DialogContent, DialogActions, TextField, TableContainer, Paper, Table, TableHead, TableRow, TableCell, TableBody, Alert } from '@mui/material';

const DriverDashboard = () => {
    const { user } = useAuth();
    const [cab, setCab] = useState(null);
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState({ type: '', text: '' });
    const [showActiveBookings, setShowActiveBookings] = useState(false);
    const [showRecentHistory, setShowRecentHistory] = useState(false);

    // Refs for scrolling
    const activeBookingsRef = useRef(null);
    const recentHistoryRef = useRef(null);

    // Profile State
    const [profileDialog, setProfileDialog] = useState(false);
    const [profileData, setProfileData] = useState({
        id: null,
        name: '',
        email: '',
        password: '',
        role: ''
    });

    // Billing State
    const [billingDialog, setBillingDialog] = useState(false);
    const [bills, setBills] = useState([]);

    useEffect(() => {
        loadDriverData();
    }, [user]);

    const loadDriverData = async () => {
        try {
            if (!user || !user.userId) {
                setLoading(false);
                return;
            }

            // Fetch driver's assigned cab
            try {
                const cabResponse = await api.get(`/cabs/driver/${user.userId}`);
                setCab(cabResponse.data);

                // Fetch bookings for this cab
                if (cabResponse.data && cabResponse.data.id) {
                    const bookingsResponse = await api.get(`/bookings/cab/${cabResponse.data.id}`);
                    setBookings(bookingsResponse.data || []);
                }
            } catch (cabError) {
                console.log('No cab assigned to this driver yet');
                setCab(null);
                setBookings([]);
            }

            setLoading(false);
        } catch (error) {
            console.error('Error loading driver data:', error);
            setLoading(false);
        }
    };

    const handleCompleteRide = async (bookingId) => {
        console.log(`Completing ride for booking: ${bookingId}`);
        try {
            await api.put(`/bookings/${bookingId}/complete`);
            setMessage({ type: 'success', text: 'Ride marked as completed! Seat restored in system.' });
            setTimeout(() => setMessage({ type: '', text: '' }), 4000);
            await loadDriverData(); // Await refresh to show updated seats
        } catch (error) {
            setMessage({ type: 'error', text: 'Failed to complete ride. Please try again.' });
            setTimeout(() => setMessage({ type: '', text: '' }), 3000);
            console.error(error);
        }
    };

    const toggleAvailability = async () => {
        if (!cab) return;
        const nextAvailable = !cab.available;
        console.log(`Toggling availability for Cab ${cab.id}. Current: ${cab.available}, Next: ${nextAvailable}`);

        try {
            await api.put(`/cabs/${cab.id}/availability?available=${nextAvailable}`);
            setMessage({ type: 'success', text: `Cab is now ${nextAvailable ? 'Available for rides' : 'Not collecting rides'}` });
            setTimeout(() => setMessage({ type: '', text: '' }), 3000);
            await loadDriverData();
        } catch (error) {
            console.error('Failed to update availability:', error);
            setMessage({ type: 'error', text: 'Failed to update availability. Please check your connection.' });
            setTimeout(() => setMessage({ type: '', text: '' }), 3000);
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
                password: '', // Don't show current password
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

    const handleOpenBilling = async () => {
        try {
            const res = await api.get(`/billing/driver/${user.userId}`);
            setBills(res.data || []);
            setBillingDialog(true);
        } catch (err) {
            console.error('Failed to fetch billing history:', err);
            setMessage({ type: 'error', text: 'Failed to fetch billing details' });
        }
    };

    if (loading) {
        return <Container><Typography>Loading...</Typography></Container>;
    }

    if (!cab) {
        return (
            <Container>
                <Typography variant="h4" gutterBottom>Driver Dashboard</Typography>
                <Typography color="text.secondary">No cab assigned to you yet. Please contact admin.</Typography>
            </Container>
        );
    }

    const pendingBookings = bookings.filter(b => b.status === 'PENDING');
    const completedBookings = bookings.filter(b => b.status === 'COMPLETED');

    return (
        <Box className="auth-background" sx={{ py: 8, display: 'block', minHeight: '100vh' }}>
            <Container maxWidth="lg">
                <Box className="glass-card fade-in" sx={{ p: { xs: 2, md: 4 }, minHeight: '80vh' }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
                        <Box>
                            <Typography variant="h3" sx={{ fontWeight: 700, mb: 1, color: 'var(--primary-gold)', fontFamily: 'Outfit' }}>
                                Driver Portal
                            </Typography>
                            <Typography variant="subtitle1" sx={{ color: 'var(--text-secondary)' }}>
                                {user?.name || 'Executive Driver'} - Ride Management
                            </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', gap: 2 }}>
                            <Button
                                variant="outlined"
                                onClick={handleOpenBilling}
                                sx={{
                                    borderRadius: '12px',
                                    color: 'var(--primary-gold)',
                                    borderColor: 'var(--primary-gold)',
                                    textTransform: 'none',
                                    fontWeight: 600,
                                    '&:hover': { borderColor: 'var(--primary-gold-hover)', bgcolor: 'rgba(212,175,55,0.05)' }
                                }}
                            >
                                Billing Details
                            </Button>
                            <Button
                                variant="outlined"
                                onClick={handleOpenProfile}
                                sx={{
                                    borderRadius: '12px',
                                    color: 'white',
                                    borderColor: 'rgba(255,255,255,0.3)',
                                    textTransform: 'none',
                                    fontWeight: 600,
                                    '&:hover': { borderColor: 'white', bgcolor: 'rgba(255,255,255,0.05)' }
                                }}
                            >
                                My Profile
                            </Button>
                        </Box>
                    </Box>

                    {/* New Toggle Buttons Section */}
                    <Box sx={{ display: 'flex', gap: 2, mb: 4 }}>
                        <Button
                            variant="contained"
                            onClick={() => {
                                const nextState = !showActiveBookings;
                                setShowActiveBookings(nextState);
                                if (nextState) {
                                    setTimeout(() => activeBookingsRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
                                }
                            }}
                            sx={{
                                borderRadius: '12px',
                                background: showActiveBookings ? 'var(--primary-gold)' : 'rgba(255,255,255,0.05)',
                                color: showActiveBookings ? 'black' : 'white',
                                borderColor: 'var(--primary-gold)',
                                border: '1px solid',
                                textTransform: 'none',
                                fontWeight: 700,
                                px: 3,
                                '&:hover': { background: showActiveBookings ? 'var(--primary-gold-hover)' : 'rgba(255,255,255,0.1)' }
                            }}
                        >
                            Active Bookings ({pendingBookings.length})
                        </Button>
                        <Button
                            variant="outlined"
                            onClick={() => {
                                const nextState = !showRecentHistory;
                                setShowRecentHistory(nextState);
                                if (nextState) {
                                    setTimeout(() => recentHistoryRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
                                }
                            }}
                            sx={{
                                borderRadius: '12px',
                                color: showRecentHistory ? 'var(--primary-gold)' : 'white',
                                borderColor: showRecentHistory ? 'var(--primary-gold)' : 'rgba(255,255,255,0.3)',
                                textTransform: 'none',
                                fontWeight: 600,
                                px: 3,
                                '&:hover': { borderColor: 'var(--primary-gold)', bgcolor: 'rgba(212,175,55,0.05)' }
                            }}
                        >
                            {showRecentHistory ? 'Hide Recent History' : 'Recent History'}
                        </Button>
                    </Box>

                    {message.text && (
                        <Alert
                            severity={message.type === 'error' ? 'error' : 'success'}
                            sx={{ mb: 3, borderRadius: '12px', bgcolor: 'rgba(255,255,255,0.05)', color: message.type === 'error' ? '#ff5252' : '#4fc3f7', border: '1px solid rgba(255,255,255,0.1)' }}
                            onClose={() => setMessage({ type: '', text: '' })}
                        >
                            {message.text}
                        </Alert>
                    )}

                    <Box className="glass-card" sx={{ p: 3, mb: 4, bgcolor: 'rgba(255,255,255,0.02)', border: '1px solid var(--glass-border)' }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                            <Typography variant="h6" sx={{ color: 'var(--primary-gold)', fontWeight: 600 }}>Your Assigned Cab</Typography>
                            <Chip
                                label={cab.available ? 'AVAILABLE FOR RIDE' : 'NOT COLLECTING'}
                                sx={{
                                    bgcolor: cab.available ? 'rgba(76,175,80,0.1)' : 'rgba(255,255,255,0.05)',
                                    color: cab.available ? '#4caf50' : 'var(--text-secondary)',
                                    fontWeight: 700,
                                    borderRadius: '8px',
                                    border: `1px solid ${cab.available ? 'rgba(76,175,80,0.3)' : 'rgba(255,255,255,0.1)'}`
                                }}
                            />
                        </Box>
                        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2 }}>
                            <Box>
                                <Typography variant="body2" sx={{ color: 'var(--text-secondary)', mb: 0.5 }}>Vehicle Number</Typography>
                                <Typography variant="h6" sx={{ color: 'white', fontWeight: 600 }}>{cab.vehicleNumber}</Typography>
                            </Box>
                            <Box>
                                <Typography variant="body2" sx={{ color: 'var(--text-secondary)', mb: 0.5 }}>Cab Type</Typography>
                                <Typography variant="h6" sx={{ color: 'white', fontWeight: 600 }}>{cab.cabType}</Typography>
                            </Box>
                            <Box>
                                <Typography variant="body2" sx={{ color: 'var(--text-secondary)', mb: 0.5 }}>Current Capacity</Typography>
                                <Typography variant="h6" sx={{ color: 'white', fontWeight: 600 }}>
                                    {cab.availableSeats}/{cab.seatingCapacity} Seats Available
                                </Typography>
                            </Box>
                            <Box>
                                <Typography variant="body2" sx={{ color: 'var(--text-secondary)', mb: 0.5 }}>Operating Location</Typography>
                                <Typography variant="h6" sx={{ color: 'white', fontWeight: 600 }}>{cab.currentLocation}</Typography>
                            </Box>
                        </Box>
                        <Button
                            variant="contained"
                            fullWidth
                            onClick={toggleAvailability}
                            sx={{
                                mt: 3,
                                borderRadius: '12px',
                                background: cab.available ? 'rgba(255,82,82,0.1)' : 'linear-gradient(45deg, var(--primary-gold), var(--primary-gold-hover))',
                                color: cab.available ? '#ff5252' : 'black',
                                fontWeight: 700,
                                height: '50px',
                                border: cab.available ? '1px solid rgba(255,82,82,0.3)' : 'none',
                                '&:hover': {
                                    background: cab.available ? 'rgba(255,82,82,0.2)' : 'linear-gradient(45deg, var(--primary-gold-hover), var(--primary-gold))'
                                }
                            }}
                        >
                            {cab.available ? 'STOP COLLECTING RIDES' : 'START COLLECTING RIDES'}
                        </Button>
                    </Box>

                    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '1fr 1fr' }, gap: 4 }}>
                        {showActiveBookings && (
                            <Box ref={activeBookingsRef} className="fade-in">
                                <Typography variant="h6" sx={{ color: 'var(--primary-gold)', fontWeight: 600, mb: 2 }}>Active Bookings ({pendingBookings.length})</Typography>
                                {pendingBookings.length === 0 ? (
                                    <Box sx={{ p: 4, textAlign: 'center', bgcolor: 'rgba(255,255,255,0.02)', borderRadius: '16px', border: '1px dashed var(--glass-border)' }}>
                                        <Typography sx={{ color: 'var(--text-secondary)' }}>No active ride requests</Typography>
                                    </Box>
                                ) : (
                                    <List sx={{ bgcolor: 'rgba(255,255,255,0.02)', borderRadius: '16px', border: '1px solid var(--glass-border)', overflow: 'hidden' }}>
                                        {pendingBookings.map((booking) => (
                                            <ListItem
                                                key={booking.id}
                                                divider
                                                sx={{ borderBottomColor: 'var(--glass-border)', py: 2 }}
                                                secondaryAction={
                                                    <Button
                                                        variant="contained"
                                                        onClick={() => handleCompleteRide(booking.id)}
                                                        sx={{
                                                            borderRadius: '8px',
                                                            background: 'linear-gradient(45deg, #4caf50, #45a049)',
                                                            color: 'white',
                                                            fontWeight: 600,
                                                            textTransform: 'none',
                                                            '&:hover': { background: 'linear-gradient(45deg, #45a049, #4caf50)' }
                                                        }}
                                                    >
                                                        Complete
                                                    </Button>
                                                }
                                            >
                                                <ListItemText
                                                    primaryTypographyProps={{ sx: { color: 'white', fontWeight: 600 } }}
                                                    secondaryTypographyProps={{ sx: { color: 'var(--text-secondary)' } }}
                                                    primary={`Ride Request #${booking.id}`}
                                                    secondary={`${booking.pickupLocation} ➔ ${booking.dropLocation}`}
                                                />
                                            </ListItem>
                                        ))}
                                    </List>
                                )}
                            </Box>
                        )}

                        {showRecentHistory && (
                            <Box ref={recentHistoryRef} className="fade-in">
                                <Typography variant="h6" sx={{ color: 'var(--primary-gold)', fontWeight: 600, mb: 2 }}>Recent History ({completedBookings.length})</Typography>
                                {completedBookings.length === 0 ? (
                                    <Box sx={{ p: 4, textAlign: 'center', bgcolor: 'rgba(255,255,255,0.02)', borderRadius: '16px', border: '1px dashed var(--glass-border)' }}>
                                        <Typography sx={{ color: 'var(--text-secondary)' }}>No completed rides yet</Typography>
                                    </Box>
                                ) : (
                                    <List sx={{ bgcolor: 'rgba(255,255,255,0.02)', borderRadius: '16px', border: '1px solid var(--glass-border)', overflow: 'hidden' }}>
                                        {completedBookings.map((booking) => (
                                            <ListItem key={booking.id} divider sx={{ borderBottomColor: 'var(--glass-border)', py: 2 }}>
                                                <ListItemText
                                                    primaryTypographyProps={{ sx: { color: 'rgba(255,255,255,0.7)', fontWeight: 600 } }}
                                                    secondaryTypographyProps={{ sx: { color: 'var(--text-secondary)' } }}
                                                    primary={`Booking #${booking.id}`}
                                                    secondary={`${booking.pickupLocation} ➔ ${booking.dropLocation} | Fare: ₹${booking.fare?.toFixed(2) || 'N/A'}`}
                                                />
                                            </ListItem>
                                        ))}
                                    </List>
                                )}
                            </Box>
                        )}
                    </Box>
                </Box>
            </Container>

            {/* Profile Dialog */}
            <Dialog open={profileDialog} onClose={() => setProfileDialog(false)} maxWidth="sm" fullWidth
                PaperProps={{ className: 'glass-card', sx: { bgcolor: 'rgba(30,30,30,0.9)', backdropFilter: 'blur(10px)', color: 'white' } }}
            >
                <DialogTitle sx={{ color: 'var(--primary-gold)', fontWeight: 600 }}>Driver Executive Profile</DialogTitle>
                <DialogContent>
                    <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                        <TextField
                            label="Full Name"
                            value={profileData.name}
                            onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                            fullWidth
                            sx={inputStyles}
                        />
                        <TextField
                            label="Email Address"
                            value={profileData.email}
                            disabled
                            fullWidth
                            sx={{ ...inputStyles, opacity: 0.7 }}
                        />
                        <TextField
                            label="New Password (optional)"
                            type="password"
                            placeholder="Leave blank to keep current"
                            value={profileData.password}
                            onChange={(e) => setProfileData({ ...profileData, password: e.target.value })}
                            fullWidth
                            sx={inputStyles}
                        />
                        <Box sx={{ p: 2, bgcolor: 'rgba(255,255,255,0.05)', borderRadius: 2, border: '1px solid var(--glass-border)' }}>
                            <Typography variant="body2" color="var(--text-secondary)">Authorization: <strong>{profileData.role}</strong> (Fleet Access)</Typography>
                        </Box>
                    </Box>
                </DialogContent>
                <DialogActions sx={{ justifyContent: 'space-between', p: 3 }}>
                    <Button onClick={handleDeleteProfile} color="error" variant="outlined" sx={{ borderRadius: '12px', textTransform: 'none' }}>
                        Retire Account
                    </Button>
                    <Box>
                        <Button onClick={() => setProfileDialog(false)} sx={{ color: 'var(--text-secondary)', mr: 1 }}>Close</Button>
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
                            Save Changes
                        </Button>
                    </Box>
                </DialogActions>
            </Dialog>

            {/* Billing Dialog */}
            <Dialog open={billingDialog} onClose={() => setBillingDialog(false)} maxWidth="md" fullWidth
                PaperProps={{ className: 'glass-card', sx: { bgcolor: 'rgba(30,30,30,0.9)', backdropFilter: 'blur(10px)', color: 'white' } }}
            >
                <DialogTitle sx={{ color: 'var(--primary-gold)', fontWeight: 600 }}>Driver Earnings & Billing</DialogTitle>
                <DialogContent>
                    {/* Billing Summary Section */}
                    <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, mb: 3, mt: 1 }}>
                        <Box sx={{ p: 2, borderRadius: '12px', bgcolor: 'rgba(76,175,80,0.05)', border: '1px solid rgba(76,175,80,0.2)', textAlign: 'center' }}>
                            <Typography variant="body2" sx={{ color: 'rgba(76,175,80,0.8)', fontWeight: 600, mb: 0.5 }}>PAID AMOUNT</Typography>
                            <Typography variant="h5" sx={{ color: '#4caf50', fontWeight: 800 }}>
                                ₹{bills.filter(b => b.status === 'PAID').reduce((sum, b) => sum + (b.totalAmount || 0), 0).toFixed(2)}
                            </Typography>
                        </Box>
                        <Box sx={{ p: 2, borderRadius: '12px', bgcolor: 'rgba(212,175,55,0.05)', border: '1px solid rgba(212,175,55,0.2)', textAlign: 'center' }}>
                            <Typography variant="body2" sx={{ color: 'var(--primary-gold)', fontWeight: 600, mb: 0.5 }}>DUE AMOUNT</Typography>
                            <Typography variant="h5" sx={{ color: 'var(--primary-gold)', fontWeight: 800 }}>
                                ₹{bills.filter(b => b.status === 'DUE').reduce((sum, b) => sum + (b.totalAmount || 0), 0).toFixed(2)}
                            </Typography>
                        </Box>
                    </Box>

                    <TableContainer component={Box} sx={{ bgcolor: 'rgba(255,255,255,0.02)', borderRadius: '12px', border: '1px solid var(--glass-border)' }}>
                        <Table size="small">
                            <TableHead>
                                <TableRow>
                                    <TableCell sx={{ color: 'var(--primary-gold)', fontWeight: 700, borderBottomColor: 'var(--glass-border)' }}>Bill ID</TableCell>
                                    <TableCell sx={{ color: 'var(--primary-gold)', fontWeight: 700, borderBottomColor: 'var(--glass-border)' }}>Total Amount</TableCell>
                                    <TableCell sx={{ color: 'var(--primary-gold)', fontWeight: 700, borderBottomColor: 'var(--glass-border)' }}>Payout Status</TableCell>
                                    <TableCell sx={{ color: 'var(--primary-gold)', fontWeight: 700, borderBottomColor: 'var(--glass-border)' }}>Billing Period</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {bills.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={4} align="center" sx={{ py: 4, color: 'var(--text-secondary)', borderBottom: 'none' }}>No billing records found</TableCell>
                                    </TableRow>
                                ) : (
                                    bills.map((bill) => (
                                        <TableRow key={bill.id}>
                                            <TableCell sx={{ color: 'white', borderBottomColor: 'var(--glass-border)' }}>#{bill.id}</TableCell>
                                            <TableCell sx={{ color: 'white', borderBottomColor: 'var(--glass-border)' }}>₹{bill.totalAmount?.toFixed(2)}</TableCell>
                                            <TableCell sx={{ borderBottomColor: 'var(--glass-border)' }}>
                                                <Chip
                                                    label={bill.status}
                                                    size="small"
                                                    sx={{
                                                        bgcolor: bill.status === 'PAID' ? 'rgba(76,175,80,0.1)' : 'rgba(212,175,55,0.1)',
                                                        color: bill.status === 'PAID' ? '#4caf50' : 'var(--primary-gold)',
                                                        fontWeight: 700,
                                                        fontSize: '0.7rem'
                                                    }}
                                                />
                                            </TableCell>
                                            <TableCell sx={{ color: 'var(--text-secondary)', borderBottomColor: 'var(--glass-border)' }}>{bill.month}</TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </DialogContent>
                <DialogActions sx={{ p: 3 }}>
                    <Button onClick={() => setBillingDialog(false)} sx={{ color: 'var(--primary-gold)', fontWeight: 600 }}>Close Statement</Button>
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

export default DriverDashboard;
