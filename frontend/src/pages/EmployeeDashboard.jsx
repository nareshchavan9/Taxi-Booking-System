import React, { useState, useEffect, useRef } from 'react';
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
    const [showMyBookingsList, setShowMyBookingsList] = useState(false);
    const bookingsRef = useRef(null);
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
        <Box className="auth-background" sx={{ py: 8, display: 'block', minHeight: '100vh' }}>
            <Container maxWidth="lg">
                <Box className="glass-card fade-in" sx={{ p: { xs: 2, md: 4 }, minHeight: '80vh' }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
                        <Box>
                            <Typography variant="h3" sx={{ fontWeight: 700, mb: 1, color: 'var(--primary-gold)', fontFamily: 'Outfit' }}>
                                Welcome, {user?.name || 'Employee'}
                            </Typography>
                            <Typography variant="subtitle1" sx={{ color: 'var(--text-secondary)' }}>
                                Business Class Corporate Mobility
                            </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', gap: 2 }}>
                            <Button
                                variant="contained"
                                onClick={() => {
                                    const nextState = !showMyBookingsList;
                                    setShowMyBookingsList(nextState);
                                    if (nextState) {
                                        setTimeout(() => {
                                            bookingsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                                        }, 100);
                                    }
                                }}
                                sx={{
                                    borderRadius: '12px',
                                    background: showMyBookingsList
                                        ? 'linear-gradient(45deg, #333, #444)'
                                        : 'linear-gradient(45deg, var(--primary-gold), var(--primary-gold-hover))',
                                    color: showMyBookingsList ? 'var(--primary-gold)' : 'black',
                                    textTransform: 'none',
                                    fontWeight: 700,
                                    border: showMyBookingsList ? '1px solid var(--primary-gold)' : 'none',
                                    px: 3,
                                    '&:hover': {
                                        background: showMyBookingsList
                                            ? 'linear-gradient(45deg, #444, #333)'
                                            : 'linear-gradient(45deg, var(--primary-gold-hover), var(--primary-gold))'
                                    }
                                }}
                            >
                                {showMyBookingsList ? 'Hide My Bookings' : 'My Bookings'}
                            </Button>
                            <Button
                                variant="outlined"
                                onClick={handleOpenProfile}
                                sx={{
                                    borderRadius: '12px',
                                    color: 'var(--primary-gold)',
                                    borderColor: 'var(--primary-gold)',
                                    textTransform: 'none',
                                    fontWeight: 600,
                                    '&:hover': { borderColor: 'var(--primary-gold-hover)', bgcolor: 'rgba(212,175,55,0.05)' }
                                }}
                            >
                                My Profile
                            </Button>
                        </Box>
                    </Box>

                    {message && (
                        <Alert
                            severity={message.includes('Failed') ? 'error' : 'info'}
                            sx={{ mb: 3, borderRadius: '12px', bgcolor: 'rgba(2,136,209,0.1)', color: message.includes('Failed') ? '#ff5252' : '#4fc3f7', border: '1px solid rgba(79,195,247,0.3)' }}
                            onClose={() => setMessage('')}
                        >
                            {message}
                        </Alert>
                    )}

                    <Box sx={{ mb: 4 }}>
                        <Typography variant="h6" sx={{ color: 'var(--primary-gold)', fontWeight: 600, mb: 2 }}>Available Fleet (Ride Sharing)</Typography>
                        {availableCabs.length === 0 ? (
                            <Typography variant="body1" sx={{ color: 'var(--text-secondary)', fontStyle: 'italic' }}>No cabs available at the moment</Typography>
                        ) : (
                            <List sx={{ bgcolor: 'rgba(255,255,255,0.02)', borderRadius: '16px', border: '1px solid var(--glass-border)' }}>
                                {availableCabs.map((cab) => {
                                    const localOccupied = occupiedSeatsByCab[cab.id] || [];
                                    const actualAvailableSeats = (cab.seatingCapacity || 4) - localOccupied.length;
                                    const isFull = actualAvailableSeats <= 0;
                                    const seatsInfo = `${actualAvailableSeats}/${cab.seatingCapacity || 4} seats available`;
                                    const routeInfo = cab.allowedPickupLocation && cab.allowedDropLocation
                                        ? `Route: ${cab.allowedPickupLocation} → ${cab.allowedDropLocation}`
                                        : 'Any route';

                                    return (
                                        <ListItem
                                            key={cab.id}
                                            divider
                                            sx={{ borderBottomColor: 'var(--glass-border)', py: 2 }}
                                            secondaryAction={
                                                <Button
                                                    variant="contained"
                                                    onClick={() => handleOpenBookingDialog(cab)}
                                                    disabled={isFull}
                                                    sx={{
                                                        borderRadius: '12px',
                                                        background: isFull ? 'rgba(255,255,255,0.1)' : 'linear-gradient(45deg, var(--primary-gold), var(--primary-gold-hover))',
                                                        color: isFull ? 'var(--text-secondary)' : 'black',
                                                        fontWeight: 700,
                                                        px: 3,
                                                        '&:hover': { background: isFull ? 'rgba(255,255,255,0.1)' : 'linear-gradient(45deg, var(--primary-gold-hover), var(--primary-gold))' }
                                                    }}
                                                >
                                                    {isFull ? 'Full' : 'Book Seat'}
                                                </Button>
                                            }
                                        >
                                            <ListItemText
                                                primaryTypographyProps={{ sx: { color: 'white', fontWeight: 600, fontSize: '1.1rem' } }}
                                                secondaryTypographyProps={{ sx: { color: 'var(--text-secondary)' } }}
                                                primary={`${cab.vehicleNumber} - ${cab.driverName || 'No Driver'}`}
                                                secondary={`${cab.cabType} | ${seatsInfo} | ${routeInfo} | Location: ${cab.currentLocation || 'Unknown'}`}
                                            />
                                        </ListItem>
                                    );
                                })}
                            </List>
                        )}
                    </Box>

                    {showMyBookingsList && (
                        <Box ref={bookingsRef} className="fade-in" sx={{ mt: 6, pt: 2 }}>
                            <Typography variant="h6" sx={{ color: 'var(--primary-gold)', fontWeight: 600, mb: 2 }}>My Bookings</Typography>
                            <Box sx={{ mb: 3, display: 'flex', justifyContent: 'center' }}>
                                <ToggleButtonGroup
                                    value={filterStatus}
                                    exclusive
                                    onChange={handleFilterChange}
                                    sx={{
                                        bgcolor: 'rgba(255,255,255,0.02)',
                                        p: 0.5,
                                        borderRadius: '16px',
                                        border: '1px solid var(--glass-border)',
                                        '& .MuiToggleButton-root': {
                                            color: 'var(--text-secondary)',
                                            border: 'none',
                                            borderRadius: '12px !important',
                                            px: 3,
                                            mx: 0.5,
                                            textTransform: 'none',
                                            fontWeight: 600,
                                            '&.Mui-selected': {
                                                bgcolor: 'var(--primary-gold)',
                                                color: 'black',
                                                '&:hover': { bgcolor: 'var(--primary-gold-hover)' }
                                            }
                                        }
                                    }}
                                    size="small"
                                >
                                    <ToggleButton value="ALL">All</ToggleButton>
                                    <ToggleButton value="PENDING">Pending</ToggleButton>
                                    <ToggleButton value="COMPLETED">Completed</ToggleButton>
                                    <ToggleButton value="CANCELLED">Cancelled</ToggleButton>
                                </ToggleButtonGroup>
                            </Box>

                            {filteredBookings.length === 0 ? (
                                <Box sx={{ p: 4, textAlign: 'center', bgcolor: 'rgba(255,255,255,0.02)', borderRadius: '16px', border: '1px solid var(--glass-border)' }}>
                                    <Typography variant="body1" sx={{ color: 'var(--text-secondary)', fontStyle: 'italic' }}>
                                        No {filterStatus === 'ALL' ? '' : filterStatus.toLowerCase()} bookings found.
                                    </Typography>
                                </Box>
                            ) : (
                                <List sx={{ bgcolor: 'rgba(255,255,255,0.02)', borderRadius: '16px', border: '1px solid var(--glass-border)' }}>
                                    {filteredBookings.map((booking) => (
                                        <ListItem
                                            key={booking.id}
                                            divider
                                            sx={{ borderBottomColor: 'var(--glass-border)', py: 2 }}
                                            secondaryAction={
                                                booking.status === 'PENDING' && (
                                                    <Box>
                                                        <Button
                                                            size="small"
                                                            variant="outlined"
                                                            onClick={() => handleOpenEditDialog(booking)}
                                                            sx={{ color: 'var(--primary-gold)', borderColor: 'var(--primary-gold)', mr: 1, fontWeight: 600 }}
                                                        >
                                                            Edit
                                                        </Button>
                                                        <Button
                                                            size="small"
                                                            color="error"
                                                            variant="outlined"
                                                            onClick={() => handleCancelBooking(booking.id)}
                                                            sx={{ fontWeight: 600 }}
                                                        >
                                                            Cancel
                                                        </Button>
                                                    </Box>
                                                )
                                            }
                                        >
                                            <ListItemText
                                                primaryTypographyProps={{ sx: { color: 'white', fontWeight: 600 } }}
                                                secondaryTypographyProps={{ sx: { color: 'var(--text-secondary)' } }}
                                                primary={`Booking #${booking.id} - ${booking.status}`}
                                                secondary={
                                                    <>
                                                        {`From: ${booking.pickupLocation} → To: ${booking.dropLocation}`}
                                                        <br />
                                                        {booking.cabDetails ? (
                                                            <strong>{`Cab: ${booking.cabDetails.vehicleNumber} (${booking.cabDetails.driverName})`}</strong>
                                                        ) : (
                                                            `Cab ID: ${booking.cabId}`
                                                        )}
                                                        <br />
                                                        {`Fare: ${booking.fare ? `₹${booking.fare.toFixed(2)}` : 'Pending'} | Time: ${booking.time || 'N/A'} | Seat: ${booking.seat || 'N/A'}`}
                                                    </>
                                                }
                                            />
                                        </ListItem>
                                    ))}
                                </List>
                            )}

                            <Box sx={{ mt: 4, display: 'flex', justifyContent: 'center' }}>
                                <Button
                                    variant="outlined"
                                    onClick={() => {
                                        setShowMyBookingsList(false);
                                        window.scrollTo({ top: 0, behavior: 'smooth' });
                                    }}
                                    sx={{
                                        borderRadius: '12px',
                                        color: 'var(--text-secondary)',
                                        borderColor: 'var(--glass-border)',
                                        textTransform: 'none',
                                        fontWeight: 600,
                                        px: 4,
                                        '&:hover': {
                                            borderColor: 'var(--primary-gold)',
                                            color: 'var(--primary-gold)',
                                            bgcolor: 'rgba(212,175,55,0.05)'
                                        }
                                    }}
                                >
                                    Hide Bookings
                                </Button>
                            </Box>
                        </Box>
                    )}
                </Box>
            </Container >

            {/* Booking Dialog */}
            < Dialog open={bookingDialog.open} onClose={handleCloseBookingDialog} maxWidth="sm" fullWidth
                PaperProps={{ className: 'glass-card', sx: { bgcolor: 'rgba(30,30,30,0.9)', backdropFilter: 'blur(10px)', color: 'white' } }}
            >
                <DialogTitle sx={{ color: 'var(--primary-gold)', fontWeight: 600 }}>{bookingDialog.isEdit ? 'Update Booking' : 'Book a Ride'}</DialogTitle>
                <DialogContent>
                    {bookingDialog.cab && (
                        <Box sx={{ mb: 3, p: 2, bgcolor: 'rgba(255,255,255,0.05)', borderRadius: 2, border: '1px solid var(--glass-border)' }}>
                            <Typography variant="subtitle1" fontWeight="bold" color="var(--primary-gold)" gutterBottom>Cab Details</Typography>
                            <Typography variant="body2" sx={{ mb: 0.5 }}><strong>Vehicle:</strong> {bookingDialog.cab.vehicleNumber}</Typography>
                            <Typography variant="body2" sx={{ mb: 0.5 }}><strong>Driver:</strong> {bookingDialog.cab.driverName}</Typography>
                            <Typography variant="body2" sx={{ mb: 0.5 }}><strong>Type:</strong> {bookingDialog.cab.cabType}</Typography>
                            <Typography variant="body2" sx={{ mb: 0.5 }}><strong>Location:</strong> {bookingDialog.cab.currentLocation}</Typography>
                            <Typography variant="body2">
                                <strong>Capacity:</strong> {bookingDialog.cab.availableSeats}/{bookingDialog.cab.seatingCapacity} Seats
                                <Chip label="Ride Sharing" size="small" sx={{ ml: 1, bgcolor: 'rgba(212,175,55,0.2)', color: 'var(--primary-gold)', fontSize: '0.7rem' }} />
                            </Typography>
                            {bookingDialog.cab.allowedPickupLocation && bookingDialog.cab.allowedDropLocation && (
                                <Alert severity="info" sx={{ mt: 2, bgcolor: 'rgba(2,136,209,0.1)', color: '#4fc3f7', border: '1px solid rgba(79,195,247,0.3)', borderRadius: '8px' }}>
                                    Restricted Route: {bookingDialog.cab.allowedPickupLocation} → {bookingDialog.cab.allowedDropLocation}
                                </Alert>
                            )}
                        </Box>
                    )}

                    <Typography variant="subtitle2" sx={{ mb: 2, color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase' }}>Select Trip Details</Typography>

                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                        <TextField
                            label="Booking Time"
                            type="datetime-local"
                            fullWidth
                            InputLabelProps={{ shrink: true }}
                            value={bookingForm.bookingTime}
                            onChange={(e) => setBookingForm({ ...bookingForm, bookingTime: e.target.value })}
                            sx={inputStyles}
                        />

                        <FormControl fullWidth sx={inputStyles}>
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

                        <FormControl fullWidth sx={inputStyles}>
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

                        {bookingDialog.cab && (
                            <Box>
                                <Typography variant="subtitle2" sx={{ mb: 1.5, color: 'var(--text-secondary)', fontWeight: 600 }}>Select Seat</Typography>
                                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5 }}>
                                    {[...Array(bookingDialog.cab.seatingCapacity || 4)].map((_, i) => {
                                        const seatNum = i + 1;
                                        const localOccupied = occupiedSeatsByCab[bookingDialog.cab.id] || [];
                                        const isOccupied = localOccupied.includes(seatNum);
                                        const isSelected = Number(bookingForm.selectedSeat) === seatNum;

                                        return (
                                            <Button
                                                key={seatNum}
                                                variant={isSelected ? "contained" : "outlined"}
                                                disabled={isOccupied}
                                                onClick={() => setBookingForm({ ...bookingForm, selectedSeat: seatNum })}
                                                sx={{
                                                    minWidth: '50px',
                                                    height: '50px',
                                                    borderRadius: '12px',
                                                    borderColor: isOccupied ? 'rgba(255,255,255,0.05)' : 'var(--primary-gold)',
                                                    color: isOccupied ? 'rgba(255,255,255,0.1)' : 'var(--primary-gold)',
                                                    bgcolor: isSelected ? 'var(--primary-gold)' : 'transparent',
                                                    '&.Mui-disabled': { color: 'rgba(255,255,255,0.1)', borderColor: 'rgba(255,255,255,0.05)' },
                                                    '&:hover': { bgcolor: isSelected ? 'var(--primary-gold-hover)' : 'rgba(212,175,55,0.1)' }
                                                }}
                                            >
                                                S{seatNum}
                                            </Button>
                                        );
                                    })}
                                </Box>
                                <Typography variant="caption" sx={{ mt: 1, display: 'block', color: 'var(--text-secondary)' }}>
                                    Front: S1-S2 | Back: S3-S4
                                </Typography>
                            </Box>
                        )}

                        {routeWarning && (
                            <Alert severity="error" sx={{ borderRadius: '12px' }}>
                                {routeWarning}
                            </Alert>
                        )}
                    </Box>
                </DialogContent>
                <DialogActions sx={{ p: 3 }}>
                    <Button onClick={handleCloseBookingDialog} sx={{ color: 'var(--text-secondary)' }}>Cancel</Button>
                    <Button
                        onClick={handleConfirmBooking}
                        variant="contained"
                        sx={{
                            bgcolor: 'var(--primary-gold)',
                            color: 'black',
                            fontWeight: 700,
                            borderRadius: '12px',
                            px: 4,
                            '&:hover': { bgcolor: 'var(--primary-gold-hover)' },
                            '&.Mui-disabled': { bgcolor: 'rgba(255,255,255,0.1)' }
                        }}
                        disabled={!bookingForm.pickupLocation || !bookingForm.dropLocation || !bookingForm.bookingTime}
                    >
                        {bookingDialog.isEdit ? 'Update Booking' : 'Confirm Booking'}
                    </Button>
                </DialogActions>
            </Dialog >

            <Dialog open={profileDialog} onClose={() => setProfileDialog(false)} maxWidth="sm" fullWidth
                PaperProps={{ className: 'glass-card', sx: { bgcolor: 'rgba(30,30,30,0.9)', backdropFilter: 'blur(10px)', color: 'white' } }}
            >
                <DialogTitle sx={{ color: 'var(--primary-gold)', fontWeight: 600 }}>My Executive Profile</DialogTitle>
                <DialogContent>
                    <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                        <TextField
                            label="Name"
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
                            label="New Password (optional)"
                            type="password"
                            placeholder="Leave blank to keep current"
                            value={profileData.password}
                            onChange={(e) => setProfileData({ ...profileData, password: e.target.value })}
                            fullWidth
                            sx={inputStyles}
                        />
                        <Box sx={{ p: 2, bgcolor: 'rgba(255,255,255,0.05)', borderRadius: 2, border: '1px solid var(--glass-border)' }}>
                            <Typography variant="body2" color="var(--text-secondary)">Role: <strong>{profileData.role}</strong> (Corporate Access)</Typography>
                        </Box>
                    </Box>
                </DialogContent>
                <DialogActions sx={{ justifyContent: 'space-between', p: 3 }}>
                    <Button onClick={handleDeleteProfile} color="error" variant="outlined" sx={{ borderRadius: '12px', textTransform: 'none' }}>
                        Delete Account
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
        </Box >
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
    '& .MuiSelect-icon': { color: 'rgba(255,255,255,0.5)' },
};

export default EmployeeDashboard;
