import React, { useState, useEffect } from 'react';
import api from '../api/axiosConfig';
import { Container, Typography, Button, List, ListItem, ListItemText, TextField, Box, Select, MenuItem, FormControl, InputLabel, IconButton, Dialog, DialogTitle, DialogContent, DialogActions, Tabs, Tab, Paper } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import VisibilityIcon from '@mui/icons-material/Visibility';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';

const LOCATIONS = ['Office', 'Home', 'Airport', 'Train Station', 'City Mall', 'Tech Park'];

const AdminDashboard = () => {
    const [activeTab, setActiveTab] = useState(0);
    const [cabs, setCabs] = useState([]);
    const [employees, setEmployees] = useState([]);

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
        <Container>
            <Typography variant="h4" gutterBottom sx={{ mt: 3, mb: 3 }}>Admin Dashboard</Typography>

            <Tabs value={activeTab} onChange={(e, val) => setActiveTab(val)} sx={{ mb: 3 }}>
                <Tab label="Cab Management" />
                <Tab label="Employee Management" />
            </Tabs>

            {activeTab === 0 && (
                <Box>
                    <Paper sx={{ mb: 4, p: 3 }}>
                        <Typography variant="h6" gutterBottom>Add New Driver & Cab</Typography>

                        <Typography variant="subtitle2" sx={{ mt: 2, mb: 1, color: 'primary.main' }}>Driver Details</Typography>
                        <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                            <TextField
                                label="Name"
                                value={newDriver.name}
                                onChange={(e) => setNewDriver({ ...newDriver, name: e.target.value })}
                                size="small"
                                fullWidth
                            />
                            <TextField
                                label="Email"
                                value={newDriver.email}
                                onChange={(e) => setNewDriver({ ...newDriver, email: e.target.value })}
                                size="small"
                                fullWidth
                            />
                            <TextField
                                label="Password"
                                type="password"
                                value={newDriver.password}
                                onChange={(e) => setNewDriver({ ...newDriver, password: e.target.value })}
                                size="small"
                                fullWidth
                            />
                        </Box>

                        <Typography variant="subtitle2" sx={{ mt: 2, mb: 1, color: 'primary.main' }}>Cab Details</Typography>
                        <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                            <TextField
                                label="Vehicle Number"
                                value={newCab.vehicleNumber}
                                onChange={(e) => setNewCab({ ...newCab, vehicleNumber: e.target.value })}
                                size="small"
                                fullWidth
                            />
                            <FormControl fullWidth size="small">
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
                            <FormControl fullWidth size="small">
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
                            <FormControl fullWidth size="small">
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

                        <Typography variant="subtitle2" sx={{ mt: 2, mb: 1, color: 'primary.main' }}>Route Restrictions (Optional)</Typography>
                        <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                            <FormControl fullWidth size="small">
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

                            <FormControl fullWidth size="small">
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

                        <Button variant="contained" onClick={handleAddDriverAndCab} sx={{ mt: 1 }}>
                            Create Driver & Cab
                        </Button>
                    </Paper>

                    <Typography variant="h6">All Cabs</Typography>
                    <List>
                        {cabs.map((cab) => (
                            <ListItem key={cab.id}
                                divider
                            >
                                <ListItemText
                                    primary={`${cab.vehicleNumber} - ${cab.driverName || 'No Driver'}`}
                                    secondary={`${cab.cabType} | ${cab.available ? "Available" : "Busy"} | ${cab.currentLocation || 'Unknown'}`}
                                />
                                <Box sx={{ display: 'flex', gap: 1 }}>
                                    <IconButton edge="end" aria-label="view" onClick={() => handleOpenViewCab(cab)}>
                                        <VisibilityIcon color="info" />
                                    </IconButton>
                                    <IconButton edge="end" aria-label="edit" onClick={() => handleOpenEditCab(cab)}>
                                        <EditIcon color="primary" />
                                    </IconButton>
                                    <IconButton edge="end" aria-label="delete" onClick={() => handleDeleteCab(cab.id)}>
                                        <DeleteIcon color="error" />
                                    </IconButton>
                                </Box>
                            </ListItem>
                        ))}
                    </List>
                </Box>
            )
            }

            {
                activeTab === 1 && (
                    <Box>
                        <Typography variant="h6" gutterBottom>All Employees</Typography>
                        <List>
                            {employees.map((emp) => (
                                <ListItem key={emp.id} divider
                                    secondaryAction={
                                        <Box>
                                            <IconButton edge="end" aria-label="edit" onClick={() => handleOpenEditEmployee(emp)} sx={{ mr: 1 }}>
                                                <EditIcon color="primary" />
                                            </IconButton>
                                            <IconButton edge="end" aria-label="delete" onClick={() => handleDeleteEmployee(emp.id)}>
                                                <DeleteIcon color="error" />
                                            </IconButton>
                                        </Box>
                                    }
                                >
                                    <ListItemText
                                        primary={emp.name}
                                        secondary={`Email: ${emp.email} | Role: ${emp.role}`}
                                    />
                                </ListItem>
                            ))}
                        </List>
                    </Box>
                )
            }

            {/* Edit Cab Dialog */}
            <Dialog open={editCabDialog.open} onClose={() => setEditCabDialog({ open: false, cab: null })} maxWidth="sm" fullWidth>
                <DialogTitle>Edit Cab Details</DialogTitle>
                <DialogContent>
                    <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <TextField
                            label="Vehicle Number"
                            value={editingCabData.vehicleNumber}
                            onChange={(e) => setEditingCabData({ ...editingCabData, vehicleNumber: e.target.value })}
                            fullWidth
                        />
                        <FormControl fullWidth>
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
                        <FormControl fullWidth>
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
                        <FormControl fullWidth>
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
                            <FormControl fullWidth>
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
                            <FormControl fullWidth>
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
                <DialogActions>
                    <Button onClick={() => setEditCabDialog({ open: false, cab: null })}>Cancel</Button>
                    <Button onClick={handleUpdateCab} variant="contained">Update</Button>
                </DialogActions>
            </Dialog>

            {/* View Cab Dialog */}
            <Dialog open={viewCabDialog.open} onClose={() => setViewCabDialog({ open: false, cab: null })} maxWidth="sm" fullWidth>
                <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <DirectionsCarIcon color="primary" />
                    Cab Details: {viewCabDialog.cab?.vehicleNumber}
                </DialogTitle>
                <DialogContent>
                    {viewCabDialog.cab && (
                        <Box sx={{ pt: 1, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                            <Box sx={{ p: 2, bgcolor: 'action.hover', borderRadius: 1 }}>
                                <Typography variant="subtitle1" fontWeight="bold" color="primary">General Information</Typography>
                                <Typography variant="body2"><strong>Vehicle Number:</strong> {viewCabDialog.cab.vehicleNumber}</Typography>
                                <Typography variant="body2"><strong>Type:</strong> {viewCabDialog.cab.cabType}</Typography>
                                <Typography variant="body2"><strong>Capacity:</strong> {viewCabDialog.cab.seatingCapacity} Seats</Typography>
                                <Typography variant="body2"><strong>Status:</strong> {viewCabDialog.cab.available ? "✅ Available" : "🚫 Busy"}</Typography>
                            </Box>

                            <Box sx={{ p: 2, bgcolor: 'action.hover', borderRadius: 1 }}>
                                <Typography variant="subtitle1" fontWeight="bold" color="primary">Driver Details</Typography>
                                <Typography variant="body2"><strong>Name:</strong> {viewCabDialog.cab.driverName || 'N/A'}</Typography>
                                <Typography variant="body2"><strong>Email:</strong> {viewCabDialog.cab.driverEmail || 'N/A'}</Typography>
                            </Box>

                            <Box sx={{ p: 2, bgcolor: 'action.hover', borderRadius: 1 }}>
                                <Typography variant="subtitle1" fontWeight="bold" color="primary">Location & Routes</Typography>
                                <Typography variant="body2"><strong>Current Location:</strong> {viewCabDialog.cab.currentLocation || 'N/A'}</Typography>
                                <Typography variant="body2"><strong>Allowed Pickup:</strong> {viewCabDialog.cab.allowedPickupLocation || 'Any'}</Typography>
                                <Typography variant="body2"><strong>Allowed Drop:</strong> {viewCabDialog.cab.allowedDropLocation || 'Any'}</Typography>
                            </Box>
                        </Box>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setViewCabDialog({ open: false, cab: null })} variant="contained">Close</Button>
                </DialogActions>
            </Dialog>

            {/* Edit Employee Dialog */}
            <Dialog open={editEmployeeDialog.open} onClose={() => setEditEmployeeDialog({ open: false, employee: null })} maxWidth="sm" fullWidth>
                <DialogTitle>Edit Employee Details</DialogTitle>
                <DialogContent>
                    <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <TextField
                            label="Name"
                            value={editingEmployeeData.name}
                            onChange={(e) => setEditingEmployeeData({ ...editingEmployeeData, name: e.target.value })}
                            fullWidth
                        />
                        <TextField
                            label="Email"
                            value={editingEmployeeData.email}
                            onChange={(e) => setEditingEmployeeData({ ...editingEmployeeData, email: e.target.value })}
                            fullWidth
                        />
                        <FormControl fullWidth>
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
                <DialogActions>
                    <Button onClick={() => setEditEmployeeDialog({ open: false, employee: null })}>Cancel</Button>
                    <Button onClick={handleUpdateEmployee} variant="contained">Update</Button>
                </DialogActions>
            </Dialog>

        </Container >
    );
};

export default AdminDashboard;
