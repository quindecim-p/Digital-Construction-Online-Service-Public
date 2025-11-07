import React, { createContext, useState, useContext, useEffect } from 'react';
import { jwtDecode } from 'jwt-decode';
import { getProfile } from '../services/apiService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [currentUser, setCurrentUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            try {
                const decoded = jwtDecode(token);
                if (decoded.exp * 1000 > Date.now()) {
                    getProfile()
                        .then(response => {
                            setCurrentUser(response.data);
                        })
                        .catch(() => {
                            localStorage.removeItem('token');
                            setCurrentUser(null);
                        })
                        .finally(() => setIsLoading(false));
                } else {
                    localStorage.removeItem('token');
                    setIsLoading(false);
                }
            } catch (error) {
                console.error("Невалидный токен в хранилище", error);
                localStorage.removeItem('token');
                setIsLoading(false);
            }
        } else {
            setIsLoading(false);
        }
    }, []);

    const login = (token) => {
        localStorage.setItem('token', token);
        return getProfile().then(response => {
            setCurrentUser(response.data);
        });
    };
    
    const logout = () => {
        localStorage.removeItem('token');
        setCurrentUser(null);
    };

    const updateCurrentUser = (newUserData) => {
        setCurrentUser(newUserData);
    };

    const value = { currentUser, isLoading, login, logout, updateCurrentUser };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
    return useContext(AuthContext);
};