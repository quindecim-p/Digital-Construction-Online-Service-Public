import React, { useEffect } from 'react';
import SockJS from 'sockjs-client';
import Stomp from 'stompjs';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';

const NotificationListener = () => {
    const { currentUser } = useAuth();
    const { incrementCount } = useNotifications();

    useEffect(() => {
        if (!currentUser) return;

        const socket = new SockJS('http://localhost:8080/ws');
        const stompClient = Stomp.over(socket);
        stompClient.debug = null;

        const token = localStorage.getItem('token');

        stompClient.connect({ 'Authorization': `Bearer ${token}` }, () => {
            stompClient.subscribe(`/topic/notifications/${currentUser.id}`, (message) => {
                incrementCount();
            });
        });

        return () => {
            if (stompClient) stompClient.disconnect();
        };
    }, [currentUser, incrementCount]);

    return null;
};

export default NotificationListener;