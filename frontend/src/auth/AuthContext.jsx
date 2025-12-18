import React, { createContext, useState, useEffect, useContext } from 'react';
import { jwtDecode } from 'jwt-decode';
import { useNavigate } from 'react-router-dom';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem('token'));
    const navigate = useNavigate();

    useEffect(() => {
        if (token) {
            try {
                const decoded = jwtDecode(token);
                setUser({
                    username: decoded.sub,
                    role: decoded.role,
                    userId: decoded.userId
                });
            } catch (error) {
                logout();
            }
        }
    }, [token]);

    const login = (newToken) => {
        localStorage.setItem('token', newToken);
        setToken(newToken);
        const decoded = jwtDecode(newToken);
        const userRole = decoded.role;
        setUser({
            username: decoded.sub,
            role: userRole,
            userId: decoded.userId
        });

        // Route to role-specific dashboard
        if (userRole === 'ADMIN') {
            navigate('/admin');
        } else if (userRole === 'FINANCE') {
            navigate('/finance');
        } else if (userRole === 'DRIVER') {
            navigate('/driver');
        } else {
            navigate('/employee'); // Default for EMPLOYEE
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        setToken(null);
        setUser(null);
        navigate('/login');
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, token }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
