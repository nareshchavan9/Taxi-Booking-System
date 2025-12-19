import React, { useState } from 'react';
import api from '../api/axiosConfig';
import { Container, TextField, Button, Typography, Box, Alert, MenuItem, InputAdornment, IconButton, Link, Grid } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { Visibility, VisibilityOff, Person, Email, Lock, Business, Group } from '@mui/icons-material';

const Register = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        role: 'EMPLOYEE',
        department: '',
        companyId: 1
    });
    const [showPassword, setShowPassword] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });
    const navigate = useNavigate();

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value,
            // Clear department if switching away from EMPLOYEE
            ...(name === 'role' && value !== 'EMPLOYEE' ? { department: '' } : {})
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/employees/register', formData);
            setMessage({ type: 'success', text: 'Registration successful! Redirecting to login...' });
            setTimeout(() => navigate('/login'), 2000);
        } catch (err) {
            setMessage({ type: 'error', text: 'Registration failed. Please try again.' });
            console.error(err);
        }
    };

    return (
        <Box className="auth-background">
            <Container maxWidth="md">
                <Box className="glass-card fade-in" sx={{ p: { xs: 3, md: 5 }, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <Typography component="h1" variant="h3" sx={{ fontWeight: 700, mb: 1, color: 'var(--primary-gold)' }}>
                        LuxTaxi
                    </Typography>
                    <Typography variant="subtitle1" sx={{ mb: 4, color: 'var(--text-secondary)' }}>
                        Join the Elite Corporate Fleet
                    </Typography>

                    <Typography variant="h5" sx={{ mb: 3, fontWeight: 500, alignSelf: 'flex-start' }}>
                        Create Account
                    </Typography>

                    {message.text && (
                        <Alert
                            severity={message.type}
                            sx={{
                                mb: 3,
                                width: '100%',
                                borderRadius: '12px',
                                bgcolor: message.type === 'error' ? 'rgba(211, 47, 47, 0.1)' : 'rgba(76, 175, 80, 0.1)',
                                color: message.type === 'error' ? '#ff5252' : '#81c784'
                            }}
                        >
                            {message.text}
                        </Alert>
                    )}

                    <Box component="form" onSubmit={handleSubmit} sx={{ width: '100%' }}>
                        <Grid container spacing={2}>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    required
                                    fullWidth
                                    label="Full Name"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    InputProps={{
                                        startAdornment: <InputAdornment position="start"><Person sx={{ color: 'var(--primary-gold)' }} /></InputAdornment>,
                                    }}
                                    sx={inputStyles}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    required
                                    fullWidth
                                    label="Email Address"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    InputProps={{
                                        startAdornment: <InputAdornment position="start"><Email sx={{ color: 'var(--primary-gold)' }} /></InputAdornment>,
                                    }}
                                    sx={inputStyles}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    required
                                    fullWidth
                                    label="Password"
                                    type={showPassword ? 'text' : 'password'}
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    InputProps={{
                                        startAdornment: <InputAdornment position="start"><Lock sx={{ color: 'var(--primary-gold)' }} /></InputAdornment>,
                                        endAdornment: (
                                            <InputAdornment position="end">
                                                <IconButton onClick={() => setShowPassword(!showPassword)} edge="end" sx={{ color: 'rgba(255,255,255,0.5)' }}>
                                                    {showPassword ? <VisibilityOff /> : <Visibility />}
                                                </IconButton>
                                            </InputAdornment>
                                        ),
                                    }}
                                    sx={inputStyles}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    select
                                    required
                                    fullWidth
                                    label="Role"
                                    name="role"
                                    value={formData.role}
                                    onChange={handleChange}
                                    InputProps={{
                                        startAdornment: <InputAdornment position="start"><Group sx={{ color: 'var(--primary-gold)' }} /></InputAdornment>,
                                    }}
                                    sx={inputStyles}
                                >
                                    <MenuItem value="EMPLOYEE">Employee</MenuItem>
                                    <MenuItem value="ADMIN">Admin</MenuItem>
                                    <MenuItem value="FINANCE">Finance</MenuItem>
                                    <MenuItem value="DRIVER">Cab Driver</MenuItem>
                                </TextField>
                            </Grid>
                            {formData.role === 'EMPLOYEE' && (
                                <Grid item xs={12}>
                                    <TextField
                                        required
                                        fullWidth
                                        label="Department"
                                        name="department"
                                        value={formData.department}
                                        onChange={handleChange}
                                        InputProps={{
                                            startAdornment: <InputAdornment position="start"><Business sx={{ color: 'var(--primary-gold)' }} /></InputAdornment>,
                                        }}
                                        sx={inputStyles}
                                    />
                                </Grid>
                            )}
                        </Grid>

                        <Button
                            type="submit"
                            fullWidth
                            variant="contained"
                            sx={{
                                mt: 4,
                                mb: 2,
                                py: 1.5,
                                borderRadius: '12px',
                                background: 'linear-gradient(45deg, var(--primary-gold), var(--primary-gold-hover))',
                                fontWeight: 600,
                                fontSize: '1rem',
                                textTransform: 'none',
                                '&:hover': {
                                    background: 'linear-gradient(45deg, var(--primary-gold-hover), var(--primary-gold))',
                                    boxShadow: '0 8px 16px rgba(212, 175, 55, 0.3)',
                                }
                            }}
                        >
                            Register
                        </Button>
                        <Box sx={{ mt: 2, textAlign: 'center' }}>
                            <Typography variant="body2" sx={{ color: 'var(--text-secondary)' }}>
                                Already have an account?{' '}
                                <Link
                                    component="button"
                                    type="button"
                                    variant="body2"
                                    onClick={() => navigate('/login')}
                                    sx={{ color: 'var(--primary-gold)', fontWeight: 600, textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}
                                >
                                    Sign In
                                </Link>
                            </Typography>
                        </Box>
                    </Box>
                </Box>
            </Container>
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

export default Register;
