import React, { useState } from 'react';
import { useAuth } from '../auth/AuthContext';
import api from '../api/axiosConfig';
import { Container, TextField, Button, Typography, Box, Alert, InputAdornment, IconButton, Link } from '@mui/material';
import { Visibility, VisibilityOff, Email, Lock } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

const Login = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const response = await api.post('/employees/login', { username, password });
            if (response.data) {
                login(response.data);
            }
        } catch (err) {
            setError('Invalid credentials. Please check your email and password.');
            console.error("Login failed", err);
        }
    };

    return (
        <Box className="auth-background">
            <Container maxWidth="sm">
                <Box className="glass-card fade-in" sx={{ p: 4, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <Typography component="h1" variant="h3" sx={{ fontWeight: 700, mb: 1, color: 'var(--primary-gold)' }}>
                        LuxTaxi
                    </Typography>
                    <Typography variant="subtitle1" sx={{ mb: 4, color: 'var(--text-secondary)' }}>
                        Premium Corporate Transport
                    </Typography>

                    <Typography variant="h5" sx={{ mb: 3, fontWeight: 500, alignSelf: 'flex-start' }}>
                        Welcome Back
                    </Typography>

                    {error && <Alert severity="error" sx={{ mb: 3, width: '100%', borderRadius: '12px', bgcolor: 'rgba(211, 47, 47, 0.1)', color: '#ff5252' }}>{error}</Alert>}

                    <Box component="form" onSubmit={handleSubmit} sx={{ width: '100%' }}>
                        <TextField
                            margin="normal"
                            required
                            fullWidth
                            label="Email Address"
                            variant="outlined"
                            autoFocus
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <Email sx={{ color: 'var(--primary-gold)' }} />
                                    </InputAdornment>
                                ),
                            }}
                            sx={{
                                '& .MuiOutlinedInput-root': {
                                    borderRadius: '12px',
                                    color: 'white',
                                    '& fieldset': { borderColor: 'rgba(255,255,255,0.2)' },
                                    '&:hover fieldset': { borderColor: 'var(--primary-gold)' },
                                    '&.Mui-focused fieldset': { borderColor: 'var(--primary-gold)' },
                                },
                                '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.5)' },
                                '& .MuiInputLabel-root.Mui-focused': { color: 'var(--primary-gold)' },
                            }}
                        />
                        <TextField
                            margin="normal"
                            required
                            fullWidth
                            label="Password"
                            type={showPassword ? 'text' : 'password'}
                            variant="outlined"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <Lock sx={{ color: 'var(--primary-gold)' }} />
                                    </InputAdornment>
                                ),
                                endAdornment: (
                                    <InputAdornment position="end">
                                        <IconButton onClick={() => setShowPassword(!showPassword)} edge="end" sx={{ color: 'rgba(255,255,255,0.5)' }}>
                                            {showPassword ? <VisibilityOff /> : <Visibility />}
                                        </IconButton>
                                    </InputAdornment>
                                ),
                            }}
                            sx={{
                                '& .MuiOutlinedInput-root': {
                                    borderRadius: '12px',
                                    color: 'white',
                                    '& fieldset': { borderColor: 'rgba(255,255,255,0.2)' },
                                    '&:hover fieldset': { borderColor: 'var(--primary-gold)' },
                                    '&.Mui-focused fieldset': { borderColor: 'var(--primary-gold)' },
                                },
                                '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.5)' },
                                '& .MuiInputLabel-root.Mui-focused': { color: 'var(--primary-gold)' },
                            }}
                        />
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
                            Sign In
                        </Button>
                        <Box sx={{ mt: 2, textAlign: 'center' }}>
                            <Typography variant="body2" sx={{ color: 'var(--text-secondary)' }}>
                                Don't have an account?{' '}
                                <Link
                                    component="button"
                                    type="button"
                                    variant="body2"
                                    onClick={() => navigate('/register')}
                                    sx={{ color: 'var(--primary-gold)', fontWeight: 600, textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}
                                >
                                    Register Now
                                </Link>
                            </Typography>
                        </Box>
                    </Box>
                </Box>
            </Container>
        </Box>
    );
};

export default Login;
