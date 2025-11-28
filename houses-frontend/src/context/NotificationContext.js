import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { getUnreadNotificationsCount } from '../services/apiService';

const NotificationContext = createContext();

export const useNotifications = () => useContext(NotificationContext);

export const NotificationProvider = ({ children }) => {
    const [unreadCount, setUnreadCount] = useState(0);
    const { currentUser } = useAuth();

    const fetchUnreadCount = useCallback(async () => {
        if (!currentUser) return;
        try {
            const response = await getUnreadNotificationsCount();
            setUnreadCount(response.data);
        } catch (error) {
            console.error("Ошибка получения счетчика уведомлений", error);
        }
    }, [currentUser]);

    useEffect(() => {
        if (currentUser) {
            fetchUnreadCount();
        } else {
            setUnreadCount(0);
        }
    }, [currentUser, fetchUnreadCount]);

    const incrementCount = () => setUnreadCount(prev => prev + 1);

    const resetCount = () => setUnreadCount(0);

    return (
        <NotificationContext.Provider value={{ unreadCount, incrementCount, resetCount, fetchUnreadCount }}>
            {children}
        </NotificationContext.Provider>
    );
};