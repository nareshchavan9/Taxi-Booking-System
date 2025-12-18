import React, { useState, useEffect } from 'react';
import api from '../api/axiosConfig';
import { useAuth } from '../auth/AuthContext';
import { Container, Typography, Button, List, ListItem, ListItemText, Dialog, DialogTitle, DialogContent, DialogActions, Box, Chip, Alert, FormControl, InputLabel, Select, MenuItem, ToggleButton, ToggleButtonGroup, TextField } from '@mui/material';

const LOCATIONS = ['Office', 'Home', 'Airport', 'Train Station', 'City Mall', 'Tech Park'];

const EmployeeDashboard = () => {
    const { user, logout } = useAuth();
    const [allCabs, setAllCabs] = useState([]);
    const [availableCabs, setAvailableCabs] = useState([]);
    const [myBookings, setMyBookings] = useState([]);
    const [filterStatus, setFilterStatus] = useState('ALL');
    const [message, setMessage] = useState('');
    const [bookingDialog, setBookingDialog] = useState({ open: false, cab: null, isEdit: false, bookingId: null });
    const [bookingForm, setBookingForm] = useState({ pickupLocation: '', dropLocation: '', bookingTime: '', selectedSeat: '' });
    const [routeWarning, setRouteWarning] = useState('');
    const [occupiedSeatsByCab, setOccupiedSeatsByCab] = useState({});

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
        fetchData();
        const storedSeats = JSON.parse(localStorage.getItem('cabOccupiedSeats') || '{}');
        setOccupiedSeatsByCab(storedSeats);
    }, [user]);

    const fetchData = async () => {
        try {
            try {
                const cabsRes = await api.get('/cabs/available');
                setAvailableCabs(cabsRes.data || []);

                const allCabsRes = await api.get('/cabs');
                setAllCabs(allCabsRes.data || []);
            } catch (cabError) {
                console.log('No cabs in database yet');
                setAvailableCabs([]);
                setAllCabs([]);
            }

            if (user && user.userId) {
                try {
                    const bookingsRes = await api.get(`/bookings/employee/${user.userId}`);
                    setMyBookings(bookingsRes.data || []);
                } catch (bookingError) {
                    console.log('No bookings found');
                    setMyBookings([]);
                }
            }
        } catch (err) {
            console.error(err);
        }
    };

    const handleOpenProfile = async () => {
        console.log("Fetching profile for User:", user);
        console.log("User ID:", user?.userId);

        if (!user?.userId) {
            console.error("User ID is missing!");
            setMessage('Cannot fetch profile: User ID missing');
            return;
        }

        try {
            console.log(`Requesting: /employees/id/${user.userId}`);
            const res = await api.get(`/employees/id/${user.userId}`);
            console.log("Profile Response:", res.data);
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
            setMessage('Failed to fetch profile details');
        }
    };

    const handleUpdateProfile = async () => {
        try {
            await api.put(`/employees/${profileData.id}`, profileData);
            setMessage('Profile updated successfully');
            setTimeout(() => setMessage(''), 3000);
            setProfileDialog(false);
        } catch (err) {
            console.error('Failed to update profile:', err);
            setMessage('Failed to update profile');
        }
    };

    const handleDeleteProfile = async () => {
        if (window.confirm('Are you sure you want to delete your account? This action is irreversible.')) {
            try {
                await api.delete(`/employees/${profileData.id}`);
                logout(); // Logout after deletion
            } catch (err) {
                console.error('Failed to delete profile:', err);
                setMessage('Failed to delete profile');
            }
        }
    };

    const handleOpenBookingDialog = (cab) => {
        setBookingDialog({ open: true, cab, isEdit: false, bookingId: null });
        setBookingForm({ pickupLocation: '', dropLocation: '', bookingTime: '', selectedSeat: '' });
        setRouteWarning('');
    };

    const handleOpenEditDialog = (booking) => {
        const cab = allCabs.find(c => c.id === booking.cabId);
        setBookingDialog({ open: true, cab, isEdit: true, bookingId: booking.id });
        setBookingForm({
            pickupLocation: booking.pickupLocation,
            dropLocation: booking.dropLocation,
            bookingTime: booking.time || '',
            selectedSeat: booking.seat || ''
        });
        setRouteWarning('');
    };

    const handleCloseBookingDialog = () => {
        setBookingDialog({ open: false, cab: null, isEdit: false, bookingId: null });
        setBookingForm({ pickupLocation: '', dropLocation: '', bookingTime: '', selectedSeat: '' });
        setRouteWarning('');
    };

    const handleCancelBooking = async (id) => {
        if (window.confirm('Are you sure you want to cancel this booking?')) {
            try {
                await api.put(`/bookings/${id}/cancel`);
                setMessage('Booking cancelled successfully');
                setTimeout(() => setMessage(''), 3000);
                fetchData();
            } catch (err) {
                console.error('Failed to cancel booking:', err);
                setMessage('Failed to cancel booking');
                setTimeout(() => setMessage(''), 3000);
            }
        }
    };

    const checkRouteRestriction = (pickup, drop, cab) => {
        if (!cab.allowedPickupLocation && !cab.allowedDropLocation) {
            return { valid: true, message: '' };
        }

        const pickupMatch = !cab.allowedPickupLocation ||
            pickup.toLowerCase().trim() === cab.allowedPickupLocation.toLowerCase().trim();
        const dropMatch = !cab.allowedDropLocation ||
            drop.toLowerCase().trim() === cab.allowedDropLocation.toLowerCase().trim();

        if (pickupMatch && dropMatch) {
            return { valid: true, message: '' };
        }

        return {
            valid: false,
            message: `This cab is restricted to route: ${cab.allowedPickupLocation} → ${cab.allowedDropLocation}`
        };
    };

    const handleConfirmBooking = async () => {
        try {
            if (user && user.userId && bookingDialog.cab) {
                if (!bookingForm.pickupLocation || !bookingForm.dropLocation) {
                    setMessage('Please select both pickup and drop locations');
                    setTimeout(() => setMessage(''), 3000);
                    return;
                }

                const routeCheck = checkRouteRestriction(
                    bookingForm.pickupLocation,
                    bookingForm.dropLocation,
                    bookingDialog.cab
                );

                if (!routeCheck.valid) {
                    setRouteWarning(routeCheck.message);
                    return;
                }

                if (bookingDialog.isEdit) {
                    await api.put(`/bookings/${bookingDialog.bookingId}`, {
                        pickupLocation: bookingForm.pickupLocation,
                        dropLocation: bookingForm.dropLocation
                    });

                    const bookingId = bookingDialog.bookingId;
                    const extraInfo = JSON.parse(localStorage.getItem('bookingExtraInfo') || '{}');

                    // Handle seat occupancy update if seat changed
                    const oldSeat = extraInfo[bookingId]?.seat;
                    if (oldSeat !== bookingForm.selectedSeat) {
                        const cabId = bookingDialog.cab.id;
                        const currentOccupied = { ...occupiedSeatsByCab };
                        if (currentOccupied[cabId]) {
                            currentOccupied[cabId] = currentOccupied[cabId].filter(s => s !== oldSeat);
                            if (bookingForm.selectedSeat) {
                                currentOccupied[cabId].push(Number(bookingForm.selectedSeat));
                            }
                            setOccupiedSeatsByCab(currentOccupied);
                            localStorage.setItem('cabOccupiedSeats', JSON.stringify(currentOccupied));
                        }
                    }

                    extraInfo[bookingId] = {
                        time: bookingForm.bookingTime,
                        seat: bookingForm.selectedSeat
                    };
                    localStorage.setItem('bookingExtraInfo', JSON.stringify(extraInfo));
                    setMessage('Booking updated successfully');
                } else {
                    const response = await api.post('/bookings', {
                        employeeId: user.userId,
                        cabId: bookingDialog.cab.id,
                        pickupLocation: bookingForm.pickupLocation,
                        dropLocation: bookingForm.dropLocation
                    });

                    const bookingId = response.data.id;

                    // Save extra info to localStorage
                    const extraInfo = JSON.parse(localStorage.getItem('bookingExtraInfo') || '{}');
                    extraInfo[bookingId] = {
                        time: bookingForm.bookingTime,
                        seat: bookingForm.selectedSeat
                    };
                    localStorage.setItem('bookingExtraInfo', JSON.stringify(extraInfo));

                    // Update occupied seats in cab
                    const cabId = bookingDialog.cab.id;
                    const currentOccupied = { ...occupiedSeatsByCab };
                    if (!currentOccupied[cabId]) currentOccupied[cabId] = [];
                    if (bookingForm.selectedSeat) {
                        currentOccupied[cabId].push(Number(bookingForm.selectedSeat));
                    }
                    setOccupiedSeatsByCab(currentOccupied);
                    localStorage.setItem('cabOccupiedSeats', JSON.stringify(currentOccupied));
                    setMessage('Booking Successful! Your ride is confirmed.');
                }

                setTimeout(() => setMessage(''), 3000);
                handleCloseBookingDialog();
                fetchData();
            }
        } catch (err) {
            setMessage('Booking Failed: ' + (err.response?.data?.message || err.message));
            setTimeout(() => setMessage(''), 5000);
            console.error(err);
        }
    };

    const handleFilterChange = (event, newStatus) => {
        if (newStatus !== null) {
            setFilterStatus(newStatus);
        }
    };

    const filteredBookings = myBookings.filter(booking => {
        if (filterStatus === 'ALL') return true;
        return booking.status === filterStatus;
    }).map(booking => {
        const extraInfo = JSON.parse(localStorage.getItem('bookingExtraInfo') || '{}');
        const cabDetails = allCabs.find(c => c.id === booking.cabId);
        return { ...booking, ...extraInfo[booking.id], cabDetails };
    });

    return (
        <Container>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, mt: 3 }}>
                <Typography variant="h4">Employee Dashboard</Typography>
                <Button variant="outlined" color="primary" onClick={handleOpenProfile}>
                    My Profile
                </Button>
            </Box>

            {message && <Typography color={message.includes('Failed') ? 'error' : 'success'} sx={{ mb: 2 }}>{message}</Typography>}

            <Typography variant="h6" sx={{ mt: 3 }}>Available Cabs (Ride Sharing)</Typography>
            {availableCabs.length === 0 ? (
                <Typography variant="body2" color="text.secondary">No cabs available at the moment</Typography>
            ) : (
                <List>
                    {availableCabs.map((cab) => {
                        const localOccupied = occupiedSeatsByCab[cab.id] || [];
                        const actualAvailableSeats = (cab.seatingCapacity || 4) - localOccupied.length;
                        const isFull = actualAvailableSeats <= 0;
                        const seatsInfo = `${actualAvailableSeats}/${cab.seatingCapacity || 4} seats available`;
                        const routeInfo = cab.allowedPickupLocation && cab.allowedDropLocation
                            ? `Route: ${cab.allowedPickupLocation} → ${cab.allowedDropLocation}`
                            : 'Any route';

                        return (
                            <ListItem key={cab.id} sx={{ border: '1px solid #eee', mb: 1, borderRadius: 1 }}>
                                <ListItemText
                                    primary={`${cab.vehicleNumber} - ${cab.driverName} (${cab.cabType})`}
                                    secondary={`${seatsInfo} | ${routeInfo} | Location: ${cab.currentLocation || 'Unknown'}`}
                                />
                                <Button
                                    variant="contained"
                                    onClick={() => handleOpenBookingDialog(cab)}
                                    disabled={isFull}
                                    color={isFull ? 'inherit' : 'primary'}
                                >
                                    {isFull ? 'Full' : 'Book Seat'}
                                </Button>
                            </ListItem>
                        );
                    })}
                </List>
            )}

            <Typography variant="h6" sx={{ mt: 4, mb: 2 }}>My Bookings</Typography>

            <ToggleButtonGroup
                value={filterStatus}
                exclusive
                onChange={handleFilterChange}
                aria-label="booking status filter"
                sx={{
                    mb: 3,
                    display: 'flex',
                    justifyContent: 'center',
                    gap: 1,
                    '& .MuiToggleButtonGroup-grouped': {
                        border: 0,
                        '&.Mui-disabled': {
                            border: 0,
                        },
                        '&:not(:first-of-type)': {
                            borderRadius: '20px',
                        },
                        '&:first-of-type': {
                            borderRadius: '20px',
                        },
                    },
                }}
                size="small"
            >
                <ToggleButton
                    value="ALL"
                    sx={{
                        borderRadius: '20px',
                        px: 3,
                        '&.Mui-selected': { backgroundColor: '#1976d2', color: 'white', '&:hover': { backgroundColor: '#1565c0' } }
                    }}
                >
                    All
                </ToggleButton>
                <ToggleButton
                    value="PENDING"
                    sx={{
                        borderRadius: '20px',
                        px: 3,
                        '&.Mui-selected': { backgroundColor: '#ed6c02', color: 'white', '&:hover': { backgroundColor: '#e65100' } }
                    }}
                >
                    Pending
                </ToggleButton>
                <ToggleButton
                    value="COMPLETED"
                    sx={{
                        borderRadius: '20px',
                        px: 3,
                        '&.Mui-selected': { backgroundColor: '#2e7d32', color: 'white', '&:hover': { backgroundColor: '#1b5e20' } }
                    }}
                >
                    Completed
                </ToggleButton>
                <ToggleButton
                    value="CANCELLED"
                    sx={{
                        borderRadius: '20px',
                        px: 3,
                        '&.Mui-selected': { backgroundColor: '#d32f2f', color: 'white', '&:hover': { backgroundColor: '#c62828' } }
                    }}
                >
                    Cancelled
                </ToggleButton>
            </ToggleButtonGroup>

            {filteredBookings.length === 0 ? (
                <Typography variant="body2" color="text.secondary">No bookings found for the selected filter.</Typography>
            ) : (
                <List>
                    {filteredBookings.map((booking) => (
                        <ListItem key={booking.id} sx={{ border: '1px solid #eee', mb: 1, borderRadius: 1 }}
                            secondaryAction={
                                booking.status === 'PENDING' && (
                                    <Box>
                                        <Button color="primary" variant="outlined" size="small" onClick={() => handleOpenEditDialog(booking)} sx={{ mr: 1 }}>
                                            Edit
                                        </Button>
                                        <Button color="error" variant="outlined" size="small" onClick={() => handleCancelBooking(booking.id)}>
                                            Cancel
                                        </Button>
                                    </Box>
                                )
                            }
                        >
                            <ListItemText
                                primary={`Booking #${booking.id}`}
                                secondary={
                                    <>
                                        {`From: ${booking.pickupLocation} → To: ${booking.dropLocation} | Status: ${booking.status}`}
                                        <br />
                                        {booking.cabDetails ? (
                                            <strong>{`Cab: ${booking.cabDetails.vehicleNumber} (${booking.cabDetails.driverName})`}</strong>
                                        ) : (
                                            `Cab ID: ${booking.cabId}`
                                        )}
                                        <br />
                                        {`Fare: ${booking.fare ? `$${booking.fare.toFixed(2)}` : 'Pending'} | Time: ${booking.time || 'N/A'} | Seat: ${booking.seat || 'N/A'}`}
                                    </>
                                }
                            />
                        </ListItem>
                    ))}
                </List>
            )}

            <Dialog open={bookingDialog.open} onClose={handleCloseBookingDialog} maxWidth="sm" fullWidth>
                <DialogTitle>{bookingDialog.isEdit ? 'Edit Booking' : 'Book a Ride'}</DialogTitle>
                <DialogContent>
                    {bookingDialog.cab && (
                        <Box sx={{ mb: 3 }}>
                            <Typography variant="h6" gutterBottom>Cab Details</Typography>
                            <Typography><strong>Vehicle:</strong> {bookingDialog.cab.vehicleNumber}</Typography>
                            <Typography><strong>Driver:</strong> {bookingDialog.cab.driverName}</Typography>
                            <Typography><strong>Type:</strong> {bookingDialog.cab.cabType}</Typography>
                            <Typography><strong>Current Location:</strong> {bookingDialog.cab.currentLocation}</Typography>
                            <Typography>
                                <strong>Available Seats:</strong> {bookingDialog.cab.availableSeats}/{bookingDialog.cab.seatingCapacity}
                                <Chip label="Ride Sharing" size="small" color="info" sx={{ ml: 1 }} />
                            </Typography>
                            {bookingDialog.cab.allowedPickupLocation && bookingDialog.cab.allowedDropLocation && (
                                <Alert severity="info" sx={{ mt: 2 }}>
                                    <strong>Route Restriction:</strong> This cab only operates on the route {bookingDialog.cab.allowedPickupLocation} → {bookingDialog.cab.allowedDropLocation}
                                </Alert>
                            )}
                        </Box>
                    )}

                    <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>Select Trip Details</Typography>

                    <TextField
                        label="Booking Time"
                        type="datetime-local"
                        fullWidth
                        margin="dense"
                        InputLabelProps={{ shrink: true }}
                        value={bookingForm.bookingTime}
                        onChange={(e) => setBookingForm({ ...bookingForm, bookingTime: e.target.value })}
                    />

                    <TextField
                        label="Seat Number (1-4)"
                        type="number"
                        fullWidth
                        margin="dense"
                        inputProps={{ min: 1, max: 4 }}
                        value={bookingForm.selectedSeat}
                        onChange={(e) => setBookingForm({ ...bookingForm, selectedSeat: e.target.value })}
                        helperText="Front (1-2) | Back (3-4)"
                    />

                    <FormControl fullWidth margin="dense">
                        <InputLabel>Pickup Location</InputLabel>
                        <Select
                            value={bookingForm.pickupLocation}
                            label="Pickup Location"
                            onChange={(e) => {
                                setBookingForm({ ...bookingForm, pickupLocation: e.target.value });
                                setRouteWarning('');
                            }}
                        >
                            {LOCATIONS.map(loc => (
                                <MenuItem key={loc} value={loc} disabled={loc === bookingForm.dropLocation}>{loc}</MenuItem>
                            ))}
                        </Select>
                    </FormControl>

                    <FormControl fullWidth margin="dense" sx={{ mt: 2 }}>
                        <InputLabel>Drop Location</InputLabel>
                        <Select
                            value={bookingForm.dropLocation}
                            label="Drop Location"
                            onChange={(e) => {
                                setBookingForm({ ...bookingForm, dropLocation: e.target.value });
                                setRouteWarning('');
                            }}
                        >
                            {LOCATIONS.map(loc => (
                                <MenuItem key={loc} value={loc} disabled={loc === bookingForm.pickupLocation}>{loc}</MenuItem>
                            ))}
                        </Select>
                    </FormControl>

                    {routeWarning && (
                        <Alert severity="error" sx={{ mt: 2 }}>
                            {routeWarning}
                        </Alert>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseBookingDialog}>Cancel</Button>
                    <Button
                        onClick={handleConfirmBooking}
                        variant="contained"
                        color="primary"
                        disabled={!bookingForm.pickupLocation || !bookingForm.dropLocation || !bookingForm.bookingTime}
                    >
                        {bookingDialog.isEdit ? 'Update Booking' : 'Confirm Booking'}
                    </Button>
                </DialogActions>
            </Dialog>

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
        </Container>
    );
};

export default EmployeeDashboard;
