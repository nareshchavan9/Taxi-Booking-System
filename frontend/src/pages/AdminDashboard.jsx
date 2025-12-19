import React, { useState, useEffect } from 'react';
import api from '../api/axiosConfig';
import { useAuth } from '../auth/AuthContext';
import { Container, Typography, Button, List, ListItem, ListItemText, TextField, Box, Select, MenuItem, FormControl, InputLabel, IconButton, Dialog, DialogTitle, DialogContent, DialogActions, Tabs, Tab, Paper, Alert } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import VisibilityIcon from '@mui/icons-material/Visibility';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import LogoutIcon from '@mui/icons-material/Logout';

const LOCATIONS = ['Office', 'Home', 'Airport', 'Train Station', 'City Mall', 'Tech Park'];

const AdminDashboard = () => {
    const { user, logout } = useAuth();
    const [activeTab, setActiveTab] = useState(0);
    const [cabs, setCabs] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [employeeFilter, setEmployeeFilter] = useState('ALL');
    const [message, setMessage] = useState('');

    // Profile State
    const [profileData, setProfileData] = useState({
        id: null,
        name: '',
        email: '',
        password: '',
        role: ''
    });

    // Dialog States
    const [editCabDialog, setEditCabDialog] = useState({ open: false, cab: null });
    const [viewCabDialog, setViewCabDialog] = useState({ open: false, cab: null });
    const [editEmployeeDialog, setEditEmployeeDialog] = useState({ open: false, employee: null });

    // Forms State
    const [newDriver, setNewDriver] = useState({
        email: '',
        password: '',
        name: '',
        role: 'DRIVER'
    });

    const [newCab, setNewCab] = useState({
        vehicleNumber: '',
        driverName: '',
        driverEmail: '',
        cabType: 'SEDAN',
        seatingCapacity: 4,
        currentLocation: 'Office',
        allowedPickupLocation: '',
        allowedDropLocation: '',
        available: true
    });

    const [editingCabData, setEditingCabData] = useState({
        vehicleNumber: '',
        cabType: 'SEDAN',
        seatingCapacity: 4,
        currentLocation: '',
        allowedPickupLocation: '',
        allowedDropLocation: ''
    });

    const [editingEmployeeData, setEditingEmployeeData] = useState({
        name: '',
        email: '',
        role: ''
    });

    useEffect(() => {
        if (activeTab === 0) fetchCabs();
        if (activeTab === 1) fetchEmployees();
        if (activeTab === 2) fetchProfileData();
    }, [activeTab]);

    const fetchCabs = async () => {
        try {
            const res = await api.get('/cabs');
            setCabs(res.data || []);
        } catch (err) {
            console.error('Failed to fetch cabs:', err);
            setCabs([]);
        }
    };

    const fetchEmployees = async () => {
        try {
            const res = await api.get('/employees');
            setEmployees(res.data || []);
        } catch (err) {
            console.error('Failed to fetch employees:', err);
            setEmployees([]);
        }
    };

    // --- Employee Operations ---

    const handleDeleteEmployee = async (id) => {
        if (window.confirm('Are you sure you want to delete this employee?')) {
            try {
                await api.delete(`/employees/${id}`);
                fetchEmployees();
            } catch (err) {
                console.error('Failed to delete employee:', err);
                alert('Failed to delete employee');
            }
        }
    };

    const handleOpenEditEmployee = (employee) => {
        setEditingEmployeeData({
            name: employee.name,
            email: employee.email,
            role: employee.role
        });
        setEditEmployeeDialog({ open: true, employee });
    };

    const handleUpdateEmployee = async () => {
        try {
            await api.put(`/employees/${editEmployeeDialog.employee.id}`, editingEmployeeData);
            setEditEmployeeDialog({ open: false, employee: null });
            fetchEmployees();
        } catch (err) {
            console.error('Failed to update employee:', err);
            alert('Failed to update employee');
        }
    };

    // --- Profile Operations ---

    const fetchProfileData = async () => {
        if (!user?.userId) return;
        try {
            const res = await api.get(`/employees/id/${user.userId}`);
            setProfileData({
                id: res.data.id,
                name: res.data.name,
                email: res.data.email,
                password: '',
                role: res.data.role
            });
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
        } catch (err) {
            console.error('Failed to update profile:', err);
            setMessage('Failed to update profile');
        }
    };

    const handleDeleteProfile = async () => {
        if (window.confirm('Are you sure you want to delete your account? This action is irreversible.')) {
            try {
                await api.delete(`/employees/${profileData.id}`);
                logout();
            } catch (err) {
                console.error('Failed to delete profile:', err);
                setMessage('Failed to delete profile');
            }
        }
    };

    // --- Cab Operations ---

    const handleAddDriverAndCab = async () => {
        try {
            const driverData = {
                email: newDriver.email,
                password: newDriver.password,
                name: newDriver.name,
                role: 'DRIVER'
            };

            const driverResponse = await api.post('/employees/register', driverData);

            const cabData = {
                ...newCab,
                driverName: newDriver.name,
                driverEmail: newDriver.email,
                driverId: driverResponse.data.id,
                availableSeats: newCab.seatingCapacity
            };

            await api.post('/cabs', cabData);

            setNewDriver({ email: '', password: '', name: '', role: 'DRIVER' });
            setNewCab({
                vehicleNumber: '',
                driverName: '',
                driverEmail: '',
                cabType: 'SEDAN',
                seatingCapacity: 4,
                currentLocation: 'Office',
                allowedPickupLocation: '',
                allowedDropLocation: '',
                available: true
            });

            fetchCabs();
            alert('Driver and Cab created successfully!');
        } catch (err) {
            console.error('Error creating driver/cab:', err);
            alert('Failed to create driver and cab. Error: ' + (err.response?.data?.message || err.message));
        }
    };

    const handleDeleteCab = async (id) => {
        if (window.confirm('Are you sure you want to delete this cab?')) {
            try {
                await api.delete(`/cabs/${id}`);
                fetchCabs();
            } catch (err) {
                console.error('Failed to delete cab:', err);
                alert('Failed to delete cab');
            }
        }
    };

    const handleOpenEditCab = (cab) => {
        setEditingCabData({
            vehicleNumber: cab.vehicleNumber,
            cabType: cab.cabType,
            seatingCapacity: cab.seatingCapacity,
            currentLocation: cab.currentLocation,
            allowedPickupLocation: cab.allowedPickupLocation || '',
            allowedDropLocation: cab.allowedDropLocation || ''
        });
        setEditCabDialog({ open: true, cab });
    };

    const handleOpenViewCab = (cab) => {
        setViewCabDialog({ open: true, cab });
    };

    const handleUpdateCab = async () => {
        try {
            await api.put(`/cabs/${editCabDialog.cab.id}`, editingCabData);
            setEditCabDialog({ open: false, cab: null });
            fetchCabs();
        } catch (err) {
            console.error('Failed to update cab:', err);
            alert('Failed to update cab');
        }
    };

    return (
        <Box className="auth-background" sx={{ py: 8, display: 'block', minHeight: '100vh' }}>
            <Container maxWidth="lg">
                <Box className="glass-card fade-in" sx={{ p: { xs: 2, md: 4 }, minHeight: '80vh' }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                        <Typography variant="h3" sx={{ fontWeight: 700, color: 'var(--primary-gold)', fontFamily: 'Outfit' }}>
                            Admin Dashboard
                        </Typography>
                        <Button
                            variant="outlined"
                            startIcon={<LogoutIcon />}
                            onClick={logout}
                            sx={{
                                borderRadius: '12px',
                                color: '#ff5252',
                                borderColor: 'rgba(255, 82, 82, 0.3)',
                                textTransform: 'none',
                                fontWeight: 600,
                                '&:hover': {
                                    borderColor: '#ff5252',
                                    bgcolor: 'rgba(255, 82, 82, 0.05)'
                                }
                            }}
                        >
                            Logout
                        </Button>
                    </Box>
                    <Typography variant="subtitle1" sx={{ mb: 4, color: 'var(--text-secondary)' }}>
                        System Administration & Management
                    </Typography>

                    {message && (
                        <Alert
                            severity={message.includes('Failed') ? 'error' : 'success'}
                            sx={{
                                mb: 3,
                                borderRadius: '12px',
                                bgcolor: message.includes('Failed') ? 'rgba(211, 47, 47, 0.1)' : 'rgba(76, 175, 80, 0.1)',
                                color: message.includes('Failed') ? '#ff5252' : '#81c784',
                                border: '1px solid',
                                borderColor: message.includes('Failed') ? 'rgba(211, 47, 47, 0.3)' : 'rgba(76, 175, 80, 0.3)'
                            }}
                            onClose={() => setMessage('')}
                        >
                            {message}
                        </Alert>
                    )}

                    <Tabs
                        value={activeTab}
                        onChange={(e, val) => setActiveTab(val)}
                        sx={{
                            mb: 4,
                            borderBottom: '1px solid var(--glass-border)',
                            '& .MuiTab-root': { color: 'var(--text-secondary)', fontWeight: 600 },
                            '& .Mui-selected': { color: 'var(--primary-gold) !important' },
                            '& .MuiTabs-indicator': { bgcolor: 'var(--primary-gold)' }
                        }}
                    >
                        <Tab label="Cab Management" />
                        <Tab label="Employee Management" />
                        <Tab label="My Profile" />
                    </Tabs>

                    {activeTab === 0 && (
                        <Box>
                            <Paper className="glass-card" sx={{ mb: 4, p: 3, bgcolor: 'rgba(255,255,255,0.03)' }}>
                                <Typography variant="h6" sx={{ color: 'var(--primary-gold)', fontWeight: 600, mb: 2 }}>Add New Driver & Cab</Typography>

                                <Typography variant="subtitle2" sx={{ mt: 2, mb: 2, color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>Driver Details</Typography>
                                <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                                    <TextField
                                        label="Name"
                                        value={newDriver.name}
                                        onChange={(e) => setNewDriver({ ...newDriver, name: e.target.value })}
                                        size="small"
                                        fullWidth
                                        sx={inputStyles}
                                    />
                                    <TextField
                                        label="Email"
                                        value={newDriver.email}
                                        onChange={(e) => setNewDriver({ ...newDriver, email: e.target.value })}
                                        size="small"
                                        fullWidth
                                        sx={inputStyles}
                                    />
                                    <TextField
                                        label="Password"
                                        type="password"
                                        value={newDriver.password}
                                        onChange={(e) => setNewDriver({ ...newDriver, password: e.target.value })}
                                        size="small"
                                        fullWidth
                                        sx={inputStyles}
                                    />
                                </Box>

                                <Typography variant="subtitle2" sx={{ mt: 3, mb: 2, color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>Cab Details</Typography>
                                <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                                    <TextField
                                        label="Vehicle Number"
                                        value={newCab.vehicleNumber}
                                        onChange={(e) => setNewCab({ ...newCab, vehicleNumber: e.target.value })}
                                        size="small"
                                        fullWidth
                                        sx={inputStyles}
                                    />
                                    <FormControl fullWidth size="small" sx={inputStyles}>
                                        <InputLabel>Type</InputLabel>
                                        <Select
                                            value={newCab.cabType}
                                            label="Type"
                                            onChange={(e) => setNewCab({ ...newCab, cabType: e.target.value })}
                                        >
                                            <MenuItem value="SEDAN">SEDAN</MenuItem>
                                            <MenuItem value="SUV">SUV</MenuItem>
                                            <MenuItem value="HATCHBACK">HATCHBACK</MenuItem>
                                            <MenuItem value="LUXURY">LUXURY</MenuItem>
                                        </Select>
                                    </FormControl>
                                    <FormControl fullWidth size="small" sx={inputStyles}>
                                        <InputLabel>Seats</InputLabel>
                                        <Select
                                            value={newCab.seatingCapacity}
                                            label="Seats"
                                            onChange={(e) => setNewCab({ ...newCab, seatingCapacity: e.target.value })}
                                        >
                                            <MenuItem value={4}>4 Seater</MenuItem>
                                            <MenuItem value={6}>6 Seater</MenuItem>
                                            <MenuItem value={8}>8 Seater</MenuItem>
                                        </Select>
                                    </FormControl>
                                    <FormControl fullWidth size="small" sx={inputStyles}>
                                        <InputLabel>Location</InputLabel>
                                        <Select
                                            value={newCab.currentLocation}
                                            label="Location"
                                            onChange={(e) => setNewCab({ ...newCab, currentLocation: e.target.value })}
                                        >
                                            {LOCATIONS.map(loc => (
                                                <MenuItem key={loc} value={loc}>{loc}</MenuItem>
                                            ))}
                                        </Select>
                                    </FormControl>
                                </Box>

                                <Typography variant="subtitle2" sx={{ mt: 3, mb: 2, color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>Route Restrictions (Optional)</Typography>
                                <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
                                    <FormControl fullWidth size="small" sx={inputStyles}>
                                        <InputLabel>Pickup</InputLabel>
                                        <Select
                                            value={newCab.allowedPickupLocation}
                                            label="Pickup"
                                            onChange={(e) => setNewCab({ ...newCab, allowedPickupLocation: e.target.value })}
                                        >
                                            <MenuItem value=""><em>None (Any)</em></MenuItem>
                                            {LOCATIONS.map(loc => (
                                                <MenuItem key={loc} value={loc} disabled={loc === newCab.allowedDropLocation}>{loc}</MenuItem>
                                            ))}
                                        </Select>
                                    </FormControl>

                                    <FormControl fullWidth size="small" sx={inputStyles}>
                                        <InputLabel>Drop</InputLabel>
                                        <Select
                                            value={newCab.allowedDropLocation}
                                            label="Drop"
                                            onChange={(e) => setNewCab({ ...newCab, allowedDropLocation: e.target.value })}
                                        >
                                            <MenuItem value=""><em>None (Any)</em></MenuItem>
                                            {LOCATIONS.map(loc => (
                                                <MenuItem key={loc} value={loc} disabled={loc === newCab.allowedPickupLocation}>{loc}</MenuItem>
                                            ))}
                                        </Select>
                                    </FormControl>
                                </Box>

                                <Button
                                    variant="contained"
                                    onClick={handleAddDriverAndCab}
                                    sx={{
                                        mt: 1,
                                        borderRadius: '12px',
                                        background: 'linear-gradient(45deg, var(--primary-gold), var(--primary-gold-hover))',
                                        fontWeight: 600,
                                        textTransform: 'none',
                                        px: 4,
                                        py: 1.5,
                                        '&:hover': { background: 'linear-gradient(45deg, var(--primary-gold-hover), var(--primary-gold))' }
                                    }}
                                >
                                    Create Driver & Cab
                                </Button>
                            </Paper>

                            <Typography variant="h6" sx={{ color: 'var(--primary-gold)', fontWeight: 600, mb: 2 }}>All Cabs</Typography>
                            <List sx={{ bgcolor: 'rgba(255,255,255,0.02)', borderRadius: '16px', border: '1px solid var(--glass-border)' }}>
                                {cabs.map((cab) => (
                                    <ListItem key={cab.id}
                                        divider
                                        sx={{ borderBottomColor: 'var(--glass-border)' }}
                                    >
                                        <ListItemText
                                            primaryTypographyProps={{ sx: { color: 'white', fontWeight: 600 } }}
                                            secondaryTypographyProps={{ sx: { color: 'var(--text-secondary)' } }}
                                            primary={`${cab.vehicleNumber} - ${cab.driverName || 'No Driver'}`}
                                            secondary={`${cab.cabType} | ${cab.available ? "Available" : "Busy"} | ${cab.currentLocation || 'Unknown'}`}
                                        />
                                        <Box sx={{ display: 'flex', gap: 1 }}>
                                            <IconButton edge="end" aria-label="view" onClick={() => handleOpenViewCab(cab)} sx={{ color: '#4fc3f7' }}>
                                                <VisibilityIcon />
                                            </IconButton>
                                            <IconButton edge="end" aria-label="edit" onClick={() => handleOpenEditCab(cab)} sx={{ color: 'var(--primary-gold)' }}>
                                                <EditIcon />
                                            </IconButton>
                                            <IconButton edge="end" aria-label="delete" onClick={() => handleDeleteCab(cab.id)} sx={{ color: '#ff5252' }}>
                                                <DeleteIcon />
                                            </IconButton>
                                        </Box>
                                    </ListItem>
                                ))}
                            </List>
                        </Box>
                    )}

                    {activeTab === 1 && (
                        <Box>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                                <Typography variant="h6" sx={{ color: 'var(--primary-gold)', fontWeight: 600 }}>All Employees</Typography>
                                <Box sx={{ display: 'flex', bgcolor: 'rgba(255,255,255,0.05)', borderRadius: '12px', p: 0.5, border: '1px solid var(--glass-border)' }}>
                                    {['ALL', 'EMPLOYEE', 'DRIVER', 'ADMIN', 'FINANCE'].map((filter) => (
                                        <Button
                                            key={filter}
                                            onClick={() => setEmployeeFilter(filter)}
                                            sx={{
                                                borderRadius: '10px',
                                                px: 3,
                                                py: 0.5,
                                                textTransform: 'none',
                                                fontWeight: 600,
                                                color: employeeFilter === filter ? 'black' : 'var(--text-secondary)',
                                                bgcolor: employeeFilter === filter ? 'var(--primary-gold)' : 'transparent',
                                                '&:hover': {
                                                    bgcolor: employeeFilter === filter ? 'var(--primary-gold-hover)' : 'rgba(255,255,255,0.05)'
                                                }
                                            }}
                                        >
                                            {filter.charAt(0) + filter.slice(1).toLowerCase()}s
                                        </Button>
                                    ))}
                                </Box>
                            </Box>

                            <List sx={{ bgcolor: 'rgba(255,255,255,0.02)', borderRadius: '16px', border: '1px solid var(--glass-border)' }}>
                                {employees
                                    .filter(emp => employeeFilter === 'ALL' || emp.role === employeeFilter)
                                    .map((emp) => (
                                        <ListItem key={emp.id} divider
                                            sx={{ borderBottomColor: 'var(--glass-border)' }}
                                            secondaryAction={
                                                <Box>
                                                    <IconButton edge="end" aria-label="edit" onClick={() => handleOpenEditEmployee(emp)} sx={{ mr: 1, color: 'var(--primary-gold)' }}>
                                                        <EditIcon />
                                                    </IconButton>
                                                    <IconButton edge="end" aria-label="delete" onClick={() => handleDeleteEmployee(emp.id)} sx={{ color: '#ff5252' }}>
                                                        <DeleteIcon />
                                                    </IconButton>
                                                </Box>
                                            }
                                        >
                                            <ListItemText
                                                primaryTypographyProps={{ sx: { color: 'white', fontWeight: 600 } }}
                                                secondaryTypographyProps={{ sx: { color: 'var(--text-secondary)' } }}
                                                primary={emp.name}
                                                secondary={`Email: ${emp.email} | Role: ${emp.role}`}
                                            />
                                        </ListItem>
                                    ))}
                                {employees.filter(emp => employeeFilter === 'ALL' || emp.role === employeeFilter).length === 0 && (
                                    <Box sx={{ p: 4, textAlign: 'center' }}>
                                        <Typography sx={{ color: 'var(--text-secondary)' }}>No {employeeFilter.toLowerCase()}s found.</Typography>
                                    </Box>
                                )}
                            </List>
                        </Box>
                    )}

                    {activeTab === 2 && (
                        <Box sx={{ maxWidth: '600px', mx: 'auto', mt: 2 }}>
                            <Typography variant="h6" sx={{ color: 'var(--primary-gold)', fontWeight: 600, mb: 3 }}>
                                My Administrator Profile
                            </Typography>

                            <Paper className="glass-card" sx={{ p: 4, bgcolor: 'rgba(255,255,255,0.03)' }}>
                                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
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
                                        label="New Password"
                                        type="password"
                                        placeholder="Leave blank to keep current"
                                        value={profileData.password}
                                        onChange={(e) => setProfileData({ ...profileData, password: e.target.value })}
                                        fullWidth
                                        sx={inputStyles}
                                    />
                                    <Box sx={{ p: 2, bgcolor: 'rgba(255,255,255,0.05)', borderRadius: 2, border: '1px solid var(--glass-border)' }}>
                                        <Typography variant="body2" color="var(--text-secondary)">
                                            System Role: <strong style={{ color: 'var(--primary-gold)' }}>{profileData.role}</strong>
                                        </Typography>
                                    </Box>

                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2 }}>
                                        <Button
                                            color="error"
                                            variant="outlined"
                                            onClick={handleDeleteProfile}
                                            sx={{ borderRadius: '12px', textTransform: 'none', fontWeight: 600 }}
                                        >
                                            Delete Account
                                        </Button>
                                        <Button
                                            variant="contained"
                                            onClick={handleUpdateProfile}
                                            sx={{
                                                borderRadius: '12px',
                                                background: 'linear-gradient(45deg, var(--primary-gold), var(--primary-gold-hover))',
                                                color: 'black',
                                                fontWeight: 700,
                                                px: 4,
                                                '&:hover': { background: 'linear-gradient(45deg, var(--primary-gold-hover), var(--primary-gold))' }
                                            }}
                                        >
                                            Save Changes
                                        </Button>
                                    </Box>
                                </Box>
                            </Paper>
                        </Box>
                    )}
                </Box>
            </Container>

            {/* Edit Cab Dialog */}
            <Dialog open={editCabDialog.open} onClose={() => setEditCabDialog({ open: false, cab: null })} maxWidth="sm" fullWidth
                PaperProps={{ className: 'glass-card', sx: { bgcolor: 'rgba(30,30,30,0.9)', backdropFilter: 'blur(10px)', color: 'white' } }}
            >
                <DialogTitle sx={{ color: 'var(--primary-gold)', fontWeight: 600 }}>Edit Cab Details</DialogTitle>
                <DialogContent>
                    <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <TextField
                            label="Vehicle Number"
                            value={editingCabData.vehicleNumber}
                            onChange={(e) => setEditingCabData({ ...editingCabData, vehicleNumber: e.target.value })}
                            fullWidth
                            sx={inputStyles}
                        />
                        <FormControl fullWidth sx={inputStyles}>
                            <InputLabel>Cab Type</InputLabel>
                            <Select
                                value={editingCabData.cabType}
                                label="Cab Type"
                                onChange={(e) => setEditingCabData({ ...editingCabData, cabType: e.target.value })}
                            >
                                <MenuItem value="SEDAN">SEDAN</MenuItem>
                                <MenuItem value="SUV">SUV</MenuItem>
                                <MenuItem value="HATCHBACK">HATCHBACK</MenuItem>
                                <MenuItem value="LUXURY">LUXURY</MenuItem>
                            </Select>
                        </FormControl>
                        <FormControl fullWidth sx={inputStyles}>
                            <InputLabel>Seating Capacity</InputLabel>
                            <Select
                                value={editingCabData.seatingCapacity}
                                label="Seating Capacity"
                                onChange={(e) => setEditingCabData({ ...editingCabData, seatingCapacity: e.target.value })}
                            >
                                <MenuItem value={4}>4 Seater</MenuItem>
                                <MenuItem value={6}>6 Seater</MenuItem>
                                <MenuItem value={8}>8 Seater</MenuItem>
                            </Select>
                        </FormControl>
                        <FormControl fullWidth sx={inputStyles}>
                            <InputLabel>Current Location</InputLabel>
                            <Select
                                value={editingCabData.currentLocation}
                                label="Current Location"
                                onChange={(e) => setEditingCabData({ ...editingCabData, currentLocation: e.target.value })}
                            >
                                {LOCATIONS.map(loc => (
                                    <MenuItem key={loc} value={loc}>{loc}</MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                        <Box sx={{ display: 'flex', gap: 2 }}>
                            <FormControl fullWidth sx={inputStyles}>
                                <InputLabel>Pickup Restriction</InputLabel>
                                <Select
                                    value={editingCabData.allowedPickupLocation}
                                    label="Pickup Restriction"
                                    onChange={(e) => setEditingCabData({ ...editingCabData, allowedPickupLocation: e.target.value })}
                                >
                                    <MenuItem value=""><em>None</em></MenuItem>
                                    {LOCATIONS.map(loc => (
                                        <MenuItem key={loc} value={loc} disabled={loc === editingCabData.allowedDropLocation}>{loc}</MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                            <FormControl fullWidth sx={inputStyles}>
                                <InputLabel>Drop Restriction</InputLabel>
                                <Select
                                    value={editingCabData.allowedDropLocation}
                                    label="Drop Restriction"
                                    onChange={(e) => setEditingCabData({ ...editingCabData, allowedDropLocation: e.target.value })}
                                >
                                    <MenuItem value=""><em>None</em></MenuItem>
                                    {LOCATIONS.map(loc => (
                                        <MenuItem key={loc} value={loc} disabled={loc === editingCabData.allowedPickupLocation}>{loc}</MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </Box>
                    </Box>
                </DialogContent>
                <DialogActions sx={{ p: 3 }}>
                    <Button onClick={() => setEditCabDialog({ open: false, cab: null })} sx={{ color: 'var(--text-secondary)' }}>Cancel</Button>
                    <Button onClick={handleUpdateCab} variant="contained" sx={{ bgcolor: 'var(--primary-gold)', '&:hover': { bgcolor: 'var(--primary-gold-hover)' } }}>Update</Button>
                </DialogActions>
            </Dialog>

            {/* View Cab Dialog */}
            <Dialog open={viewCabDialog.open} onClose={() => setViewCabDialog({ open: false, cab: null })} maxWidth="sm" fullWidth
                PaperProps={{ className: 'glass-card', sx: { bgcolor: 'rgba(30,30,30,0.9)', backdropFilter: 'blur(10px)', color: 'white' } }}
            >
                <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'var(--primary-gold)', fontWeight: 600 }}>
                    <DirectionsCarIcon />
                    Cab Details: {viewCabDialog.cab?.vehicleNumber}
                </DialogTitle>
                <DialogContent>
                    {viewCabDialog.cab && (
                        <Box sx={{ pt: 1, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                            <Box sx={{ p: 2, bgcolor: 'rgba(255,255,255,0.05)', borderRadius: 2, border: '1px solid var(--glass-border)' }}>
                                <Typography variant="subtitle1" fontWeight="bold" color="var(--primary-gold)" gutterBottom>General Information</Typography>
                                <Typography variant="body2" sx={{ mb: 0.5 }}><strong>Vehicle Number:</strong> {viewCabDialog.cab.vehicleNumber}</Typography>
                                <Typography variant="body2" sx={{ mb: 0.5 }}><strong>Type:</strong> {viewCabDialog.cab.cabType}</Typography>
                                <Typography variant="body2" sx={{ mb: 0.5 }}><strong>Capacity:</strong> {viewCabDialog.cab.seatingCapacity} Seats</Typography>
                                <Typography variant="body2"><strong>Status:</strong> {viewCabDialog.cab.available ? "✅ Available" : "🚫 Busy"}</Typography>
                            </Box>

                            <Box sx={{ p: 2, bgcolor: 'rgba(255,255,255,0.05)', borderRadius: 2, border: '1px solid var(--glass-border)' }}>
                                <Typography variant="subtitle1" fontWeight="bold" color="var(--primary-gold)" gutterBottom>Driver Details</Typography>
                                <Typography variant="body2" sx={{ mb: 0.5 }}><strong>Name:</strong> {viewCabDialog.cab.driverName || 'N/A'}</Typography>
                                <Typography variant="body2"><strong>Email:</strong> {viewCabDialog.cab.driverEmail || 'N/A'}</Typography>
                            </Box>

                            <Box sx={{ p: 2, bgcolor: 'rgba(255,255,255,0.05)', borderRadius: 2, border: '1px solid var(--glass-border)' }}>
                                <Typography variant="subtitle1" fontWeight="bold" color="var(--primary-gold)" gutterBottom>Location & Routes</Typography>
                                <Typography variant="body2" sx={{ mb: 0.5 }}><strong>Current Location:</strong> {viewCabDialog.cab.currentLocation || 'N/A'}</Typography>
                                <Typography variant="body2" sx={{ mb: 0.5 }}><strong>Allowed Pickup:</strong> {viewCabDialog.cab.allowedPickupLocation || 'Any'}</Typography>
                                <Typography variant="body2"><strong>Allowed Drop:</strong> {viewCabDialog.cab.allowedDropLocation || 'Any'}</Typography>
                            </Box>
                        </Box>
                    )}
                </DialogContent>
                <DialogActions sx={{ p: 3 }}>
                    <Button onClick={() => setViewCabDialog({ open: false, cab: null })} variant="contained" sx={{ bgcolor: 'var(--primary-gold)', '&:hover': { bgcolor: 'var(--primary-gold-hover)' } }}>Close</Button>
                </DialogActions>
            </Dialog>

            {/* Edit Employee Dialog */}
            <Dialog open={editEmployeeDialog.open} onClose={() => setEditEmployeeDialog({ open: false, employee: null })} maxWidth="sm" fullWidth
                PaperProps={{ className: 'glass-card', sx: { bgcolor: 'rgba(30,30,30,0.9)', backdropFilter: 'blur(10px)', color: 'white' } }}
            >
                <DialogTitle sx={{ color: 'var(--primary-gold)', fontWeight: 600 }}>Edit Employee Details</DialogTitle>
                <DialogContent>
                    <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <TextField
                            label="Name"
                            value={editingEmployeeData.name}
                            onChange={(e) => setEditingEmployeeData({ ...editingEmployeeData, name: e.target.value })}
                            fullWidth
                            sx={inputStyles}
                        />
                        <TextField
                            label="Email"
                            value={editingEmployeeData.email}
                            onChange={(e) => setEditingEmployeeData({ ...editingEmployeeData, email: e.target.value })}
                            fullWidth
                            sx={inputStyles}
                        />
                        <FormControl fullWidth sx={inputStyles}>
                            <InputLabel>Role</InputLabel>
                            <Select
                                value={editingEmployeeData.role}
                                label="Role"
                                onChange={(e) => setEditingEmployeeData({ ...editingEmployeeData, role: e.target.value })}
                            >
                                <MenuItem value="EMPLOYEE">EMPLOYEE</MenuItem>
                                <MenuItem value="DRIVER">DRIVER</MenuItem>
                                <MenuItem value="ADMIN">ADMIN</MenuItem>
                            </Select>
                        </FormControl>
                    </Box>
                </DialogContent>
                <DialogActions sx={{ p: 3 }}>
                    <Button onClick={() => setEditEmployeeDialog({ open: false, employee: null })} sx={{ color: 'var(--text-secondary)' }}>Cancel</Button>
                    <Button onClick={handleUpdateEmployee} variant="contained" sx={{ bgcolor: 'var(--primary-gold)', '&:hover': { bgcolor: 'var(--primary-gold-hover)' } }}>Update</Button>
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
    '& .MuiSelect-icon': { color: 'rgba(255,255,255,0.5)' },
};

export default AdminDashboard;
