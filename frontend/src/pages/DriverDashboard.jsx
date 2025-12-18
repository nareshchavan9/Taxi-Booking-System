import React, { useState, useEffect } from 'react';
import api from '../api/axiosConfig';
import { useAuth } from '../auth/AuthContext';
import { Container, Typography, Card, CardContent, Button, List, ListItem, ListItemText, Box, Chip, Dialog, DialogTitle, DialogContent, DialogActions, TextField, TableContainer, Paper, Table, TableHead, TableRow, TableCell, TableBody } from '@mui/material';

const DriverDashboard = () => {
    const { user } = useAuth();
    const [cab, setCab] = useState(null);
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState({ type: '', text: '' });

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
        try {
            await api.put(`/bookings/${bookingId}/complete`);
            setMessage({ type: 'success', text: 'Ride marked as completed! Seat restored.' });
            setTimeout(() => setMessage({ type: '', text: '' }), 3000);
            loadDriverData(); // Refresh data
        } catch (error) {
            setMessage({ type: 'error', text: 'Failed to complete ride' });
            setTimeout(() => setMessage({ type: '', text: '' }), 3000);
            console.error(error);
        }
    };

    const toggleAvailability = async () => {
        if (!cab) return;
        try {
            await api.put(`/cabs/${cab.id}/availability?available=${!cab.available}`);
            setMessage({ type: 'success', text: 'Availability updated!' });
            setTimeout(() => setMessage({ type: '', text: '' }), 2000);
            loadDriverData();
        } catch (error) {
            setMessage({ type: 'error', text: 'Failed to update availability' });
            setTimeout(() => setMessage({ type: '', text: '' }), 2000);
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
        <Container>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, mt: 3 }}>
                <Typography variant="h4">Driver Dashboard</Typography>
                <Box>
                    <Button variant="outlined" color="secondary" onClick={handleOpenBilling} sx={{ mr: 1 }}>
                        Billing Details
                    </Button>
                    <Button variant="outlined" color="primary" onClick={handleOpenProfile}>
                        My Profile
                    </Button>
                </Box>
            </Box>

            {message.text && (
                <Typography color={message.type === 'error' ? 'error' : 'success'} sx={{ mb: 2 }}>
                    {message.text}
                </Typography>
            )}

            <Card sx={{ mb: 3 }}>
                <CardContent>
                    <Typography variant="h6">Your Assigned Cab</Typography>
                    <Typography variant="body1"><strong>Vehicle:</strong> {cab.vehicleNumber}</Typography>
                    <Typography variant="body1"><strong>Type:</strong> {cab.cabType}</Typography>
                    <Typography variant="body1"><strong>Capacity:</strong> {cab.seatingCapacity} seats</Typography>
                    <Typography variant="body1">
                        <strong>Available Seats:</strong> {cab.availableSeats}/{cab.seatingCapacity}
                        {cab.availableSeats === 0 && <Chip label="FULL" color="error" size="small" sx={{ ml: 1 }} />}
                    </Typography>
                    <Typography variant="body1"><strong>Location:</strong> {cab.currentLocation}</Typography>
                    <Typography variant="body1">
                        <strong>Status:</strong>
                        <Chip
                            label={cab.available ? 'Available' : 'Unavailable'}
                            color={cab.available ? 'success' : 'default'}
                            size="small"
                            sx={{ ml: 1 }}
                        />
                    </Typography>
                    <Button
                        variant="outlined"
                        onClick={toggleAvailability}
                        sx={{ mt: 2 }}
                    >
                        Mark as {cab.available ? 'Unavailable' : 'Available'}
                    </Button>
                </CardContent>
            </Card>

            <Typography variant="h6">Pending Rides ({pendingBookings.length})</Typography>
            {pendingBookings.length === 0 ? (
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>No pending rides</Typography>
            ) : (
                <List sx={{ mb: 3 }}>
                    {pendingBookings.map((booking) => (
                        <ListItem key={booking.id} sx={{ border: '1px solid #eee', mb: 1, borderRadius: 1 }}>
                            <ListItemText
                                primary={`Booking #${booking.id}`}
                                secondary={`Pickup: ${booking.pickupLocation} → Drop: ${booking.dropLocation}`}
                            />
                            <Button
                                variant="contained"
                                color="success"
                                onClick={() => handleCompleteRide(booking.id)}
                            >
                                Complete Ride
                            </Button>
                        </ListItem>
                    ))}
                </List>
            )}

            <Typography variant="h6">Completed Rides ({completedBookings.length})</Typography>
            {completedBookings.length === 0 ? (
                <Typography variant="body2" color="text.secondary">No completed rides yet</Typography>
            ) : (
                <List>
                    {completedBookings.map((booking) => (
                        <ListItem key={booking.id} sx={{ border: '1px solid #eee', mb: 1, borderRadius: 1 }}>
                            <ListItemText
                                primary={`Booking #${booking.id} - COMPLETED`}
                                secondary={`Pickup: ${booking.pickupLocation} → Drop: ${booking.dropLocation} | Fare: $${booking.fare?.toFixed(2) || 'N/A'}`}
                            />
                        </ListItem>
                    ))}
                </List>
            )}

            <Dialog open={profileDialog} onClose={() => setProfileDialog(false)} maxWidth="sm" fullWidth>
                <DialogTitle>My Profile</DialogTitle>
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

            {/* Billing Dialog */}
            <Dialog open={billingDialog} onClose={() => setBillingDialog(false)} maxWidth="md" fullWidth>
                <DialogTitle>Your Billing History</DialogTitle>
                <DialogContent>
                    <TableContainer component={Paper} variant="outlined">
                        <Table size="small">
                            <TableHead>
                                <TableRow sx={{ bgcolor: '#f5f5f5' }}>
                                    <TableCell><strong>Bill ID</strong></TableCell>
                                    <TableCell><strong>Amount</strong></TableCell>
                                    <TableCell><strong>Status</strong></TableCell>
                                    <TableCell><strong>Month</strong></TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {bills.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={4} align="center">No billing records found</TableCell>
                                    </TableRow>
                                ) : (
                                    bills.map((bill) => (
                                        <TableRow key={bill.id}>
                                            <TableCell>#{bill.id}</TableCell>
                                            <TableCell>${bill.totalAmount?.toFixed(2)}</TableCell>
                                            <TableCell>
                                                <Chip
                                                    label={bill.status}
                                                    color={bill.status === 'PAID' ? 'success' : 'warning'}
                                                    size="small"
                                                />
                                            </TableCell>
                                            <TableCell>{bill.month}</TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setBillingDialog(false)}>Close</Button>
                </DialogActions>
            </Dialog>
        </Container>
    );
};

export default DriverDashboard;
